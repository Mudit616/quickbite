// src/routes/auth.routes.js
//
// Wiring only: URL -> validators -> validate -> (requireAuth if
// protected) -> controller. No logic lives in this file.

import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import requireAuth from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} from "../validators/auth.validator.js";

const router = Router();

router.post("/register", registerValidator, validate, authController.register);
router.post("/login", loginValidator, validate, authController.login);
router.post("/logout", requireAuth, authController.logout);
router.post("/forgot-password", forgotPasswordValidator, validate, authController.forgotPassword);
router.post("/reset-password", resetPasswordValidator, validate, authController.resetPassword);
router.get("/me", requireAuth, authController.getMe);

export default router;
