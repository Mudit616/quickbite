// src/models/Restaurant.js
//
// Step 4 (Restaurant module). A restaurant is owned/managed by a single
// User (the `owner` field — typically an admin-created account for the
// restaurant's staff, referenced but never embedded, matching how the
// architecture doc keeps User the single source of truth for accounts).
// Menu/Cart/Orders/Wishlist/Reviews are explicitly out of scope here and
// are NOT referenced from this schema — later steps can add refs without
// touching what's built now.

import mongoose from "mongoose";

const { Schema } = mongoose;

const restaurantSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Restaurant name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name must be at most 100 characters"],
    },
    cuisines: {
      type: [String],
      default: [],
      set: (arr) => (Array.isArray(arr) ? arr.map((c) => String(c).trim()).filter(Boolean) : arr),
    },
    image: {
      type: String,
      default: "",
      trim: true,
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
    deliveryTime: {
      type: Number, // minutes
      required: [true, "Delivery time is required"],
      min: [0, "Delivery time cannot be negative"],
    },
    deliveryFee: {
      type: Number,
      default: 0,
      min: [0, "Delivery fee cannot be negative"],
    },
    priceForTwo: {
      type: Number,
      required: [true, "Price for two is required"],
      min: [0, "Price for two cannot be negative"],
    },
    popularity: {
      type: Number, // used as the default ranking signal for ?sort=popularity
      default: 0,
      min: [0, "Popularity cannot be negative"],
    },
    veg: {
      type: Boolean,
      default: false,
    },
    offer: {
      type: String,
      default: "",
      trim: true,
    },
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Owner is required"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

// ---------------------------------------------------------------------
// Indexes — support the search/filter/sort surface required by
// GET /api/v1/restaurants without a full-text-search add-on.
// ---------------------------------------------------------------------
restaurantSchema.index({ name: "text", cuisines: "text" });
restaurantSchema.index({ popularity: -1 });
restaurantSchema.index({ rating: -1 });
restaurantSchema.index({ owner: 1 });

// ---------------------------------------------------------------------
// JSON output shape — same _id -> id convention as User.js, so the
// frontend consumes every resource the same way.
// ---------------------------------------------------------------------
restaurantSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const Restaurant = mongoose.model("Restaurant", restaurantSchema);

export default Restaurant;
