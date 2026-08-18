import { useContext } from "react";
import { WishlistContext } from "../context/WishlistContext";

/**
 * useWishlist — read/update the shared wishlist. Must be used within
 * <WishlistProvider> (mounted once in main.jsx, above the router).
 */
export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a WishlistProvider");
  return ctx;
}
