// src/validators/restaurant.validator.js
//
// express-validator chains for every restaurant route. Each export is
// an array of validators + the shared `validate` middleware, attached
// in restaurant.routes.js right after these run — same pattern as
// auth.validator.js.

import { body, param, query } from "express-validator";

const CUISINE_MAX_LEN = 30;

// ---------------------------------------------------------------------
// Shared field rules (reused across create/update)
// ---------------------------------------------------------------------

const nameRule = body("name")
  .trim()
  .notEmpty()
  .withMessage("Restaurant name is required.")
  .isLength({ min: 2, max: 100 })
  .withMessage("Name must be between 2 and 100 characters.");

const cuisinesRule = body("cuisines")
  .optional()
  .isArray()
  .withMessage("Cuisines must be an array of strings.")
  .custom((arr) => arr.every((c) => typeof c === "string" && c.trim().length > 0 && c.length <= CUISINE_MAX_LEN))
  .withMessage(`Each cuisine must be a non-empty string up to ${CUISINE_MAX_LEN} characters.`);

const imageRule = body("image").optional({ checkFalsy: true }).isString().withMessage("Image must be a URL string.").trim();

const deliveryTimeRule = body("deliveryTime")
  .notEmpty()
  .withMessage("Delivery time is required.")
  .isFloat({ min: 0 })
  .withMessage("Delivery time must be a non-negative number.");

const deliveryFeeRule = body("deliveryFee").optional().isFloat({ min: 0 }).withMessage("Delivery fee must be a non-negative number.");

const priceForTwoRule = body("priceForTwo")
  .notEmpty()
  .withMessage("Price for two is required.")
  .isFloat({ min: 0 })
  .withMessage("Price for two must be a non-negative number.");

const popularityRule = body("popularity").optional().isFloat({ min: 0 }).withMessage("Popularity must be a non-negative number.");

const vegRule = body("veg").optional().isBoolean().withMessage("veg must be true or false.").toBoolean();

const offerRule = body("offer").optional({ checkFalsy: true }).isString().withMessage("Offer must be a string.").trim();

const addressRule = body("address").trim().notEmpty().withMessage("Address is required.").isLength({ max: 200 }).withMessage("Address must be at most 200 characters.");

const ownerRule = body("owner").optional().isMongoId().withMessage("owner must be a valid user id.");

const isActiveRule = body("isActive").optional().isBoolean().withMessage("isActive must be true or false.").toBoolean();

const ratingRule = body("rating").optional().isFloat({ min: 0, max: 5 }).withMessage("Rating must be between 0 and 5.");

const ratingCountRule = body("ratingCount").optional().isInt({ min: 0 }).withMessage("ratingCount must be a non-negative integer.");

// ---------------------------------------------------------------------
// Route validators
// ---------------------------------------------------------------------

export const createRestaurantValidator = [
  nameRule,
  cuisinesRule,
  imageRule,
  ratingRule,
  ratingCountRule,
  deliveryTimeRule,
  deliveryFeeRule,
  priceForTwoRule,
  popularityRule,
  vegRule,
  offerRule,
  addressRule,
  ownerRule,
  isActiveRule,
];

export const updateRestaurantValidator = [
  param("id").isMongoId().withMessage("Invalid restaurant id."),
  nameRule.optional(),
  cuisinesRule,
  imageRule,
  ratingRule,
  ratingCountRule,
  body("deliveryTime").optional().isFloat({ min: 0 }).withMessage("Delivery time must be a non-negative number."),
  deliveryFeeRule,
  body("priceForTwo").optional().isFloat({ min: 0 }).withMessage("Price for two must be a non-negative number."),
  popularityRule,
  vegRule,
  offerRule,
  body("address").optional().trim().notEmpty().withMessage("Address cannot be empty.").isLength({ max: 200 }).withMessage("Address must be at most 200 characters."),
  ownerRule,
  isActiveRule,
];

export const restaurantIdValidator = [param("id").isMongoId().withMessage("Invalid restaurant id.")];

export const listRestaurantsValidator = [
  query("search").optional().isString().trim().isLength({ max: 100 }).withMessage("Search term is too long."),
  query("location").optional().isString().trim().isLength({ max: 100 }).withMessage("Location term is too long."),
  query("rating").optional().isFloat({ min: 0, max: 5 }).withMessage("rating must be between 0 and 5."),
  query("veg").optional().isBoolean().withMessage("veg must be true or false.").toBoolean(),
  query("cuisines").optional().isString().withMessage("cuisines must be a comma-separated string."),
  query("maxDeliveryTime").optional().isFloat({ min: 0 }).withMessage("maxDeliveryTime must be a non-negative number."),
  query("minPrice").optional().isFloat({ min: 0 }).withMessage("minPrice must be a non-negative number."),
  query("maxPrice").optional().isFloat({ min: 0 }).withMessage("maxPrice must be a non-negative number."),
  query("sort")
    .optional()
    .isIn(["popularity", "rating", "deliveryTime", "priceLowHigh", "priceHighLow"])
    .withMessage("sort must be one of: popularity, rating, deliveryTime, priceLowHigh, priceHighLow."),
  query("page").optional().isInt({ min: 1 }).withMessage("page must be a positive integer."),
  query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("limit must be an integer between 1 and 50."),
];
