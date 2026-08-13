"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/**
 * A media query is an external store, so it is read with
 * `useSyncExternalStore` rather than an effect + setState. That keeps the
 * value correct on the very first client render (no motion flash before an
 * effect corrects it) and keeps re-subscribing to OS changes mid-session.
 */
function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    // On the server assume motion is allowed; the client reconciles at once.
    () => false
  );
}
