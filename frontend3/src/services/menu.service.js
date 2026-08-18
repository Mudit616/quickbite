// src/services/menu.service.js
//
// Thin wrapper around the backend's menu endpoints (menu.routes.js),
// which live under two prefixes: the nested per-restaurant listing and
// the top-level /menu-items resource. List/detail are public;
// create/update/delete are admin-only (backend-enforced).

import api from "./api";

/**
 * GET /restaurants/:restaurantId/menu
 * Returns the menu grouped by category; unavailable items are already
 * excluded server-side.
 * @returns {Promise<{ restaurantId: string, categories: object[] }>}
 */
export async function getMenuByRestaurant(restaurantId, params = {}) {
  const res = await api.get(`/restaurants/${restaurantId}/menu`, { params });
  return res.data;
}

/**
 * GET /menu-items/:id
 * Not restricted to available-only.
 * @returns {Promise<object>}
 */
export async function getMenuItemById(id) {
  const res = await api.get(`/menu-items/${id}`);
  return res.data.menuItem;
}

/**
 * POST /menu-items — admin only.
 * @returns {Promise<object>} the created menu item
 */
export async function createMenuItem(payload) {
  const res = await api.post("/menu-items", payload);
  return res.data.menuItem;
}

/**
 * PATCH /menu-items/:id — admin only. Partial update.
 * @returns {Promise<object>} the updated menu item
 */
export async function updateMenuItem(id, payload) {
  const res = await api.patch(`/menu-items/${id}`, payload);
  return res.data.menuItem;
}

/**
 * DELETE /menu-items/:id — admin only.
 */
export async function deleteMenuItem(id) {
  await api.delete(`/menu-items/${id}`);
}
