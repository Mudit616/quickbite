import { motion, AnimatePresence } from "framer-motion";
import RestaurantListCard from "./RestaurantListCard";
import RestaurantCardSkeleton from "./RestaurantCardSkeleton";
import EmptyResults from "./EmptyResults";
import Pagination from "../common/Pagination";
import { staggerContainer } from "../../utils/motionVariants";
import { PAGE_SIZE } from "../../constants/filterOptions";

export default function RestaurantsGrid({
  loading,
  results,
  resultCount,
  page,
  totalPages,
  onPageChange,
  onReset,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: PAGE_SIZE }).map((_, i) => (
          <RestaurantCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (resultCount === 0) {
    return <EmptyResults onReset={onReset} />;
  }

  return (
    <div>
      <AnimatePresence mode="wait">
        <motion.div
          key={page}
          variants={staggerContainer(0.06)}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
        >
          {results.map((restaurant) => (
            <RestaurantListCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </motion.div>
      </AnimatePresence>

      <Pagination page={page} totalPages={totalPages} onChange={onPageChange} />
    </div>
  );
}
