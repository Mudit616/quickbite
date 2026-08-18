// src/config/db.js
//
// Owns the Mongoose connection lifecycle: connecting at boot, logging
// connection-state changes, and handling graceful shutdown. Kept separate
// from server.js so the "how do we talk to Mongo" concern doesn't get
// tangled up with "how do we start the HTTP server".

import mongoose from "mongoose";
import { env } from "./env.js";

/**
 * Connects to MongoDB using the URI from env. Resolves once connected;
 * rejects if the initial connection attempt fails so the caller (server.js)
 * can decide to exit the process rather than run with no database.
 */
export async function connectDB() {
  // Fail fast on deprecated/ambiguous queries instead of silently guessing.
  mongoose.set("strictQuery", true);

  mongoose.connection.on("connected", () => {
    console.log("[mongodb] connected");
  });

  mongoose.connection.on("error", (err) => {
    console.error("[mongodb] connection error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("[mongodb] disconnected");
  });

  await mongoose.connect(env.mongoUri);
}

/**
 * Closes the Mongoose connection cleanly. Used on SIGINT/SIGTERM so the
 * server doesn't leave dangling sockets when it's stopped.
 */
export async function disconnectDB() {
  await mongoose.connection.close();
  console.log("[mongodb] connection closed");
}
