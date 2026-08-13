import { booking, site } from "@/lib/content";

export function Booking() {
  const [line1, line2] = booking.heading.split("\n");

  return (
    <section id="booking" className="surface-invert rule-t py-[clamp(5rem,11vw,10rem)]">
      <div className="shell">
        <div className="grid grid-cols-12 gap-x-8 gap-y-12">
          <div className="col-span-12 lg:col-span-7">
            <p className="t-meta reveal-fade text-ember">{booking.eyebrow}</p>
            <h2 className="t-display mt-6">
              <span className="reveal-line">
                <span>{line1}</span>
              </span>
              <span className="reveal-line">
                <span className="text-ink-soft">{line2}</span>
              </span>
            </h2>

            <p className="t-lede reveal-fade mt-8 max-w-[46ch] text-ink-soft">
              {booking.body}
            </p>

            <div className="reveal-fade mt-10 flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${site.email}?subject=Commission%20enquiry`}
                className="t-meta rounded-[2px] bg-ember px-8 py-5 text-white transition-transform duration-300 hover:-translate-y-0.5"
              >
                {booking.cta}
              </a>
              <a
                href={`mailto:${site.email}`}
                className="t-meta px-2 py-5 underline decoration-1 underline-offset-8 transition-colors hover:text-ember"
              >
                {site.email}
              </a>
            </div>
          </div>

          {/* Availability — the module that makes the CTA feel real */}
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <p className="t-meta text-ink-faint">Availability</p>
            <dl className="mt-5 rule-t">
              {booking.availability.map((a) => {
                const open = a.state !== "Fully booked";
                return (
                  <div
                    key={a.period}
                    className="reveal-fade flex items-center justify-between rule-b py-4"
                  >
                    <dt className="t-body">{a.period}</dt>
                    <dd className="t-meta flex items-center gap-3 text-ink-soft">
                      <span
                        aria-hidden
                        className="inline-block h-1.5 w-1.5"
                        style={{
                          backgroundColor: open ? "var(--color-ember)" : "currentColor",
                          opacity: open ? 1 : 0.5,
                        }}
                      />
                      {a.state}
                    </dd>
                  </div>
                );
              })}
            </dl>

            <div className="mt-8">
              <p className="t-meta text-ink-faint">Studios</p>
              <p className="t-body mt-2">{site.studios.join("  ·  ")}</p>
              <p className="t-body mt-4">{site.phone}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
