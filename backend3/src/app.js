// src/app.js
//
// Builds and configures the Express application: global middleware,
// route mounting, and the final not-found/error handlers. Exports the
// configured `app` for server.js to bind to a port — kept separate so
// the app itself can be imported (e.g. by tests) without starting an
// HTTP listener.

import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";
import routes from "./routes/index.js";
import notFound from "./middleware/notFound.middleware.js";
import errorHandler from "./middleware/errorHandler.middleware.js";

const app = express();

// ---------------------------------------------------------------------
// Global middleware
// ---------------------------------------------------------------------

// Parses incoming JSON request bodies into req.body.
app.use(express.json());

// Parses incoming URL-encoded bodies (plain HTML form submissions).
app.use(express.urlencoded({ extended: true }));

// Allows the frontend (a different origin in dev: Vite on :5173) to call
// this API, and allows cookies (the refresh token, added in Step 3) to
// be sent/received cross-origin.
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);

// Reads cookies from incoming requests into req.cookies — needed once
// the refresh-token cookie is introduced in Step 3.
app.use(cookieParser());

// HTTP request logging: concise colored output in dev, and the standard
// Apache "combined" format in production (better for log aggregation).
app.use(morgan(env.isProduction ? "combined" : "dev"));

// ---------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------

app.use("/api/v1", routes);

// ---------------------------------------------------------------------
// Not found + error handling
// Must be registered last, and in this order: unmatched routes fall
// through to notFound, which raises an ApiError that errorHandler then
// formats into the standard error envelope.
// ---------------------------------------------------------------------

app.use(notFound);
app.use(errorHandler);

export default app;
