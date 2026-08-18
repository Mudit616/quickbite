// src/services/coupon.service.js
//
// Coupon definitions live here as a hardcoded map — per the spec, no
// Coupons collection exists. Three coupon types are supported:
// "percentage" (with an optional cap), "flat", and "freeDelivery".
// cart.controller.js and cart.service.js are the only callers; nothing
// here touches the database.

const COUPONS = {
  WELCOME50: {
    code: "WELCOME50",
    type: "percentage",
    value: 50, // percent
    maxDiscount: 100,
    minSubtotal: 199,
    description: "50% off up to ₹100",
  },
  FLAT100: {
    code: "FLAT100",
    type: "flat",
    value: 100,
    minSubtotal: 499,
    description: "Flat ₹100 off",
  },
  FREEDEL: {
    code: "FREEDEL",
    type: "freeDelivery",
    minSubtotal: 149,
    description: "Free delivery",
  },
};

/** Looks up a coupon by code (case-insensitive). Returns null if unknown. */
export function getCoupon(code) {
  if (!code || typeof code !== "string") return null;
  return COUPONS[code.trim().toUpperCase()] || null;
}

/**
 * Evaluates whether a coupon can apply to the given subtotal, and what
 * effect it has. Never throws — returns `{ valid: false, reason }` for
 * an ineligible coupon so callers can decide whether that's a hard
 * error (applying a new coupon) or something to silently ignore
 * (recomputing totals for a cart that no longer qualifies).
 */
export function evaluateCoupon(coupon, subtotal, deliveryFee) {
  if (!coupon) {
    return { valid: false, reason: "Invalid coupon code.", discount: 0, deliveryFee };
  }

  if (subtotal < coupon.minSubtotal) {
    return {
      valid: false,
      reason: `This coupon requires a minimum order of ₹${coupon.minSubtotal}.`,
      discount: 0,
      deliveryFee,
    };
  }

  let discount = 0;
  let effectiveDeliveryFee = deliveryFee;

  switch (coupon.type) {
    case "percentage": {
      discount = Math.round((subtotal * coupon.value) / 100);
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
      break;
    }
    case "flat": {
      discount = Math.min(coupon.value, subtotal);
      break;
    }
    case "freeDelivery": {
      effectiveDeliveryFee = 0;
      break;
    }
    default:
      break;
  }

  return { valid: true, reason: null, discount, deliveryFee: effectiveDeliveryFee };
}
