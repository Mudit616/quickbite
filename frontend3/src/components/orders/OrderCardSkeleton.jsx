import Skeleton from "../common/Skeleton";

/** OrderCardSkeleton — pulse placeholder matching OrderCard's layout. */
export default function OrderCardSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-4">
      <Skeleton className="h-16 w-16 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-3.5 w-2/5" />
        <Skeleton className="h-3 w-3/5" />
        <Skeleton className="h-3 w-1/4" />
      </div>
      <Skeleton className="hidden h-8 w-24 shrink-0 rounded-full sm:block" />
    </div>
  );
}
