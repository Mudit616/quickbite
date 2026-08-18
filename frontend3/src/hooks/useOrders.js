import { useContext } from "react";
import { OrderContext } from "../context/OrderContext";

/**
 * useOrders — read/update saved addresses and order history. Must be
 * used within <OrderProvider> (mounted once in main.jsx, above the router).
 */
export function useOrders() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrders must be used within an OrderProvider");
  return ctx;
}
