"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

/**
 * An autofocus bracket instead of a blob.
 *
 * The whole page is built around a camera, so the pointer is the one place a
 * micro-interaction can carry the same idea without decorating anything: four
 * corner marks that snap tighter over things you can act on.
 *
 * Never replaces the system cursor — it augments it, so nobody loses the
 * pointer. Pointer-fine devices only, and off entirely under reduced motion.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const el = ref.current;
    if (!el) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let cx = x;
    let cy = y;
    let raf = 0;
    let visible = false;

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!visible) {
        visible = true;
        el.style.opacity = "1";
      }
      const target = e.target as Element | null;
      const active = !!target?.closest?.("a, button, [role='button']");
      el.dataset.active = active ? "true" : "false";
    };

    const onLeave = () => {
      visible = false;
      el.style.opacity = "0";
    };

    // Trail the pointer slightly — an instant-locked bracket reads as a
    // rendering artefact, a lagged one reads as a mechanism tracking.
    const tick = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[60] hidden opacity-0 transition-opacity duration-300 [@media(pointer:fine)]:block"
      style={{ willChange: "transform" }}
    >
      <div className="cursor-bracket relative h-9 w-9">
        {(
          [
            "top-0 left-0 border-t border-l",
            "top-0 right-0 border-t border-r",
            "bottom-0 left-0 border-b border-l",
            "bottom-0 right-0 border-b border-r",
          ] as const
        ).map((cls) => (
          <span
            key={cls}
            className={`absolute h-2.5 w-2.5 border-ember/80 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${cls}`}
          />
        ))}
      </div>
    </div>
  );
}
