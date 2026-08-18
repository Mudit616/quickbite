/**
 * Skeleton — shared loading-placeholder primitive.
 *
 * Every skeleton in the app (RestaurantCardSkeleton, FoodCardSkeleton,
 * OrderCardSkeleton, CartItemSkeleton, RestaurantHeaderSkeleton) was
 * hand-rolling the same `animate-pulse rounded bg-paper-dim` div over
 * and over. This centralizes that shape AND upgrades the animation
 * from a flat opacity pulse to a light left-to-right shimmer sweep
 * (defined once in index.css as `.skeleton-shimmer`), which reads as
 * more "alive" / less like a broken image placeholder.
 *
 * Props: className (sizing/shape — width, height, rounding), circle (bool)
 */
export default function Skeleton({ className = "", circle = false }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer bg-paper-dim ${circle ? "rounded-full" : "rounded"} ${className}`}
    />
  );
}
