// src/models/Cart.js
//
// Step 6 (Cart module). One cart document per user (`user` is unique),
// holding a snapshot of each line's price/name/image at the moment it
// was added — so a later price change on the MenuItem doesn't silently
// alter an item already sitting in someone's cart. `restaurant` is null
// on an empty cart and gets set/reset as items are added — enforced in
// cart.service.js, not here, per the "one restaurant per cart" rule.

import mongoose from "mongoose";

const { Schema } = mongoose;

// ---------------------------------------------------------------------
// Snapshot of one selected customization option, captured at add-time
// so the cart line is self-contained (no need to re-populate MenuItem
// just to render what was picked or how much it added to the price).
// ---------------------------------------------------------------------
const selectedOptionSchema = new Schema(
  {
    customizationId: {
      type: String,
      required: [true, "customizationId is required"],
      trim: true,
    },
    customizationLabel: {
      type: String,
      default: "",
      trim: true,
    },
    optionId: {
      type: String,
      required: [true, "optionId is required"],
      trim: true,
    },
    optionLabel: {
      type: String,
      default: "",
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "price is required"],
      min: [0, "price cannot be negative"],
    },
  },
  { _id: false },
);

// ---------------------------------------------------------------------
// One cart line. `lineId` (not Mongo's `_id`) is the stable public
// identifier used by PATCH/DELETE /cart/items/:lineId, generated in
// cart.service.js. `unitPrice` is basePrice + selected option prices,
// frozen at the moment the line was created.
// ---------------------------------------------------------------------
const cartItemSchema = new Schema(
  {
    lineId: {
      type: String,
      required: [true, "lineId is required"],
    },
    menuItem: {
      type: Schema.Types.ObjectId,
      ref: "MenuItem",
      required: [true, "menuItem is required"],
    },
    name: {
      type: String,
      required: [true, "name is required"],
      trim: true,
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    unitPrice: {
      type: Number,
      required: [true, "unitPrice is required"],
      min: [0, "unitPrice cannot be negative"],
    },
    quantity: {
      type: Number,
      required: [true, "quantity is required"],
      min: [1, "quantity must be at least 1"],
    },
    selectedOptions: {
      type: [selectedOptionSchema],
      default: [],
    },
  },
  { _id: false },
);

const cartSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "user is required"],
      unique: true,
    },
    restaurant: {
      type: Schema.Types.ObjectId,
      ref: "Restaurant",
      default: null,
    },
    items: {
      type: [cartItemSchema],
      default: [],
    },
    couponCode: {
      type: String,
      default: null,
      trim: true,
      uppercase: true,
    },
  },
  { timestamps: true }, // gives createdAt + the `updatedAt` the spec asks for
);

cartSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const Cart = mongoose.model("Cart", cartSchema);

export default Cart;
