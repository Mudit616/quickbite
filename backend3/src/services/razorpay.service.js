// src/services/razorpay.service.js
//
// All Razorpay-specific logic lives here, mirroring the existing
// order.service.js / cart.service.js split (controllers stay thin).
// Two responsibilities only:
//   1. createRazorpayOrderForCart — server computes the payable amount
//      from the caller's *actual* cart (via cart.service.js's existing
//      computeCartTotals, the same function placeOrderFromCart uses),
//      then asks Razorpay to create a matching order. The frontend
//      never gets to say what the amount is.
//   2. verifyRazorpaySignature — re-derives the HMAC signature
//      Razorpay's Checkout callback claims to have, using the secret
//      (server-only), and compares it. Nothing is ever trusted just
//      because the frontend reports "payment succeeded".

import crypto from "crypto";
import Razorpay from "razorpay";
import { env } from "../config/env.js";
import ApiError from "../utils/ApiError.js";
import { computeCartTotals } from "./cart.service.js";

let client = null;

/**
 * Lazily constructs the Razorpay SDK client. Lazy (rather than at
 * module load) so a missing RAZORPAY_KEY_ID/SECRET only breaks the
 * two routes that actually need it, instead of crashing the whole
 * server at boot — every other payment method (cod/card/upi) and
 * every other feature must keep working with no .env changes.
 */
function getRazorpayClient() {
  if (!env.razorpay.keyId || !env.razorpay.keySecret) {
    throw ApiError.internal("Razorpay is not configured on this server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.");
  }
  if (!client) {
    client = new Razorpay({ key_id: env.razorpay.keyId, key_secret: env.razorpay.keySecret });
  }
  return client;
}

/**
 * Creates a Razorpay order sized to the caller's current cart.
 * Amount is in paise (Razorpay's smallest-unit convention), computed
 * server-side from `computeCartTotals` — the exact same totals
 * placeOrderFromCart() will use once payment is verified, so the
 * amount charged and the amount the QuickBite order is created for
 * can never drift apart.
 *
 * @returns {Promise<{ razorpayOrderId: string, amount: number, currency: string, keyId: string }>}
 */
export async function createRazorpayOrderForCart(cart, restaurant) {
  if (!cart || cart.items.length === 0) {
    throw ApiError.badRequest("Your cart is empty.");
  }
  if (!restaurant || !restaurant.isActive) {
    throw ApiError.badRequest("This restaurant is currently unavailable.");
  }

  const totals = computeCartTotals(cart.items, restaurant, cart.couponCode);
  const amountInPaise = Math.round(totals.grandTotal * 100);

  if (amountInPaise <= 0) {
    throw ApiError.badRequest("Order total must be greater than zero to pay with Razorpay.");
  }

  const razorpay = getRazorpayClient();
  const razorpayOrder = await razorpay.orders.create({
    amount: amountInPaise,
    currency: "INR",
    // Receipt is just a human-readable reference on Razorpay's
    // dashboard, capped at 40 chars per their API.
    receipt: `qb-${cart.user}-${Date.now()}`.slice(0, 40),
    payment_capture: 1,
  });

  return {
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    keyId: env.razorpay.keyId,
  };
}

/**
 * Verifies a Razorpay Checkout success callback's signature against
 * the secret. Razorpay's documented scheme: HMAC-SHA256 of
 * "{razorpay_order_id}|{razorpay_payment_id}" using the key secret,
 * hex-encoded, must equal razorpay_signature. Only if this passes can
 * the payment be trusted as genuine — never trust a plain "success"
 * flag from the frontend.
 */
export function verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  if (!env.razorpay.keySecret) {
    throw ApiError.internal("Razorpay is not configured on this server.");
  }
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    throw ApiError.badRequest("Missing Razorpay payment details.");
  }

  const expectedSignature = crypto
    .createHmac("sha256", env.razorpay.keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  // Constant-time comparison — signatures are equal-length hex
  // strings, so timingSafeEqual is safe to use directly.
  const expected = Buffer.from(expectedSignature, "utf8");
  const actual = Buffer.from(razorpaySignature, "utf8");
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    return false;
  }
  return true;
}
