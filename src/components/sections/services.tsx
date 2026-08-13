"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { services } from "@/lib/content";
import { blurFor } from "@/lib/blur";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

/** Each discipline is anchored to a frame that actually demonstrates it. */
const PREVIEW = [
  "the-keeper",
  "small-hours",
  "vertical-light",
  "the-quiet-machine",
  "the-long-room",
  "atlas-bloom",
];

export function Services() {
  const [active, setActive] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const reduced = usePrefersReducedMotion();

  /**
   * The preview follows the pointer via a transform written outside React —
   * setting state on every mousemove would re-render the whole list.
   */
  const onMove = (e: React.MouseEvent) => {
    if (reduced) return;
    const wrap = wrapRef.current;
    const preview = previewRef.current;
    if (!wrap || !preview) return;

    const rect = wrap.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      preview.style.transform = `translate3d(${x - 170}px, ${y - 110}px, 0)`;
    });
  };

  return (
    <section
      id="services"
      className="surface-invert rule-t py-[clamp(5rem,11vw,10rem)]"
    >
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="t-meta reveal-fade text-ember">Services / Disciplines</p>
            <h2 className="t-section reveal-line mt-6">
              <span>What I&apos;m hired for.</span>
            </h2>
          </div>
          <p className="t-body reveal-fade max-w-[34ch] text-ink-soft">
            Six disciplines, one method: available light, long lead times, and a
            small crew that has worked together for years.
          </p>
        </div>

        <div
          ref={wrapRef}
          onMouseMove={onMove}
          onMouseLeave={() => setActive(null)}
          className="relative mt-14 md:mt-20"
        >
          {/* Cursor-anchored preview. Pointer-fine only — it is meaningless on
              touch and would only cost bandwidth there. */}
          <div
            ref={previewRef}
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 z-10 hidden h-[220px] w-[340px] overflow-hidden will-change-transform lg:block"
            style={{
              opacity: active !== null && !reduced ? 1 : 0,
              transition: "opacity 400ms cubic-bezier(0.16,1,0.3,1)",
            }}
          >
            {PREVIEW.map((slug, i) => (
              <Image
                key={slug}
                src={`/photography/${slug}.jpg`}
                alt=""
                fill
                sizes="340px"
                placeholder="blur"
                blurDataURL={blurFor(slug)}
                className="object-cover transition-opacity duration-300"
                style={{ opacity: active === i ? 1 : 0 }}
              />
            ))}
          </div>

          <ul className="rule-t">
            {services.map((s, i) => (
              <li
                key={s.index}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="reveal-fade group rule-b"
              >
                {/* A real link, not a focusable div: each discipline is an
                    entry point into the booking enquiry.
                    No `transition-colors` here — it also animates
                    outline-color, so the focus ring faded in on keyboard
                    focus instead of appearing immediately. */}
                <a
                  href="#booking"
                  aria-label={`Enquire about ${s.title}`}
                  className="grid grid-cols-12 items-baseline gap-x-4 gap-y-3 py-7 md:py-9"
                >
                  <span className="t-meta col-span-2 text-ink-faint md:col-span-1">
                    {s.index}
                  </span>

                  <h3
                    className="col-span-10 md:col-span-4 t-section transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2"
                    style={{ fontSize: "clamp(1.5rem,2.8vw,2.5rem)" }}
                  >
                    {s.title}
                  </h3>

                  <p className="col-span-12 md:col-span-4 t-body text-ink-soft md:col-start-6">
                    {s.body}
                  </p>

                  {/* 3 columns, not 2 — at 2 the tracked-out mono broke
                      mid-token ("12-/30 SELECTS"). */}
                  <p className="t-meta col-span-12 text-ink-soft md:col-span-3 md:text-right">
                    {s.deliverables}
                  </p>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
