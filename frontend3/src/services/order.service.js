// src/services/order.service.js
//
// Thin wrapper around the backend's /orders endpoints (order.routes.js).
// Every route requires auth; status updates additionally require the
// admin role (backend-enforced).

import api from "./api";

/**
 * POST /orders
 * Places an order from the caller's current cart. `addressId` must
 * belong to the caller.
 * @returns {Promise<object>} the created order
 */
export async function createOrder({ addressId, paymentMethod, instructions = "" }) {
  const res = await api.post("/orders", { addressId, paymentMethod, instructions });
  return res.data.order;
}

/**
 * GET /orders
 * Regular users see only their own orders; admins may pass
 * ?status=/&userId= to filter across everyone's.
 * @returns {Promise<{ orders: object[], meta: { page, limit, total, totalPages } }>}
 */
export async function listOrders(params = {}) {
  const res = await api.get("/orders", { params });
  return { orders: res.data.orders, meta: res.meta };
}

/**
 * GET /orders/:id
 * @returns {Promise<object>}
 */
export async function getOrder(id) {
  const res = await api.get(`/orders/${id}`);
  return res.data.order;
}

/**
 * POST /orders/razorpay/order
 * Creates a Razorpay order sized to the caller's current cart (amount
 * is computed server-side — nothing about price is sent from here).
 * @returns {Promise<{ razorpayOrderId: string, amount: number, currency: string, keyId: string }>}
 */
export async function createRazorpayOrder() {
  const res = await api.post("/orders/razorpay/order");
  return res.data;
}

/**
 * POST /orders/razorpay/verify
 * Sends a completed Razorpay Checkout response to the backend for
 * signature verification; only on success does the backend place the
 * actual QuickBite order.
 * @returns {Promise<object>} the created (or already-recorded) order
 */
export async function verifyRazorpayPayment({ razorpayOrderId, razorpayPaymentId, razorpaySignature, addressId, instructions = "" }) {
  const res = await api.post("/orders/razorpay/verify", {
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    addressId,
    instructions,
  });
  return res.data.order;
}

/**
 * PATCH /orders/:id/cancel
 * Only while the order is still "placed" or "confirmed".
 * @returns {Promise<object>} the updated order
 */
export async function cancelOrder(id) {
  const res = await api.patch(`/orders/${id}/cancel`);
  return res.data.order;
}

/**
 * PATCH /orders/:id/status — admin only.
 * @returns {Promise<object>} the updated order
 */
export async function updateOrderStatus(id, status) {
  const res = await api.patch(`/orders/${id}/status`, { status });
  return res.data.order;
}
