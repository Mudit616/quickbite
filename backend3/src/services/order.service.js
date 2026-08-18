// src/services/order.service.js
//
// All order business logic lives here — order.controller.js stays thin
// and just calls these. Covers: unique order-number generation,
// building the restaurant/address snapshots stored on the order, ETA
// calculation, placing an order from the caller's current cart, and
// validating status transitions before they're persisted.

import crypto from "crypto";
import Order, { ORDER_STATUSES, PAYMENT_METHODS } from "../models/Order.js";
import Restaurant from "../models/Restaurant.js";
import ApiError from "../utils/ApiError.js";
import { computeCartTotals } from "./cart.service.js";

// A flat, minutes-added-to-restaurant's-base-delivery-time estimate.
// No live traffic/prep-queue data exists in this app, so this is a
// simple, deterministic placeholder rather than a real routing call.
const ETA_BUFFER_MINUTES = 10;

/**
 * Generates an order number in the QB-XXXXX format the spec asks for.
 * XXXXX is 5 random uppercase alphanumeric characters — collisions are
 * astronomically unlikely, but placeOrderFromCart still retries once on
 * a duplicate-key error just in case (see below).
 */
export function generateOrderNumber() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I ambiguity
  let suffix = "";
  const bytes = crypto.randomBytes(5);
  for (let i = 0; i < 5; i += 1) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `QB-${suffix}`;
}

/** Builds the frozen restaurant snapshot stored on the order. */
export function buildRestaurantSnapshot(restaurant) {
  return {
    name: restaurant.name,
    image: restaurant.image || "",
    cuisines: restaurant.cuisines || [],
  };
}

/** Builds the frozen address snapshot stored on the order. */
export function buildAddressSnapshot(address) {
  const line2 = address.line2 ? `, ${address.line2}` : "";
  const fullAddress = `${address.line1}${line2}, ${address.city}, ${address.state} ${address.pincode}`;
  return {
    label: address.label,
    fullAddress,
    phone: address.phone,
  };
}

/** Simple, deterministic ETA estimate: restaurant's base delivery time + a fixed buffer. */
export function calculateEtaMinutes(restaurant) {
  return (restaurant.deliveryTime || 0) + ETA_BUFFER_MINUTES;
}

/**
 * Places an order from the given cart on behalf of `user`, using the
 * given saved address (already confirmed to belong to the user by the
 * caller) and payment method. Performs every business rule from the
 * spec:
 *   - cart must not be empty (caller already checked, re-checked here)
 *   - copies items/restaurant/address/pricing/coupon as frozen snapshots
 *   - calculates ETA
 *   - bumps the restaurant's popularity counter
 *   - clears the cart
 *
 * Returns the created Order document. Throws ApiError on any violation.
 *
 * `payment` (optional) lets a verified Razorpay payment attach its
 * result to the order being created in the same call, instead of a
 * separate update — see order.controller.js#verifyRazorpayPayment.
 * Every existing caller (the plain cod/card/upi POST /orders route)
 * omits it, so `paymentStatus` stays at the schema default ("pending")
 * exactly as before this option existed.
 */
export async function placeOrderFromCart(
  { user, cart, address, paymentMethod },
  { instructions = "", payment = null } = {},
) {
  if (!cart || cart.items.length === 0) {
    throw ApiError.badRequest("Your cart is empty.");
  }
  if (!cart.restaurant) {
    throw ApiError.badRequest("Your cart has no associated restaurant.");
  }

  const restaurant = await Restaurant.findById(cart.restaurant);
  if (!restaurant || !restaurant.isActive) {
    throw ApiError.badRequest("This restaurant is currently unavailable.");
  }

  const totals = computeCartTotals(cart.items, restaurant, cart.couponCode);

  const orderItems = cart.items.map((line) => ({
    menuItem: line.menuItem,
    name: line.name,
    image: line.image,
    unitPrice: line.unitPrice,
    quantity: line.quantity,
    selectedOptions: line.selectedOptions,
  }));

  const payload = {
    user: user._id,
    restaurant: restaurant._id,
    restaurantSnapshot: buildRestaurantSnapshot(restaurant),
    items: orderItems,
    address: buildAddressSnapshot(address),
    paymentMethod,
    instructions,
    promoCode: totals.couponApplied ? cart.couponCode : null,
    subtotal: totals.subtotal,
    deliveryFee: totals.deliveryFee,
    taxes: totals.taxes,
    discount: totals.discount,
    grandTotal: totals.grandTotal,
    etaMinutes: calculateEtaMinutes(restaurant),
    status: "placed",
    timeline: [{ status: "placed", at: new Date() }],
  };

  if (payment) {
    payload.paymentStatus = payment.paymentStatus;
    payload.razorpayOrderId = payment.razorpayOrderId;
    payload.razorpayPaymentId = payment.razorpayPaymentId;
    payload.razorpaySignature = payment.razorpaySignature;
  }

  // Order numbers are random; a collision is essentially impossible but
  // cheap to guard against with a single retry rather than letting a
  // 1-in-billions clash surface as a raw 500.
  let order;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      order = await Order.create({ ...payload, orderNumber: generateOrderNumber() });
      break;
    } catch (err) {
      const isDuplicateOrderNumber = err?.code === 11000 && err?.keyPattern?.orderNumber;
      if (!isDuplicateOrderNumber || attempt === 1) throw err;
    }
  }

  restaurant.popularity = (restaurant.popularity || 0) + 1;
  await restaurant.save();

  cart.items = [];
  cart.restaurant = null;
  cart.couponCode = null;
  await cart.save();

  return order;
}

// ---------------------------------------------------------------------
// Status transitions
// ---------------------------------------------------------------------

// Forward-only progression an order normally follows.
const STATUS_FLOW = ["placed", "confirmed", "preparing", "out_for_delivery", "delivered"];

// Statuses a user (not admin) is allowed to cancel from — once
// preparation has started, it's too late for a self-service cancel.
const USER_CANCELLABLE_STATUSES = ["placed", "confirmed"];

/**
 * Whether an admin status update from `current` to `next` is allowed:
 * either the next step in STATUS_FLOW, or "cancelled" from any
 * non-terminal state. Terminal states (delivered, cancelled) accept no
 * further transitions.
 */
export function canTransitionStatus(current, next) {
  if (!ORDER_STATUSES.includes(next)) return false;
  if (current === "delivered" || current === "cancelled") return false;

  if (next === "cancelled") return true;

  const currentIndex = STATUS_FLOW.indexOf(current);
  const nextIndex = STATUS_FLOW.indexOf(next);
  if (currentIndex === -1 || nextIndex === -1) return false;

  return nextIndex === currentIndex + 1;
}

/** Whether the given order can still be self-service cancelled by its owner. */
export function isUserCancellable(order) {
  return USER_CANCELLABLE_STATUSES.includes(order.status);
}

/** Appends a timeline entry and updates `status` in one place, so every status change is recorded consistently. */
export function applyStatusChange(order, nextStatus) {
  order.status = nextStatus;
  order.timeline.push({ status: nextStatus, at: new Date() });
}

export { ORDER_STATUSES, PAYMENT_METHODS };
