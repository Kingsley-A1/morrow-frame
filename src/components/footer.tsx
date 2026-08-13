import { nav, site } from "@/lib/content";

export function Footer() {
  return (
    <footer className="rule-t bg-page pt-16 pb-10">
      <div className="shell">
        {/* Oversized wordmark as the closing gesture */}
        <p
          className="t-hero select-none"
          style={{
            fontSize: "clamp(3rem,15vw,15rem)",
            lineHeight: 0.8,
            color: "color-mix(in srgb, var(--ink) 12%, transparent)",
          }}
          aria-hidden
        >
          MORROW FRAME
        </p>

        <div className="mt-14 grid grid-cols-12 gap-x-8 gap-y-10 rule-t pt-10">
          <div className="col-span-12 md:col-span-4">
            <p className="t-meta text-ink-faint">Studio</p>
            <p className="t-body mt-3 text-ink-soft">{site.description}</p>
          </div>

          <nav aria-label="Footer" className="col-span-6 md:col-span-3 lg:col-start-7">
            <p className="t-meta text-ink-faint">Index</p>
            <ul className="mt-3 flex flex-col gap-2">
              {nav.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    className="t-body text-ink-soft transition-colors hover:text-ember"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-6 md:col-span-3">
            <p className="t-meta text-ink-faint">Contact</p>
            <ul className="mt-3 flex flex-col gap-2">
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="t-body text-ink-soft transition-colors hover:text-ember"
                >
                  {site.email}
                </a>
              </li>
              <li className="t-body text-ink-soft">{site.phone}</li>
              <li className="t-body text-ink-soft">{site.studios.join(" · ")}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rule-t pt-6">
          <p className="t-meta text-ink-faint">
            © {new Date().getFullYear()} {site.name} — All frames by {site.photographer}
          </p>
          <p className="t-meta text-ink-faint">Engineered by Bespoke Technologies</p>
        </div>
      </div>
    </footer>
  );
}
