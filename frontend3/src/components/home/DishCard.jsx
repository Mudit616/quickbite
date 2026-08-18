import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { HiOutlineHeart, HiPlus } from "react-icons/hi";
import RatingBadge from "../common/RatingBadge";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import { useWishlist } from "../../hooks/useWishlist";
import { fadeUp } from "../../utils/motionVariants";

/**
 * DishCard — homepage "Popular dishes" tile for a real MenuItem
 * (dish.restaurantId/restaurantName attached by usePopularDishes).
 * The whole card links to the dish's restaurant; "Add" uses the real
 * CartContext.addToCart so it lands in the same cart Checkout reads.
 */
export default function DishCard({ dish }) {
  const { lines, addToCart, updateLineQuantity } = useCart();
  const { showToast } = useToast();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const favorited = isWishlisted("dish", dish.id);
  const navigate = useNavigate();

  const restaurantPath = `/restaurants/${dish.restaurantId}`;

  const simpleLine = lines.find((l) => l.item.id === dish.id && (l.selectedOptions || []).length === 0);
  const hasCustomizations = dish.customizations?.length > 0;

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      type: "dish",
      id: dish.id,
      name: dish.name,
      image: dish.image,
      subtitle: dish.restaurantName,
      price: dish.price,
      restaurantId: dish.restaurantId,
      path: restaurantPath,
    });
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (hasCustomizations) {
      // Dishes with customizations need size/add-on choices captured
      // first — that flow only exists on the restaurant page itself.
      navigate(restaurantPath);
      return;
    }
    try {
      const result = await addToCart({
        restaurantId: dish.restaurantId,
        item: dish,
        quantity: 1,
        selectedOptions: {},
        unitPrice: dish.price,
      });
      if (result?.cancelled) return;
      showToast(`${dish.name} added to cart`);
    } catch (err) {
      showToast(err.message || "Couldn't add that item to your cart.", "error");
    }
  };

  const handleIncrease = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (simpleLine) await updateLineQuantity(simpleLine.lineId, simpleLine.quantity + 1);
      else await handleAdd(e);
    } catch (err) {
      showToast(err.message || "Couldn't update quantity.", "error");
    }
  };

  return (
    <motion.article
      variants={fadeUp}
      whileHover={{ y: -6 }}
      className="group overflow-hidden rounded-2xl border border-line bg-paper shadow-soft transition-shadow hover:shadow-lift"
    >
      <Link to={restaurantPath} className="block">
        <div className="relative aspect-square overflow-hidden">
          <img
            src={dish.image}
            alt={dish.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy" decoding="async"
          />

          {/* Veg / non-veg indicator */}
          <span
            className={`absolute left-3 top-3 grid h-5 w-5 place-items-center rounded-sm border-2 bg-paper ${
              dish.veg ? "border-basil" : "border-chili"
            }`}
            aria-label={dish.veg ? "Vegetarian" : "Non-vegetarian"}
          >
            <span className={`h-2 w-2 rounded-full ${dish.veg ? "bg-basil" : "bg-chili"}`} />
          </span>

          <button
            aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
            onClick={handleToggleFavorite}
            className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-paper/90 backdrop-blur transition-colors"
          >
            <HiOutlineHeart className={`h-4 w-4 ${favorited ? "fill-chili text-chili" : "text-ink-soft"}`} />
          </button>
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-base font-semibold leading-snug text-ink">
              {dish.name}
            </h3>
            <RatingBadge rating={dish.rating} />
          </div>
          <p className="mt-1 truncate text-xs text-muted">{dish.restaurantName}</p>

          <div className="mt-3 flex items-center justify-between">
            <span className="font-ticket text-sm font-bold text-ink">₹{dish.price}</span>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={simpleLine ? handleIncrease : handleAdd}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                simpleLine ? "bg-basil/10 text-basil-dark" : "bg-ink text-paper hover:bg-chili"
              }`}
            >
              {simpleLine ? `Added · ${simpleLine.quantity}` : <><HiPlus className="h-3.5 w-3.5" /> Add</>}
            </motion.button>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
