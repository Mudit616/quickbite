import ToggleSwitch from "../common/ToggleSwitch";
import { RATING_FILTERS, DELIVERY_TIME_FILTERS, PRICE_FILTERS } from "../../constants/filterOptions";

function ButtonGroup({ options, activeId, onSelect }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.id}
          onClick={() => onSelect(opt.id)}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            activeId === opt.id
              ? "border-chili bg-chili text-paper"
              : "border-line text-ink-soft hover:border-chili hover:text-chili"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export default function FiltersPanel({
  filters,
  availableCuisines,
  toggleCuisine,
  setRating,
  setDeliveryTime,
  setPrice,
  setVegOnly,
  resetFilters,
  activeFilterCount,
}) {
  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold text-ink">Filters</h3>
        {activeFilterCount > 0 && (
          <button onClick={resetFilters} className="text-xs font-medium text-chili hover:underline">
            Clear all ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Veg only */}
      <div className="rounded-xl border border-line bg-paper-dim/60 px-4 py-3">
        <ToggleSwitch checked={filters.vegOnly} onChange={setVegOnly} label="Veg only" />
      </div>

      {/* Cuisine */}
      <div>
        <p className="mb-3 font-ticket text-xs uppercase tracking-wide text-muted">Cuisine</p>
        <div className="flex flex-wrap gap-2">
          {availableCuisines.map((cuisine) => {
            const active = filters.cuisines.includes(cuisine);
            return (
              <button
                key={cuisine}
                onClick={() => toggleCuisine(cuisine)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-chili bg-chili text-paper"
                    : "border-line text-ink-soft hover:border-chili hover:text-chili"
                }`}
              >
                {cuisine}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rating */}
      <div>
        <p className="mb-3 font-ticket text-xs uppercase tracking-wide text-muted">Rating</p>
        <ButtonGroup options={RATING_FILTERS} activeId={filters.rating} onSelect={setRating} />
      </div>

      {/* Delivery time */}
      <div>
        <p className="mb-3 font-ticket text-xs uppercase tracking-wide text-muted">Delivery time</p>
        <ButtonGroup
          options={DELIVERY_TIME_FILTERS}
          activeId={filters.deliveryTime}
          onSelect={setDeliveryTime}
        />
      </div>

      {/* Price */}
      <div>
        <p className="mb-3 font-ticket text-xs uppercase tracking-wide text-muted">Price for two</p>
        <ButtonGroup options={PRICE_FILTERS} activeId={filters.price} onSelect={setPrice} />
      </div>
    </div>
  );
}
