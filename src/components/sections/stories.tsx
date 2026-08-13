"use client";

import Image from "next/image";
import { useState } from "react";
import { stories } from "@/lib/content";
import { blurFor } from "@/lib/blur";

const SLUGS = [
  "salt-and-iron",
  "the-quiet-machine",
  "vertical-light",
  "nightshift",
  "atlas-bloom",
];

/**
 * A projection room: one large plate on the left, an index on the right.
 * Selecting an entry changes the plate. All five images stay mounted and
 * cross-fade, so switching never shows a loading gap.
 */
export function Stories() {
  const [active, setActive] = useState(0);
  const story = stories[active];

  return (
    <section id="stories" className="rule-t bg-page py-[clamp(5rem,11vw,10rem)]">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="t-meta reveal-fade text-ember">Selected stories / 2023 — 2025</p>
            <h2 className="t-section reveal-line mt-6 text-ink">
              <span>Long work.</span>
            </h2>
          </div>
          <p className="t-body reveal-fade max-w-[34ch] text-ink-soft">
            Five projects that took months rather than days. Hover or select an
            entry to view it.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-12 gap-x-8 gap-y-10 md:mt-20">
          {/* Plate */}
          <div className="col-span-12 lg:col-span-7">
            <div className="reveal-clip relative aspect-[4/3] overflow-hidden bg-panel md:aspect-[3/2]">
              {SLUGS.map((slug, i) => (
                <Image
                  key={slug}
                  src={`/photography/${slug}.jpg`}
                  alt={
                    i === active
                      ? `${stories[i].title} — ${stories[i].place}, ${stories[i].year}`
                      : ""
                  }
                  aria-hidden={i !== active}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  placeholder="blur"
                  blurDataURL={blurFor(slug)}
                  className="object-cover transition-opacity duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ opacity: i === active ? 1 : 0 }}
                />
              ))}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/85 to-transparent p-5 pt-16 md:p-7 md:pt-24">
                <p className="t-meta text-ink">
                  {story.meta.frames} · {story.meta.days} · {story.meta.format}
                </p>
              </div>
            </div>
          </div>

          {/* Index */}
          <div className="col-span-12 lg:col-span-5">
            <ul className="rule-t">
              {stories.map((s, i) => {
                const on = i === active;
                return (
                  <li
                    key={s.index}
                    className="reveal-fade rule-b"
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onClick={() => setActive(i)}
                      aria-current={on ? "true" : undefined}
                      className="group block w-full py-5 text-left md:py-6"
                    >
                      <span className="flex items-baseline gap-4">
                        <span
                          className="t-meta shrink-0 transition-colors"
                          style={{
                            color: on ? "var(--color-ember)" : "var(--ink-faint)",
                          }}
                        >
                          {s.index}
                        </span>
                        <span
                          className="t-section transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
                          style={{
                            fontSize: "clamp(1.4rem,2.4vw,2.1rem)",
                            color: on ? "var(--ink)" : "var(--ink-soft)",
                          }}
                        >
                          {s.title}
                        </span>
                        <span className="t-meta ml-auto shrink-0 text-ink-faint">{s.year}</span>
                      </span>

                      {/* Detail expands only for the active entry — the index
                          stays scannable instead of becoming a wall of copy. */}
                      <span
                        className="grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                          gridTemplateRows: on ? "1fr" : "0fr",
                          opacity: on ? 1 : 0,
                        }}
                      >
                        <span className="overflow-hidden">
                          <span className="t-body mt-3 block max-w-[46ch] pl-10 text-ink-soft">
                            {s.summary}
                          </span>
                          <span className="t-meta mt-3 block pl-10 text-ink-faint">
                            {s.client} · {s.place}
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
