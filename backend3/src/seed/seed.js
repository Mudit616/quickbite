// src/seed/seed.js
//
// Populates MongoDB with restaurants, menu categories, and menu items
// (including customization groups/options) by reusing the frontend's
// existing mock data — see src/seed/vendor/ for verbatim copies of
// frontend/quickbite/src/constants/mockRestaurants.js and
// mockMenuData.js. No mock objects are hand-retyped here; this file
// only maps the mock shape onto the Mongoose schemas and upserts.
//
// Coupons are NOT seeded: the backend has no Coupon collection —
// coupon.service.js defines WELCOME50/FLAT100/FREEDEL as a hardcoded
// in-memory map by design (see that file's header comment), so there
// is nothing in the database for coupons to seed.
//
// Idempotent by design: every write is an upsert keyed on a natural,
// human-meaningful key (owner email, restaurant name, category
// name+scope, menu item name+restaurant) rather than a random id, so
// running `npm run seed` any number of times converges on the same
// data instead of duplicating it.
//
// Run with: npm run seed

import mongoose from "mongoose";
import { env, validateEnv } from "../config/env.js";
import { connectDB, disconnectDB } from "../config/db.js";

import User from "../models/User.js";
import Restaurant from "../models/Restaurant.js";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";

import { ALL_RESTAURANTS } from "./vendor/mockRestaurants.js";
import { MENU_TEMPLATE, getMenuForRestaurant, getRestaurantExtras } from "./vendor/mockMenuData.js";

// ---------------------------------------------------------------------
// Seed owner account — Restaurant.owner is a required ref to a User.
// The mock data has no notion of restaurant owners, so every seeded
// restaurant is attached to one dedicated, idempotent seed account
// instead of inventing per-restaurant users that don't exist anywhere
// else in the mock data.
// ---------------------------------------------------------------------
const SEED_OWNER_EMAIL = "seed-owner@quickbite.local";
const SEED_OWNER_NAME = "QuickBite Seed Restaurants";
// Only ever used to satisfy User's required/minlength(8) password rule
// for an account that has no login flow exposed to it in this seed.
const SEED_OWNER_PASSWORD = "SeedOwner!12345";

async function seedOwner() {
  let owner = await User.findOne({ email: SEED_OWNER_EMAIL });
  if (!owner) {
    // .create() (not findOneAndUpdate) so the pre("save") hook actually
    // hashes the password.
    owner = await User.create({
      name: SEED_OWNER_NAME,
      email: SEED_OWNER_EMAIL,
      password: SEED_OWNER_PASSWORD,
      role: "admin",
    });
    console.log(`[seed] created seed owner user (${owner.email})`);
  } else {
    console.log(`[seed] seed owner user already exists (${owner.email})`);
  }
  return owner;
}

// ---------------------------------------------------------------------
// Categories — MENU_TEMPLATE's 6 sections (Starters, Pizza, Burger,
// Mains, Desserts, Drinks) are shared by every restaurant in the mock
// data, so they're seeded once as global categories and referenced by
// every restaurant's menu items, rather than duplicated per restaurant.
// ---------------------------------------------------------------------
async function seedCategories() {
  const byMockId = new Map();

  for (const [index, section] of MENU_TEMPLATE.entries()) {
    const firstItemImage = section.items?.[0]?.image || "";

    const category = await Category.findOneAndUpdate(
      { name: section.name, scope: "global" },
      {
        $set: {
          image: firstItemImage,
          sortOrder: index,
        },
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    );

    byMockId.set(section.id, category);
  }

  console.log(`[seed] categories ready: ${byMockId.size}`);
  return byMockId;
}

// ---------------------------------------------------------------------
// Restaurants — ALL_RESTAURANTS mapped 1:1 onto the Restaurant schema.
// Two fields don't exist in the mock listing data (`address`, `owner`)
// because the frontend never needed them for its own mock rendering;
// `address` is filled in from getRestaurantExtras() (the same
// generator the frontend uses for its restaurant-detail page), and
// `owner` is the seed owner account created above.
// ---------------------------------------------------------------------
function mapMockRestaurantToSchema(mock, ownerId) {
  const extras = getRestaurantExtras(mock);

  return {
    name: mock.name,
    cuisines: mock.cuisines,
    image: mock.image,
    rating: mock.rating,
    deliveryTime: mock.deliveryTime,
    deliveryFee: mock.deliveryFee,
    priceForTwo: mock.priceForTwo,
    popularity: mock.popularity,
    veg: mock.veg,
    offer: mock.offer || "",
    address: extras.address,
    owner: ownerId,
    isActive: true,
  };
}

async function seedRestaurants(ownerId) {
  const byMockId = new Map();

  for (const mock of ALL_RESTAURANTS) {
    const payload = mapMockRestaurantToSchema(mock, ownerId);

    const restaurant = await Restaurant.findOneAndUpdate(
      { name: payload.name },
      { $set: payload },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    );

    byMockId.set(mock.id, restaurant);
  }

  console.log(`[seed] restaurants ready: ${byMockId.size}`);
  return byMockId;
}

// ---------------------------------------------------------------------
// Menu items — getMenuForRestaurant() is the same deterministic
// generator the frontend calls to "personalize" the shared menu
// template per restaurant (per-restaurant price jitter, best-seller
// eligibility, etc.), so each seeded restaurant gets the same variety
// a user would see if the frontend were still running on mock data.
// customizations map onto MenuItem's schema field for field.
// ---------------------------------------------------------------------
async function seedMenuItems(restaurantsByMockId, categoriesByMockId) {
  let count = 0;

  for (const mock of ALL_RESTAURANTS) {
    const restaurant = restaurantsByMockId.get(mock.id);
    const { categories } = getMenuForRestaurant(mock.id);

    for (const section of categories) {
      const category = categoriesByMockId.get(section.id);

      for (const item of section.items) {
        const payload = {
          restaurant: restaurant._id,
          category: category._id,
          name: item.name,
          description: item.description || "",
          image: item.image || "",
          basePrice: item.price ?? item.basePrice,
          calories: item.calories ?? null,
          prepTime: item.prepTime ?? null,
          rating: item.rating || 0,
          veg: !!item.veg,
          isBestSellerEligible: !!item.isBestSellerEligible,
          customizations: item.customizations || [],
          isAvailable: true,
        };

        await MenuItem.findOneAndUpdate(
          { restaurant: restaurant._id, name: payload.name },
          { $set: payload },
          { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
        );

        count += 1;
      }
    }
  }

  console.log(`[seed] menu items ready: ${count}`);
  return count;
}

async function run() {
  validateEnv();
  await connectDB();

  try {
    const owner = await seedOwner();
    const categoriesByMockId = await seedCategories();
    const restaurantsByMockId = await seedRestaurants(owner._id);
    const menuItemCount = await seedMenuItems(restaurantsByMockId, categoriesByMockId);

    console.log("\n[seed] Done.");
    console.log(`[seed]   restaurants: ${restaurantsByMockId.size}`);
    console.log(`[seed]   categories:  ${categoriesByMockId.size}`);
    console.log(`[seed]   menu items:  ${menuItemCount}`);
    console.log("[seed]   coupons:     0 (hardcoded in coupon.service.js — not stored in MongoDB)");
  } catch (err) {
    console.error("[seed] Failed:", err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

run();
