"use client";

import { useEffect } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

/**
 * One ScrollTrigger setup for the whole page.
 *
 * Sections stay Server Components and just mark elements with
 * `.reveal-line` / `.reveal-fade` / `.reveal-clip`; this picks them up.
 * Keeping the motion in a single client island means the page ships far
 * less JS than making every section interactive.
 */
export function Reveals() {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    // The CSS `prefers-reduced-motion` block already pins everything to its
    // final state, so there is simply nothing to animate.
    if (reduced) return;

    let alive = true;
    let ctx: { revert: () => void } | null = null;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (!alive) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const start = "top 88%";

        ScrollTrigger.batch(".reveal-line", {
          start,
          once: true,
          onEnter: (els) =>
            gsap.to(
              els.flatMap((el) => Array.from(el.children)),
              {
                y: "0%",
                duration: 1.05,
                ease: "expo.out",
                stagger: 0.06,
              }
            ),
        });

        ScrollTrigger.batch(".reveal-fade", {
          start,
          once: true,
          onEnter: (els) =>
            gsap.to(els, {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: "expo.out",
              stagger: 0.07,
            }),
        });

        ScrollTrigger.batch(".reveal-clip", {
          start: "top 92%",
          once: true,
          onEnter: (els) =>
            gsap.to(els, {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.25,
              ease: "expo.out",
              stagger: 0.09,
            }),
        });

        /* Slow parallax drift on marked media. Small amplitude on purpose —
           big parallax on a photography site fights the photograph. */
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const amount = Number(el.dataset.parallax || 8);
          gsap.fromTo(
            el,
            { yPercent: -amount / 2 },
            {
              yPercent: amount / 2,
              ease: "none",
              scrollTrigger: {
                trigger: el.parentElement ?? el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        });
      });

      // Fonts change text metrics; stale trigger positions cause reveals to
      // fire at the wrong scroll offset.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    })();

    return () => {
      alive = false;
      ctx?.revert();
    };
  }, [reduced]);

  return null;
}
