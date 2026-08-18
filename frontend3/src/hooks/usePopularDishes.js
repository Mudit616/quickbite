import { useEffect, useState } from "react";
import { listRestaurants } from "../services/restaurant.service";
import { getMenuByRestaurant } from "../services/menu.service";

// The backend has no cross-restaurant "popular dishes" endpoint (menu
// items belong to one restaurant each), so this composes one from
// endpoints that do exist: the top restaurants by popularity, then
// each of their menus, flattened and ranked by item rating. Mirrors
// what a real "trending dishes" feed would look like without adding
// a new backend surface for a homepage-only feature.
const SOURCE_RESTAURANT_COUNT = 6;
const DISH_COUNT = 8;

/**
 * @returns {{ dishes: object[], loading: boolean, failed: boolean }}
 * Each dish is a real MenuItem (adapted with `price`) plus
 * `restaurantId` and `restaurantName` so cards can link back to the
 * correct restaurant and add-to-cart against the right one.
 */
export function usePopularDishes() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);

    listRestaurants({ sort: "popularity", limit: SOURCE_RESTAURANT_COUNT })
      .then(({ restaurants }) =>
        Promise.all(
          restaurants.map((restaurant) =>
            getMenuByRestaurant(restaurant.id)
              .then((menuData) => ({ restaurant, categories: menuData.categories }))
              .catch(() => ({ restaurant, categories: [] })),
          ),
        ),
      )
      .then((perRestaurant) => {
        if (cancelled) return;

        const flat = perRestaurant.flatMap(({ restaurant, categories }) =>
          categories
            .flatMap((cat) => cat.items)
            .map((item) => ({
              ...item,
              price: item.price ?? item.basePrice,
              restaurantId: restaurant.id,
              restaurantName: restaurant.name,
            })),
        );

        const ranked = flat
          .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.isBestSellerEligible ? 1 : 0))
          .slice(0, DISH_COUNT);

        setDishes(ranked);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed to load popular dishes:", err.message);
        setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { dishes, loading, failed };
}
