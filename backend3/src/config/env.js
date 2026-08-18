// src/config/env.js
//
// Single place that reads process.env, applies sane defaults, and fails
// fast (with a clear message) if a variable required for the server to
// function at all is missing. Every other file imports `env` from here
// instead of touching `process.env` directly, so there is exactly one
// source of truth for configuration.

import dotenv from "dotenv";

dotenv.config();

// Variables the server cannot safely start without. Auth secrets aren't
// "used" until Step 3, but we validate them now so a missing .env entry
// surfaces immediately at boot instead of failing deep inside a request
// handler later.
const REQUIRED_VARS = ["MONGODB_URI", "JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"];

function getMissingVars() {
  return REQUIRED_VARS.filter((key) => !process.env[key] || process.env[key].trim() === "");
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",

  mongoUri: process.env.MONGODB_URI,

  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    // Session length: the app is stateless-bearer-JWT only (no refresh
    // flow is wired up — see auth.controller.js#logout), so the access
    // token IS the whole session. The old 15m default logged returning
    // users out mid-visit; 30d matches the refresh-token TTL below,
    // which is what the "remember me" persisted-session UX
    // (sessionStore.js) was actually built for.
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "30d",
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
  },

  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 10,

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },

  // Razorpay TEST MODE credentials. Not in REQUIRED_VARS — the rest of
  // the app (cod/card/upi checkout, everything else) must keep working
  // with no .env changes at all. Only the two new /orders/razorpay/*
  // routes need these, and they fail fast with a clear ApiError.internal
  // if they're missing (see razorpay.service.js#getRazorpayClient)
  // instead of the server refusing to boot.
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID,
    keySecret: process.env.RAZORPAY_KEY_SECRET,
  },

  authRateLimit: {
    windowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 10,
  },

  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.EMAIL_FROM,
  },

  isProduction: process.env.NODE_ENV === "production",
};

/**
 * Call once, at boot, before anything else touches `env`. Throws with a
 * readable message listing exactly which variables are missing, rather
 * than letting the app start in a half-configured state.
 */
export function validateEnv() {
  const missing = getMissingVars();
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(", ")}. ` +
        "Copy .env.example to .env and fill in real values.",
    );
  }
}
