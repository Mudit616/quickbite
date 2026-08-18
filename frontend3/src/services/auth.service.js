// src/services/auth.service.js
//
// Thin wrapper around the backend's /auth/* endpoints (auth.routes.js).
// Every function returns the unwrapped `data` payload (or nothing, for
// endpoints with no meaningful payload) — callers (AuthContext) handle
// persisting the session and shaping the public-facing result.
// Errors are the normalized Error thrown by api.js's response
// interceptor; callers catch and read `.message`.

import api from "./api";

/**
 * POST /auth/register
 * Backend logs the user straight in on success (returns user + accessToken).
 * @returns {Promise<{ user: object, accessToken: string }>}
 */
export async function registerUser({ name, email, password }) {
  const res = await api.post("/auth/register", { name, email, password });
  return res.data;
}

/**
 * POST /auth/login
 * @returns {Promise<{ user: object, accessToken: string }>}
 */
export async function loginUser({ email, password }) {
  const res = await api.post("/auth/login", { email, password });
  return res.data;
}

/**
 * POST /auth/logout
 * Stateless bearer tokens — nothing is invalidated server-side, this
 * just gives the frontend a consistent call to make before it discards
 * the token locally.
 */
export async function logoutUser() {
  await api.post("/auth/logout");
}

/**
 * POST /auth/forgot-password
 * Always resolves (backend never reveals whether the email exists).
 * In non-production, the backend includes `resetToken` /
 * `resetPasswordUrl` directly in the response since no email server is
 * wired up yet.
 * @returns {Promise<{ message: string, resetToken?: string, resetPasswordUrl?: string }>}
 */
export async function forgotPassword(email) {
  const res = await api.post("/auth/forgot-password", { email });
  return { message: res.message, ...(res.data ?? {}) };
}

/**
 * POST /auth/reset-password
 * @returns {Promise<string>} the backend's human-readable success message
 */
export async function resetPassword({ token, password }) {
  const res = await api.post("/auth/reset-password", { token, password });
  return res.message;
}

/**
 * GET /auth/me
 * @returns {Promise<object>} the current user
 */
export async function fetchCurrentUser() {
  const res = await api.get("/auth/me");
  return res.data.user;
}
