import { useContext } from "react";
import { ToastContext } from "../context/ToastContext";

/**
 * useToast — fire-and-forget notifications, e.g. useToast().showToast("Added to cart").
 * Must be used within <ToastProvider> (mounted once in main.jsx).
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}
