import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getRestaurantExtras } from "../constants/mockMenuData";
import { getRestaurantById } from "../services/restaurant.service";
import { getMenuByRestaurant } from "../services/menu.service";
import { adaptMenu } from "../utils/menuAdapters";
import { useMenuFilters } from "../hooks/useMenuFilters";
import { useScrollSpy } from "../hooks/useScrollSpy";

import RestaurantHeader from "../components/restaurantDetails/RestaurantHeader";
import RestaurantHeaderSkeleton from "../components/restaurantDetails/RestaurantHeaderSkeleton";
import RestaurantInfoBar from "../components/restaurantDetails/RestaurantInfoBar";
import MenuToolbar from "../components/restaurantDetails/MenuToolbar";
import CategoryNav from "../components/restaurantDetails/CategoryNav";
import HighlightStrip from "../components/restaurantDetails/HighlightStrip";
import MenuSection from "../components/restaurantDetails/MenuSection";
import FoodCardSkeleton from "../components/restaurantDetails/FoodCardSkeleton";
import EmptyMenuState from "../components/restaurantDetails/EmptyMenuState";

// Combined sticky-bar height (Navbar h-16 + CategoryNav ~56px) used so
// scroll-spy + click-to-jump land sections just below both bars.
const SCROLL_OFFSET = 132;

export default function RestaurantDetails() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState(null);
  const [menuFailed, setMenuFailed] = useState(false);
  // Tracks the menu fetch independently of `loading` (which only tracks
  // the restaurant fetch), so the menu section can keep showing its
  // skeleton until the menu itself has actually resolved or failed.
  const [menuLoading, setMenuLoading] = useState(true);

  const extras = useMemo(() => (restaurant ? getRestaurantExtras(restaurant) : null), [restaurant]);

  // Restaurant detail + its menu are independent GETs (menu.routes.js's
  // nested route only needs :restaurantId from the URL, not the fetched
  // restaurant doc), so they're fetched independently: a menu-fetch
  // failure (network hiccup, or adaptMenu throwing on odd data) must not
  // hide a restaurant that loaded fine on the backend.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setRestaurant(null);
    setMenu(null);
    setMenuFailed(false);
    setMenuLoading(true);
    window.scrollTo({ top: 0, behavior: "instant" });

    getRestaurantById(id)
      .then((restaurantData) => {
        if (!cancelled) setRestaurant(restaurantData);
      })
      .catch((err) => {
        if (cancelled) return;
        // 404 (unknown id) and 400 (malformed id) both resolve to the
        // same "not on QuickBite" empty state below — restaurant stays null.
        console.error("Failed to load restaurant:", err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    getMenuByRestaurant(id)
      .then((menuData) => {
        if (cancelled) return;
        setMenu(adaptMenu(menuData.categories));
      })
      .catch((err) => {
        if (cancelled) return;
        // Menu-specific failure (network or adaptation error) degrades to
        // an empty/failed menu section instead of taking down the page.
        console.error("Failed to load menu:", err.message);
        setMenuFailed(true);
      })
      .finally(() => {
        if (!cancelled) setMenuLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const {
    search,
    setSearch,
    vegOnly,
    setVegOnly,
    filteredCategories,
    isEmpty,
    isFiltering,
    resetFilters,
  } = useMenuFilters(menu?.categories ?? []);

  const sectionIds = useMemo(() => filteredCategories.map((c) => c.id), [filteredCategories]);
  const { activeId, scrollToSection } = useScrollSpy(sectionIds, SCROLL_OFFSET);

  if (!loading && !restaurant) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-32 text-center">
        <span className="font-display text-7xl font-semibold text-chili">404</span>
        <h1 className="mt-3 font-display text-2xl font-semibold text-ink">
          This restaurant isn't on QuickBite.
        </h1>
        <p className="mt-2 text-sm text-muted">
          It may have closed down, or the link might be off.
        </p>
        <Link
          to="/restaurants"
          className="mt-6 rounded-full bg-chili px-6 py-2.5 text-sm font-medium text-paper transition-transform hover:scale-[1.03]"
        >
          Browse restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-16">
      {loading ? <RestaurantHeaderSkeleton /> : <RestaurantHeader restaurant={restaurant} extras={extras} />}

      {!loading && <RestaurantInfoBar extras={extras} />}

      {!loading && (
        <MenuToolbar
          search={search}
          onSearchChange={setSearch}
          vegOnly={vegOnly}
          onVegOnlyChange={setVegOnly}
        />
      )}

      {!loading && <CategoryNav categories={filteredCategories} activeId={activeId} onSelect={scrollToSection} />}

      {!loading && !isFiltering && menu && (
        <>
          <HighlightStrip title="Best Sellers" emoji="🔥" items={menu.bestSellers} restaurantId={restaurant.id} />
          <HighlightStrip title="Recommended for you" emoji="✨" items={menu.recommended} restaurantId={restaurant.id} />
        </>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {loading || menuLoading ? (
          <div className="pt-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <FoodCardSkeleton key={i} />
            ))}
          </div>
        ) : menuFailed ? (
          <div className="py-2">
            <EmptyMenuState
              title="Couldn't load the menu"
              description="Something went wrong loading dishes for this restaurant. Please try refreshing the page."
              hideAction
            />
          </div>
        ) : isEmpty ? (
          <div className="py-2">
            <EmptyMenuState onReset={resetFilters} />
          </div>
        ) : (
          filteredCategories.map((category) => (
            <MenuSection
              key={category.id}
              category={category}
              restaurantId={restaurant.id}
              forceExpanded={isFiltering}
            />
          ))
        )}
      </div>
    </div>
  );
}
