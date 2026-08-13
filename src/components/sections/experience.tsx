import { Counter } from "@/components/counter";
import { experienceStatement, stats } from "@/lib/content";

export function Experience() {
  const [line1, line2] = experienceStatement.heading.split("\n");

  return (
    <section className="rule-t bg-page py-(--block-y)" style={{ "--block-y": "clamp(5rem,11vw,10rem)" } as React.CSSProperties}>
      <div className="shell">
        <p className="t-meta reveal-fade text-ember">{experienceStatement.eyebrow}</p>

        <div className="mt-10 grid grid-cols-12 gap-x-8 gap-y-10 md:mt-16">
          {/* The statement carries the section. It gets two thirds. */}
          <h2 className="col-span-12 lg:col-span-7 t-display text-ink">
            <span className="reveal-line">
              <span>{line1}</span>
            </span>
            <span className="reveal-line">
              <span className="text-ink-soft">{line2}</span>
            </span>
          </h2>

          <div className="col-span-12 lg:col-span-4 lg:col-start-9 flex flex-col gap-6 self-end">
            {experienceStatement.body.map((p) => (
              <p key={p.slice(0, 24)} className="t-body reveal-fade text-ink-soft">
                {p}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Stat block — four square cells split by hairlines, full bleed */}
      <div className="mt-16 md:mt-24 shell">
        <dl className="rule-t grid grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`reveal-fade px-5 py-8 md:px-8 md:py-12 ${
                i > 0 ? "lg:rule-l" : ""
              } ${i % 2 === 1 ? "rule-l lg:rule-l" : ""} ${i > 1 ? "rule-t lg:border-t-0" : ""}`}
            >
              <dd className="t-display text-ink" style={{ fontSize: "clamp(2.75rem,6vw,5.5rem)" }}>
                <Counter value={s.value} suffix={s.suffix} decimals={s.decimals} />
              </dd>
              <dt className="t-body mt-4 max-w-[18ch] text-ink">{s.label}</dt>
              <p className="t-meta mt-2 text-ink-faint">{s.note}</p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
