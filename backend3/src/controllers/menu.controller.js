// src/controllers/menu.controller.js
//
// Thin orchestration layer: read req, call the model (+ menu.service.js
// for filtering/grouping logic), respond via ApiResponse. Create/update/
// delete are admin-only, enforced in menu.routes.js via requireAuth +
// requireRole("admin") — this file doesn't re-check req.user.role
// itself. Restaurant/category existence and consistency are enforced in
// menu.validator.js before these handlers ever run.

import MenuItem from "../models/MenuItem.js";
import Restaurant from "../models/Restaurant.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { buildMenuItemFilter, groupItemsByCategory } from "../services/menu.service.js";

/**
 * GET /api/v1/restaurants/:restaurantId/menu
 * Public. Returns the restaurant's menu grouped by category, matching
 * the existing frontend's expected shape. Always excludes unavailable
 * items — this is a customer-facing endpoint (business rule: "Unavailable
 * items should not appear in customer responses").
 */
export const getMenuByRestaurant = asyncHandler(async (req, res) => {
  const { restaurantId } = req.params;

  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    throw ApiError.notFound("Restaurant not found.");
  }

  const filter = buildMenuItemFilter(restaurantId, req.query);

  const items = await MenuItem.find(filter).populate("category", "name image sortOrder").sort({ name: 1 });

  const categories = groupItemsByCategory(items);

  new ApiResponse(200, "Menu fetched", { restaurantId, categories }).send(res);
});

/**
 * GET /api/v1/menu-items/:id
 * Public. Not restricted to available-only — this is the single-item
 * lookup used for admin edit screens as well as any customer deep link,
 * so it returns the item regardless of `isAvailable`.
 */
export const getMenuItemById = asyncHandler(async (req, res) => {
  const menuItem = await MenuItem.findById(req.params.id).populate("restaurant", "name").populate("category", "name");

  if (!menuItem) {
    throw ApiError.notFound("Menu item not found.");
  }

  new ApiResponse(200, "Menu item fetched", { menuItem }).send(res);
});

/**
 * POST /api/v1/menu-items
 * Admin only. restaurant/category existence and consistency are
 * already verified by createMenuItemValidator.
 */
export const createMenuItem = asyncHandler(async (req, res) => {
  const menuItem = await MenuItem.create(req.body);

  new ApiResponse(201, "Menu item created", { menuItem }).send(res);
});

/**
 * PATCH /api/v1/menu-items/:id
 * Admin only. Partial update — only fields present in req.body change.
 * restaurant/category consistency (if either is being changed) is
 * already verified by updateMenuItemValidator.
 */
export const updateMenuItem = asyncHandler(async (req, res) => {
  const menuItem = await MenuItem.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true, context: "query" },
  );

  if (!menuItem) {
    throw ApiError.notFound("Menu item not found.");
  }

  new ApiResponse(200, "Menu item updated", { menuItem }).send(res);
});

/**
 * DELETE /api/v1/menu-items/:id
 * Admin only. Hard delete — no soft-delete/archival exists at this
 * step; use `isAvailable: false` via PATCH instead if the intent is to
 * hide an item without losing its record.
 */
export const deleteMenuItem = asyncHandler(async (req, res) => {
  const menuItem = await MenuItem.findByIdAndDelete(req.params.id);

  if (!menuItem) {
    throw ApiError.notFound("Menu item not found.");
  }

  new ApiResponse(200, "Menu item deleted", { menuItem }).send(res);
});
