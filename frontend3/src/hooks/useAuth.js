import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

/**
 * useAuth — read the mock session and call auth actions (login, register,
 * logout, forgotPassword, resetPassword). Must be used within <AuthProvider>
 * (mounted once in main.jsx, above the router).
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
