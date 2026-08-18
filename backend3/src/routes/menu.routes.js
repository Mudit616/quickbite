// src/routes/menu.routes.js
//
// Wiring only: URL -> validators -> validate -> (requireAuth +
// requireRole for admin-only routes) -> controller. Same pattern as
// restaurant.routes.js. Two small routers are exported because the
// Menu module's URLs live under two different prefixes:
//   GET  /api/v1/restaurants/:restaurantId/menu   (nested under Restaurant)
//   *    /api/v1/menu-items[/:id]                 (its own top-level resource)
// This keeps restaurant.routes.js completely untouched (mounting both
// happens in routes/index.js) while still exposing the nested URL the
// spec asks for.

import { Router } from "express";
import * as menuController from "../controllers/menu.controller.js";
import requireAuth from "../middleware/auth.middleware.js";
import requireRole from "../middleware/role.middleware.js";
import validate from "../middleware/validate.middleware.js";
import {
  listMenuByRestaurantValidator,
  menuItemIdValidator,
  createMenuItemValidator,
  updateMenuItemValidator,
} from "../validators/menu.validator.js";

// GET /api/v1/restaurants/:restaurantId/menu
export const restaurantMenuRoutes = Router({ mergeParams: true });
restaurantMenuRoutes.get("/", listMenuByRestaurantValidator, validate, menuController.getMenuByRestaurant);

// /api/v1/menu-items[/:id]
export const menuItemRoutes = Router();

// Public
menuItemRoutes.get("/:id", menuItemIdValidator, validate, menuController.getMenuItemById);

// Admin only
menuItemRoutes.post("/", requireAuth, requireRole("admin"), createMenuItemValidator, validate, menuController.createMenuItem);
menuItemRoutes.patch("/:id", requireAuth, requireRole("admin"), updateMenuItemValidator, validate, menuController.updateMenuItem);
menuItemRoutes.delete("/:id", requireAuth, requireRole("admin"), menuItemIdValidator, validate, menuController.deleteMenuItem);
