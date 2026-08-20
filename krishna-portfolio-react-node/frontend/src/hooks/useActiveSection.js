import { useEffect, useState } from "react";

/**
 * Tracks which section is currently in view so the nav can highlight it.
 * `ready` re-runs the effect after API-driven sections have been rendered.
 */
export function useActiveSection(ids, ready = true) {
  const [active, setActive] = useState("");

  useEffect(() => {
    if (!ready) return;
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] }
    );

    ids
      .map((id) => document.getElementById(id))
      .filter(Boolean)
      .forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [ids, ready]);

  return active;
}
