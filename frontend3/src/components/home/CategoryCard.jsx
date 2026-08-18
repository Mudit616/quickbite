import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { fadeUp } from "../../utils/motionVariants";

export default function CategoryCard({ category }) {
  const navigate = useNavigate();

  return (
    <motion.button
      type="button"
      variants={fadeUp}
      whileHover={{ y: -4 }}
      onClick={() => navigate(`/restaurants?cuisine=${encodeURIComponent(category.name)}`)}
      className="group flex shrink-0 flex-col items-center gap-3 snap-start"
    >
      <span className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-transparent shadow-soft transition-colors group-hover:border-chili sm:h-28 sm:w-28">
        <img
          src={category.image}
          alt={category.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
          loading="lazy" decoding="async"
        />
      </span>
      <span className="text-sm font-medium text-ink-soft group-hover:text-chili">
        {category.name}
      </span>
    </motion.button>
  );
}
