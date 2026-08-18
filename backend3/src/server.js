// src/server.js
//
// Process entry point. Responsible for things app.js shouldn't know
// about: validating configuration, connecting to the database, binding
// to a port, and shutting down cleanly. Run with `npm run dev` or
// `npm start`.

import app from "./app.js";
import { env, validateEnv } from "./config/env.js";
import { connectDB, disconnectDB } from "./config/db.js";

let server;

async function start() {
  try {
    // Fail fast if required .env values are missing, before touching
    // the network or the database.
    validateEnv();

    await connectDB();

    server = app.listen(env.port, () => {
      console.log(`[server] QuickBite API running in ${env.nodeEnv} mode on port ${env.port}`);
      console.log(`[server] Health check: http://localhost:${env.port}/api/v1/health`);
    });
  } catch (err) {
    console.error("[server] Failed to start:", err.message);
    process.exit(1);
  }
}

/**
 * Closes the HTTP server and the database connection, then exits.
 * Wired to SIGINT/SIGTERM so `Ctrl+C` and process managers (Docker,
 * PM2, etc.) can stop the process without dropping in-flight requests
 * or leaving the Mongo connection open.
 */
async function shutdown(signal) {
  console.log(`\n[server] ${signal} received, shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// Catch anything that slips past asyncHandler/errorHandler so the
// process doesn't die silently with no log output.
process.on("unhandledRejection", (reason) => {
  console.error("[server] Unhandled promise rejection:", reason);
});
process.on("uncaughtException", (err) => {
  console.error("[server] Uncaught exception:", err);
  process.exit(1);
});

start();
