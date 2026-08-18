// src/routes/index.js
//
// Single mount point for every feature router, attached in app.js as
// `app.use("/api/v1", router)`. At this step (backend foundation only)
// the only route is the health check; auth/restaurant/order/etc. routers
// get added here in later steps without changing how app.js wires things
// up.

import { Router } from "express";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../middleware/asyncHandler.js";
import authRoutes from "./auth.routes.js";
import restaurantRoutes from "./restaurant.routes.js";
import { restaurantMenuRoutes, menuItemRoutes } from "./menu.routes.js";
import cartRoutes from "./cart.routes.js";
import orderRoutes from "./order.routes.js";
import addressRoutes from "./address.routes.js";

const router = Router();

/**
 * GET /api/v1/health
 * Confirms the API process is up and responding. Deliberately has no
 * dependency on the database — it should return 200 even if MongoDB is
 * unreachable, so it can be used as a plain "is the server alive" probe.
 */
router.get(
  "/health",
  asyncHandler(async (req, res) => {
    new ApiResponse(200, "Server is running").send(res);
  }),
);

router.use("/auth", authRoutes);
router.use("/restaurants", restaurantRoutes);
router.use("/restaurants/:restaurantId/menu", restaurantMenuRoutes);
router.use("/menu-items", menuItemRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/users/me/addresses", addressRoutes);

// Later steps mount remaining feature routers here (Wishlist, Reviews, ...).

export default router;
