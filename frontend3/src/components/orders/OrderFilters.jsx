import { HiOutlineSearch } from "react-icons/hi";
import { FILTERABLE_STATUSES, STATUS_META } from "../../constants/orderStatus";

/**
 * OrderFilters — "Search Orders" input (by order id / restaurant name)
 * and "Filter by Status" chip row for Order History.
 * Props: search, onSearchChange, status, onStatusChange
 */
export default function OrderFilters({ search, onSearchChange, status, onStatusChange }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 shadow-soft">
        <HiOutlineSearch className="h-4.5 w-4.5 shrink-0 text-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by order number or restaurant"
          className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <FilterChip label="All" active={status === "all"} onClick={() => onStatusChange("all")} />
        {FILTERABLE_STATUSES.map((s) => (
          <FilterChip
            key={s}
            label={STATUS_META[s].shortLabel}
            active={status === s}
            onClick={() => onStatusChange(s)}
          />
        ))}
      </div>
    </div>
  );
}

function FilterChip({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
        active ? "border-chili bg-chili text-paper" : "border-line text-ink-soft hover:border-chili hover:text-chili"
      }`}
    >
      {label}
    </button>
  );
}
