import Skeleton from "../common/Skeleton";

export default function RestaurantCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-paper shadow-soft">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex gap-3 border-t border-dashed border-line pt-3">
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-3 w-14" />
        </div>
      </div>
    </div>
  );
}
