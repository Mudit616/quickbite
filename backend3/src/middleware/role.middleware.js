// src/middleware/role.middleware.js
//
// Gates a route to specific roles. Always used AFTER requireAuth, since
// it reads req.user set by that middleware.
// Usage: router.post("/restaurants", requireAuth, requireRole("admin"), ...)

import ApiError from "../utils/ApiError.js";

const requireRole =
  (...allowedRoles) =>
  (req, res, next) => {
    if (!req.user) {
      // Defensive — should never happen if requireAuth ran first.
      throw ApiError.unauthorized("Authentication required.");
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw ApiError.forbidden("You do not have permission to perform this action.");
    }

    next();
  };

export default requireRole;
