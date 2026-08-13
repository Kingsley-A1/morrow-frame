"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { heroStages, site } from "@/lib/content";
import {
  PARTS,
  renderRig,
  type Manifest,
  type PartId,
  type RigTheme,
} from "./camera-rig";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { useTheme } from "@/components/theme";

/** Scroll distance the pinned hero consumes, in viewport heights. */
const SCROLL_VH = 5.2;

/** The frame of the decomposition shown when motion is switched off. */
const STATIC_PROGRESS = 0.58;

/** Everything the hero needs decoded before it can draw a single frame. */
const ASSETS = [
  ...PARTS.map((p) => `/camera/${p.id}.webp`),
  "/photography/hero-frame.jpg",
];

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    img
      .decode()
      .then(() => resolve(img))
      .catch(reject);
  });
}

export function Hero() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);

  const reduced = usePrefersReducedMotion();
  const theme = useTheme();
  const [stage, setStage] = useState(0);
  const [ready, setReady] = useState(false);
  /* the last sliver of the pin, where the hero hands off to the page */
  const [exiting, setExiting] = useState(false);

  /* Progress lives in refs — driving it through React state would re-render
     the tree on every frame. */
  const target = useRef(0);
  const eased = useRef(0);
  const manifest = useRef<Manifest | null>(null);
  const images = useRef<Partial<Record<PartId, HTMLImageElement>>>({});
  const photo = useRef<HTMLImageElement | null>(null);
  const monoFamily = useRef("ui-monospace, monospace");
  const rigTheme = useRef<Omit<RigTheme, "monoFamily">>({
    line: "rgba(22,22,26,0.62)",
    lineDim: "rgba(22,22,26,0.24)",
    accent: "#cf4318",
    shadow: "rgba(22,22,26,0.22)",
  });

  /* ---------------------------------------------------------- preload */
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [man, ...imgs] = await Promise.all([
          fetch("/camera/manifest.json").then((r) => r.json() as Promise<Manifest>),
          ...ASSETS.map((src) => loadImage(src).catch(() => null)),
        ]);
        if (!alive) return;
        manifest.current = man;
        PARTS.forEach((p, i) => {
          const img = imgs[i];
          if (img) images.current[p.id] = img;
        });
        photo.current = imgs[PARTS.length] ?? null;
      } catch {
        // A missing asset must not break the page — the narrative copy and
        // the rest of the site stand on their own.
      }
      if (alive) setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  /* ------------------------------------------------------- canvas draw */
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;

    // Cap DPR at 2: beyond that the extra pixels cost real frame time and
    // buy nothing visible.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const p = eased.current;
    const active =
      [...heroStages].reverse().find((s) => p >= s.at - 0.02)?.part ?? "assembly";

    renderRig(
      ctx,
      w,
      h,
      {
        progress: p,
        activeGroup: active,
        images: images.current,
        manifest: manifest.current,
        photo: photo.current,
        // Reduced motion swaps the full-viewport stage for a standalone
        // block, which wants its own composition.
        layout: reduced ? "block" : "hero",
      },
      { ...rigTheme.current, monoFamily: monoFamily.current }
    );
  }, [reduced]);

  /* The canvas can't read CSS variables, so sample them whenever the theme
     changes and hand the resolved values to the renderer. */
  useEffect(() => {
    const probe = probeRef.current;
    if (probe) {
      const cs = getComputedStyle(probe);
      if (cs.fontFamily) monoFamily.current = cs.fontFamily;
    }
    const root = getComputedStyle(document.documentElement);
    const read = (name: string, fallback: string) =>
      root.getPropertyValue(name).trim() || fallback;
    rigTheme.current = {
      line: read("--rig-line", "rgba(22,22,26,0.62)"),
      lineDim: read("--rig-line-dim", "rgba(22,22,26,0.24)"),
      accent: read("--color-ember", "#cf4318"),
      shadow: read("--rig-shadow", "rgba(22,22,26,0.22)"),
    };
    draw();
  }, [theme, ready, draw]);

  /* ---------------------------------------- reduced motion: one still frame */
  useEffect(() => {
    if (!reduced) return;
    eased.current = STATIC_PROGRESS;
    draw();
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [reduced, draw, ready]);

  /* --------------------------------------------- scroll-linked decomposition */
  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    if (!section) return;

    let raf = 0;
    let alive = true;
    let ctxGsap: { revert: () => void } | null = null;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (!alive) return;
      gsap.registerPlugin(ScrollTrigger);

      ctxGsap = gsap.context(() => {
        ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: () => `+=${window.innerHeight * (SCROLL_VH - 1)}`,
          pin: ".hero-stage",
          pinSpacing: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            target.current = self.progress;
            const next = heroStages.reduce(
              (acc, s, i) => (self.progress >= s.at - 0.02 ? i : acc),
              0
            );
            setStage((prev) => (prev === next ? prev : next));
            const out = self.progress > 0.94;
            setExiting((prev) => (prev === out ? prev : out));
          },
        });
      }, section);

      // Smoothing loop: the canvas chases the scroll position instead of
      // snapping to it, which removes the stepping that raw wheel deltas and
      // trackpad momentum otherwise produce.
      const tick = () => {
        eased.current += (target.current - eased.current) * 0.12;
        draw();
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ctxGsap?.revert();
    };
  }, [reduced, draw, ready]);

  /* ------------------------------------------------------------- markup */

  const probe = (
    <span
      ref={probeRef}
      className="font-mono pointer-events-none absolute opacity-0"
      aria-hidden
    >
      .
    </span>
  );

  const grid = (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 opacity-[0.13]"
      style={{
        backgroundImage:
          "linear-gradient(to right, var(--rig-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--rig-grid) 1px, transparent 1px)",
        backgroundSize: "clamp(60px, 8vw, 120px) clamp(60px, 8vw, 120px)",
        maskImage:
          "radial-gradient(ellipse 70% 60% at 50% 50%, black 20%, transparent 78%)",
      }}
    />
  );

  const canvasLabel =
    "A professional camera photographed and taken apart into its front element, focus barrel, lens mount and body.";

  /* Motion off: no pin, no scrubbing, nothing hidden. The camera is a single
     still and all six narrative beats are laid out as an editorial list —
     more readable than the animated version, not a degraded copy of it. */
  if (reduced) {
    return (
      <section ref={sectionRef} id="experience" aria-label="The instrument" className="relative">
        {probe}
        <div className="shell relative pt-28 pb-20 md:pt-36">
          {grid}
          <h1 className="t-hero relative" style={{ fontSize: "clamp(2.75rem, 9vw, 9rem)" }}>
            MORROW
            <br />
            FRAME
          </h1>
          <p className="t-meta relative mt-5 text-ink-soft">{site.tagline}</p>

          <canvas
            ref={canvasRef}
            className="relative mt-10 h-[46vh] max-h-[520px] min-h-[260px] w-full"
            role="img"
            aria-label={canvasLabel}
          />

          <ol className="relative mt-12 grid gap-px rule-t md:grid-cols-2">
            {heroStages.map((s) => (
              <li key={s.index} className="rule-b py-6">
                <p className="t-meta text-ember">
                  {s.index} — {s.spec}
                </p>
                <h2
                  className="t-section mt-3"
                  style={{ fontSize: "clamp(1.5rem,3vw,2.25rem)" }}
                >
                  {s.title}
                </h2>
                <p className="t-body mt-3 max-w-[52ch] text-ink-soft">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="experience"
      aria-label="The instrument"
      style={{ height: `${SCROLL_VH * 100}vh` }}
      className="relative"
    >
      {probe}

      <div className="hero-stage relative h-svh w-full overflow-hidden">
        {grid}

        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label={`${canvasLabel} It comes apart as the page scrolls, and resolves into a photograph.`}
        />

        {/* ---------------- masthead: present only at rest ---------------- */}
        <div
          className="shell pointer-events-none absolute inset-x-0 top-0 pt-[17vh] transition-opacity duration-500 md:pt-[14vh]"
          style={{ opacity: stage === 0 ? 1 : 0 }}
          aria-hidden={stage !== 0}
        >
          <h1 className="t-hero" style={{ fontSize: "clamp(2.75rem, 9vw, 9rem)" }}>
            MORROW
            <br />
            FRAME
          </h1>
          <p className="t-meta mt-5 text-ink-soft">{site.tagline}</p>
        </div>

        {/* ---------------- narrative ----------------
            Fades just before the pin releases, so the hero doesn't slide up
            under the nav while the next section is already arriving. */}
        <div
          className="shell pointer-events-none absolute inset-x-0 bottom-0 pb-[max(2rem,env(safe-area-inset-bottom))] transition-opacity duration-500 md:pb-16"
          style={{ opacity: exiting ? 0 : 1 }}
        >
          <div className="grid grid-cols-12 items-end gap-y-8">
            <div className="col-span-12 md:col-span-7 lg:col-span-6">
              {heroStages.map((s, i) => (
                <div
                  key={s.index}
                  style={{ display: i === stage ? "block" : "none" }}
                  aria-hidden={i !== stage}
                >
                  <p className="t-meta text-ember">
                    {s.index} — {s.spec}
                  </p>
                  <h2 className="t-section mt-4">{s.title}</h2>
                  <p className="t-body mt-5 max-w-[46ch] text-ink-soft">{s.body}</p>
                </div>
              ))}
            </div>

            {/* An instrument scale that doubles as a scroll position readout */}
            <div className="col-span-12 md:col-span-5 lg:col-span-6 md:justify-self-end">
              <ol className="flex gap-4 md:flex-col md:items-end md:gap-2">
                {heroStages.map((s, i) => (
                  <li key={s.index} className="t-meta flex items-center gap-3">
                    <span className={i === stage ? "text-ember" : "text-ink-faint"}>
                      {s.index}
                    </span>
                    <span
                      aria-hidden
                      className="hidden h-px transition-all duration-300 md:block"
                      style={{
                        width: i === stage ? 44 : 16,
                        backgroundColor: i === stage ? "var(--color-ember)" : "currentColor",
                        opacity: i === stage ? 1 : 0.45,
                      }}
                    />
                    <span className="hidden text-ink-soft lg:inline">
                      {i === stage ? s.part.toUpperCase() : ""}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {stage === 0 && (
            <p className="t-meta mt-10 hidden text-ink-faint md:block" aria-hidden>
              Scroll to disassemble
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
