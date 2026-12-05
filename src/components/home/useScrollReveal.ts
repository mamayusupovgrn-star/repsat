import { useEffect, useState, type RefObject } from "react";

/**
 * Turns on entrance motion for a page root: adds `.h-motion` (which arms the
 * CSS) and marks each `[data-reveal]` child `.is-in` as it scrolls into view.
 * Without IntersectionObserver or with reduced motion, nothing is hidden.
 */
export function useScrollReveal(rootRef: RefObject<HTMLElement | null>): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (
      !root ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    setEnabled(true);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    const observeAll = () => {
      root
        .querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)")
        .forEach((el) => observer.observe(el));
    };

    observeAll();
    // Rows added later (recent runs, toggled bands) get observed too.
    const mutations = new MutationObserver(observeAll);
    mutations.observe(root, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [rootRef]);

  return enabled;
}
