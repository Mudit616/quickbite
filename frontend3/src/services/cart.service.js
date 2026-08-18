// src/services/cart.service.js
//
// Thin wrapper around the backend's /cart endpoints (cart.routes.js).
// Every route requires auth and operates on the caller's own cart
// (no cart id in any URL) — api.js attaches the bearer token
// automatically. Every response here has the same shape:
//   { cart: { id, restaurant, items, couponCode, updatedAt }, subtotal,
//     deliveryFee, discount, total, ... } (exact totals fields come
//   from cart.service.js's computeCartTotals on the backend).

import api from "./api";

/** GET /cart — creates an empty cart on first use. */
export async function getCart() {
  const res = await api.get("/cart");
  return res.data;
}

/**
 * POST /cart/items
 * Adding an item from a different restaurant than the cart's current
 * one clears the cart first (one-restaurant-per-cart rule) — the
 * backend reports this via `message`, callers can surface it as a toast.
 */
export async function addCartItem({ menuItemId, quantity = 1, selectedOptions = [] }) {
  const res = await api.post("/cart/items", { menuItemId, quantity, selectedOptions });
  return { ...res.data, message: res.message };
}

/** PATCH /cart/items/:lineId — sets an existing line's quantity. */
export async function updateCartItem(lineId, quantity) {
  const res = await api.patch(`/cart/items/${lineId}`, { quantity });
  return res.data;
}

/** DELETE /cart/items/:lineId */
export async function removeCartItem(lineId) {
  const res = await api.delete(`/cart/items/${lineId}`);
  return res.data;
}

/** DELETE /cart — clears items, restaurant, and coupon. */
export async function clearCart() {
  const res = await api.delete("/cart");
  return res.data;
}

/** POST /cart/coupon */
export async function applyCoupon(code) {
  const res = await api.post("/cart/coupon", { code });
  return { ...res.data, message: res.message };
}

/** DELETE /cart/coupon */
export async function removeCoupon() {
  const res = await api.delete("/cart/coupon");
  return res.data;
}
