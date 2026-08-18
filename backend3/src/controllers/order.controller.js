// src/controllers/order.controller.js
//
// Thin orchestration layer: read req, load what's needed, delegate all
// business logic to order.service.js, respond via ApiResponse. All
// routes require auth (mounted with requireAuth in order.routes.js).
// Ownership/role checks live here (not in the service) since they're
// about *who's calling*, which is an HTTP-layer concern.

import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Restaurant from "../models/Restaurant.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { placeOrderFromCart, canTransitionStatus, isUserCancellable, applyStatusChange } from "../services/order.service.js";
import { createRazorpayOrderForCart, verifyRazorpaySignature } from "../services/razorpay.service.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

/** Resolves ?page=/&limit= into safe, bounded pagination params. */
function resolvePagination(query) {
  const page = Math.max(Number(query.page) || DEFAULT_PAGE, 1);
  const limit = Math.min(Math.max(Number(query.limit) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  return { page, limit, skip: (page - 1) * limit };
}

/**
 * POST /api/v1/orders
 * Places an order from the caller's current cart. `addressId` must
 * belong to the caller (already verified by createOrderValidator).
 */
export const createOrder = asyncHandler(async (req, res) => {
  const { addressId, paymentMethod, instructions = "" } = req.body;

  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart || cart.items.length === 0) {
    throw ApiError.badRequest("Your cart is empty.");
  }

  const address = req.user.addresses.id(addressId);
  if (!address) {
    throw ApiError.badRequest("Address not found for this user.");
  }

  const order = await placeOrderFromCart({ user: req.user, cart, address, paymentMethod }, { instructions });

  new ApiResponse(201, "Order placed successfully", { order }).send(res);
});

/**
 * POST /api/v1/orders/razorpay/order
 * Creates a Razorpay order sized to the caller's current cart (the
 * amount is computed server-side from the cart/restaurant, never from
 * anything the frontend sends). This does NOT create a QuickBite
 * order yet — that only happens once the payment is verified below.
 */
export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart || cart.items.length === 0) {
    throw ApiError.badRequest("Your cart is empty.");
  }
  if (!cart.restaurant) {
    throw ApiError.badRequest("Your cart has no associated restaurant.");
  }

  const restaurant = await Restaurant.findById(cart.restaurant);
  const result = await createRazorpayOrderForCart(cart, restaurant);

  new ApiResponse(201, "Razorpay order created", result).send(res);
});

/**
 * POST /api/v1/orders/razorpay/verify
 * Verifies a completed Razorpay Checkout payment's signature, and
 * only on success places the actual QuickBite order from the caller's
 * cart (reusing placeOrderFromCart, same as the plain cod/card/upi
 * path) with paymentStatus "paid" and the Razorpay identifiers
 * attached. A frontend-reported "success" alone is never enough.
 *
 * Idempotent: if an order already exists for this razorpayOrderId
 * (e.g. the frontend retried after a network hiccup on the first
 * response), that existing order is returned as-is rather than
 * creating a duplicate.
 */
export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, addressId, instructions = "" } = req.body;

  const existing = await Order.findOne({ razorpayOrderId });
  if (existing) {
    new ApiResponse(200, "Order already recorded for this payment", { order: existing }).send(res);
    return;
  }

  const isValid = verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
  if (!isValid) {
    throw ApiError.badRequest("Payment verification failed. If money was deducted, it will be refunded automatically.");
  }

  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart || cart.items.length === 0) {
    throw ApiError.badRequest("Your cart is empty.");
  }

  const address = req.user.addresses.id(addressId);
  if (!address) {
    throw ApiError.badRequest("Address not found for this user.");
  }

  let order;
  try {
    order = await placeOrderFromCart(
      { user: req.user, cart, address, paymentMethod: "razorpay" },
      { instructions, payment: { paymentStatus: "paid", razorpayOrderId, razorpayPaymentId, razorpaySignature } },
    );
  } catch (err) {
    // A concurrent/retried verify call for the same razorpayOrderId can
    // lose this exact race (both pass the findOne check above before
    // either has saved) — the schema's unique index is the real guard
    // against a duplicate order, this just turns that into the same
    // "return the existing order" response instead of a raw 500.
    const isDuplicateRazorpayOrder = err?.code === 11000 && err?.keyPattern?.razorpayOrderId;
    if (!isDuplicateRazorpayOrder) throw err;
    const alreadyCreated = await Order.findOne({ razorpayOrderId });
    new ApiResponse(200, "Order already recorded for this payment", { order: alreadyCreated }).send(res);
    return;
  }

  new ApiResponse(201, "Payment verified and order placed", { order }).send(res);
});

/**
 * GET /api/v1/orders
 * Users see only their own order history. Admins see every order and
 * may additionally filter by ?status= or ?userId=.
 */
export const listOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = resolvePagination(req.query);

  const filter = {};
  if (req.user.role === "admin") {
    if (req.query.status) filter.status = req.query.status;
    if (req.query.userId) filter.user = req.query.userId;
  } else {
    filter.user = req.user.id;
  }

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);

  const meta = { page, limit, total, totalPages: Math.ceil(total / limit) || 0 };

  new ApiResponse(200, "Orders fetched", { orders }, meta).send(res);
});

/**
 * GET /api/v1/orders/:id
 * Users may only view their own order; admins may view any.
 */
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw ApiError.notFound("Order not found.");
  }
  if (req.user.role !== "admin" && String(order.user) !== String(req.user.id)) {
    throw ApiError.forbidden("You do not have permission to view this order.");
  }

  new ApiResponse(200, "Order fetched", { order }).send(res);
});

/**
 * PATCH /api/v1/orders/:id/cancel
 * Users may cancel only their own order, and only while it's still
 * "placed" or "confirmed" (before preparation has started).
 */
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw ApiError.notFound("Order not found.");
  }
  if (req.user.role !== "admin" && String(order.user) !== String(req.user.id)) {
    throw ApiError.forbidden("You do not have permission to cancel this order.");
  }
  if (!isUserCancellable(order)) {
    throw ApiError.badRequest(`Order cannot be cancelled once it is "${order.status}".`);
  }

  applyStatusChange(order, "cancelled");
  await order.save();

  new ApiResponse(200, "Order cancelled", { order }).send(res);
});

/**
 * PATCH /api/v1/orders/:id/status
 * Admin-only (enforced in order.routes.js via requireRole("admin")).
 * Moves the order to the next valid status and appends a timeline entry.
 */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw ApiError.notFound("Order not found.");
  }
  if (!canTransitionStatus(order.status, status)) {
    throw ApiError.badRequest(`Cannot change order status from "${order.status}" to "${status}".`);
  }

  applyStatusChange(order, status);
  await order.save();

  new ApiResponse(200, "Order status updated", { order }).send(res);
});
