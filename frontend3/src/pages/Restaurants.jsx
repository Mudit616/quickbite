import { useState } from "react";
import { motion } from "framer-motion";
import { HiOutlineAdjustments, HiOutlineLocationMarker, HiX } from "react-icons/hi";

import RestaurantSearchBar from "../components/restaurants/RestaurantSearchBar";
import SortDropdown from "../components/restaurants/SortDropdown";
import FilterSidebar from "../components/restaurants/FilterSidebar";
import FilterDrawer from "../components/restaurants/FilterDrawer";
import RestaurantsGrid from "../components/restaurants/RestaurantsGrid";
import { useRestaurantFilters } from "../hooks/useRestaurantFilters";
import { fadeUp } from "../utils/motionVariants";

export default function Restaurants() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const {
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
  } = useRestaurantFilters();

  const filterPanelProps = {
    filters,
    availableCuisines,
    toggleCuisine,
    setRating,
    setDeliveryTime,
    setPrice,
    setVegOnly,
    resetFilters,
    activeFilterCount,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" className="mb-8">
        <span className="font-ticket text-xs uppercase tracking-widest text-chili">
          {loading ? "Searching..." : `${resultCount} restaurant${resultCount !== 1 ? "s" : ""}`}
        </span>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
          Restaurants near you
        </h1>

        {location && (
          <button
            type="button"
            onClick={() => setLocation("")}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-chili/30 bg-chili/5 px-3 py-1.5 text-xs font-medium text-chili transition-colors hover:bg-chili/10"
          >
            <HiOutlineLocationMarker className="h-3.5 w-3.5" />
            Delivering near "{location}"
            <HiX className="h-3.5 w-3.5" />
          </button>
        )}
      </motion.div>

      {/* Toolbar */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="mb-8 flex flex-col gap-3 sm:flex-row"
      >
        <RestaurantSearchBar value={search} onChange={setSearch} />

        <div className="flex gap-3">
          <button
            onClick={() => setDrawerOpen(true)}
            className="relative flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-3 text-sm font-medium text-ink-soft shadow-soft hover:border-chili hover:text-chili lg:hidden"
          >
            <HiOutlineAdjustments className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="grid h-4 w-4 place-items-center rounded-full bg-chili text-[10px] font-bold text-paper">
                {activeFilterCount}
              </span>
            )}
          </button>

          <SortDropdown value={sort} onChange={setSort} />
        </div>
      </motion.div>

      {/* Body: sidebar + grid */}
      <div className="flex items-start gap-8">
        <FilterSidebar {...filterPanelProps} />

        <div className="min-w-0 flex-1">
          <RestaurantsGrid
            loading={loading}
            results={results}
            resultCount={resultCount}
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            onReset={resetFilters}
          />
        </div>
      </div>

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        resultCount={resultCount}
        {...filterPanelProps}
      />
    </div>
  );
}
