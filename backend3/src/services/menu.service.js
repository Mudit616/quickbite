// src/services/menu.service.js
//
// Business logic that isn't tied to parsing/formatting one HTTP
// request: turning a flat list of MenuItems into the
// restaurant -> category -> items shape the frontend expects, building
// the filter for GET /restaurants/:restaurantId/menu, and computing a
// menu item's total price once customizations are factored in. Kept
// out of the controller — same split as restaurant.service.js.

/**
 * Builds the Mongoose filter for GET /restaurants/:restaurantId/menu
 * from raw, already-validated query params (search, category, veg,
 * bestSeller). `restaurantId` is always required and `isAvailable` is
 * always forced to true — unavailable items must never appear in a
 * customer-facing menu response, per the module's business rules.
 */
export function buildMenuItemFilter(restaurantId, query = {}) {
  const filter = { restaurant: restaurantId, isAvailable: true };

  if (query.search) {
    filter.$text = { $search: query.search };
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.veg !== undefined) {
    filter.veg = query.veg === true || query.veg === "true";
  }

  if (query.bestSeller !== undefined) {
    const wantsBestSeller = query.bestSeller === true || query.bestSeller === "true";
    filter.isBestSellerEligible = wantsBestSeller;
  }

  return filter;
}

/**
 * Groups a flat, already-populated (`category`) list of menu items into
 * the shape the existing frontend expects:
 *   [{ category: { id, name, image, sortOrder }, items: [...] }, ...]
 * Categories are ordered by `sortOrder` then `name`; items keep the
 * order they were queried in. Items whose `category` failed to populate
 * (e.g. a stale/deleted category id) are skipped rather than crashing
 * the response.
 */
export function groupItemsByCategory(items) {
  const groups = new Map();

  for (const item of items) {
    const category = item.category;
    if (!category || !category.id) continue;

    const key = String(category.id);
    if (!groups.has(key)) {
      groups.set(key, {
        category: {
          id: category.id,
          name: category.name,
          image: category.image,
          sortOrder: category.sortOrder,
        },
        items: [],
      });
    }
    groups.get(key).items.push(item);
  }

  return Array.from(groups.values()).sort((a, b) => {
    const bySortOrder = (a.category.sortOrder ?? 0) - (b.category.sortOrder ?? 0);
    if (bySortOrder !== 0) return bySortOrder;
    return String(a.category.name).localeCompare(String(b.category.name));
  });
}

/**
 * Computes a menu item's total price given a set of selected
 * customization option ids: basePrice + the price of every selected
 * option, across every customization group on the item. Selecting an
 * option id that doesn't exist on the item is silently ignored (adds
 * nothing) rather than throwing, since this is a pure calculation
 * helper — callers that need strict validation (e.g. the future Cart
 * module) should validate option ids themselves before calling this.
 */
export function calculateItemTotalPrice(menuItem, selectedOptionIds = []) {
  const selected = new Set(selectedOptionIds);
  let total = menuItem.basePrice;

  for (const customization of menuItem.customizations || []) {
    for (const option of customization.options || []) {
      if (selected.has(option.id)) {
        total += option.price;
      }
    }
  }

  return total;
}
