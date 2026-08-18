// src/services/restaurant.service.js
//
// Thin wrapper around the backend's /restaurants endpoints
// (restaurant.routes.js). List/detail are public; create/update/delete
// are admin-only (backend enforces this via requireRole("admin") — this
// file doesn't attempt its own role check, it just calls the endpoint).

import api from "./api";

/**
 * GET /restaurants
 * Supports the same query params as listRestaurantsValidator: search,
 * rating, veg, cuisines (comma-separated string), maxDeliveryTime,
 * minPrice, maxPrice, sort ("popularity" | "rating" | "deliveryTime" |
 * "priceLowHigh" | "priceHighLow"), page, limit.
 * @returns {Promise<{ restaurants: object[], meta: { page, limit, total, totalPages } }>}
 */
export async function listRestaurants(params = {}) {
  const res = await api.get("/restaurants", { params });
  return { restaurants: res.data.restaurants, meta: res.meta };
}

/**
 * GET /restaurants/:id
 * @returns {Promise<object>}
 */
export async function getRestaurantById(id) {
  const res = await api.get(`/restaurants/${id}`);
  return res.data.restaurant;
}

/**
 * POST /restaurants — admin only.
 * @returns {Promise<object>} the created restaurant
 */
export async function createRestaurant(payload) {
  const res = await api.post("/restaurants", payload);
  return res.data.restaurant;
}

/**
 * PATCH /restaurants/:id — admin only. Partial update.
 * @returns {Promise<object>} the updated restaurant
 */
export async function updateRestaurant(id, payload) {
  const res = await api.patch(`/restaurants/${id}`, payload);
  return res.data.restaurant;
}

/**
 * DELETE /restaurants/:id — admin only.
 */
export async function deleteRestaurant(id) {
  await api.delete(`/restaurants/${id}`);
}
