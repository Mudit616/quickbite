// src/middleware/notFound.middleware.js
//
// Catches any request that didn't match a defined route. Must be
// registered AFTER all routes and BEFORE errorHandler.middleware.js in
// app.js, so unmatched requests still flow through the same error
// envelope as every other error in the app.

import ApiError from "../utils/ApiError.js";

const notFound = (req, res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

export default notFound;
