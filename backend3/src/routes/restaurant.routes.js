// src/routes/restaurant.routes.js
//
// Wiring only: URL -> validators -> validate -> (requireAuth +
// requireRole for admin-only routes) -> controller. No logic lives in
// this file — same pattern as auth.routes.js.

import { Router } from "express";
import * as restaurantController from "../controllers/restaurant.controller.js";
import requireAuth from "../middleware/auth.middleware.js";
import requireRole from "../middleware/role.middleware.js";
import validate from "../middleware/validate.middleware.js";
import {
  createRestaurantValidator,
  updateRestaurantValidator,
  restaurantIdValidator,
  listRestaurantsValidator,
} from "../validators/restaurant.validator.js";

const router = Router();

// Public
router.get("/", listRestaurantsValidator, validate, restaurantController.listRestaurants);
router.get("/:id", restaurantIdValidator, validate, restaurantController.getRestaurantById);

// Admin only
router.post("/", requireAuth, requireRole("admin"), createRestaurantValidator, validate, restaurantController.createRestaurant);
router.patch("/:id", requireAuth, requireRole("admin"), updateRestaurantValidator, validate, restaurantController.updateRestaurant);
router.delete("/:id", requireAuth, requireRole("admin"), restaurantIdValidator, validate, restaurantController.deleteRestaurant);

export default router;
