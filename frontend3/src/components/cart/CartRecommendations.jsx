import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import HighlightCard from "../restaurantDetails/HighlightCard";
import CustomizeModal from "../restaurantDetails/CustomizeModal";
import { getMenuByRestaurant } from "../../services/menu.service";
import { adaptMenu } from "../../utils/menuAdapters";
import { staggerContainer } from "../../utils/motionVariants";
import { useCart } from "../../hooks/useCart";

/**
 * CartRecommendations
 * Pulls the current restaurant's best-sellers / recommended picks from
 * the backend (menu.service.js — same adapter RestaurantDetails uses)
 * and filters out anything already sitting in the cart, so people see
 * genuinely new suggestions. Renders nothing once there's nothing left
 * to suggest.
 */
export default function CartRecommendations() {
  const { restaurantId, lines } = useCart();
  const [customizingItem, setCustomizingItem] = useState(null);
  const [menu, setMenu] = useState(null);

  useEffect(() => {
    if (!restaurantId) {
      setMenu(null);
      return;
    }
    let cancelled = false;
    getMenuByRestaurant(restaurantId)
      .then((menuData) => {
        if (!cancelled) setMenu(adaptMenu(menuData.categories));
      })
      .catch((err) => {
        if (!cancelled) console.error("Failed to load cart recommendations:", err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [restaurantId]);

  const { frequentlyBought, alsoLike } = useMemo(() => {
    if (!menu) return { frequentlyBought: [], alsoLike: [] };
    const inCartIds = new Set(lines.map((l) => l.item.id));

    return {
      frequentlyBought: menu.bestSellers.filter((i) => !inCartIds.has(i.id)).slice(0, 4),
      alsoLike: menu.recommended.filter((i) => !inCartIds.has(i.id)).slice(0, 4),
    };
  }, [menu, lines]);

  if (frequentlyBought.length === 0 && alsoLike.length === 0) return null;

  return (
    <div className="space-y-8">
      <RecommendationRow
        title="Frequently Bought Together"
        emoji="🍽️"
        items={frequentlyBought}
        restaurantId={restaurantId}
        onCustomize={setCustomizingItem}
      />
      <RecommendationRow
        title="You May Also Like"
        emoji="✨"
        items={alsoLike}
        restaurantId={restaurantId}
        onCustomize={setCustomizingItem}
      />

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

function RecommendationRow({ title, emoji, items, restaurantId, onCustomize }) {
  if (items.length === 0) return null;

  return (
    <div>
      <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink">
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
          <HighlightCard key={item.id} item={item} restaurantId={restaurantId} onCustomize={onCustomize} />
        ))}
      </motion.div>
    </div>
  );
}
