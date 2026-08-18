import { useContext } from "react";
import { CartContext } from "../context/CartContext";

/**
 * useCart — read/update the global cart. Must be used within <CartProvider>
 * (mounted once in main.jsx, above the router, so it survives route changes).
 */
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
