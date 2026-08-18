import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  HiOutlineUser,
  HiOutlineClipboardList,
  HiOutlineHeart,
  HiOutlineLogout,
  HiChevronDown,
} from "react-icons/hi";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";

const MENU_ITEMS = [
  { label: "Profile", path: "/profile", icon: HiOutlineUser },
  { label: "Orders", path: "/orders", icon: HiOutlineClipboardList },
  { label: "Wishlist", path: "/wishlist", icon: HiOutlineHeart },
];

/**
 * UserMenu
 * Replaces the "Sign in" link in the Navbar once a mock session exists.
 * Avatar is a generated initials circle (no image upload in this step),
 * dropdown closes on outside click, route change, or Escape.
 */
export default function UserMenu() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    }
    function handleKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const initials = (user?.name || "QuickBite Guest")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleLogout = () => {
    setOpen(false);
    logout();
    showToast("Signed out — see you soon!", "success");
    navigate("/");
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-paper-dim"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-chili text-xs font-bold text-paper">
          {initials}
        </span>
        <HiChevronDown className={`hidden h-4 w-4 text-ink-soft transition-transform sm:block ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-paper/95 shadow-lift backdrop-blur-md"
          >
            <div className="border-b border-dashed border-line px-4 py-3">
              <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
            </div>

            <div className="py-1">
              {MENU_ITEMS.map(({ label, path, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-paper-dim hover:text-chili"
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              ))}
            </div>

            <div className="border-t border-dashed border-line py-1">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-chili transition-colors hover:bg-chili/10"
              >
                <HiOutlineLogout className="h-4 w-4" />
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
