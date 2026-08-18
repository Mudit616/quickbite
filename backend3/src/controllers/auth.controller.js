// src/controllers/auth.controller.js
//
// Thin orchestration layer: read req, call the model/service, respond
// via ApiResponse. Business logic (token signing, reset-token
// generation/hashing) lives in auth.service.js.

import User from "../models/User.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { env } from "../config/env.js";
import { generateAccessToken, generateResetToken, hashResetToken } from "../services/auth.service.js";

/**
 * POST /api/v1/auth/register
 * Creates a new user and returns it alongside an access token, so the
 * frontend can log the user straight in — matches AuthContext.register's
 * current behavior of signing the user in immediately after registering.
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw ApiError.conflict("An account with this email already exists.");
  }

  const avatarSeed = name.trim().slice(0, 2).toUpperCase() || "QB";

  const user = await User.create({ name, email, password, avatarSeed });
  const accessToken = generateAccessToken(user);

  new ApiResponse(201, "Registration successful", { user, accessToken }).send(res);
});

/**
 * POST /api/v1/auth/login
 * Deliberately generic error message on failure — never reveals whether
 * the email or the password was wrong, matching the architecture doc.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw ApiError.unauthorized("Incorrect email or password.");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized("Incorrect email or password.");
  }

  const accessToken = generateAccessToken(user);

  new ApiResponse(200, "Login successful", { user, accessToken }).send(res);
});

/**
 * POST /api/v1/auth/logout
 * Access tokens here are stateless Bearer JWTs (no server-side session
 * or refresh cookie in this step), so there's nothing to invalidate
 * server-side — the endpoint exists so the frontend has a clear,
 * consistent call to make, and discards the token client-side.
 */
export const logout = asyncHandler(async (req, res) => {
  new ApiResponse(200, "Logged out successfully").send(res);
});

/**
 * GET /api/v1/auth/me
 * req.user is already the full, password-stripped user document,
 * attached by requireAuth.
 */
export const getMe = asyncHandler(async (req, res) => {
  new ApiResponse(200, "Current user fetched", { user: req.user }).send(res);
});

/**
 * POST /api/v1/auth/forgot-password
 * Always responds success, whether or not the email is registered, so
 * the endpoint can't be used to enumerate valid accounts. In
 * development only, the raw reset token is included directly in the
 * response body (no SMTP wired up yet — see architecture doc §9/open
 * questions); in production it would be emailed instead and never
 * appear in the response.
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const genericMessage = "If that email exists, a reset link is on its way.";
  const user = await User.findOne({ email });

  if (!user) {
    return new ApiResponse(200, genericMessage).send(res);
  }

  const { rawToken, hashedToken, expiresAt } = generateResetToken();
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = expiresAt;
  await user.save();

  const data = {};
  if (!env.isProduction) {
    // Development-only shortcut: no email server exists yet, so the
    // token is handed back directly instead of silently disappearing.
    // Never included when NODE_ENV=production.
    data.resetToken = rawToken;
    data.resetPasswordUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
  }

  new ApiResponse(200, genericMessage, data).send(res);
});

/**
 * POST /api/v1/auth/reset-password
 * Looks the user up by the HASH of the submitted token (never the raw
 * token — nothing usable is ever stored), checks expiry, then replaces
 * the password. The pre-save hook on User re-hashes it automatically.
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;

  const hashedToken = hashResetToken(token);
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select("+resetPasswordToken +resetPasswordExpires");

  if (!user) {
    throw ApiError.badRequest("This reset link is invalid or has expired. Request a new one.");
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  new ApiResponse(200, "Password updated — you can sign in now.").send(res);
});
