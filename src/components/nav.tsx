"use client";

import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/lib/content";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { ThemeToggle } from "@/components/theme";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduced = usePrefersReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Mobile panel: lock scroll, close on Escape, restore focus to the toggle. */
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /**
   * Anchor navigation is animated here rather than with
   * `scroll-behavior: smooth`, because native smooth scrolling fights
   * ScrollTrigger's pinned hero and lands at the wrong offset.
   */
  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.querySelector(href);
    if (!el) return;
    setOpen(false);
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          scrolled ? "bg-page/85 backdrop-blur-md" : "bg-transparent"
        }`}
        style={{
          borderBottom: `1px solid ${scrolled ? "var(--rule)" : "transparent"}`,
        }}
      >
        <div className="shell flex h-16 items-center justify-between md:h-20">
          <a
            href="#top"
            onClick={go("#top")}
            className="t-meta text-ink transition-colors hover:text-ember"
          >
            {site.name.toUpperCase()}
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={go(item.href)}
                className="t-meta text-ink-soft transition-colors hover:text-ink"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#booking"
              onClick={go("#booking")}
              className="t-meta rounded-[2px] bg-ember px-5 py-3 text-white transition-transform duration-300 hover:-translate-y-0.5"
            >
              Book
            </a>
            <ThemeToggle />
          </nav>

          <div className="flex items-center gap-3 md:hidden">
            <ThemeToggle />
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              className="t-meta text-ink"
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile panel */}
      <div
        id="mobile-nav"
        ref={panelRef}
        hidden={!open}
        className="fixed inset-0 z-40 bg-page px-(--gutter) pt-28 md:hidden"
      >
        <nav aria-label="Primary mobile" className="flex flex-col">
          {[...nav, { label: "Booking", href: "#booking" }].map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={go(item.href)}
              className="t-display rule-b py-5 text-ink"
              style={{ fontSize: "clamp(2rem,9vw,3.5rem)" }}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <p className="t-meta mt-10 text-ink-soft">{site.email}</p>
      </div>
    </>
  );
}
