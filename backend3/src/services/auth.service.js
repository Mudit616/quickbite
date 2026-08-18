// src/services/auth.service.js
//
// Business logic that isn't tied to parsing/formatting one HTTP request:
// signing access tokens, and generating/hashing password-reset tokens.
// Kept out of the controller so it's independently testable and reusable.

import jwt from "jsonwebtoken";
import crypto from "crypto";
import { env } from "../config/env.js";

/**
 * Signs a short-lived JWT access token for a user. Payload is
 * intentionally minimal (id + role) — anything else needed by a route
 * should be re-fetched from the DB via requireAuth, not trusted from
 * the token.
 */
export function generateAccessToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  });
}

/** Fixed TTL for a password-reset token, matching the architecture doc. */
export const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes

/**
 * Generates a random reset token. Returns both the raw token (sent to
 * the user — in dev, returned directly in the API response instead of
 * emailed) and its SHA-256 hash (the only form persisted to the
 * database, so a leaked DB never exposes usable reset tokens).
 */
export function generateResetToken() {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = hashResetToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
  return { rawToken, hashedToken, expiresAt };
}

/** Hashes a reset token for lookup/storage — same transform both ways. */
export function hashResetToken(rawToken) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}
