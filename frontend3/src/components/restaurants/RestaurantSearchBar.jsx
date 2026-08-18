import { HiOutlineSearch, HiX } from "react-icons/hi";

/**
 * RestaurantSearchBar — plain controlled input (unlike the Home hero's
 * animated one). Search is debounced upstream in useRestaurantFilters,
 * so this component just reflects the raw keystrokes instantly.
 */
export default function RestaurantSearchBar({ value, onChange }) {
  return (
    <div className="flex flex-1 items-center gap-2.5 rounded-full border border-line bg-paper px-4 py-3 shadow-soft focus-within:border-chili">
      <HiOutlineSearch className="h-5 w-5 shrink-0 text-muted" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search restaurants or cuisines..."
        className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
      />
      {value && (
        <button
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="shrink-0 text-muted hover:text-chili"
        >
          <HiX className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
