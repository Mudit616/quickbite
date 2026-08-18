// src/middleware/validate.middleware.js
//
// Runs after a route's express-validator chain(s). Collects any
// accumulated validation errors and throws a single ApiError.badRequest
// with a { field, message } array — matching the architecture doc's
// error response format — so controllers never see invalid input and
// never have to check validationResult() themselves.

import { validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

const validate = (req, res, next) => {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  next(ApiError.badRequest("Validation failed", errors));
};

export default validate;
