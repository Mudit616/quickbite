import { motion } from "framer-motion";
import { fadeUp } from "../../utils/motionVariants";

/**
 * EmptyState — shared shell for every "nothing here" screen
 * (EmptyCart, EmptyOrders, EmptyResults, EmptyMenuState). All four
 * were independently repeating the same icon-circle + heading +
 * description + CTA structure with only copy/icon/size differing.
 * This holds that structure once; the callers just pass content.
 *
 * Props:
 *  - icon: react-icons component
 *  - title, description: strings
 *  - action: optional node (Button or Link) rendered below the copy
 *  - compact: bool — smaller icon/spacing, used inside the cart drawer
 *  - bordered: bool — dashed-border card, used for filter/search results
 */
export default function EmptyState({ icon: Icon, title, description, action, compact = false, bordered = false }) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      role="status"
      className={`flex flex-col items-center text-center ${bordered ? "rounded-2xl border border-dashed border-line" : ""} ${
        compact ? "py-12" : "py-16 sm:py-20"
      }`}
    >
      <span
        className={`grid place-items-center rounded-full bg-paper-dim text-muted ${
          compact ? "h-14 w-14" : "h-16 w-16 sm:h-20 sm:w-20"
        }`}
      >
        {Icon && <Icon className={compact ? "h-7 w-7" : "h-8 w-8 sm:h-10 sm:w-10"} />}
      </span>
      <h3 className={`mt-4 font-display font-semibold text-ink ${compact ? "text-lg" : "text-xl sm:text-2xl"}`}>
        {title}
      </h3>
      {description && (
        <p className={`mt-1.5 max-w-xs text-sm text-muted ${compact ? "" : "sm:text-base"}`}>{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  );
}
