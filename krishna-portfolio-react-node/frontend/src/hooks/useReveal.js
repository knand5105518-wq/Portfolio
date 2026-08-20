import { useEffect } from "react";

/**
 * Fades sections in as they scroll into view. Elements are unobserved once
 * revealed so the callback stops firing, and everything is shown immediately
 * when the user prefers reduced motion or IntersectionObserver is missing.
 *
 * `ready` re-runs the effect once the API data has rendered: the sections do
 * not exist on first mount, and without this pass they would stay invisible.
 */
export function useReveal(ready = true) {
  useEffect(() => {
    if (!ready) return;

    const targets = document.querySelectorAll(".reveal");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => el.classList.add("show"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("show");
          observer.unobserve(entry.target);
        }),
      { threshold: 0.12 }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ready]);
}
