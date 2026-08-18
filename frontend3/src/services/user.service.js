// src/services/user.service.js
//
// Thin wrapper around the backend's user-scoped endpoints: the current
// user (GET /auth/me — there is no separate /users/me in this backend)
// and the embedded-address module mounted at /users/me/addresses
// (address.routes.js). Every route here requires auth; api.js attaches
// the bearer token automatically.

import api from "./api";

/**
 * GET /auth/me
 * Re-exported here (in addition to auth.service.js) because fetching
 * "the current user" is conceptually a user-profile concern, not an
 * auth-flow concern — kept in both for whichever call site reads more
 * naturally.
 * @returns {Promise<object>} the current user
 */
export async function getCurrentUser() {
  const res = await api.get("/auth/me");
  return res.data.user;
}

/**
 * GET /users/me/addresses
 * @returns {Promise<object[]>}
 */
export async function getAddresses() {
  const res = await api.get("/users/me/addresses");
  return res.data.addresses;
}

/**
 * POST /users/me/addresses
 * Expects the external contract: { label, fullName, phone, addressLine1,
 * addressLine2?, landmark?, city, state, postalCode, country?, latitude?,
 * longitude?, isDefault? }
 * @returns {Promise<object>} the created address
 */
export async function createAddress(payload) {
  const res = await api.post("/users/me/addresses", payload);
  return res.data.address;
}

/**
 * PATCH /users/me/addresses/:addressId
 * @returns {Promise<object>} the updated address
 */
export async function updateAddress(addressId, payload) {
  const res = await api.patch(`/users/me/addresses/${addressId}`, payload);
  return res.data.address;
}

/**
 * DELETE /users/me/addresses/:addressId
 */
export async function deleteAddress(addressId) {
  await api.delete(`/users/me/addresses/${addressId}`);
}
