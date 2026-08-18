import { motion } from "framer-motion";
import { fadeUp } from "../../utils/motionVariants";

/**
 * SectionHeading
 * Props: eyebrow (small label above title), title, subtitle,
 * align ('left'|'center'), tone ('light'|'dark' — use 'dark' when the
 * section itself has a dark background, e.g. WhyChooseUs)
 */
export default function SectionHeading({ eyebrow, title, subtitle, align = "left", tone = "light" }) {
  const isCenter = align === "center";
  const isDark = tone === "dark";

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
      className={`mb-10 max-w-2xl ${isCenter ? "mx-auto text-center" : ""}`}
    >
      {eyebrow && (
        <span className={`font-ticket text-xs uppercase tracking-widest ${isDark ? "text-mango" : "text-chili"}`}>
          {eyebrow}
        </span>
      )}
      <h2 className={`mt-2 font-display text-3xl font-semibold sm:text-4xl ${isDark ? "text-paper" : "text-ink"}`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-3 text-base ${isDark ? "text-paper/60" : "text-muted"}`}>{subtitle}</p>
      )}
    </motion.div>
  );
}
