"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

type Props = {
  value: number;
  suffix?: string;
  decimals?: number;
};

/**
 * Counts up once, when the number first becomes visible.
 *
 * Renders the final value in the markup so the figure is correct for
 * crawlers, screen readers and reduced-motion users; the animation only
 * ever replaces text that is already there.
 */
export function Counter({ value, suffix = "", decimals = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;

    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();

        const duration = 1400;
        const t0 = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - t0) / duration, 1);
          // expo-out: fast commitment, long settle — reads as a measurement
          // landing rather than a slot machine spinning
          const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          setDisplay(value * eased);
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        setDisplay(0);
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, reduced]);

  // Derived, not stored: if the OS motion setting flips mid-count the figure
  // snaps to its true value without another state round-trip.
  const shown = reduced ? value : display;

  return (
    <span ref={ref} className="nums">
      {shown.toFixed(decimals)}
      {suffix}
    </span>
  );
}
