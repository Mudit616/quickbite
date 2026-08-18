import { useState } from "react";
import { motion } from "framer-motion";
import { HiOutlineFire, HiOutlineClock, HiOutlineHeart } from "react-icons/hi";
import RatingBadge from "../common/RatingBadge";
import QuantitySelector from "../common/QuantitySelector";
import Button from "../common/Button";
import CustomizeModal from "./CustomizeModal";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import { useWishlist } from "../../hooks/useWishlist";
import { fadeUp } from "../../utils/motionVariants";

/**
 * FoodCard
 * One menu item row. Items without customizations wire straight into
 * the cart via a QuantitySelector; items with customizations always
 * open CustomizeModal so size/add-on choices are captured before the
 * line is added.
 */
export default function FoodCard({ item, restaurantId }) {
  const [modalOpen, setModalOpen] = useState(false);
  const { lines, addToCart, updateLineQuantity } = useCart();
  const { showToast } = useToast();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const favorited = isWishlisted("dish", item.id);

  const handleToggleFavorite = () => {
    toggleWishlist({
      type: "dish",
      id: item.id,
      name: item.name,
      image: item.image,
      subtitle: item.description,
      price: item.price,
      restaurantId,
      path: restaurantId ? `/restaurants/${restaurantId}` : undefined,
    });
  };

  const hasCustomizations = item.customizations?.length > 0;
  // Found by content (which item, no customizations chosen), never by
  // reconstructing the id string — lineId is an opaque id the backend
  // generates (crypto.randomUUID()), so it's only ever read off an
  // existing line, never guessed.
  const simpleLine = lines.find((l) => l.item.id === item.id && (l.selectedOptions || []).length === 0);
  const totalQuantity = lines
    .filter((l) => l.item.id === item.id)
    .reduce((sum, l) => sum + l.quantity, 0);

  const handleQuickAdd = async () => {
    try {
      const result = await addToCart({ restaurantId, item, quantity: 1, selectedOptions: {}, unitPrice: item.price });
      if (result?.cancelled) return;
      showToast(`${item.name} added to cart`);
    } catch (err) {
      showToast(err.message || "Couldn't add that item to your cart.", "error");
    }
  };

  const handleIncrease = async () => {
    try {
      if (simpleLine) await updateLineQuantity(simpleLine.lineId, simpleLine.quantity + 1);
      else await handleQuickAdd();
    } catch (err) {
      showToast(err.message || "Couldn't update quantity.", "error");
    }
  };

  const handleDecrease = async () => {
    if (!simpleLine) return;
    try {
      await updateLineQuantity(simpleLine.lineId, simpleLine.quantity - 1);
    } catch (err) {
      showToast(err.message || "Couldn't update quantity.", "error");
    }
  };

  return (
    <>
      <motion.article
        variants={fadeUp}
        className="group flex gap-4 border-b border-dashed border-line py-5 last:border-0"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <VegBadge veg={item.veg} />
            {item.isBestSeller && <Tag label="Bestseller" tone="mango" />}
            {item.isRecommended && <Tag label="Recommended" tone="basil" />}
          </div>

          <h3 className="mt-1.5 font-display text-base font-semibold leading-snug text-ink">
            {item.name}
          </h3>

          <div className="mt-1 flex items-center gap-2">
            <RatingBadge rating={item.rating} />
            <span className="font-ticket text-sm font-semibold text-ink">₹{item.price}</span>
          </div>

          <p className="mt-1.5 line-clamp-2 text-sm text-muted">{item.description}</p>

          <div className="mt-2 flex items-center gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <HiOutlineFire className="h-3.5 w-3.5 text-chili" />
              {item.calories} kcal
            </span>
            <span className="inline-flex items-center gap-1">
              <HiOutlineClock className="h-3.5 w-3.5 text-chili" />
              {item.prepTime} min
            </span>
          </div>
        </div>

        <div className="relative w-28 shrink-0 sm:w-36">
          <div className="aspect-square overflow-hidden rounded-2xl">
            <img
              src={item.image}
              alt={item.name}
              loading="lazy" decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          </div>

          <button
            type="button"
            aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
            onClick={handleToggleFavorite}
            className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-paper/90 backdrop-blur"
          >
            <HiOutlineHeart className={`h-3.5 w-3.5 ${favorited ? "fill-chili text-chili" : "text-ink-soft"}`} />
          </button>

          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
            {hasCustomizations ? (
              <Button variant="primary" size="sm" className="shadow-lift" onClick={() => setModalOpen(true)}>
                {totalQuantity > 0 ? `Add · ${totalQuantity}` : "Add"}
              </Button>
            ) : simpleLine ? (
              <QuantitySelector
                quantity={simpleLine.quantity}
                onIncrease={handleIncrease}
                onDecrease={handleDecrease}
                size="sm"
              />
            ) : (
              <Button variant="primary" size="sm" className="shadow-lift" onClick={handleQuickAdd}>
                Add
              </Button>
            )}
          </div>
        </div>
      </motion.article>

      {hasCustomizations && (
        <CustomizeModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          item={item}
          restaurantId={restaurantId}
        />
      )}
    </>
  );
}

function VegBadge({ veg }) {
  return (
    <span
      className={`grid h-4 w-4 place-items-center rounded-sm border-2 ${veg ? "border-basil" : "border-chili"}`}
      aria-label={veg ? "Vegetarian" : "Non-vegetarian"}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${veg ? "bg-basil" : "bg-chili"}`} />
    </span>
  );
}

function Tag({ label, tone }) {
  const toneClass = tone === "mango" ? "bg-mango/15 text-mango-dark" : "bg-basil/15 text-basil-dark";
  return (
    <span className={`rounded-full px-2 py-0.5 font-ticket text-[10px] font-bold uppercase tracking-wide ${toneClass}`}>
      {label}
    </span>
  );
}
