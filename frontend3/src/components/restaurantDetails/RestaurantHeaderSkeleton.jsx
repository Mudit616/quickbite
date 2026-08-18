import Skeleton from "../common/Skeleton";

export default function RestaurantHeaderSkeleton() {
  return (
    <div>
      <Skeleton className="h-56 w-full rounded-none sm:h-72 lg:h-80" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-10 flex items-end gap-4 sm:-mt-12">
          <Skeleton className="h-20 w-20 shrink-0 rounded-2xl border-4 border-paper shadow-lift sm:h-24 sm:w-24" />
          <div className="min-w-0 flex-1 space-y-2 pb-1">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="mt-4 flex gap-5 border-t border-dashed border-line pt-4">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}
