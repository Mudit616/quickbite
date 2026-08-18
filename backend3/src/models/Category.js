// src/models/Category.js
//
// Step 4 (Restaurant module). Categories are groupings restaurants can
// be tagged/browsed by (e.g. "Pizza", "Biryani"). `scope` controls
// whether a category is a site-wide filter ("global") or belongs to one
// specific restaurant's own menu sections ("restaurant") — the latter
// is included now per the schema spec, but nothing yet references it
// from Menu, since Menu is out of scope for this step.

import mongoose from "mongoose";

const { Schema } = mongoose;

const categorySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name must be at most 50 characters"],
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    scope: {
      type: String,
      enum: {
        values: ["global", "restaurant"],
        message: 'scope must be either "global" or "restaurant"',
      },
      default: "global",
    },
    restaurant: {
      type: Schema.Types.ObjectId,
      ref: "Restaurant",
      default: null,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

// A "restaurant"-scoped category must reference a restaurant, and a
// "global" one must not — enforced via a path validator so it surfaces
// as a normal Mongoose ValidationError (-> 400 via errorHandler.middleware.js),
// no matter which controller/script writes a Category.
categorySchema.path("restaurant").validate(function validateRestaurantRef(value) {
  if (this.scope === "restaurant") return !!value;
  if (this.scope === "global") return value === null || value === undefined;
  return true;
}, 'A "restaurant"-scoped category requires a restaurant, and a "global" one must not have one.');

categorySchema.index({ scope: 1, sortOrder: 1 });
categorySchema.index({ restaurant: 1 });

categorySchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const Category = mongoose.model("Category", categorySchema);

export default Category;
