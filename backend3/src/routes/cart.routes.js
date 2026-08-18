// src/routes/cart.routes.js
//
// Wiring only: URL -> requireAuth -> validators -> validate -> controller.
// Every route operates on the authenticated user's own cart, so
// requireAuth is applied to the whole router up front instead of route
// by route — same wiring-only philosophy as auth.routes.js /
// restaurant.routes.js.

import { Router } from "express";
import * as cartController from "../controllers/cart.controller.js";
import requireAuth from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import {
  addCartItemValidator,
  updateCartItemValidator,
  cartLineIdValidator,
  applyCouponValidator,
} from "../validators/cart.validator.js";

const router = Router();

router.use(requireAuth);

router.get("/", cartController.getCart);
router.post("/items", addCartItemValidator, validate, cartController.addCartItem);
router.patch("/items/:lineId", updateCartItemValidator, validate, cartController.updateCartItem);
router.delete("/items/:lineId", cartLineIdValidator, validate, cartController.removeCartItem);
router.delete("/", cartController.clearCart);
router.post("/coupon", applyCouponValidator, validate, cartController.applyCoupon);
router.delete("/coupon", cartController.removeCoupon);

export default router;
