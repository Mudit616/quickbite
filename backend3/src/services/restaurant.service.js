// src/services/restaurant.service.js
//
// Business logic for turning GET /api/v1/restaurants query params into
// a Mongoose filter + sort + pagination plan. Kept out of the
// controller (same split as auth.service.js) so it's independently
// testable and the controller stays a thin orchestration layer.

const SORT_OPTIONS = {
  popularity: { popularity: -1 },
  rating: { rating: -1 },
  deliveryTime: { deliveryTime: 1 },
  priceLowHigh: { priceForTwo: 1 },
  priceHighLow: { priceForTwo: -1 },
};

const DEFAULT_SORT = { popularity: -1, createdAt: -1 };
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

/**
 * Builds the Mongoose filter object for GET /restaurants from raw,
 * already-validated query params (search, rating, veg, cuisines,
 * maxDeliveryTime, minPrice, maxPrice).
 */
export function buildRestaurantFilter(query) {
  const filter = {};

  if (query.search) {
    // Case-insensitive PARTIAL match on name/cuisines (e.g. "p", "pi",
    // "piz", "pizza" all match "Pizza"). Mongo's $text operator only
    // matches whole tokens/prefixes via stemming, so a plain regex is
    // used instead to guarantee true substring matching as required.
    const term = escapeRegex(String(query.search).trim());
    if (term) {
      const re = new RegExp(term, "i");
      filter.$or = [{ name: re }, { cuisines: re }];
    }
  }

  if (query.location) {
    // Separate from `search` (name/cuisines only, above) — this matches
    // the free-text delivery location against the restaurant's address,
    // so the Hero location box can filter results without touching the
    // dish/restaurant-name search behavior task 3 defines.
    const term = escapeRegex(String(query.location).trim());
    if (term) {
      filter.address = new RegExp(term, "i");
    }
  }

  if (query.rating !== undefined) {
    filter.rating = { $gte: Number(query.rating) };
  }

  if (query.veg !== undefined) {
    filter.veg = query.veg === true || query.veg === "true";
  }

  if (query.cuisines) {
    // Comma-separated list, e.g. ?cuisines=Pizza,Burgers
    const list = String(query.cuisines)
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    if (list.length > 0) {
      filter.cuisines = { $in: list.map((c) => new RegExp(`^${escapeRegex(c)}$`, "i")) };
    }
  }

  if (query.maxDeliveryTime !== undefined) {
    filter.deliveryTime = { ...filter.deliveryTime, $lte: Number(query.maxDeliveryTime) };
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.priceForTwo = {};
    if (query.minPrice !== undefined) filter.priceForTwo.$gte = Number(query.minPrice);
    if (query.maxPrice !== undefined) filter.priceForTwo.$lte = Number(query.maxPrice);
  }

  return filter;
}

/** Resolves the `?sort=` query param to a Mongoose sort object. */
export function resolveRestaurantSort(sort) {
  if (!sort) return DEFAULT_SORT;
  return SORT_OPTIONS[sort] || DEFAULT_SORT;
}

/** Resolves `?page=` / `?limit=` into page, limit, and skip, with safe bounds. */
export function resolvePagination(query) {
  let page = Number.parseInt(query.page, 10);
  let limit = Number.parseInt(query.limit, 10);

  if (!Number.isInteger(page) || page < 1) page = DEFAULT_PAGE;
  if (!Number.isInteger(limit) || limit < 1) limit = DEFAULT_LIMIT;
  if (limit > MAX_LIMIT) limit = MAX_LIMIT;

  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

/** Escapes user input before it's interpolated into a RegExp. */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
