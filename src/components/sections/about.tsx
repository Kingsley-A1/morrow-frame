import Image from "next/image";
import { about } from "@/lib/content";
import { blurFor } from "@/lib/blur";

export function About() {
  const [line1, line2] = about.heading.split("\n");

  return (
    <section id="about" className="rule-t bg-page py-[clamp(5rem,11vw,10rem)]">
      <div className="shell">
        <div className="grid grid-cols-12 gap-x-8 gap-y-12">
          {/* Portrait — deliberately not a circular avatar */}
          <div className="col-span-12 md:col-span-5 lg:col-span-4">
            <div className="reveal-clip relative aspect-[4/5] overflow-hidden bg-panel">
              <Image
                src="/photography/portrait.jpg"
                alt="The Morrow Frame studio in Lisbon: a large empty industrial room lit only by daylight from high windows."
                fill
                sizes="(max-width: 768px) 100vw, 34vw"
                placeholder="blur"
                blurDataURL={blurFor("portrait")}
                className="object-cover"
                data-parallax="6"
              />
            </div>
            <p className="t-meta mt-4 text-ink-faint">
              The studio, Lisbon — 2025
            </p>
          </div>

          <div className="col-span-12 md:col-span-7 lg:col-span-7 lg:col-start-6">
            <p className="t-meta reveal-fade text-ember">{about.eyebrow}</p>

            <h2 className="t-display mt-6 text-ink">
              <span className="reveal-line">
                <span>{line1}</span>
              </span>
              <span className="reveal-line">
                <span className="text-ink-soft">{line2}</span>
              </span>
            </h2>

            {/* The one place the editorial serif appears — his voice */}
            <blockquote className="reveal-fade mt-10 border-l-2 border-ember pl-6">
              <p
                className="t-editorial text-ink"
                style={{ fontSize: "clamp(1.5rem,3.2vw,2.75rem)" }}
              >
                <em>&ldquo;{about.quote}&rdquo;</em>
              </p>
            </blockquote>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {about.body.map((p) => (
                <p key={p.slice(0, 24)} className="t-body reveal-fade text-ink-soft">
                  {p}
                </p>
              ))}
            </div>

            <dl className="mt-12 rule-t">
              {about.credits.map((c) => (
                <div
                  key={c.label}
                  className="reveal-fade grid grid-cols-12 gap-4 rule-b py-5"
                >
                  <dt className="t-meta col-span-12 text-ink-faint md:col-span-3">{c.label}</dt>
                  <dd className="t-body col-span-12 text-ink-soft md:col-span-9">
                    {c.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
