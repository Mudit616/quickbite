// src/routes/address.routes.js
//
// Wiring only: URL -> requireAuth -> validators -> validate -> controller.
// Every route operates on the authenticated user's own addresses, so
// requireAuth is applied to the whole router up front — same
// wiring-only philosophy as cart.routes.js / order.routes.js. Mounted
// at /users/me/addresses in routes/index.js, so paths below are
// relative to that.

import { Router } from "express";
import * as addressController from "../controllers/address.controller.js";
import requireAuth from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import { createAddressValidator, updateAddressValidator, deleteAddressValidator } from "../validators/address.validator.js";

const router = Router();

router.use(requireAuth);

router.get("/", addressController.getAddresses);
router.post("/", createAddressValidator, validate, addressController.createAddress);
router.patch("/:addressId", updateAddressValidator, validate, addressController.updateAddress);
router.delete("/:addressId", deleteAddressValidator, validate, addressController.deleteAddress);

export default router;
