// src/services/cart.service.js
//
// All business logic that isn't "read req, respond" lives here: line-id
// generation, matching an add-to-cart request against existing lines
// (same item + same customizations -> bump quantity; different
// customizations -> new line), resolving a MenuItem's customizations
// into a priced snapshot, and computing subtotal/delivery/tax/discount/
// grand total. Controllers stay thin and just call these.

import crypto from "crypto";
import ApiError from "../utils/ApiError.js";
import { getCoupon, evaluateCoupon } from "./coupon.service.js";

export const TAX_RATE = 0.05; // 5% — flat rate applied to subtotal

/** Generates a stable public identifier for a new cart line. */
export function generateLineId() {
  return crypto.randomUUID();
}

/** Canonical signature for a set of selected option ids, order-independent. */
function optionsSignature(selectedOptionIds = []) {
  return [...selectedOptionIds].map(String).sort().join("|");
}

/**
 * Validates a set of selected option ids against a MenuItem's actual
 * customizations, and resolves them into the priced snapshot stored on
 * a cart line. Enforces:
 *   - every selected option id actually exists on the item
 *   - a "single" customization group gets at most one selected option
 *   - every "required" customization group has at least one selection
 * Throws ApiError.badRequest on any violation.
 *
 * Returns { selectedOptions, unitPrice, signature }.
 */
export function resolveSelectedOptions(menuItem, selectedOptionIds = []) {
  const requestedIds = new Set([...selectedOptionIds].map(String));
  const resolved = [];
  const matchedIds = new Set();

  for (const customization of menuItem.customizations || []) {
    const selectedInGroup = (customization.options || []).filter((opt) => requestedIds.has(String(opt.id)));

    if (customization.type === "single" && selectedInGroup.length > 1) {
      throw ApiError.badRequest(`"${customization.label}" allows only one selection.`);
    }
    if (customization.required && selectedInGroup.length === 0) {
      throw ApiError.badRequest(`"${customization.label}" is required.`);
    }

    for (const opt of selectedInGroup) {
      matchedIds.add(String(opt.id));
      resolved.push({
        customizationId: customization.id,
        customizationLabel: customization.label,
        optionId: opt.id,
        optionLabel: opt.label,
        price: opt.price,
      });
    }
  }

  const unmatched = [...requestedIds].filter((id) => !matchedIds.has(id));
  if (unmatched.length > 0) {
    throw ApiError.badRequest(`Unknown customization option(s): ${unmatched.join(", ")}.`);
  }

  const unitPrice = menuItem.basePrice + resolved.reduce((sum, opt) => sum + opt.price, 0);

  return { selectedOptions: resolved, unitPrice, signature: optionsSignature(matchedIds) };
}

/**
 * Finds an existing cart line for the same menu item with the exact
 * same set of selected options (order-independent), so it can be
 * quantity-bumped instead of duplicated — per the "identical
 * customizations increase quantity, different customizations create a
 * new line" rule.
 */
export function findMatchingLine(cart, menuItemId, signature) {
  return cart.items.find((line) => {
    if (String(line.menuItem) !== String(menuItemId)) return false;
    const lineSignature = optionsSignature(line.selectedOptions.map((o) => o.optionId));
    return lineSignature === signature;
  });
}

/**
 * Computes subtotal/delivery fee/taxes/discount/grand total for a
 * cart. Never throws: if `couponCode` no longer qualifies (e.g. the
 * cart dropped below the coupon's minimum after an item was removed),
 * it's silently treated as not applied rather than blocking the read.
 * Explicit application of a *new* coupon (POST /cart/coupon) uses
 * evaluateCoupon directly instead, so that path can return a clear error.
 */
export function computeCartTotals(items, restaurant, couponCode) {
  const subtotal = items.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const baseDeliveryFee = restaurant ? restaurant.deliveryFee || 0 : 0;

  let discount = 0;
  let deliveryFee = baseDeliveryFee;
  let couponApplied = false;

  if (couponCode) {
    const coupon = getCoupon(couponCode);
    const evaluation = evaluateCoupon(coupon, subtotal, baseDeliveryFee);
    if (evaluation.valid) {
      discount = evaluation.discount;
      deliveryFee = evaluation.deliveryFee;
      couponApplied = true;
    }
  }

  const taxes = round2(subtotal * TAX_RATE);
  const grandTotal = Math.max(round2(subtotal - discount + deliveryFee + taxes), 0);

  return {
    subtotal: round2(subtotal),
    deliveryFee: round2(deliveryFee),
    taxes,
    discount: round2(discount),
    grandTotal,
    couponApplied,
  };
}

function round2(value) {
  return Math.round(value * 100) / 100;
}
