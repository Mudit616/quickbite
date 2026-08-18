import { motion } from "framer-motion";
import RatingBadge from "../common/RatingBadge";
import Button from "../common/Button";
import QuantitySelector from "../common/QuantitySelector";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import { scaleIn } from "../../utils/motionVariants";

/**
 * HighlightCard — compact vertical card for the Best Sellers /
 * Recommended horizontal-scroll strips. Shares cart wiring logic with
 * FoodCard but at a smaller footprint suited to a scroller.
 */
export default function HighlightCard({ item, restaurantId, onCustomize }) {
  const { lines, addToCart, updateLineQuantity } = useCart();
  const { showToast } = useToast();

  const hasCustomizations = item.customizations?.length > 0;
  // Found by content, not by reconstructing an id string — lineId is
  // an opaque id the backend generates (crypto.randomUUID()).
  const simpleLine = lines.find((l) => l.item.id === item.id && (l.selectedOptions || []).length === 0);

  const handleQuickAdd = async () => {
    try {
      const result = await addToCart({ restaurantId, item, quantity: 1, selectedOptions: {}, unitPrice: item.price });
      if (result?.cancelled) return;
      showToast(`${item.name} added to cart`);
    } catch (err) {
      showToast(err.message || "Couldn't add that item to your cart.", "error");
    }
  };

  const handleIncrease = () =>
    updateLineQuantity(simpleLine.lineId, simpleLine.quantity + 1).catch((err) =>
      showToast(err.message || "Couldn't update quantity.", "error"),
    );

  const handleDecrease = () =>
    updateLineQuantity(simpleLine.lineId, simpleLine.quantity - 1).catch((err) =>
      showToast(err.message || "Couldn't update quantity.", "error"),
    );

  return (
    <motion.article
      variants={scaleIn}
      whileHover={{ y: -4 }}
      className="w-40 shrink-0 overflow-hidden rounded-2xl border border-line bg-paper shadow-soft sm:w-44"
    >
      <div className="relative aspect-square overflow-hidden">
        <img src={item.image} alt={item.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
        <span
          className={`absolute left-2 top-2 grid h-4 w-4 place-items-center rounded-sm border-2 bg-paper ${
            item.veg ? "border-basil" : "border-chili"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${item.veg ? "bg-basil" : "bg-chili"}`} />
        </span>
      </div>

      <div className="p-3">
        <h4 className="truncate text-sm font-semibold text-ink">{item.name}</h4>
        <div className="mt-1 flex items-center justify-between">
          <span className="font-ticket text-xs font-semibold text-ink">₹{item.price}</span>
          <RatingBadge rating={item.rating} />
        </div>

        <div className="mt-2.5">
          {hasCustomizations ? (
            <Button variant="outline" size="sm" className="w-full" onClick={() => onCustomize(item)}>
              Add
            </Button>
          ) : simpleLine ? (
            <QuantitySelector
              quantity={simpleLine.quantity}
              onIncrease={handleIncrease}
              onDecrease={handleDecrease}
              size="sm"
            />
          ) : (
            <Button variant="outline" size="sm" className="w-full" onClick={handleQuickAdd}>
              Add
            </Button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
