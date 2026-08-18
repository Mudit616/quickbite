// src/validators/order.validator.js
//
// express-validator chains for every order route. Each export is an
// array of validators + the shared `validate` middleware, attached in
// order.routes.js right after these run — same pattern as
// cart.validator.js. Address ownership is checked here as a custom
// validator using req.user (already set by requireAuth, which runs
// before these in the route chain), so the controller can trust
// req.body/req.params.

import { body, param } from "express-validator";
import { PAYMENT_METHODS } from "../models/Order.js";

export const createOrderValidator = [
  body("addressId").isMongoId().withMessage("addressId is required and must be a valid id."),
  body("addressId").custom((value, { req }) => {
    if (!req.user) return true; // requireAuth already guarantees this, defensive only
    const exists = req.user.addresses.id(value);
    if (!exists) {
      throw new Error("Address not found for this user.");
    }
    return true;
  }),
  body("paymentMethod")
    .notEmpty()
    .withMessage("paymentMethod is required.")
    .isIn(PAYMENT_METHODS)
    .withMessage(`paymentMethod must be one of: ${PAYMENT_METHODS.join(", ")}.`),
  body("instructions").optional({ checkFalsy: true }).isString().withMessage("instructions must be a string.").isLength({ max: 300 }).withMessage("instructions must be at most 300 characters.").trim(),
];

export const orderIdValidator = [param("id").isMongoId().withMessage("A valid order id is required.")];

export const verifyRazorpayPaymentValidator = [
  body("razorpayOrderId").notEmpty().withMessage("razorpayOrderId is required."),
  body("razorpayPaymentId").notEmpty().withMessage("razorpayPaymentId is required."),
  body("razorpaySignature").notEmpty().withMessage("razorpaySignature is required."),
  body("addressId").isMongoId().withMessage("addressId is required and must be a valid id."),
  body("addressId").custom((value, { req }) => {
    if (!req.user) return true; // requireAuth already guarantees this, defensive only
    const exists = req.user.addresses.id(value);
    if (!exists) {
      throw new Error("Address not found for this user.");
    }
    return true;
  }),
  body("instructions").optional({ checkFalsy: true }).isString().withMessage("instructions must be a string.").isLength({ max: 300 }).withMessage("instructions must be at most 300 characters.").trim(),
];

export const updateOrderStatusValidator = [
  param("id").isMongoId().withMessage("A valid order id is required."),
  body("status")
    .notEmpty()
    .withMessage("status is required.")
    .isIn(["confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"])
    .withMessage("status must be one of: confirmed, preparing, out_for_delivery, delivered, cancelled."),
];
