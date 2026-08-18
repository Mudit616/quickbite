// src/validators/auth.validator.js
//
// express-validator chains for every auth route. Each export is an
// array of validators + the shared `validate` middleware is attached in
// auth.routes.js, right after these run.

import { body } from "express-validator";

// Shared rule: min 8 chars, at least one letter and one number —
// matches the architecture doc's register/reset-password spec and
// what PasswordStrengthMeter implies on the frontend.
const passwordRule = body("password")
  .isString()
  .withMessage("Password is required.")
  .isLength({ min: 8 })
  .withMessage("Password must be at least 8 characters.")
  .matches(/(?=.*[A-Za-z])(?=.*\d)/)
  .withMessage("Password must contain at least one letter and one number.");

export const registerValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required.")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters."),
  body("email").trim().notEmpty().withMessage("Email is required.").isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
  passwordRule,
];

export const loginValidator = [
  body("email").trim().notEmpty().withMessage("Email is required.").isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required."),
];

export const forgotPasswordValidator = [
  body("email").trim().notEmpty().withMessage("Email is required.").isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
];

export const resetPasswordValidator = [
  body("token").trim().notEmpty().withMessage("Reset token is required."),
  passwordRule,
];
