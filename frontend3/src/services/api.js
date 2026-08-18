// src/services/api.js
//
// Single shared axios instance every *.service.js file imports instead
// of calling axios directly. Centralizes three things so no service
// file has to repeat them:
//
//   1. Base URL — read from VITE_API_BASE_URL, falling back to the
//      backend's local dev default (src/config/env.js -> PORT 5000,
//      mounted at /api/v1).
//   2. Auth — every request gets `Authorization: Bearer <token>`
//      attached automatically when a session exists (sessionStore.js),
//      matching auth.middleware.js's `requireAuth` expectation.
//   3. Response/error shape — the backend's envelope is always
//      `{ success, message, data, meta? }` on success (ApiResponse) or
//      `{ success: false, message, errors? }` on failure (ApiError /
//      errorHandler.middleware.js). The response interceptor unwraps
//      the envelope so callers get it directly back; the error
//      interceptor normalizes any failure (validation, 401, network,
//      etc.) into a plain Error carrying `.status` and `.errors`, so
//      every service/context can catch one consistent shape.

import axios from "axios";
import { getToken } from "./sessionStore";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

// Fired when a request that carried a bearer token comes back 401 —
// AuthContext listens for this to clear the session in one shared
// place. A plain DOM event (rather than importing AuthContext here)
// keeps this a dependency-free service module; login/register 401s
// (wrong credentials) never carry an Authorization header, so they
// never trigger this.
export const SESSION_EXPIRED_EVENT = "quickbite:session-expired";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  // Success: unwrap axios's { data } wrapper so callers work directly
  // with the backend envelope { success, message, data, meta? }.
  (response) => response.data,
  // Failure: normalize network errors, validation errors, and thrown
  // ApiErrors into one shape — a plain Error with .status/.errors —
  // so callers never need to branch on error.response existing.
  (error) => {
    const backendPayload = error.response?.data;
    const message = backendPayload?.message || error.message || "Something went wrong. Please try again.";

    const normalized = new Error(message);
    normalized.status = error.response?.status ?? null;
    normalized.errors = backendPayload?.errors ?? [];
    normalized.isApiError = true;

    // The backend also returns 401 for wrong login credentials — that
    // must not trigger a global "session expired" logout. The safe
    // signal is whether *this* request actually carried a session
    // token: login/register requests never do, since there's no
    // session yet at that point.
    if (normalized.status === 401 && error.config?.headers?.Authorization) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }

    return Promise.reject(normalized);
  },
);

export default api;
