import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineSearch, HiOutlineLocationMarker } from "react-icons/hi";
import { useTicker } from "../../hooks/useTicker";
import { useDebounce } from "../../hooks/useDebounce";
import { SERVICEABLE_LOCATIONS } from "../../constants/locations";

const SUGGESTIONS = ["biryani near me", "pizza under 30 min", "healthy salad bowls", "late-night tacos"];
const DEFAULT_LOCATION = "Delhi, IN";

/**
 * SearchBar
 * Self-contained, controlled search field (animated rotating
 * placeholder via useTicker) plus a location field with a real
 * autocomplete dropdown (SERVICEABLE_LOCATIONS) — no more static,
 * unclickable "Delhi, IN" text. Submitting navigates to
 * /restaurants?search=<query>&location=<place>, which
 * useRestaurantFilters reads back out on mount.
 */
export default function SearchBar() {
  const [value, setValue] = useState("");
  const [location, setLocation] = useState("");
  const [locationFocused, setLocationFocused] = useState(false);
  const placeholder = useTicker(SUGGESTIONS, 2400);
  const navigate = useNavigate();
  const blurTimeout = useRef(null);

  const debouncedLocation = useDebounce(location, 150);

  const matches = useMemo(() => {
    const term = debouncedLocation.trim().toLowerCase();
    if (!term) return SERVICEABLE_LOCATIONS.slice(0, 6);
    return SERVICEABLE_LOCATIONS.filter((loc) => loc.toLowerCase().includes(term)).slice(0, 6);
  }, [debouncedLocation]);

  const showDropdown = locationFocused && matches.length > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    const query = value.trim();
    const place = location.trim();
    const params = new URLSearchParams();
    if (query) params.set("search", query);
    if (place) params.set("location", place);
    const qs = params.toString();
    navigate(qs ? `/restaurants?${qs}` : "/restaurants");
  };

  const selectLocation = (loc) => {
    setLocation(loc);
    setLocationFocused(false);
  };

  const handleLocationBlur = () => {
    // Delay so a click on a dropdown option registers before the
    // dropdown unmounts (onMouseDown fires before blur otherwise too,
    // but this keeps touch/click ordering safe across browsers).
    blurTimeout.current = setTimeout(() => setLocationFocused(false), 120);
  };

  const handleLocationFocus = () => {
    if (blurTimeout.current) clearTimeout(blurTimeout.current);
    setLocationFocused(true);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-2 rounded-2xl border border-line bg-paper/95 p-2 shadow-lift backdrop-blur sm:flex-row sm:items-center sm:gap-0"
    >
      <div className="relative flex flex-1 items-center gap-2 border-b border-line px-3 py-2.5 sm:border-b-0 sm:border-r">
        <HiOutlineLocationMarker className="h-5 w-5 shrink-0 text-chili" />
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onFocus={handleLocationFocus}
          onBlur={handleLocationBlur}
          placeholder={DEFAULT_LOCATION}
          className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
          aria-label="Delivery location"
          role="combobox"
          aria-expanded={showDropdown}
          autoComplete="off"
        />

        <AnimatePresence>
          {showDropdown && (
            <motion.ul
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 top-[calc(100%+8px)] z-20 max-h-64 w-full min-w-[16rem] overflow-auto rounded-xl border border-line bg-paper py-1.5 shadow-lift"
            >
              {matches.map((loc) => (
                <li key={loc}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => selectLocation(loc)}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-sm text-ink-soft transition-colors hover:bg-paper-dim hover:text-chili"
                  >
                    <HiOutlineLocationMarker className="h-4 w-4 shrink-0 text-muted" />
                    {loc}
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-1 items-center gap-2 px-3 py-2.5">
        <HiOutlineSearch className="h-5 w-5 shrink-0 text-muted" />
        <div className="relative w-full">
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full bg-transparent text-sm text-ink focus:outline-none"
            aria-label="Search restaurants or dishes"
          />
          {!value && (
            <AnimatePresence mode="wait">
              <motion.span
                key={placeholder}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center text-sm text-muted"
              >
                Search for {placeholder}
              </motion.span>
            </AnimatePresence>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="mx-1 mb-1 shrink-0 rounded-xl bg-chili px-6 py-2.5 text-sm font-semibold text-paper transition-transform hover:scale-[1.02] sm:mx-0 sm:mb-0"
      >
        Find food
      </button>
    </form>
  );
}
