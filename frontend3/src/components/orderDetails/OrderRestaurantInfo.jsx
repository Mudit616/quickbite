import { Link } from "react-router-dom";
import { HiChevronRight } from "react-icons/hi";
import StatusBadge from "../common/StatusBadge";
import { formatOrderDateTime } from "../../utils/orderHelpers";

/**
 * OrderRestaurantInfo — restaurant image/name/cuisines + order number,
 * placed-at timestamp, and current status badge. Links through to the
 * restaurant page for a quick reorder-from-scratch path.
 */
export default function OrderRestaurantInfo({ order }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <Link to={`/restaurants/${order.restaurant.id}`} className="flex min-w-0 items-center gap-3 group">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
            <img
              src={order.restaurant.image}
              alt={order.restaurant.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-base font-semibold text-ink group-hover:text-chili">
              {order.restaurant.name}
            </p>
            <p className="truncate text-xs text-muted">{order.restaurant.cuisines?.join(", ")}</p>
          </div>
        </Link>
        <HiChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted" />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-line pt-4 text-sm">
        <div>
          <p className="text-xs text-muted">Order {order.orderNumber || order.id}</p>
          <p className="mt-0.5 text-ink-soft">{formatOrderDateTime(order.placedAt)}</p>
        </div>
        <StatusBadge status={order.status} size="md" />
      </div>
    </div>
  );
}
