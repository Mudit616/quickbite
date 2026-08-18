import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { HiOutlineClock, HiOutlineHeart } from "react-icons/hi";
import RatingBadge from "../common/RatingBadge";
import { useWishlist } from "../../hooks/useWishlist";
import { fadeUp } from "../../utils/motionVariants";

export default function RestaurantCard({ restaurant }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const favorited = isWishlisted("restaurant", restaurant.id);

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      type: "restaurant",
      id: restaurant.id,
      name: restaurant.name,
      image: restaurant.image,
      subtitle: restaurant.cuisine,
      path: `/restaurants/${restaurant.id}`,
    });
  };

  return (
    <motion.article
      variants={fadeUp}
      whileHover={{ y: -6 }}
      className="group overflow-hidden rounded-2xl border border-line bg-paper shadow-soft transition-shadow hover:shadow-lift"
    >
      <Link to={`/restaurants/${restaurant.id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={restaurant.image}
            alt={restaurant.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy" decoding="async"
          />
          {restaurant.promoted && (
            <span className="absolute left-3 top-3 rounded-full bg-mango px-2.5 py-1 font-ticket text-[10px] font-bold uppercase tracking-wide text-ink">
              Promoted
            </span>
          )}
          <button
            aria-label={favorited ? `Remove ${restaurant.name} from favorites` : `Add ${restaurant.name} to favorites`}
            onClick={handleToggleFavorite}
            className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-paper/90 backdrop-blur transition-colors hover:text-chili"
          >
            <HiOutlineHeart className={`h-4 w-4 ${favorited ? "fill-chili text-chili" : "text-ink-soft"}`} />
          </button>
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-ink">{restaurant.name}</h3>
            <RatingBadge rating={restaurant.rating} />
          </div>
          <p className="mt-1 text-sm text-muted">{restaurant.cuisine}</p>

          <div className="mt-3 flex items-center justify-between border-t border-dashed border-line pt-3 text-xs text-ink-soft">
            <span className="inline-flex items-center gap-1">
              <HiOutlineClock className="h-3.5 w-3.5 text-chili" />
              {restaurant.time}
            </span>
            <span className="font-ticket">{restaurant.priceForTwo}</span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
