import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineShoppingBag, HiOutlineHeart, HiOutlineUser, HiOutlineMenu, HiOutlineX } from "react-icons/hi";
import { NAV_LINKS, BRAND, isNavItemActive } from "../../constants/navigation";
import { useTicker } from "../../hooks/useTicker";
import { useCart } from "../../hooks/useCart";
import { useAuth } from "../../hooks/useAuth";
import UserMenu from "./UserMenu";

const LIVE_MESSAGES = [
  "12,842 orders sizzling right now",
  "Avg. delivery today: 27 min",
  "Trending: Hyderabadi Biryani",
];


export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems: cartCount, toggleDrawer } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const ticker = useTicker(LIVE_MESSAGES);

  return (
    <header className="sticky top-0 z-50 border-b border-dashed border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-chili text-paper shadow-soft">
            <span className="text-lg font-display">Q</span>
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-ink">
            {BRAND.name}
          </span>
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => {
            // Plain <Link> + isNavItemActive instead of <NavLink>: NavLink's
            // own matcher ignores the hash, so "/#offers" and "/#help" were
            // indistinguishable to it and both highlighted at once.
            const active = isNavItemActive(link.path, location);
            return (
              <Link
                key={link.path}
                to={link.path}
                aria-current={active ? "page" : undefined}
                className={`text-sm font-medium transition-colors hover:text-chili ${
                  active ? "text-chili" : "text-ink-soft"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Live ticker pill — signature detail, hidden on small screens */}
        <div className="hidden lg:flex items-center gap-2 rounded-full border border-line bg-paper-dim px-3 py-1.5 font-ticket text-xs text-ink-soft">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-basil opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-basil" />
          </span>
          <AnimatePresence mode="wait">
            <motion.span
              key={ticker}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="whitespace-nowrap"
            >
              {ticker}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => navigate("/wishlist")}
            aria-label="Wishlist"
            className="hidden sm:grid h-10 w-10 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-dim hover:text-chili"
          >
            <HiOutlineHeart className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={toggleDrawer}
            aria-label="Open cart"
            className="relative grid h-10 w-10 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-dim hover:text-chili"
          >
            <HiOutlineShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full bg-chili text-[10px] font-bold text-paper">
                {cartCount}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <UserMenu />
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-chili"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition-transform hover:scale-[1.03]"
              >
                <HiOutlineUser className="h-4 w-4" />
                Sign up
              </Link>
            </div>
          )}

          <button
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-paper-dim md:hidden"
          >
            {mobileOpen ? <HiOutlineX className="h-5 w-5" /> : <HiOutlineMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-t border-dashed border-line bg-paper md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {NAV_LINKS.map((link) => (
                // Same reason as the desktop nav: NavLink would mark both
                // hash links as aria-current="page" simultaneously.
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isNavItemActive(link.path, location) ? "page" : undefined}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-paper-dim hover:text-chili"
                >
                  {link.label}
                </Link>
              ))}
              {isAuthenticated ? (
                <>
                  <NavLink
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-paper-dim hover:text-chili"
                  >
                    Profile
                  </NavLink>
                  <NavLink
                    to="/orders"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-paper-dim hover:text-chili"
                  >
                    Orders
                  </NavLink>
                  <NavLink
                    to="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-paper-dim hover:text-chili"
                  >
                    Wishlist
                  </NavLink>
                </>
              ) : (
                <div className="mt-1 flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-xl border border-ink/15 px-3 py-2.5 text-center text-sm font-medium text-ink"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-xl bg-ink px-3 py-2.5 text-center text-sm font-medium text-paper"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
