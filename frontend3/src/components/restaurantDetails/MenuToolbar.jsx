import { HiOutlineSearch, HiX } from "react-icons/hi";
import ToggleSwitch from "../common/ToggleSwitch";

/**
 * MenuToolbar
 * Search-the-menu input + veg-only toggle. Lives above the sticky
 * CategoryNav; not sticky itself so it doesn't crowd the header on
 * scroll (the nav below it is enough to stay oriented).
 */
export default function MenuToolbar({ search, onSearchChange, vegOnly, onVegOnlyChange }) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-2xl font-semibold text-ink">Menu</h2>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <HiOutlineSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search this menu"
              className="w-full rounded-full border border-line bg-paper py-2.5 pl-10 pr-9 text-sm text-ink placeholder:text-muted focus:border-chili sm:w-64"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-chili"
              >
                <HiX className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5">
            <span className="grid h-4 w-4 place-items-center rounded-sm border-2 border-basil">
              <span className="h-1.5 w-1.5 rounded-full bg-basil" />
            </span>
            <ToggleSwitch checked={vegOnly} onChange={onVegOnlyChange} label="Veg only" />
          </div>
        </div>
      </div>
    </div>
  );
}
