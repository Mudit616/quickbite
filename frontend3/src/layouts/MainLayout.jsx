import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import CartDrawer from "../components/cart/CartDrawer";
import SkipLink from "../components/common/SkipLink";
import ScrollToTop from "../components/common/ScrollToTop";
import ErrorBoundary from "../components/common/ErrorBoundary";

export default function MainLayout() {
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SkipLink />
      <ScrollToTop />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {/* Keying on the route path remounts ErrorBoundary on every
            navigation, clearing its hasError state — otherwise a crash
            on one page trips the boundary for the rest of the session:
            the URL updates on later navigations but the fallback UI
            never does, since nothing was resetting it. */}
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
