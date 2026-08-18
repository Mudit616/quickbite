// src/models/MenuItem.js
//
// Step 5 (Menu module). A menu item belongs to exactly one restaurant
// and exactly one category (both required, single ObjectId refs — not
// arrays), per the business rules for this step. Cart/Orders/Wishlist/
// Reviews are out of scope and are NOT referenced from this schema.

import mongoose from "mongoose";

const { Schema } = mongoose;

// ---------------------------------------------------------------------
// Customization subdocuments — a menu item can carry a list of
// customization groups (e.g. "Size", "Toppings"), each with its own
// options (e.g. "Large" +₹50). `type` controls single- vs multi-select
// on the frontend; `required` controls whether the group must be
// answered before the item can be added to a cart (Cart is a later
// step, but the flag belongs on the data now).
// ---------------------------------------------------------------------
const customizationOptionSchema = new Schema(
  {
    id: {
      type: String,
      required: [true, "Customization option id is required"],
      trim: true,
    },
    label: {
      type: String,
      required: [true, "Customization option label is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Customization option price is required"],
      min: [0, "Customization option price cannot be negative"],
    },
  },
  { _id: false },
);

const customizationSchema = new Schema(
  {
    id: {
      type: String,
      required: [true, "Customization id is required"],
      trim: true,
    },
    label: {
      type: String,
      required: [true, "Customization label is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: {
        values: ["single", "multiple"],
        message: 'Customization type must be either "single" or "multiple"',
      },
      required: [true, "Customization type is required"],
    },
    required: {
      type: Boolean,
      default: false,
    },
    options: {
      type: [customizationOptionSchema],
      default: [],
      validate: {
        validator: (opts) => Array.isArray(opts) && opts.length > 0,
        message: "Each customization must have at least one option.",
      },
    },
  },
  { _id: false },
);

// ---------------------------------------------------------------------
// MenuItem
// ---------------------------------------------------------------------
const menuItemSchema = new Schema(
  {
    restaurant: {
      type: Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "restaurant is required"],
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "category is required"],
    },
    name: {
      type: String,
      required: [true, "Menu item name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name must be at most 100 characters"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Description must be at most 500 characters"],
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    basePrice: {
      type: Number,
      required: [true, "basePrice is required"],
      min: [0, "basePrice cannot be negative"],
    },
    calories: {
      type: Number,
      default: null,
      min: [0, "Calories cannot be negative"],
    },
    prepTime: {
      type: Number, // minutes
      default: null,
      min: [0, "Prep time cannot be negative"],
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be negative"],
      max: [5, "Rating cannot exceed 5"],
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: [0, "Rating count cannot be negative"],
    },
    veg: {
      type: Boolean,
      default: false,
    },
    isBestSellerEligible: {
      type: Boolean,
      default: false,
    },
    customizations: {
      type: [customizationSchema],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

// ---------------------------------------------------------------------
// Indexes — support the search/filter surface required by
// GET /restaurants/:restaurantId/menu without a full-text-search add-on.
// ---------------------------------------------------------------------
menuItemSchema.index({ restaurant: 1, category: 1 });
menuItemSchema.index({ name: "text", description: "text" });
menuItemSchema.index({ restaurant: 1, isAvailable: 1 });

// ---------------------------------------------------------------------
// JSON output shape — same _id -> id convention as the rest of the app.
// ---------------------------------------------------------------------
menuItemSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const MenuItem = mongoose.model("MenuItem", menuItemSchema);

export default MenuItem;
