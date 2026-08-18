import { motion } from "framer-motion";
import { HiOutlineClock } from "react-icons/hi";
import { estimateEtaRange } from "../../utils/orderHelpers";

/**
 * EstimatedDeliveryTime — small highlighted strip showing the ETA
 * range for the restaurant currently in cart. Props: deliveryTime (minutes)
 */
export default function EstimatedDeliveryTime({ deliveryTime }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-dashed border-mango-dark/40 bg-mango/10 p-4">
      <motion.span
        animate={{ rotate: [0, -8, 8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper text-mango-dark shadow-soft"
      >
        <HiOutlineClock className="h-5 w-5" />
      </motion.span>
      <div>
        <p className="text-sm font-semibold text-ink">Estimated Delivery Time</p>
        <p className="text-xs text-muted">Arriving in {estimateEtaRange(deliveryTime)}</p>
      </div>
    </div>
  );
}
