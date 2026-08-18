import { formatSelectedOptions } from "../../utils/cartHelpers";

/**
 * OrderItemsList — "Items Ordered" for Order Details. Each order line's
 * `selectedOptions` is already a flat, resolved array — [{
 * customizationId, customizationLabel, optionId, optionLabel, price }]
 * (see Order.js's selectedOptionSchema / order.service.js) — frozen at
 * checkout time, same shape a backend-sourced cart line uses. Resolved
 * via formatSelectedOptions rather than re-deriving labels from a menu
 * item's own customization definitions.
 */
export default function OrderItemsList({ items }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
      <h2 className="font-display text-lg font-semibold text-ink">Items Ordered</h2>

      <ul className="mt-4 divide-y divide-dashed divide-line">
        {items.map((item) => {
          const customizationLines = formatSelectedOptions(item.selectedOptions);

          return (
            <li key={item.id} className="flex gap-3 py-3.5 first:pt-0 last:pb-0">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" loading="lazy" decoding="async" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="truncate text-sm font-medium text-ink">
                    {item.quantity} × {item.name}
                  </p>
                  <span className="shrink-0 font-ticket text-sm font-semibold text-ink">
                    ₹{item.unitPrice * item.quantity}
                  </span>
                </div>
                {customizationLines.length > 0 && (
                  <ul className="mt-1 space-y-0.5">
                    {customizationLines.map((line) => (
                      <li key={line} className="truncate text-xs text-muted">
                        {line}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
