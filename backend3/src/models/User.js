// src/models/User.js
//
// Per architecture doc §2.1 (Users) and §2.1 design note: addresses are
// embedded on the User document (not a separate top-level collection) —
// small, user-owned, always fetched with the user, matching the shape
// AddAddressModal / OrderContext already use on the frontend.

import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { env } from "../config/env.js";

const { Schema } = mongoose;

// ---------------------------------------------------------------------
// Address subdocument — matches MOCK_ADDRESSES exactly:
// { label, type, line1, line2, city, state, pincode, phone, isDefault }
// Each address keeps its own _id so it can be referenced/removed
// individually (POST/DELETE /users/me/addresses/:addressId, Step 4+).
// ---------------------------------------------------------------------
// ---------------------------------------------------------------------
// Step 7.5 (User Address module) additions — fullName/landmark/country/
// latitude/longitude are net-new fields with no prior consumer, so they
// are added here purely additively. label/type/line1/line2/city/state/
// pincode/phone/isDefault are UNCHANGED on purpose: order.service.js's
// buildAddressSnapshot() and order.validator.js already read/depend on
// those exact field names, and Step 7.5 is explicitly forbidden from
// touching the Orders module. The Address API (address.controller.js)
// maps its external addressLine1/addressLine2/postalCode contract to
// these internal line1/line2/pincode fields at the edge, so Orders never
// notices anything changed underneath it.
// ---------------------------------------------------------------------
const addressSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    type: { type: String, enum: ["home", "work", "other"], default: "home" },
    fullName: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true, default: "" },
    landmark: { type: String, trim: true, default: "" },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    country: { type: String, trim: true, default: "India" },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    phone: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true, timestamps: true },
);

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name must be at most 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false, // never returned by default — must opt in with .select("+password")
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    avatarSeed: {
      type: String,
      default: "",
    },
    addresses: {
      type: [addressSchema],
      default: [],
    },
    resetPasswordToken: {
      type: String,
      select: false, // hashed token, never returned by default
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true },
);

// ---------------------------------------------------------------------
// Password hashing — runs automatically on both register (new user
// save) and reset-password (existing user, password field replaced with
// a new plaintext value). Only re-hashes when the password actually
// changed, so unrelated updates (e.g. profile name edits) don't
// re-hash an already-hashed value.
// ---------------------------------------------------------------------
userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(env.bcryptSaltRounds);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

/**
 * Compares a plaintext candidate password against this user's hash.
 * Requires the document to have been fetched with `.select("+password")`.
 */
userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// ---------------------------------------------------------------------
// JSON output shape — every response containing a user goes through
// this transform automatically (JSON.stringify calls toJSON). Maps
// _id -> id (matches the frontend's existing `.id` usage), and strips
// anything that should never leave the server even if it was selected.
// ---------------------------------------------------------------------
userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    delete ret.resetPasswordToken;
    delete ret.resetPasswordExpires;
    return ret;
  },
});

const User = mongoose.model("User", userSchema);

export default User;
