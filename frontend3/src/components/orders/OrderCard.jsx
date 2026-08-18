import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { HiOutlineRefresh, HiOutlineDownload, HiChevronRight } from "react-icons/hi";
import StatusBadge from "../common/StatusBadge";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import { formatOrderDate, downloadInvoice } from "../../utils/orderHelpers";

/**
 * OrderCard — one row in Order History. Whole card opens Order
 * Details; Reorder and Invoice buttons stop propagation so they act
 * independently. Reorder replays every line back into CartContext
 * (switching the active cart restaurant if needed) and drops the
 * shopper on /cart to review before checking out again.
 */
export default function OrderCard({ order }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const previewItems = order.items.slice(0, 3);
  const extraCount = order.items.length - previewItems.length;

  const handleReorder = async (e) => {
    e.stopPropagation();
    try {
      for (const line of order.items) {
        // eslint-disable-next-line no-await-in-loop
        const result = await addToCart({
          restaurantId: order.restaurant.id,
          item: { id: line.menuItemId, name: line.name, image: line.image, customizations: [] },
          quantity: line.quantity,
          selectedOptions: {},
          unitPrice: line.unitPrice,
        });
        if (result?.cancelled) return;
      }
      showToast(`Items from ${order.restaurant.name} added to cart`);
      navigate("/cart");
    } catch (err) {
      showToast(err.message || "Couldn't reorder — one or more items may no longer be available.", "error");
    }
  };

  const handleInvoice = (e) => {
    e.stopPropagation();
    downloadInvoice(order);
    showToast("Invoice downloaded");
  };

  return (
    <motion.button
      type="button"
      onClick={() => navigate(`/orders/${order.id}`)}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25 }}
      className="flex w-full flex-col gap-4 rounded-2xl border border-line bg-paper p-4 text-left shadow-soft transition-colors hover:border-chili/30 sm:flex-row sm:items-center"
    >
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl">
        <img src={order.restaurant.image} alt={order.restaurant.name} className="h-full w-full object-cover" loading="lazy" decoding="async" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-display text-base font-semibold text-ink">{order.restaurant.name}</h3>
          <StatusBadge status={order.status} />
        </div>
        <p className="mt-0.5 truncate text-xs text-muted">
          {previewItems.map((i) => i.name).join(", ")}
          {extraCount > 0 ? ` +${extraCount} more` : ""}
        </p>
        <p className="mt-1 text-xs text-muted">
          {formatOrderDate(order.placedAt)} · {order.orderNumber || order.id}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
        <span className="font-ticket text-sm font-bold text-ink">₹{order.grandTotal}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReorder}
            className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1.5 text-[11px] font-medium text-ink-soft transition-colors hover:border-chili hover:text-chili"
          >
            <HiOutlineRefresh className="h-3.5 w-3.5" />
            Reorder
          </button>
          <button
            type="button"
            onClick={handleInvoice}
            aria-label="Download invoice"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-dim hover:text-chili"
          >
            <HiOutlineDownload className="h-3.5 w-3.5" />
          </button>
          <HiChevronRight className="hidden h-4 w-4 shrink-0 text-muted sm:block" />
        </div>
      </div>
    </motion.button>
  );
}
