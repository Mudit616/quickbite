import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import SectionHeading from "../common/SectionHeading";
import Button from "../common/Button";
import RestaurantListCard from "../restaurants/RestaurantListCard";
import RestaurantCardSkeleton from "../restaurants/RestaurantCardSkeleton";
import { listRestaurants } from "../../services/restaurant.service";
import { staggerContainer } from "../../utils/motionVariants";

const FEATURED_COUNT = 6;

/**
 * FeaturedRestaurants
 * Pulls the top `FEATURED_COUNT` restaurants straight from the backend
 * (GET /restaurants?sort=popularity), sharing RestaurantListCard +
 * RestaurantCardSkeleton with the real /restaurants page so every
 * restaurant here carries its real MongoDB `id` — clicking one always
 * opens the matching Restaurant Details page, with no mock-id mismatch.
 */
export default function FeaturedRestaurants() {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);

    listRestaurants({ sort: "popularity", limit: FEATURED_COUNT })
      .then(({ restaurants: data }) => {
        if (!cancelled) setRestaurants(data);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed to load featured restaurants:", err.message);
        setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Handpicked"
          title="Featured restaurants"
          subtitle="Consistently high-rated kitchens, delivering fast across your area."
        />
        <Button variant="outline" size="sm" className="mb-10" onClick={() => navigate("/restaurants")}>
          View all restaurants
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: FEATURED_COUNT }).map((_, i) => (
            <RestaurantCardSkeleton key={i} />
          ))}
        </div>
      ) : failed || restaurants.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-paper-dim/50 p-8 text-center text-sm text-muted">
          {failed ? "Couldn't load featured restaurants right now." : "No restaurants available yet."}
        </p>
      ) : (
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {restaurants.map((restaurant) => (
            <RestaurantListCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </motion.div>
      )}
    </div>
  );
}
