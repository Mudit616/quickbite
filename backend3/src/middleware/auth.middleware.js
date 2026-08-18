// src/middleware/auth.middleware.js
//
// Reads `Authorization: Bearer <token>`, verifies it against
// JWT_ACCESS_SECRET, and attaches the corresponding user (minus
// password/reset fields) to req.user. Any route wrapped with
// `requireAuth` can then trust req.user is present and current.

import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "./asyncHandler.js";

const requireAuth = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw ApiError.unauthorized("Authentication required. Provide a Bearer token.");
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwt.accessSecret);
  } catch (err) {
    // jsonwebtoken throws TokenExpiredError / JsonWebTokenError — both
    // are normalized to a 401 by errorHandler.middleware.js already,
    // but we re-throw as ApiError here for a clearer, on-brand message.
    if (err.name === "TokenExpiredError") {
      throw ApiError.unauthorized("Session expired. Please log in again.");
    }
    throw ApiError.unauthorized("Invalid authentication token.");
  }

  // Re-fetch the user rather than trusting the token payload alone, so a
  // role change or account deletion takes effect immediately instead of
  // only after the token expires.
  const user = await User.findById(payload.sub);
  if (!user) {
    throw ApiError.unauthorized("Account no longer exists.");
  }

  req.user = user;
  next();
});

export default requireAuth;
