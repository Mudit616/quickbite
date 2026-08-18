// src/controllers/address.controller.js
//
// Thin orchestration layer: read req, delegate every business rule
// (default-address handling, ownership) to address.service.js, respond
// via ApiResponse. All routes require auth (mounted with requireAuth in
// address.routes.js) and operate on req.user's own addresses — same
// "no user id in the URL, always req.user" convention as cart.controller.js.

import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../middleware/asyncHandler.js";
import * as addressService from "../services/address.service.js";

/**
 * GET /api/v1/users/me/addresses
 */
export const getAddresses = asyncHandler(async (req, res) => {
  new ApiResponse(200, "Addresses fetched", { addresses: addressService.toAddressListDTO(req.user.addresses) }).send(res);
});

/**
 * POST /api/v1/users/me/addresses
 */
export const createAddress = asyncHandler(async (req, res) => {
  const input = addressService.fromAddressInput(req.body);
  const address = await addressService.createAddress(req.user, input);

  new ApiResponse(201, "Address added", { address: addressService.toAddressDTO(address) }).send(res);
});

/**
 * PATCH /api/v1/users/me/addresses/:addressId
 */
export const updateAddress = asyncHandler(async (req, res) => {
  const input = addressService.fromAddressInput(req.body);
  const address = await addressService.updateAddress(req.user, req.params.addressId, input);

  new ApiResponse(200, "Address updated", { address: addressService.toAddressDTO(address) }).send(res);
});

/**
 * DELETE /api/v1/users/me/addresses/:addressId
 */
export const deleteAddress = asyncHandler(async (req, res) => {
  await addressService.deleteAddress(req.user, req.params.addressId);

  new ApiResponse(200, "Address deleted").send(res);
});
