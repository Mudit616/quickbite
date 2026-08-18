// src/validators/menu.validator.js
//
// express-validator chains for every menu route. Each export is an
// array of validators + the shared `validate` middleware, attached in
// menu.routes.js right after these run — same pattern as
// restaurant.validator.js. Existence/consistency checks (restaurant
// exists, category exists, category belongs to that restaurant or is
// global) are done here as async .custom() validators, so the
// controller can trust req.body/req.params completely.

import { body, param, query } from "express-validator";
import mongoose from "mongoose";
import Restaurant from "../models/Restaurant.js";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

/**
 * Shared check: given a restaurant id and a category id (both already
 * confirmed to be well-formed ObjectIds by earlier chain steps), make
 * sure both documents exist and, if the category is restaurant-scoped,
 * that it belongs to this exact restaurant. Global categories are
 * valid for any restaurant.
 */
async function assertRestaurantAndCategoryConsistent(restaurantId, categoryId) {
  const [restaurant, category] = await Promise.all([Restaurant.findById(restaurantId), Category.findById(categoryId)]);

  if (!restaurant) {
    throw new Error("restaurant does not exist.");
  }
  if (!category) {
    throw new Error("category does not exist.");
  }
  if (category.scope === "restaurant" && String(category.restaurant) !== String(restaurantId)) {
    throw new Error("category does not belong to this restaurant.");
  }
}

// ---------------------------------------------------------------------
// Customization validation (shared by create + update)
// ---------------------------------------------------------------------
const customizationsRule = body("customizations")
  .optional()
  .isArray()
  .withMessage("customizations must be an array.")
  .custom((customizations) => {
    for (const c of customizations) {
      if (typeof c !== "object" || c === null) throw new Error("Each customization must be an object.");
      if (typeof c.id !== "string" || !c.id.trim()) throw new Error("Each customization requires a non-empty id.");
      if (typeof c.label !== "string" || !c.label.trim()) throw new Error("Each customization requires a non-empty label.");
      if (!["single", "multiple"].includes(c.type)) throw new Error('Each customization type must be "single" or "multiple".');
      if (c.required !== undefined && typeof c.required !== "boolean") throw new Error("customization.required must be a boolean.");
      if (!Array.isArray(c.options) || c.options.length === 0) throw new Error("Each customization needs at least one option.");
      for (const o of c.options) {
        if (typeof o !== "object" || o === null) throw new Error("Each customization option must be an object.");
        if (typeof o.id !== "string" || !o.id.trim()) throw new Error("Each option requires a non-empty id.");
        if (typeof o.label !== "string" || !o.label.trim()) throw new Error("Each option requires a non-empty label.");
        if (typeof o.price !== "number" || Number.isNaN(o.price) || o.price < 0) throw new Error("Each option price must be a non-negative number.");
      }
    }
    return true;
  });

// ---------------------------------------------------------------------
// Route validators
// ---------------------------------------------------------------------

export const listMenuByRestaurantValidator = [
  param("restaurantId").isMongoId().withMessage("Invalid restaurant id."),
  query("search").optional().isString().trim().isLength({ max: 100 }).withMessage("Search term is too long."),
  query("category").optional().isMongoId().withMessage("Invalid category id."),
  query("veg").optional().isBoolean().withMessage("veg must be true or false.").toBoolean(),
  query("bestSeller").optional().isBoolean().withMessage("bestSeller must be true or false.").toBoolean(),
];

export const menuItemIdValidator = [param("id").isMongoId().withMessage("Invalid menu item id.")];

export const createMenuItemValidator = [
  body("restaurant").isMongoId().withMessage("restaurant is required and must be a valid id."),
  body("category").isMongoId().withMessage("category is required and must be a valid id."),
  body("name").trim().notEmpty().withMessage("Menu item name is required.").isLength({ min: 2, max: 100 }).withMessage("Name must be between 2 and 100 characters."),
  body("description").optional({ checkFalsy: true }).isString().isLength({ max: 500 }).withMessage("Description must be at most 500 characters."),
  body("image").optional({ checkFalsy: true }).isString().withMessage("Image must be a URL string.").trim(),
  body("basePrice").notEmpty().withMessage("basePrice is required.").isFloat({ min: 0 }).withMessage("basePrice must be a non-negative number."),
  body("calories").optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage("Calories must be a non-negative number."),
  body("prepTime").optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage("Prep time must be a non-negative number."),
  body("veg").optional().isBoolean().withMessage("veg must be true or false.").toBoolean(),
  body("isBestSellerEligible").optional().isBoolean().withMessage("isBestSellerEligible must be true or false.").toBoolean(),
  body("isAvailable").optional().isBoolean().withMessage("isAvailable must be true or false.").toBoolean(),
  customizationsRule,
  body().custom(async (_value, { req }) => {
    // Only well-formed ids reach here — the two isMongoId() chains above
    // run first and validate.middleware.js short-circuits before this
    // if they failed.
    if (isValidObjectId(req.body.restaurant) && isValidObjectId(req.body.category)) {
      await assertRestaurantAndCategoryConsistent(req.body.restaurant, req.body.category);
    }
    return true;
  }),
];

export const updateMenuItemValidator = [
  param("id").isMongoId().withMessage("Invalid menu item id."),
  body("restaurant").optional().isMongoId().withMessage("restaurant must be a valid id."),
  body("category").optional().isMongoId().withMessage("category must be a valid id."),
  body("name").optional().trim().notEmpty().withMessage("Menu item name cannot be empty.").isLength({ min: 2, max: 100 }).withMessage("Name must be between 2 and 100 characters."),
  body("description").optional({ checkFalsy: true }).isString().isLength({ max: 500 }).withMessage("Description must be at most 500 characters."),
  body("image").optional({ checkFalsy: true }).isString().withMessage("Image must be a URL string.").trim(),
  body("basePrice").optional().isFloat({ min: 0 }).withMessage("basePrice must be a non-negative number."),
  body("calories").optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage("Calories must be a non-negative number."),
  body("prepTime").optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage("Prep time must be a non-negative number."),
  body("veg").optional().isBoolean().withMessage("veg must be true or false.").toBoolean(),
  body("isBestSellerEligible").optional().isBoolean().withMessage("isBestSellerEligible must be true or false.").toBoolean(),
  body("isAvailable").optional().isBoolean().withMessage("isAvailable must be true or false.").toBoolean(),
  customizationsRule,
  body().custom(async (_value, { req }) => {
    // A PATCH may only send one of restaurant/category (or neither).
    // Resolve the effective pair — new value if provided, otherwise
    // whatever's already on the document — before checking consistency.
    if (req.body.restaurant === undefined && req.body.category === undefined) {
      return true;
    }
    if (req.body.restaurant !== undefined && !isValidObjectId(req.body.restaurant)) return true; // isMongoId() above already reports this
    if (req.body.category !== undefined && !isValidObjectId(req.body.category)) return true;

    const existing = await MenuItem.findById(req.params.id);
    if (!existing) {
      // menuItemIdValidator-style existence check for the update path —
      // controller would 404 anyway, but surfacing it here keeps the
      // consistency check from running against a non-existent item.
      return true;
    }

    const effectiveRestaurantId = req.body.restaurant !== undefined ? req.body.restaurant : String(existing.restaurant);
    const effectiveCategoryId = req.body.category !== undefined ? req.body.category : String(existing.category);

    await assertRestaurantAndCategoryConsistent(effectiveRestaurantId, effectiveCategoryId);
    return true;
  }),
];
