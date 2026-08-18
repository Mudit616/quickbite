import { useMemo, useState } from "react";
import { useDebounce } from "./useDebounce";

/**
 * useMenuFilters
 * Applies search + veg-only filtering to a restaurant's menu categories.
 * Categories that end up with zero items after filtering are dropped
 * entirely so CategoryNav never links to an empty section.
 */
export function useMenuFilters(categories) {
  const [search, setSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const debouncedSearch = useDebounce(search, 250);

  const filteredCategories = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    return categories
      .map((cat) => ({
        ...cat,
        items: cat.items.filter((item) => {
          if (vegOnly && !item.veg) return false;
          if (!query) return true;
          return (
            item.name.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query)
          );
        }),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [categories, debouncedSearch, vegOnly]);

  const isEmpty = filteredCategories.length === 0;
  const isFiltering = search.trim().length > 0 || vegOnly;

  return {
    search,
    setSearch,
    vegOnly,
    setVegOnly,
    filteredCategories,
    isEmpty,
    isFiltering,
    resetFilters: () => {
      setSearch("");
      setVegOnly(false);
    },
  };
}
