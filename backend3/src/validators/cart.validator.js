// src/validators/cart.validator.js
//
// express-validator chains for every cart route. Each export is an
// array of validators + the shared `validate` middleware, attached in
// cart.routes.js right after these run — same pattern as
// restaurant.validator.js / menu.validator.js. MenuItem existence/
// availability and coupon-code validity are checked here as async
// .custom() validators, so the controller can trust req.body/req.params.

import { body, param } from "express-validator";
import MenuItem from "../models/MenuItem.js";
import { getCoupon } from "../services/coupon.service.js";

export const addCartItemValidator = [
  body("menuItemId").isMongoId().withMessage("menuItemId is required and must be a valid id."),
  body("quantity").optional().isInt({ min: 1 }).withMessage("quantity must be an integer of at least 1.").toInt(),
  body("selectedOptions")
    .optional()
    .isArray()
    .withMessage("selectedOptions must be an array of option ids.")
    .custom((arr) => arr.every((id) => typeof id === "string" && id.trim().length > 0))
    .withMessage("Each selectedOptions entry must be a non-empty option id string."),
  body("menuItemId").custom(async (menuItemId) => {
    if (!menuItemId) return true; // isMongoId() above already reports a missing/invalid id
    const menuItem = await MenuItem.findById(menuItemId);
    if (!menuItem) {
      throw new Error("Menu item does not exist.");
    }
    if (!menuItem.isAvailable) {
      throw new Error("This menu item is currently unavailable.");
    }
    return true;
  }),
];

export const updateCartItemValidator = [
  param("lineId").trim().notEmpty().withMessage("lineId is required."),
  body("quantity").notEmpty().withMessage("quantity is required.").isInt({ min: 1 }).withMessage("quantity must be an integer of at least 1.").toInt(),
];

export const cartLineIdValidator = [param("lineId").trim().notEmpty().withMessage("lineId is required.")];

export const applyCouponValidator = [
  body("code").trim().notEmpty().withMessage("Coupon code is required.").isString().withMessage("Coupon code must be a string."),
  body("code").custom((code) => {
    if (!getCoupon(code)) {
      throw new Error("Invalid coupon code.");
    }
    return true;
  }),
];
