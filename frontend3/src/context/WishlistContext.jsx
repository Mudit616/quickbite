import { createContext, useCallback, useEffect, useMemo, useState } from "react";

/**
 * WishlistContext
 * Shared, app-wide wishlist state so every heart icon (home cards,
 * restaurant list cards, restaurant header, menu item cards, navbar)
 * reads and writes the same source of truth. Persisted to
 * localStorage (per README scope, no backend wishlist endpoint exists
 * yet) so it survives reloads.
 *
 * Each saved entry is a small, self-contained snapshot — not just an
 * id — so the Wishlist page can render cards without re-fetching
 * anything: { type: "restaurant" | "dish", id, name, image, subtitle,
 * meta, path, addedAt }.
 */
export const WishlistContext = createContext(null);

const STORAGE_KEY = "quickbite_wishlist";

function loadInitial() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function sameEntry(a, type, id) {
  return a.type === type && String(a.id) === String(id);
}

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(loadInitial);

  // Persist on every change. Failures (private browsing, quota) are
  // swallowed — the wishlist still works for the current session, it
  // just won't survive a reload.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const isWishlisted = useCallback(
    (type, id) => items.some((it) => sameEntry(it, type, id)),
    [items],
  );

  const addToWishlist = useCallback((entry) => {
    setItems((prev) => {
      if (prev.some((it) => sameEntry(it, entry.type, entry.id))) return prev;
      return [...prev, { ...entry, addedAt: Date.now() }];
    });
  }, []);

  const removeFromWishlist = useCallback((type, id) => {
    setItems((prev) => prev.filter((it) => !sameEntry(it, type, id)));
  }, []);

  const toggleWishlist = useCallback((entry) => {
    setItems((prev) => {
      const exists = prev.some((it) => sameEntry(it, entry.type, entry.id));
      if (exists) return prev.filter((it) => !sameEntry(it, entry.type, entry.id));
      return [...prev, { ...entry, addedAt: Date.now() }];
    });
  }, []);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      isWishlisted,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
    }),
    [items, isWishlisted, addToWishlist, removeFromWishlist, toggleWishlist],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
