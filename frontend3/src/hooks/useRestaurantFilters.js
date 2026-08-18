import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDebounce } from "./useDebounce";
import { RATING_FILTERS, DELIVERY_TIME_FILTERS, PRICE_FILTERS, PAGE_SIZE } from "../constants/filterOptions";
import { ALL_RESTAURANTS } from "../constants/mockRestaurants";
import { listRestaurants } from "../services/restaurant.service";

const DEFAULT_FILTERS = {
  cuisines: [],
  rating: "any",
  deliveryTime: "any",
  price: "any",
  vegOnly: false,
};

/**
 * useRestaurantFilters
 * Owns every piece of state the Restaurants page needs: search text,
 * filter selections, sort order, and current page — then fetches the
 * matching page of restaurants from GET /restaurants (restaurant.service.js),
 * translating each UI filter into the query params
 * listRestaurantsValidator accepts (search, rating, veg, cuisines,
 * maxDeliveryTime, minPrice, maxPrice, sort, page, limit).
 *
 * NOTE: `availableCuisines` (the cuisine filter chips) still comes from
 * the local mock catalog — the backend has no "distinct cuisines across
 * all restaurants" endpoint yet, so there's nothing else to derive that
 * option list from without adding one. This is the one place mock data
 * still feeds the UI on this page.
 */
export function useRestaurantFilters() {
  // Homepage category cards (CategoryCard.jsx) link here with
  // ?cuisine=<name> pre-applied — read it once on mount so landing from
  // a category jumps straight into that filter instead of an
  // unfiltered list. The homepage hero search bar does the same with
  // ?search=<query>.
  const [searchParams] = useSearchParams();
  const initialCuisine = searchParams.get("cuisine");
  const initialSearch = searchParams.get("search") || "";
  const initialLocation = searchParams.get("location") || "";

  const [search, setSearch] = useState(initialSearch);
  const [location, setLocation] = useState(initialLocation);
  const [filters, setFilters] = useState(() =>
    initialCuisine ? { ...DEFAULT_FILTERS, cuisines: [initialCuisine] } : DEFAULT_FILTERS,
  );
  const [sort, setSort] = useState("popularity");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState([]);
  const [resultCount, setResultCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const debouncedSearch = useDebounce(search, 300);
  const debouncedLocation = useDebounce(location, 300);

  const availableCuisines = useMemo(() => {
    const set = new Set();
    ALL_RESTAURANTS.forEach((r) => r.cuisines.forEach((c) => set.add(c)));
    return Array.from(set).sort();
  }, []);

  // Reset to page 1 whenever the query changes underneath the user.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, debouncedLocation, filters, sort]);

  useEffect(() => {
    const ratingRule = RATING_FILTERS.find((r) => r.id === filters.rating) ?? RATING_FILTERS[0];
    const timeRule = DELIVERY_TIME_FILTERS.find((t) => t.id === filters.deliveryTime) ?? DELIVERY_TIME_FILTERS[0];
    const priceRule = PRICE_FILTERS.find((p) => p.id === filters.price) ?? PRICE_FILTERS[0];

    const params = {
      page,
      limit: PAGE_SIZE,
      sort,
    };
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    if (debouncedLocation.trim()) params.location = debouncedLocation.trim();
    if (ratingRule.min > 0) params.rating = ratingRule.min;
    if (Number.isFinite(timeRule.max)) params.maxDeliveryTime = timeRule.max;
    if (priceRule.min) params.minPrice = priceRule.min;
    if (Number.isFinite(priceRule.max)) params.maxPrice = priceRule.max;
    if (filters.vegOnly) params.veg = true;
    if (filters.cuisines.length > 0) params.cuisines = filters.cuisines.join(",");

    let cancelled = false;
    setLoading(true);

    listRestaurants(params)
      .then(({ restaurants, meta }) => {
        if (cancelled) return;
        setResults(restaurants);
        setResultCount(meta?.total ?? restaurants.length);
        setTotalPages(meta?.totalPages || 1);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed to load restaurants:", err.message);
        setResults([]);
        setResultCount(0);
        setTotalPages(1);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, debouncedLocation, filters, sort, page]);

  const toggleCuisine = (cuisine) => {
    setFilters((prev) => ({
      ...prev,
      cuisines: prev.cuisines.includes(cuisine)
        ? prev.cuisines.filter((c) => c !== cuisine)
        : [...prev.cuisines, cuisine],
    }));
  };

  const setRating = (id) => setFilters((prev) => ({ ...prev, rating: id }));
  const setDeliveryTime = (id) => setFilters((prev) => ({ ...prev, deliveryTime: id }));
  const setPrice = (id) => setFilters((prev) => ({ ...prev, price: id }));
  const setVegOnly = (value) => setFilters((prev) => ({ ...prev, vegOnly: value }));
  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearch("");
    setLocation("");
    setSort("popularity");
  };

  const activeFilterCount =
    filters.cuisines.length +
    (filters.rating !== "any" ? 1 : 0) +
    (filters.deliveryTime !== "any" ? 1 : 0) +
    (filters.price !== "any" ? 1 : 0) +
    (filters.vegOnly ? 1 : 0);

  return {
    search,
    setSearch,
    location,
    setLocation,
    filters,
    toggleCuisine,
    setRating,
    setDeliveryTime,
    setPrice,
    setVegOnly,
    resetFilters,
    sort,
    setSort,
    page,
    setPage,
    totalPages,
    results,
    resultCount,
    loading,
    availableCuisines,
    activeFilterCount,
  };
}
