import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

/**
 * ProtectedRoute
 * Wraps private routes (Profile, Orders, Wishlist, ...). If there's no
 * mock session, redirects to /login and stashes the attempted path in
 * router state so Login can send the user back where they meant to go
 * ("Redirect after Login"). `replace` keeps the private page out of
 * history so back-button doesn't bounce between login and the 404 of a
 * denied page.
 */
export default function ProtectedRoute() {
  const { isAuthenticated, isBooting } = useAuth();
  const location = useLocation();

  if (isBooting) return null; // avoid a flash-redirect while session hydrates

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}
