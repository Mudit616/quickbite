import { useState } from "react";
import { motion } from "framer-motion";
import HighlightCard from "./HighlightCard";
import CustomizeModal from "./CustomizeModal";
import { staggerContainer } from "../../utils/motionVariants";

/**
 * HighlightStrip
 * Reused for both "Best Sellers" and "Recommended for you" — a labeled
 * horizontal scroller of HighlightCards. Owns the single CustomizeModal
 * instance shared by any customizable item in the strip.
 */
export default function HighlightStrip({ title, emoji, items, restaurantId }) {
  const [customizingItem, setCustomizingItem] = useState(null);

  if (items.length === 0) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-semibold text-ink">
        <span aria-hidden="true">{emoji}</span>
        {title}
      </h2>
      <motion.div
        variants={staggerContainer(0.06)}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        className="scrollbar-none flex gap-3 overflow-x-auto pb-2"
      >
        {items.map((item) => (
          <HighlightCard
            key={item.id}
            item={item}
            restaurantId={restaurantId}
            onCustomize={setCustomizingItem}
          />
        ))}
      </motion.div>

      {customizingItem && (
        <CustomizeModal
          open={Boolean(customizingItem)}
          onClose={() => setCustomizingItem(null)}
          item={customizingItem}
          restaurantId={restaurantId}
        />
      )}
    </div>
  );
}
