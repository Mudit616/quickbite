// src/validators/address.validator.js
//
// express-validator chains for every address route. Each export is an
// array of validators + the shared `validate` middleware, attached in
// address.routes.js right after these run — same pattern as
// cart.validator.js / restaurant.validator.js.

import { body, param } from "express-validator";
import { ADDRESS_LABELS, normalizePhone } from "../services/address.service.js";

// India-specific mobile number: exactly 10 digits, no letters, no +91/
// leading-zero/spacing — normalizePhone() (address.service.js) strips
// a leading +91/91/0 before this ever runs, so this only has to check
// the normalized 10-digit form. Every address route (create + update)
// runs its phone through that same normalizer first, so what's stored
// is always exactly 10 digits.
const PHONE_REGEX = /^[0-9]{10}$/;
const POSTAL_CODE_REGEX = /^[A-Za-z0-9][A-Za-z0-9\s-]{2,9}$/;

const labelRule = body("label")
  .trim()
  .notEmpty()
  .withMessage("Label is required.")
  .isIn(ADDRESS_LABELS)
  .withMessage(`Label must be one of: ${ADDRESS_LABELS.join(", ")}.`);

const fullNameRule = body("fullName").trim().notEmpty().withMessage("Full name is required.").isLength({ max: 100 }).withMessage("Full name must be at most 100 characters.");

const phoneRule = body("phone")
  .trim()
  .notEmpty()
  .withMessage("Phone number is required.")
  .customSanitizer(normalizePhone)
  .matches(PHONE_REGEX)
  .withMessage("Enter a valid 10-digit mobile number.");

const addressLine1Rule = body("addressLine1").trim().notEmpty().withMessage("Address line 1 is required.").isLength({ max: 150 }).withMessage("Address line 1 must be at most 150 characters.");

const addressLine2Rule = body("addressLine2").optional({ checkFalsy: true }).trim().isLength({ max: 150 }).withMessage("Address line 2 must be at most 150 characters.");

const landmarkRule = body("landmark").optional({ checkFalsy: true }).trim().isLength({ max: 100 }).withMessage("Landmark must be at most 100 characters.");

const cityRule = body("city").trim().notEmpty().withMessage("City is required.").isLength({ max: 60 }).withMessage("City must be at most 60 characters.");

const stateRule = body("state").trim().notEmpty().withMessage("State is required.").isLength({ max: 60 }).withMessage("State must be at most 60 characters.");

const postalCodeRule = body("postalCode").trim().notEmpty().withMessage("Postal code is required.").matches(POSTAL_CODE_REGEX).withMessage("Postal code looks invalid.");

const countryRule = body("country").optional({ checkFalsy: true }).trim().isLength({ max: 60 }).withMessage("Country must be at most 60 characters.");

const latitudeRule = body("latitude").optional({ checkFalsy: false, nullable: true }).isFloat({ min: -90, max: 90 }).withMessage("Latitude must be between -90 and 90.").toFloat();

const longitudeRule = body("longitude").optional({ checkFalsy: false, nullable: true }).isFloat({ min: -180, max: 180 }).withMessage("Longitude must be between -180 and 180.").toFloat();

const isDefaultRule = body("isDefault").optional().isBoolean().withMessage("isDefault must be true or false.").toBoolean();

export const addressIdParamValidator = [param("addressId").isMongoId().withMessage("addressId must be a valid id.")];

export const createAddressValidator = [
  labelRule,
  fullNameRule,
  phoneRule,
  addressLine1Rule,
  addressLine2Rule,
  landmarkRule,
  cityRule,
  stateRule,
  postalCodeRule,
  countryRule,
  latitudeRule,
  longitudeRule,
  isDefaultRule,
];

export const updateAddressValidator = [
  ...addressIdParamValidator,
  body("label").optional().trim().isIn(ADDRESS_LABELS).withMessage(`Label must be one of: ${ADDRESS_LABELS.join(", ")}.`),
  body("fullName").optional().trim().notEmpty().withMessage("Full name cannot be empty.").isLength({ max: 100 }).withMessage("Full name must be at most 100 characters."),
  body("phone").optional().trim().customSanitizer(normalizePhone).matches(PHONE_REGEX).withMessage("Enter a valid 10-digit mobile number."),
  body("addressLine1").optional().trim().notEmpty().withMessage("Address line 1 cannot be empty.").isLength({ max: 150 }).withMessage("Address line 1 must be at most 150 characters."),
  body("addressLine2").optional({ checkFalsy: true }).trim().isLength({ max: 150 }).withMessage("Address line 2 must be at most 150 characters."),
  body("landmark").optional({ checkFalsy: true }).trim().isLength({ max: 100 }).withMessage("Landmark must be at most 100 characters."),
  body("city").optional().trim().notEmpty().withMessage("City cannot be empty.").isLength({ max: 60 }).withMessage("City must be at most 60 characters."),
  body("state").optional().trim().notEmpty().withMessage("State cannot be empty.").isLength({ max: 60 }).withMessage("State must be at most 60 characters."),
  body("postalCode").optional().trim().matches(POSTAL_CODE_REGEX).withMessage("Postal code looks invalid."),
  body("country").optional({ checkFalsy: true }).trim().isLength({ max: 60 }).withMessage("Country must be at most 60 characters."),
  latitudeRule,
  longitudeRule,
  isDefaultRule,
];

export const deleteAddressValidator = [...addressIdParamValidator];
