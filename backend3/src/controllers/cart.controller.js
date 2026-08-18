// src/controllers/cart.controller.js
//
// Thin orchestration layer: read req, load/mutate the cart, delegate
// every pricing/matching decision to cart.service.js and coupon.service.js,
// respond via ApiResponse. All routes require auth (mounted with
// requireAuth in cart.routes.js) and operate on `req.user`'s own cart —
// there is no cart id in any URL, matching the "one cart per user" rule.

import Cart from "../models/Cart.js";
import MenuItem from "../models/MenuItem.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { generateLineId, resolveSelectedOptions, findMatchingLine, computeCartTotals } from "../services/cart.service.js";
import { getCoupon, evaluateCoupon } from "../services/coupon.service.js";

/** Fetches the caller's cart, creating an empty one on first use. */
async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId });
  }
  return cart;
}

/** Shapes a (populated) cart document into the standard response payload. */
function buildCartPayload(cart) {
  const totals = computeCartTotals(cart.items, cart.restaurant, cart.couponCode);
  return {
    cart: {
      id: cart.id,
      restaurant: cart.restaurant,
      items: cart.items,
      couponCode: cart.couponCode,
      updatedAt: cart.updatedAt,
    },
    ...totals,
  };
}

/**
 * GET /api/v1/cart
 */
export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);
  await cart.populate("restaurant");

  new ApiResponse(200, "Cart fetched", buildCartPayload(cart)).send(res);
});

/**
 * POST /api/v1/cart/items
 * Adding an item from a different restaurant than the cart's current
 * one automatically clears the cart first (business rule: one
 * restaurant per cart). Identical item + identical customizations bumps
 * quantity on the existing line instead of duplicating it.
 */
export const addCartItem = asyncHandler(async (req, res) => {
  const { menuItemId, quantity = 1, selectedOptions = [] } = req.body;

  const menuItem = await MenuItem.findById(menuItemId);
  if (!menuItem || !menuItem.isAvailable) {
    // Re-checked here (validator already confirmed this) in case the
    // item was deleted/disabled between validation and this handler.
    throw ApiError.badRequest("This menu item is not available.");
  }

  const cart = await getOrCreateCart(req.user.id);

  let wasReset = false;
  if (cart.restaurant && String(cart.restaurant) !== String(menuItem.restaurant)) {
    cart.items = [];
    cart.couponCode = null;
    wasReset = true;
  }
  cart.restaurant = menuItem.restaurant;

  const { selectedOptions: resolvedOptions, unitPrice, signature } = resolveSelectedOptions(menuItem, selectedOptions);

  const existingLine = findMatchingLine(cart, menuItem._id, signature);
  if (existingLine) {
    existingLine.quantity += quantity;
  } else {
    cart.items.push({
      lineId: generateLineId(),
      menuItem: menuItem._id,
      name: menuItem.name,
      image: menuItem.image,
      unitPrice,
      quantity,
      selectedOptions: resolvedOptions,
    });
  }

  await cart.save();
  await cart.populate("restaurant");

  const message = wasReset ? "Item added. Your cart was reset because it now contains items from a different restaurant." : "Item added to cart.";

  new ApiResponse(201, message, buildCartPayload(cart)).send(res);
});

/**
 * PATCH /api/v1/cart/items/:lineId
 * Sets an existing line's quantity. Use DELETE to remove a line
 * entirely rather than sending quantity: 0.
 */
export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;

  const cart = await getOrCreateCart(req.user.id);
  const line = cart.items.find((item) => item.lineId === req.params.lineId);
  if (!line) {
    throw ApiError.notFound("Cart line not found.");
  }

  line.quantity = quantity;

  await cart.save();
  await cart.populate("restaurant");

  new ApiResponse(200, "Cart item updated", buildCartPayload(cart)).send(res);
});

/**
 * DELETE /api/v1/cart/items/:lineId
 * If this was the last line, the cart resets to empty (restaurant and
 * coupon cleared too) so the next add-to-cart isn't blocked by a stale
 * restaurant lock.
 */
export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);
  const lineIndex = cart.items.findIndex((item) => item.lineId === req.params.lineId);
  if (lineIndex === -1) {
    throw ApiError.notFound("Cart line not found.");
  }

  cart.items.splice(lineIndex, 1);
  if (cart.items.length === 0) {
    cart.restaurant = null;
    cart.couponCode = null;
  }

  await cart.save();
  await cart.populate("restaurant");

  new ApiResponse(200, "Cart item removed", buildCartPayload(cart)).send(res);
});

/**
 * DELETE /api/v1/cart
 * Clears the cart entirely (items, restaurant, coupon) without
 * deleting the document — keeps the "one cart per user" invariant
 * trivially true without extra findOrCreate races.
 */
export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);

  cart.items = [];
  cart.restaurant = null;
  cart.couponCode = null;

  await cart.save();

  new ApiResponse(200, "Cart cleared", buildCartPayload(cart)).send(res);
});

/**
 * POST /api/v1/cart/coupon
 * Coupon existence was already checked in applyCouponValidator; here we
 * check eligibility (minimum subtotal) against the cart's *current*
 * subtotal and give a clear error if it doesn't qualify, rather than
 * silently ignoring it the way GET /cart does for a stale coupon.
 */
export const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;

  const cart = await getOrCreateCart(req.user.id);
  if (cart.items.length === 0) {
    throw ApiError.badRequest("Add items to your cart before applying a coupon.");
  }
  await cart.populate("restaurant");

  const coupon = getCoupon(code);
  const baseline = computeCartTotals(cart.items, cart.restaurant, null);
  const evaluation = evaluateCoupon(coupon, baseline.subtotal, baseline.deliveryFee);

  if (!evaluation.valid) {
    throw ApiError.badRequest(evaluation.reason);
  }

  cart.couponCode = coupon.code;
  await cart.save();

  new ApiResponse(200, `Coupon "${coupon.code}" applied.`, buildCartPayload(cart)).send(res);
});

/**
 * DELETE /api/v1/cart/coupon
 */
export const removeCoupon = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);
  cart.couponCode = null;

  await cart.save();
  await cart.populate("restaurant");

  new ApiResponse(200, "Coupon removed", buildCartPayload(cart)).send(res);
});
