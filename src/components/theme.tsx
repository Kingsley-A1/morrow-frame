"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const KEY = "morrow-theme";

/**
 * Applied before first paint so a returning dark-theme visitor never sees a
 * light flash. Writes `data-theme`, never className: className on <html> is
 * React-managed and mutating it would desync hydration.
 */
export const THEME_INIT = `(function(){try{var t=localStorage.getItem('${KEY}');if(t==='dark'||t==='light'){document.documentElement.dataset.theme=t;}}catch(e){}})()`;

/* The theme lives on the <html> element, which makes it external state —
   read with useSyncExternalStore rather than mirrored into React state. */
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

/* Light is the product default. We deliberately do NOT follow
   prefers-color-scheme: the light treatment is the designed default, and dark
   is an explicit choice. */
function getServerSnapshot(): Theme {
  return "light";
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function toggleTheme() {
  const next: Theme = getSnapshot() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // private mode — the choice just won't persist
  }
  listeners.forEach((l) => l());
}

/**
 * The toggle.
 *
 * Its markup is identical in both themes — which glyph shows is decided by CSS
 * off `[data-theme]`, not by React state. That means no hydration mismatch, and
 * the correct icon is showing before the JS bundle has even parsed.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle colour theme"
      title="Toggle colour theme"
      className={`theme-toggle t-meta inline-flex items-center gap-2 border border-[var(--rule-strong)] px-3 py-2 transition-colors hover:border-ember hover:text-ember ${className}`}
    >
      <span aria-hidden className="relative block h-3 w-3">
        <span className="theme-sun absolute inset-0 rounded-full border border-current" />
        <span
          className="theme-moon absolute inset-0 rounded-full"
          style={{ boxShadow: "inset -3.5px 1px 0 0 currentColor" }}
        />
      </span>
      <span className="theme-label-light">Light</span>
      <span className="theme-label-dark">Dark</span>
    </button>
  );
}
