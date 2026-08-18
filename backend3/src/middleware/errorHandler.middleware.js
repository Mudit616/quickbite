// src/middleware/errorHandler.middleware.js
//
// Final middleware in the chain (4-arg signature is what tells Express
// this is an error handler). Every error in the app — thrown ApiError,
// Mongoose errors, or anything unexpected — funnels through here and
// comes out the other side in the one consistent error envelope defined
// in the architecture doc:
//   { success: false, message, errors? }
//
// Nothing beyond this file should ever call res.json() directly for an
// error case; controllers/middleware just `throw` or `next(err)`.

import ApiError from "../utils/ApiError.js";
import { env } from "../config/env.js";

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Normalize known non-ApiError cases into ApiError so the rest of this
  // function only ever deals with one shape.
  if (!(error instanceof ApiError)) {
    let statusCode = error.statusCode || 500;
    let message = error.message || "Internal server error";
    let errors = [];

    // Mongoose validation error (schema-level `required`, `min`, enum, etc.)
    if (error.name === "ValidationError" && error.errors) {
      statusCode = 400;
      message = "Validation failed";
      errors = Object.values(error.errors).map((e) => ({
        field: e.path,
        message: e.message,
      }));
    }

    // Mongoose bad ObjectId (e.g. GET /restaurants/not-a-valid-id)
    if (error.name === "CastError") {
      statusCode = 400;
      message = `Invalid value for field "${error.path}"`;
    }

    // MongoDB duplicate key (e.g. unique email already registered)
    if (error.code === 11000) {
      statusCode = 409;
      const field = Object.keys(error.keyValue || {})[0] || "field";
      message = `${field} already exists`;
      errors = [{ field, message: `This ${field} is already in use.` }];
    }

    // JWT errors (thrown by jsonwebtoken directly, ahead of Step 3's auth middleware)
    if (error.name === "JsonWebTokenError") {
      statusCode = 401;
      message = "Invalid token";
    }
    if (error.name === "TokenExpiredError") {
      statusCode = 401;
      message = "Token expired";
    }

    error = new ApiError(statusCode, message, errors, error.stack);
  }

  // Log the full error server-side. Stack traces never go in the response
  // body, in production or otherwise — only used here for diagnostics.
  if (!env.isProduction) {
    console.error(error.stack);
  } else {
    console.error(`[error] ${error.statusCode} ${error.message}`);
  }

  const body = {
    success: false,
    message: error.message,
  };

  if (error.errors && error.errors.length > 0) {
    body.errors = error.errors;
  }

  return res.status(error.statusCode || 500).json(body);
};

export default errorHandler;
