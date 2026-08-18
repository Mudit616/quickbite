// src/models/Order.js
//
// Step 7 (Orders module). An order is a frozen snapshot of a cart at
// the moment it was placed: restaurant details, address, and every
// line's name/image/price are all copied in (never referenced live),
// so later edits to the Restaurant, MenuItem, or the user's saved
// address can never alter a historical order — matches the pattern
// already used by Cart.js for its own item snapshots.

import mongoose from "mongoose";

const { Schema } = mongoose;

// ---------------------------------------------------------------------
// Order status — the full lifecycle an order can move through.
// Exported so order.service.js can validate transitions against it.
// ---------------------------------------------------------------------
export const ORDER_STATUSES = ["placed", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"];

// ---------------------------------------------------------------------
// Payment method — "cod"/"card"/"upi" predate any real gateway (card/
// upi are still a cosmetic-only form on the frontend, unchanged here).
// "razorpay" is the one real gateway integration: orders placed with
// it only ever reach placeOrderFromCart() after the backend has
// independently verified a Razorpay payment signature (see
// razorpay.service.js) — see paymentStatus below for how that's
// recorded.
// ---------------------------------------------------------------------
export const PAYMENT_METHODS = ["cod", "card", "upi", "razorpay"];

// ---------------------------------------------------------------------
// Payment status — separate from `status` (the delivery/fulfillment
// lifecycle above). Only the Razorpay flow ever sets this to "paid"
// (only after server-side signature verification succeeds); cod/card/
// upi orders are left at the "pending" default, same as before this
// field existed, so nothing about their behavior changes.
// ---------------------------------------------------------------------
export const PAYMENT_STATUSES = ["pending", "paid", "failed"];

// ---------------------------------------------------------------------
// Selected customization snapshot — same shape as Cart.js's
// selectedOptionSchema, copied rather than shared so Cart and Order
// can evolve independently.
// ---------------------------------------------------------------------
const selectedOptionSchema = new Schema(
  {
    customizationId: { type: String, required: [true, "customizationId is required"], trim: true },
    customizationLabel: { type: String, default: "", trim: true },
    optionId: { type: String, required: [true, "optionId is required"], trim: true },
    optionLabel: { type: String, default: "", trim: true },
    price: { type: Number, required: [true, "price is required"], min: [0, "price cannot be negative"] },
  },
  { _id: false },
);

// ---------------------------------------------------------------------
// Order line — a frozen copy of a cart line at checkout time. `menuItem`
// is kept only as a soft reference (e.g. for "reorder" or analytics);
// name/image/unitPrice are the source of truth for display, so a later
// menu edit never changes what a past order shows.
// ---------------------------------------------------------------------
const orderItemSchema = new Schema(
  {
    menuItem: { type: Schema.Types.ObjectId, ref: "MenuItem", required: [true, "menuItem is required"] },
    name: { type: String, required: [true, "name is required"], trim: true },
    image: { type: String, default: "", trim: true },
    unitPrice: { type: Number, required: [true, "unitPrice is required"], min: [0, "unitPrice cannot be negative"] },
    quantity: { type: Number, required: [true, "quantity is required"], min: [1, "quantity must be at least 1"] },
    selectedOptions: { type: [selectedOptionSchema], default: [] },
  },
  { _id: false },
);

// ---------------------------------------------------------------------
// Restaurant snapshot — captured from the Restaurant document at
// checkout time. Do not reference the live document for display.
// ---------------------------------------------------------------------
const restaurantSnapshotSchema = new Schema(
  {
    name: { type: String, required: [true, "Restaurant name is required"], trim: true },
    image: { type: String, default: "", trim: true },
    cuisines: { type: [String], default: [] },
  },
  { _id: false },
);

// ---------------------------------------------------------------------
// Address snapshot — captured from the user's saved address at
// checkout time. Do not reference the live address subdocument.
// ---------------------------------------------------------------------
const addressSnapshotSchema = new Schema(
  {
    label: { type: String, required: [true, "Address label is required"], trim: true },
    fullAddress: { type: String, required: [true, "Full address is required"], trim: true },
    phone: { type: String, required: [true, "Phone number is required"], trim: true },
  },
  { _id: false },
);

// ---------------------------------------------------------------------
// Timeline entry — appended automatically whenever `status` changes
// (see order.service.js#appendTimelineEntry), so the order carries its
// own history without a separate audit collection.
// ---------------------------------------------------------------------
const timelineEntrySchema = new Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    orderNumber: {
      type: String,
      required: [true, "orderNumber is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "user is required"],
    },
    restaurant: {
      type: Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "restaurant is required"],
    },
    restaurantSnapshot: {
      type: restaurantSnapshotSchema,
      required: [true, "restaurantSnapshot is required"],
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: "An order must have at least one item.",
      },
    },
    address: {
      type: addressSnapshotSchema,
      required: [true, "address is required"],
    },
    paymentMethod: {
      type: String,
      enum: { values: PAYMENT_METHODS, message: `paymentMethod must be one of: ${PAYMENT_METHODS.join(", ")}` },
      required: [true, "paymentMethod is required"],
    },
    instructions: {
      type: String,
      default: "",
      trim: true,
      maxlength: [300, "Instructions must be at most 300 characters"],
    },
    promoCode: {
      type: String,
      default: null,
      trim: true,
      uppercase: true,
    },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    taxes: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0, default: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    etaMinutes: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "placed",
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
    },
    // ---------------------------------------------------------------
    // Payment fields — all optional/default so every pre-existing
    // order document (created before this field existed) still loads
    // and serializes exactly as before. Only razorpay.service.js ever
    // writes razorpayOrderId/razorpayPaymentId/razorpaySignature or
    // sets paymentStatus to anything other than the default.
    // ---------------------------------------------------------------
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "pending",
    },
    // Sparse + unique: most orders (cod/card/upi) never set this, and
    // sparse lets those coexist without colliding on `null`. For
    // razorpay orders it's the idempotency key — verifyRazorpayPayment
    // looks an existing order up by this before creating a new one, so
    // a retried/duplicated verify call can never create two QuickBite
    // orders for the same Razorpay order.
    razorpayOrderId: { type: String, default: undefined },
    razorpayPaymentId: { type: String, default: undefined },
    razorpaySignature: { type: String, default: undefined },
  },
  { timestamps: true },
);

orderSchema.index({ razorpayOrderId: 1 }, { unique: true, sparse: true });

// ---------------------------------------------------------------------
// Indexes — support "my orders" history lookups and admin listing.
// ---------------------------------------------------------------------
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
// (razorpayOrderId's unique+sparse index is declared just above, next
// to the field, since it's a payment-integrity constraint rather than
// a query-performance index like these two.)

// ---------------------------------------------------------------------
// JSON output shape — same _id -> id convention as the rest of the app.
// ---------------------------------------------------------------------
orderSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
