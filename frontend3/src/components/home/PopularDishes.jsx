import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import SectionHeading from "../common/SectionHeading";
import Skeleton from "../common/Skeleton";
import DishCard from "./DishCard";
import { usePopularDishes } from "../../hooks/usePopularDishes";
import { staggerContainer } from "../../utils/motionVariants";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "veg", label: "Veg" },
  { id: "nonveg", label: "Non-veg" },
];

function DishCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-paper shadow-soft">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="space-y-2.5 p-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex items-center justify-between pt-1">
          <Skeleton className="h-4 w-10" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export default function PopularDishes() {
  const [filter, setFilter] = useState("all");
  const { dishes, loading, failed } = usePopularDishes();

  const visibleDishes = useMemo(() => {
    if (filter === "veg") return dishes.filter((d) => d.veg);
    if (filter === "nonveg") return dishes.filter((d) => !d.veg);
    return dishes;
  }, [filter, dishes]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Trending"
          title="Popular dishes near you"
          subtitle="The most-ordered plates this week, pulled from every category."
        />

        <div className="mb-10 flex gap-1.5 rounded-full border border-line bg-paper-dim p-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filter === f.id ? "bg-ink text-paper" : "text-ink-soft hover:text-chili"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <DishCardSkeleton key={i} />
          ))}
        </div>
      ) : failed || visibleDishes.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-paper-dim/50 p-8 text-center text-sm text-muted">
          {failed ? "Couldn't load popular dishes right now." : "No dishes match that filter yet."}
        </p>
      ) : (
        <motion.div
          key={filter}
          variants={staggerContainer(0.06)}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4"
        >
          {visibleDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </motion.div>
      )}
    </div>
  );
}
