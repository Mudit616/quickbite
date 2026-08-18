import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Matches the sticky Navbar's height (h-16 = 64px) plus a little
// breathing room, so a jumped-to section doesn't land tucked under it.
const HASH_SCROLL_OFFSET = 88;

/**
 * ScrollToTop — react-router doesn't reset scroll position on
 * navigation the way a traditional multi-page site does, so without
 * this, clicking a link while scrolled halfway down a long page (e.g.
 * Restaurants list) lands you halfway down the next page too.
 *
 * Also nudges focus to the <main id="main-content"> landmark after
 * navigation, which screen-reader/keyboard users otherwise don't get —
 * focus stays wherever the clicked link was, on a now-unmounted page.
 *
 * Hash links (Footer's "/#help", Navbar's "/#offers", etc.) are handled
 * here too: if the URL carries a hash, scroll to that element instead
 * of the top. This runs after a short delay so it fires once the
 * target page/section has actually rendered (relevant when navigating
 * from a different route straight to "/#help").
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const main = document.getElementById("main-content");

    if (hash) {
      const id = hash.replace("#", "");
      // Give the destination route/section a tick to mount before
      // measuring its position — needed when the hash link comes from
      // a different page (e.g. "/orders" -> "/#help").
      const timer = setTimeout(() => {
        const target = document.getElementById(id);
        if (target) {
          const top = target.getBoundingClientRect().top + window.scrollY - HASH_SCROLL_OFFSET;
          window.scrollTo({ top, behavior: "smooth" });
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
      }, 50);
      return () => clearTimeout(timer);
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    main?.focus();
    return undefined;
  }, [pathname, hash]);

  return null;
}
