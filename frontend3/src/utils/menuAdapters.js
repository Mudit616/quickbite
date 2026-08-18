// src/utils/menuAdapters.js
//
// Shapes GET /restaurants/:id/menu's response (menu.service.js's
// groupItemsByCategory: [{ category: {id,name,image,sortOrder}, items }])
// into the { categories, bestSellers, recommended } shape the existing
// presentational components (RestaurantDetails, HighlightStrip,
// MenuSection, FoodCard, HighlightCard, CustomizeModal, ...) were built
// against — matching what constants/mockMenuData.js's
// getMenuForRestaurant() used to return, so none of those components
// need to change.
//
// Two gaps the backend doesn't cover (by design — it has no "curated
// picks" concept), bridged here instead:
//   - `price`      MenuItem stores `basePrice`; every component reads
//                   `item.price`, so it's aliased on the way in.
//   - `recommended` MenuItem has `isBestSellerEligible` (mirrored as
//                   `isBestSeller`), but nothing marks "recommended".
//                   Highest-rated items outside the best-seller set
//                   stand in for that curated list.

const MAX_HIGHLIGHTS = 4;

function withDisplayPrice(item) {
  return { ...item, price: item.price ?? item.basePrice };
}

/**
 * @param {Array<{ category: object, items: object[] }>} categoryGroups
 * @returns {{ categories: object[], bestSellers: object[], recommended: object[] }}
 */
export function adaptMenu(categoryGroups = []) {
  const categories = categoryGroups.map((group) => ({
    ...group.category,
    items: group.items.map(withDisplayPrice),
  }));

  const flatItems = categories.flatMap((cat) => cat.items);

  const bestSellers = flatItems
    .filter((item) => item.isBestSellerEligible)
    .slice(0, MAX_HIGHLIGHTS)
    .map((item) => ({ ...item, isBestSeller: true }));

  const bestSellerIds = new Set(bestSellers.map((item) => item.id));
  const recommended = flatItems
    .filter((item) => !bestSellerIds.has(item.id))
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, MAX_HIGHLIGHTS)
    .map((item) => ({ ...item, isRecommended: true }));

  return { categories, bestSellers, recommended };
}
