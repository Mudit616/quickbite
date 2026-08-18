// src/services/address.service.js
//
// Step 7.5 (User Address module). All business logic lives here so
// address.controller.js stays thin — same split used by cart.service.js /
// order.service.js.
//
// Addresses are embedded subdocuments on User.addresses (see User.js),
// not a separate collection — per the architecture doc's design note
// and per this step's instruction to reuse the existing User model
// rather than introduce a new one.
//
// IMPORTANT — external vs internal field names:
// The ticket's public API contract uses addressLine1/addressLine2/postalCode.
// The underlying subdocument fields are named line1/line2/pincode, because
// order.service.js#buildAddressSnapshot() and order.validator.js already
// read those exact field names off req.user.addresses, and the Orders
// module is explicitly off-limits for this step. toAddressDTO()/
// fromAddressInput() below are the only places that translate between the
// two — Orders never sees or cares about this mapping.

import ApiError from "../utils/ApiError.js";

export const ADDRESS_LABELS = ["Home", "Work", "Other"];

/**
 * Normalizes a phone number to the plain 10-digit Indian mobile format
 * everything downstream (address.validator.js's PHONE_REGEX, storage,
 * order.service.js#buildAddressSnapshot) expects. Strips whitespace/
 * dashes and a leading country code (+91 / 91) or trunk-prefix 0, so
 * "+91 98765 43210", "91-9876543210", and "09876543210" all normalize
 * to the same "9876543210" a plain 10-digit entry would.
 */
export function normalizePhone(rawPhone) {
  const digitsOnly = (rawPhone || "").replace(/\D/g, "");
  if (digitsOnly.length === 10) return digitsOnly;
  if (digitsOnly.length === 12 && digitsOnly.startsWith("91")) return digitsOnly.slice(2);
  if (digitsOnly.length === 11 && digitsOnly.startsWith("0")) return digitsOnly.slice(1);
  // Doesn't match any known prefixed form — return the digits as-is so
  // the length check in PHONE_REGEX still rejects it with a clear
  // "must be 10 digits" message rather than silently mangling it further.
  return digitsOnly;
}

/**
 * Maps a public-API request body to the internal subdocument shape.
 * Used by both create and update (update only applies the keys that
 * were actually present in the request — see updateAddress below).
 */
export function fromAddressInput(body) {
  const mapped = {};

  if (body.label !== undefined) mapped.label = body.label;
  if (body.fullName !== undefined) mapped.fullName = body.fullName;
  if (body.phone !== undefined) mapped.phone = body.phone;
  if (body.addressLine1 !== undefined) mapped.line1 = body.addressLine1;
  if (body.addressLine2 !== undefined) mapped.line2 = body.addressLine2;
  if (body.landmark !== undefined) mapped.landmark = body.landmark;
  if (body.city !== undefined) mapped.city = body.city;
  if (body.state !== undefined) mapped.state = body.state;
  if (body.postalCode !== undefined) mapped.pincode = body.postalCode;
  if (body.country !== undefined) mapped.country = body.country;
  if (body.latitude !== undefined) mapped.latitude = body.latitude;
  if (body.longitude !== undefined) mapped.longitude = body.longitude;
  if (body.isDefault !== undefined) mapped.isDefault = !!body.isDefault;

  return mapped;
}

/** Maps an internal address subdocument back to the public-API shape. */
export function toAddressDTO(addr) {
  return {
    _id: addr._id,
    label: addr.label,
    fullName: addr.fullName,
    phone: addr.phone,
    addressLine1: addr.line1,
    addressLine2: addr.line2 || "",
    landmark: addr.landmark || "",
    city: addr.city,
    state: addr.state,
    postalCode: addr.pincode,
    country: addr.country,
    latitude: addr.latitude ?? null,
    longitude: addr.longitude ?? null,
    isDefault: addr.isDefault,
    createdAt: addr.createdAt,
    updatedAt: addr.updatedAt,
  };
}

export function toAddressListDTO(addresses) {
  return addresses.map(toAddressDTO);
}

/**
 * Finds an address subdocument belonging to `user`, or throws 404.
 * Centralized here so every controller action enforces the "users can
 * only access their own addresses" rule the same way (subdocuments are
 * only ever reachable via `user.addresses`, so there is no query path
 * that could return another user's address by accident).
 */
export function getOwnedAddressOrThrow(user, addressId) {
  const address = user.addresses.id(addressId);
  if (!address) {
    throw ApiError.notFound("Address not found.");
  }
  return address;
}

/** Unsets isDefault on every address except the one matching keepId (if given). */
function clearOtherDefaults(user, keepId) {
  for (const addr of user.addresses) {
    if (String(addr._id) !== String(keepId)) {
      addr.isDefault = false;
    }
  }
}

/**
 * Adds a new address for the user.
 * Business rules enforced here:
 *   - the first address a user adds automatically becomes the default
 *   - if the request explicitly asks to be default, every other
 *     address is un-defaulted (prevents duplicate defaults)
 */
export async function createAddress(user, input) {
  const isFirstAddress = user.addresses.length === 0;
  const shouldBeDefault = isFirstAddress || Boolean(input.isDefault);

  user.addresses.push({ ...input, isDefault: shouldBeDefault });

  if (shouldBeDefault) {
    const newAddress = user.addresses[user.addresses.length - 1];
    clearOtherDefaults(user, newAddress._id);
  }

  await user.save();
  return user.addresses[user.addresses.length - 1];
}

/**
 * Updates an existing address. Only the fields present in `input` are
 * applied (partial update, matching PATCH semantics). If `isDefault` is
 * set to true, every other address is un-defaulted. Un-defaulting the
 * current default via `isDefault: false` is rejected — there must
 * always be exactly one default once at least one address exists,
 * otherwise checkout would have no address to fall back to.
 */
export async function updateAddress(user, addressId, input) {
  const address = getOwnedAddressOrThrow(user, addressId);

  if (input.isDefault === false && address.isDefault) {
    throw ApiError.badRequest("Cannot unset the default address directly — set another address as default instead.");
  }

  Object.assign(address, input);

  if (input.isDefault === true) {
    clearOtherDefaults(user, address._id);
    address.isDefault = true;
  }

  await user.save();
  return address;
}

/**
 * Deletes an address. If the deleted address was the default and other
 * addresses remain, the most recently added remaining address is
 * promoted to default — checkout always has a default to fall back on
 * as long as the user has at least one saved address.
 */
export async function deleteAddress(user, addressId) {
  const address = getOwnedAddressOrThrow(user, addressId);
  const wasDefault = address.isDefault;

  address.deleteOne();

  if (wasDefault && user.addresses.length > 0) {
    user.addresses[user.addresses.length - 1].isDefault = true;
  }

  await user.save();
}
