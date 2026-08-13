import Image from "next/image";
import { work } from "@/lib/content";
import { blurFor } from "@/lib/blur";

/**
 * Deliberately asymmetric composition. Each slot is authored rather than
 * generated so the page reads as a designed spread instead of a card grid —
 * different spans, different aspect ratios, staggered baselines.
 */
const SLOTS = [
  { span: "col-span-12 md:col-span-7", ratio: "4 / 5", offset: "" },
  { span: "col-span-12 md:col-span-5", ratio: "1 / 1", offset: "md:mt-20" },
  { span: "col-span-12 md:col-span-8", ratio: "16 / 10", offset: "md:mt-6" },
  { span: "col-span-12 md:col-span-4", ratio: "3 / 4", offset: "md:mt-24" },
  { span: "col-span-12 md:col-span-5 md:col-start-2", ratio: "4 / 5", offset: "" },
  { span: "col-span-12 md:col-span-5", ratio: "16 / 11", offset: "md:mt-24" },
  { span: "col-span-12 md:col-span-4", ratio: "4 / 5", offset: "" },
  { span: "col-span-12 md:col-span-4", ratio: "1 / 1", offset: "md:mt-16" },
  { span: "col-span-12 md:col-span-4", ratio: "16 / 10", offset: "md:mt-32" },
];

export function Work() {
  return (
    <section id="work" className="rule-t bg-page py-[clamp(5rem,11vw,10rem)]">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="t-meta reveal-fade text-ember">Work / Selected frames</p>
            <h2 className="t-section reveal-line mt-6 text-ink">
              <span>Rooms I was<br />allowed into.</span>
            </h2>
          </div>
          <p className="t-body reveal-fade max-w-[36ch] text-ink-soft">
            A cross-section of commissions from the last three years. Full
            project archives available on request.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-12 gap-x-6 gap-y-12 md:mt-24 md:gap-x-8 md:gap-y-16">
          {work.map((item, i) => {
            const slot = SLOTS[i % SLOTS.length];
            return (
              <figure key={item.slug} className={`${slot.span} ${slot.offset}`}>
                <a
                  href={`#stories`}
                  aria-label={`${item.title} — ${item.place}, ${item.year}`}
                  className="group block focus-visible:outline-offset-6"
                >
                  <div
                    className="reveal-clip relative overflow-hidden bg-panel"
                    style={{ aspectRatio: slot.ratio }}
                  >
                    <Image
                      src={`/photography/${item.slug}.jpg`}
                      alt={`${item.title} — ${item.discipline} photography made in ${item.place}, ${item.year}`}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 42vw"
                      placeholder="blur"
                      blurDataURL={blurFor(item.slug)}
                      className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045] group-focus-visible:scale-[1.045]"
                    />

                    {/* Metadata sits on the image only on intent, so the
                        photograph is unobstructed at rest. */}
                    <div className="pointer-events-none absolute inset-0 bg-obsidian/45 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-3 p-5 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 md:p-7">
                      <p className="t-meta text-ember">{item.exif}</p>
                    </div>

                    <span className="t-meta pointer-events-none absolute top-4 left-4 text-ink-soft md:top-6 md:left-6">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Stacks below md: side-by-side, the place/year block was
                      wide enough to push the page into horizontal overflow. */}
                  <figcaption className="reveal-fade mt-5 flex flex-col gap-1 rule-t pt-4 lg:flex-row lg:items-baseline lg:justify-between lg:gap-4">
                    <span
                      className="t-section text-ink transition-colors group-hover:text-ember group-focus-visible:text-ember"
                      style={{ fontSize: "clamp(1.35rem,2.2vw,2rem)" }}
                    >
                      {item.title}
                    </span>
                    <span className="t-meta text-ink-soft">
                      {item.place} · {item.year}
                    </span>
                  </figcaption>
                </a>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
