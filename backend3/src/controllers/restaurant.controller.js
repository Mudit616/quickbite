// src/controllers/restaurant.controller.js
//
// Thin orchestration layer: read req, call the model (+ restaurant.service.js
// for search/filter/sort/pagination logic), respond via ApiResponse.
// Create/update/delete are admin-only, enforced in restaurant.routes.js
// via requireAuth + requireRole("admin") — this file doesn't re-check
// req.user.role itself.

import Restaurant from "../models/Restaurant.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { buildRestaurantFilter, resolveRestaurantSort, resolvePagination } from "../services/restaurant.service.js";

/**
 * GET /api/v1/restaurants
 * Public. Supports ?search=, filters (rating, veg, cuisines,
 * maxDeliveryTime, minPrice, maxPrice), ?sort=, and ?page=/&limit=.
 */
export const listRestaurants = asyncHandler(async (req, res) => {
  const filter = buildRestaurantFilter(req.query);
  const sort = resolveRestaurantSort(req.query.sort);
  const { page, limit, skip } = resolvePagination(req.query);

  const [restaurants, total] = await Promise.all([
    Restaurant.find(filter).sort(sort).skip(skip).limit(limit),
    Restaurant.countDocuments(filter),
  ]);

  const meta = {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };

  new ApiResponse(200, "Restaurants fetched", { restaurants }, meta).send(res);
});

/**
 * GET /api/v1/restaurants/:id
 * Public.
 */
export const getRestaurantById = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) {
    throw ApiError.notFound("Restaurant not found.");
  }

  new ApiResponse(200, "Restaurant fetched", { restaurant }).send(res);
});

/**
 * POST /api/v1/restaurants
 * Admin only. Defaults `owner` to the authenticated admin's own id when
 * not explicitly supplied, so an admin can spin up a restaurant record
 * without first knowing another user's id.
 */
export const createRestaurant = asyncHandler(async (req, res) => {
  const owner = req.body.owner || req.user.id;

  const restaurant = await Restaurant.create({ ...req.body, owner });

  new ApiResponse(201, "Restaurant created", { restaurant }).send(res);
});

/**
 * PATCH /api/v1/restaurants/:id
 * Admin only. Partial update — only fields present in req.body change.
 */
export const updateRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true, context: "query" },
  );

  if (!restaurant) {
    throw ApiError.notFound("Restaurant not found.");
  }

  new ApiResponse(200, "Restaurant updated", { restaurant }).send(res);
});

/**
 * DELETE /api/v1/restaurants/:id
 * Admin only. Hard delete — no soft-delete/archival exists at this
 * step; use `isActive: false` via PATCH instead if the intent is to
 * hide a restaurant without losing its record.
 */
export const deleteRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findByIdAndDelete(req.params.id);

  if (!restaurant) {
    throw ApiError.notFound("Restaurant not found.");
  }

  new ApiResponse(200, "Restaurant deleted", { restaurant }).send(res);
});
