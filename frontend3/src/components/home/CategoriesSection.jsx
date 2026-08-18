import { motion } from "framer-motion";
import SectionHeading from "../common/SectionHeading";
import CategoryCard from "./CategoryCard";
import { CATEGORIES } from "../../constants/mockData";
import { staggerContainer } from "../../utils/motionVariants";

export default function CategoriesSection() {
  return (
    <div>
      <SectionHeading
        eyebrow="Browse"
        title="What are you craving?"
        subtitle="Jump straight to a cuisine — no scrolling through everything to find it."
      />

      <motion.div
        variants={staggerContainer(0.06)}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        className="flex gap-6 overflow-x-auto pb-4 snap-x scrollbar-none sm:gap-8"
      >
        {CATEGORIES.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </motion.div>
    </div>
  );
}
