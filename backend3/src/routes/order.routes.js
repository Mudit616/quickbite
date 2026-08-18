// src/routes/order.routes.js
//
// Wiring only: URL -> requireAuth -> (requireRole for admin-only) ->
// validators -> validate -> controller. Every route requires an
// authenticated user, so requireAuth is applied to the whole router up
// front — same wiring-only philosophy as cart.routes.js.

import { Router } from "express";
import * as orderController from "../controllers/order.controller.js";
import requireAuth from "../middleware/auth.middleware.js";
import requireRole from "../middleware/role.middleware.js";
import validate from "../middleware/validate.middleware.js";
import { createOrderValidator, orderIdValidator, updateOrderStatusValidator, verifyRazorpayPaymentValidator } from "../validators/order.validator.js";

const router = Router();

router.use(requireAuth);

// Razorpay routes are registered before "/:id" so "razorpay" is never
// captured as an order id by that param route.
router.post("/razorpay/order", orderController.createRazorpayOrder);
router.post("/razorpay/verify", verifyRazorpayPaymentValidator, validate, orderController.verifyRazorpayPayment);

router.post("/", createOrderValidator, validate, orderController.createOrder);
router.get("/", orderController.listOrders);
router.get("/:id", orderIdValidator, validate, orderController.getOrder);
router.patch("/:id/cancel", orderIdValidator, validate, orderController.cancelOrder);
router.patch("/:id/status", requireRole("admin"), updateOrderStatusValidator, validate, orderController.updateOrderStatus);

export default router;
