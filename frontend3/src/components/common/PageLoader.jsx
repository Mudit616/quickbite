/**
 * PageLoader — Suspense fallback for lazily-loaded route chunks (see
 * AppRoutes). On a fast connection this flashes for a frame or two;
 * on a slow one it's the difference between a responsive tab-switch
 * feel and a page that looks frozen. Kept minimal and centered rather
 * than a full skeleton since we don't know which page is loading.
 */
export default function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Loading page">
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-line border-t-chili" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
