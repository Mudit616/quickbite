import { HiStar } from "react-icons/hi";

/**
 * RatingBadge — small pill showing a star + numeric rating.
 * Props: rating (number), size ('sm'|'md')
 */
export default function RatingBadge({ rating, size = "sm" }) {
  const isSm = size === "sm";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-basil/10 font-ticket font-semibold text-basil-dark ${
        isSm ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm"
      }`}
    >
      <HiStar className={isSm ? "h-3 w-3" : "h-3.5 w-3.5"} />
      {rating.toFixed(1)}
    </span>
  );
}
