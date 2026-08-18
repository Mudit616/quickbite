import { useEffect, useRef, useState } from "react";

/**
 * useScrollSpy
 * Watches a list of section ids and reports which one is currently
 * "active" (closest to the top, under the sticky header offset). Used
 * by CategoryNav to highlight the current menu category while the user
 * scrolls, and exposes `scrollToSection` for click-to-jump navigation.
 *
 * `offset` should match the combined height of the sticky Navbar +
 * sticky CategoryNav so a section counts as active exactly when it
 * clears both bars.
 */
export function useScrollSpy(sectionIds, offset = 140) {
  const [activeId, setActiveId] = useState(sectionIds[0]);
  const clickLockRef = useRef(false);

  useEffect(() => {
    function handleScroll() {
      if (clickLockRef.current) return;

      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top - offset <= 0) current = id;
      }
      setActiveId(current);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sectionIds, offset]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    clickLockRef.current = true;
    setActiveId(id);
    const top = el.getBoundingClientRect().top + window.scrollY - offset + 1;
    window.scrollTo({ top, behavior: "smooth" });
    // Release the lock once the smooth scroll has had time to settle,
    // so natural scroll tracking resumes afterwards.
    window.clearTimeout(scrollToSection._t);
    scrollToSection._t = window.setTimeout(() => {
      clickLockRef.current = false;
    }, 700);
  };

  return { activeId, scrollToSection };
}
