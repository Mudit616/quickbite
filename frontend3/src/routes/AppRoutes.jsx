import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "../components/auth/ProtectedRoute";
import PageLoader from "../components/common/PageLoader";

// Every page is code-split into its own chunk. Previously the whole
// app — Home, Login, Checkout, Order History, etc — shipped in a single
// bundle, so a first-time visitor downloaded the checkout flow before
// ever seeing the homepage. With lazy(), the initial bundle only needs
// Home + shared chrome (Navbar/Footer/CartDrawer); each other route
// downloads its own chunk the moment it's navigated to, and the browser
// caches it after that.
const Home = lazy(() => import("../pages/Home"));
const Restaurants = lazy(() => import("../pages/Restaurants"));
const RestaurantDetails = lazy(() => import("../pages/RestaurantDetails"));
const Cart = lazy(() => import("../pages/Cart"));
const Checkout = lazy(() => import("../pages/Checkout"));
const OrderSuccess = lazy(() => import("../pages/OrderSuccess"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const ForgotPassword = lazy(() => import("../pages/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/ResetPassword"));
const Profile = lazy(() => import("../pages/Profile"));
const Orders = lazy(() => import("../pages/Orders"));
const OrderDetails = lazy(() => import("../pages/OrderDetails"));
const Wishlist = lazy(() => import("../pages/Wishlist"));
const NotFound = lazy(() => import("../pages/NotFound"));

/**
 * All routes nest under MainLayout so Navbar/Footer render once.
 * Auth pages (Login, Register, Forgot/Reset Password) sit inside
 * MainLayout too, just without the cart drawer being relevant — they
 * still get the shared Navbar/Footer chrome.
 *
 * Profile/Orders/Wishlist/Checkout/OrderSuccess/OrderDetails nest under
 * ProtectedRoute: unauthenticated visitors get bounced to /login with a
 * `from` redirect target. Placing and tracking orders both require a
 * mock session, matching Order History's existing protection.
 *
 * The whole <Routes> tree sits inside one <Suspense> so switching
 * between already-visited pages (chunk cached) doesn't re-flash the
 * loader — only genuinely new chunks show <PageLoader />.
 */
export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route path="/restaurants/:id" element={<RestaurantDetails />} />
          <Route path="/cart" element={<Cart />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success/:orderId" element={<OrderSuccess />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:orderId" element={<OrderDetails />} />
            <Route path="/wishlist" element={<Wishlist />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
