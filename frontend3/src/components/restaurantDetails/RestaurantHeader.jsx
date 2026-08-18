import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { HiOutlineArrowLeft, HiOutlineHeart, HiOutlineShare, HiOutlineClock, HiOutlineTruck } from "react-icons/hi";
import RatingBadge from "../common/RatingBadge";
import IconButton from "../common/IconButton";
import { useToast } from "../../hooks/useToast";
import { useWishlist } from "../../hooks/useWishlist";
import { fadeUp } from "../../utils/motionVariants";

/**
 * RestaurantHeader
 * Large cover image with logo, name, cuisine, rating, delivery time/fee,
 * price range and an open/closed badge. Favorite + share sit as floating
 * actions over the cover image, consistent with the listing cards.
 */
export default function RestaurantHeader({ restaurant, extras }) {
  const { showToast } = useToast();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const favorited = isWishlisted("restaurant", restaurant.id);

  const handleToggleFavorite = () => {
    toggleWishlist({
      type: "restaurant",
      id: restaurant.id,
      name: restaurant.name,
      image: restaurant.image,
      subtitle: restaurant.cuisines?.join(" · "),
      path: `/restaurants/${restaurant.id}`,
    });
    showToast(favorited ? "Removed from favorites" : "Saved to favorites");
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: restaurant.name, url });
      } catch {
        // user cancelled the native share sheet — no toast needed
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copied to clipboard");
    } catch {
      showToast("Couldn't copy the link", "info");
    }
  };

  return (
    <motion.header
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className="relative"
    >
      <div className="relative h-56 w-full overflow-hidden sm:h-72 lg:h-80">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-ink/30" />

        <Link
          to="/restaurants"
          aria-label="Back to restaurants"
          className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-ink/40 text-paper backdrop-blur transition-colors hover:bg-ink/60 sm:left-6 sm:top-6"
        >
          <HiOutlineArrowLeft className="h-5 w-5" />
        </Link>

        <div className="absolute right-4 top-4 flex items-center gap-2 sm:right-6 sm:top-6">
          <IconButton
            icon={HiOutlineShare}
            label="Share restaurant"
            tone="dark"
            onClick={handleShare}
          />
          <IconButton
            icon={HiOutlineHeart}
            label={favorited ? "Remove from favorites" : "Add to favorites"}
            tone="dark"
            active={favorited}
            onClick={handleToggleFavorite}
          />
        </div>

        <span
          className={`absolute bottom-4 left-4 rounded-full px-3 py-1 font-ticket text-xs font-bold uppercase tracking-wide sm:left-6 ${
            extras.isOpenNow ? "bg-basil text-paper" : "bg-ink text-paper/70"
          }`}
        >
          {extras.isOpenNow ? "Open now" : "Closed now"}
        </span>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-10 flex items-end gap-4 sm:-mt-12">
          <img
            src={extras.logo}
            alt={`${restaurant.name} logo`}
            loading="lazy"
            decoding="async"
            className="h-20 w-20 shrink-0 rounded-2xl border-4 border-paper bg-paper object-cover shadow-lift sm:h-24 sm:w-24"
          />
          <div className="min-w-0 flex-1 pb-1">
            <h1 className="truncate font-display text-2xl font-semibold text-ink sm:text-3xl">
              {restaurant.name}
            </h1>
            <p className="truncate text-sm text-muted">{restaurant.cuisines.join(" · ")}</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-dashed border-line pt-4 text-sm text-ink-soft">
          <RatingBadge rating={restaurant.rating} size="md" />
          <span className="inline-flex items-center gap-1.5">
            <HiOutlineClock className="h-4 w-4 text-chili" />
            {restaurant.deliveryTime} min
          </span>
          <span className="inline-flex items-center gap-1.5">
            <HiOutlineTruck className="h-4 w-4 text-chili" />
            {restaurant.deliveryFee === 0 ? "Free delivery" : `₹${restaurant.deliveryFee} delivery fee`}
          </span>
          <span className="font-ticket">{extras.priceRange} · ₹{restaurant.priceForTwo} for two</span>
        </div>
      </div>
    </motion.header>
  );
}
