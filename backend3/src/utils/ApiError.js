// src/utils/ApiError.js
//
// A throwable error class carrying an HTTP status code and, optionally,
// a list of field-level validation errors. Every layer of the app
// (controllers, services, validators, middleware) throws this instead of
// a plain Error or a hand-built res.json(...), so errorHandler.middleware.js
// has exactly one shape to format — per the architecture doc's error
// response spec:
//   { success: false, message, errors? }

class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code (400, 401, 403, 404, 409, 500, ...).
   * @param {string} message - Human-readable error summary.
   * @param {Array<{field: string, message: string}>} [errors=[]] - Field-level details, e.g. from validation.
   * @param {string} [stack] - Optional explicit stack trace (rarely needed; captured automatically otherwise).
   */
  constructor(statusCode, message = "Something went wrong", errors = [], stack = "") {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.success = false;
    this.errors = errors;
    this.data = null;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  // --- Convenience factories for the status codes used throughout the API ---

  static badRequest(message = "Bad request", errors = []) {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = "Unauthorized") {
    return new ApiError(401, message);
  }

  static forbidden(message = "Forbidden") {
    return new ApiError(403, message);
  }

  static notFound(message = "Resource not found") {
    return new ApiError(404, message);
  }

  static conflict(message = "Conflict") {
    return new ApiError(409, message);
  }

  static internal(message = "Internal server error") {
    return new ApiError(500, message);
  }
}

export default ApiError;
