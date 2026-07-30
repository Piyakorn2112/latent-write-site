import { useEffect, useRef, useState } from "react";

/**
 * Reveal-once on scroll.
 *
 * Returns a ref to put on the section and a `shown` flag to feed the
 * `data-shown` attribute the `.reveal` class reads. It disconnects after the
 * first intersection on purpose: a section that re-animates every time it
 * passes the viewport reads as a fidget rather than as an entrance.
 *
 * Anyone who asked for reduced motion starts `shown` — the CSS also flattens
 * the transition, but starting true means their content is never one frame
 * behind an observer that may not fire.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
    // `shown` is read to skip the observer once revealed; re-running on it is
    // what disconnects us, and it only ever flips false → true.
  }, [threshold, shown]);

  return { ref, shown };
}

/** The stagger, as the custom property `.reveal` reads. */
export const stagger = (i: number, step = 70) =>
  ({ "--d": `${i * step}ms` }) as React.CSSProperties;
