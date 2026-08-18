/**
 * SkipLink — visually hidden until focused, lets keyboard users jump
 * straight past the Navbar (logo, nav links, search, cart icon) to
 * the page content instead of tabbing through the same chrome on
 * every single page. Standard a11y pattern; there was no equivalent
 * before this.
 */
export default function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only z-[200] rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
    >
      Skip to content
    </a>
  );
}
