import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiChevronDown } from "react-icons/hi";
import FoodCard from "./FoodCard";
import { staggerContainer } from "../../utils/motionVariants";

const COLLAPSE_THRESHOLD = 4;

/**
 * MenuSection
 * One category's worth of FoodCards, anchored by `id` for CategoryNav's
 * scroll-spy + click-to-jump. Categories longer than COLLAPSE_THRESHOLD
 * start collapsed to "show N more" so a long menu doesn't dump every
 * dish on first load.
 *
 * Animates in on mount (`animate="show"`), not on scroll-into-view —
 * this page is reached via CategoryNav's programmatic jump-scroll, and
 * a viewport-triggered reveal doesn't mix well with instant/JS-driven
 * scrolling (or an HMR remount mid-session), which could leave a
 * section's items stuck at their hidden opacity.
 */
export default function MenuSection({ category, restaurantId, forceExpanded }) {
  const [expanded, setExpanded] = useState(false);
  const shouldCollapse = category.items.length > COLLAPSE_THRESHOLD && !forceExpanded;
  const isOpen = expanded || !shouldCollapse;
  const visibleItems = isOpen ? category.items : category.items.slice(0, COLLAPSE_THRESHOLD);

  return (
    <section id={category.id} className="scroll-mt-36 border-b border-line py-8 last:border-0">
      <h2 className="font-display text-2xl font-semibold text-ink">{category.name}</h2>
      <p className="mt-0.5 text-sm text-muted">
        {category.items.length} item{category.items.length !== 1 ? "s" : ""}
      </p>

      <motion.div
        variants={staggerContainer(0.05)}
        initial="hidden"
        animate="show"
        className="mt-2"
      >
        <AnimatePresence initial={false}>
          {visibleItems.map((item) => (
            <FoodCard key={item.id} item={item} restaurantId={restaurantId} />
          ))}
        </AnimatePresence>
      </motion.div>

      {shouldCollapse && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 flex items-center gap-1.5 text-sm font-medium text-chili hover:text-chili-dark"
        >
          {expanded ? "Show less" : `Show ${category.items.length - COLLAPSE_THRESHOLD} more`}
          <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <HiChevronDown className="h-4 w-4" />
          </motion.span>
        </button>
      )}
    </section>
  );
}
