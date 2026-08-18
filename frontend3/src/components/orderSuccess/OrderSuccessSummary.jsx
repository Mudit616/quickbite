import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { HiOutlineLocationMarker, HiOutlineTruck } from "react-icons/hi";
import Button from "../common/Button";
import { estimateEtaRange } from "../../utils/orderHelpers";

/**
 * OrderSuccessSummary — order number + ETA pill, restaurant/address
 * recap, and the two primary follow-up actions.
 * Props: order
 */
export default function OrderSuccessSummary({ order }) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="mx-auto mt-6 max-w-md rounded-2xl border border-line bg-paper p-6 text-left shadow-soft"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Order Number</p>
          <p className="font-ticket text-lg font-bold text-ink">{order.orderNumber || order.id}</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-mango/15 px-3 py-1.5 text-xs font-semibold text-mango-dark">
          <HiOutlineTruck className="h-4 w-4" />
          ETA {estimateEtaRange(order.etaMinutes)}
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2.5 border-t border-dashed border-line pt-4">
        <HiOutlineLocationMarker className="mt-0.5 h-4.5 w-4.5 shrink-0 text-muted" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">{order.restaurant.name}</p>
          <p className="truncate text-xs text-muted">Delivering to {order.address.fullAddress}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <Button variant="outline" size="md" className="flex-1" onClick={() => navigate("/restaurants")}>
          Continue Shopping
        </Button>
        <Button variant="primary" size="md" className="flex-1" onClick={() => navigate(`/orders/${order.id}`)}>
          Track Order
        </Button>
      </div>
    </motion.div>
  );
}
