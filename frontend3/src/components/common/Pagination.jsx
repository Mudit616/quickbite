import { HiChevronLeft, HiChevronRight } from "react-icons/hi";

/**
 * Pagination
 * Props: page (current, 1-indexed), totalPages, onChange(nextPage)
 * Shows a windowed set of page numbers so it doesn't blow out on
 * large result sets (e.g. 1 ... 4 5 6 ... 12).
 */
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  const pages = getPageWindow(page, totalPages);

  const goToPage = (nextPage) => {
    if (nextPage === page) return;
    onChange(nextPage);
    // Every paginated list (Restaurants, Orders, etc.) shares this
    // component, so scrolling back to the top on page change here
    // covers all of them from one place.
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-1.5">
      <button
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => goToPage(page - 1)}
        className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-chili hover:text-chili disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink-soft"
      >
        <HiChevronLeft className="h-4 w-4" />
      </button>

      {pages.map((p, i) =>
        p === "..." ? (
          <span key={`dots-${i}`} className="px-1.5 text-sm text-muted">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => goToPage(p)}
            aria-current={p === page ? "page" : undefined}
            className={`grid h-9 w-9 place-items-center rounded-full text-sm font-medium transition-colors ${
              p === page ? "bg-chili text-paper" : "text-ink-soft hover:bg-paper-dim"
            }`}
          >
            {p}
          </button>
        )
      )}

      <button
        aria-label="Next page"
        disabled={page === totalPages}
        onClick={() => goToPage(page + 1)}
        className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-chili hover:text-chili disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink-soft"
      >
        <HiChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}

function getPageWindow(page, total, windowSize = 1) {
  const pages = [];
  const start = Math.max(2, page - windowSize);
  const end = Math.min(total - 1, page + windowSize);

  pages.push(1);
  if (start > 2) pages.push("...");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push("...");
  if (total > 1) pages.push(total);

  return pages;
}
