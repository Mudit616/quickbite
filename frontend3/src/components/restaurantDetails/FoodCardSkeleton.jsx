import Skeleton from "../common/Skeleton";

export default function FoodCardSkeleton() {
  return (
    <div className="flex gap-4 border-b border-dashed border-line py-5 last:border-0">
      <div className="min-w-0 flex-1 space-y-2.5">
        <Skeleton className="h-4 w-4 rounded-sm" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <div className="w-28 shrink-0 sm:w-36">
        <Skeleton className="aspect-square w-full rounded-2xl" />
      </div>
    </div>
  );
}
