import { motion } from "framer-motion";

/**
 * SuccessCheck — animated circle + checkmark path draw, framer-motion
 * SVG path animation. Purely decorative; no external assets.
 */
export default function SuccessCheck() {
  return (
    <motion.svg
      width="112"
      height="112"
      viewBox="0 0 112 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto"
    >
      <motion.circle
        cx="56"
        cy="56"
        r="52"
        stroke="var(--color-basil)"
        strokeWidth="4"
        fill="var(--color-basil)"
        fillOpacity="0.08"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
      <motion.path
        d="M34 58 L49 73 L80 40"
        stroke="var(--color-basil)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, delay: 0.5, ease: "easeOut" }}
      />
    </motion.svg>
  );
}
