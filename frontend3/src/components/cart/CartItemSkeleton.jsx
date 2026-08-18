import Skeleton from "../common/Skeleton";

/**
 * CartItemSkeleton — pulse-shimmer placeholder matching CartItem's
 * layout, shown while the cart page simulates its initial load.
 */
export default function CartItemSkeleton() {
  return (
    <div className="flex gap-4 border-b border-dashed border-line py-5 last:border-0">
      <Skeleton className="h-24 w-24 shrink-0 rounded-2xl sm:h-28 sm:w-28" />
      <div className="flex flex-1 flex-col gap-2.5 py-1">
        <Skeleton className="h-3 w-24 rounded-full" />
        <Skeleton className="h-4 w-40 rounded-full" />
        <Skeleton className="h-3 w-28 rounded-full" />
        <div className="mt-auto flex items-center justify-between">
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-4 w-14 rounded-full" />
        </div>
      </div>
    </div>
  );
}
