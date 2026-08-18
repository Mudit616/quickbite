/**
 * CategoryNav
 * Sticky horizontal pill nav (Pizza / Burger / Drinks / Desserts / ...).
 * Sits directly beneath the app Navbar (top-16) so both stay visible
 * while scrolling the menu. Active category comes from useScrollSpy in
 * the parent page; clicking a pill jumps to that section.
 */
export default function CategoryNav({ categories, activeId, onSelect }) {
  if (categories.length === 0) return null;

  return (
    <div className="sticky top-16 z-30 border-b border-line bg-paper/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Menu categories"
          className="scrollbar-none flex gap-2 overflow-x-auto py-3"
        >
          {categories.map((cat) => {
            const isActive = cat.id === activeId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelect(cat.id)}
                aria-current={isActive}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-chili text-paper shadow-soft"
                    : "bg-paper-dim text-ink-soft hover:bg-line hover:text-ink"
                }`}
              >
                {cat.name}
                <span className={`ml-1.5 font-ticket text-xs ${isActive ? "text-paper/80" : "text-muted"}`}>
                  {cat.items.length}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
