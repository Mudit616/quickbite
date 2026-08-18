import { Link } from "react-router-dom";
import { HiOutlineClipboardList } from "react-icons/hi";
import EmptyState from "../common/EmptyState";

/**
 * EmptyOrders — shown when the user has no orders at all, or when
 * search/status filters match nothing. Props: filtered (bool) tweaks copy.
 */
export default function EmptyOrders({ filtered = false }) {
  return (
    <EmptyState
      icon={HiOutlineClipboardList}
      title={filtered ? "No orders match" : "No orders yet"}
      description={
        filtered
          ? "Try a different search term or status filter."
          : "Once you place an order, it'll show up here with live status."
      }
      action={
        !filtered && (
          <Link
            to="/restaurants"
            className="inline-flex rounded-full bg-chili px-6 py-2.5 text-sm font-medium text-paper transition-transform hover:scale-[1.03]"
          >
            Browse restaurants
          </Link>
        )
      }
    />
  );
}
