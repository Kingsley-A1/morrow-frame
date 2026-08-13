# Morrow Frame — Visual Stories by Adrian Morrow

A single-page, portfolio-grade homepage for a fictional documentary and
editorial photographer, built as a demonstration piece.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript ·
Tailwind CSS v4 · GSAP ScrollTrigger · HTML5 Canvas

---

## Running it

```bash
npm install
npm run dev          # http://localhost:3000
```

```bash
npm run build && npm run start   # production
npm run lint                     # ESLint (Next 16 no longer lints on build)
npx tsc --noEmit                 # type-check only
```

Requires Node 20.9+. Everything needed to build is vendored — fonts are local
files, imagery is in `public/`, and there are no runtime third-party requests.
`npm run build` works offline.

Asset pipelines (only needed if you change the imagery):

```bash
node scripts/camera-parts.mjs   # re-cut the hero camera into layers
node scripts/blur.mjs           # regenerate LQIP blur placeholders
```

---

## The hero

A sticky, scroll-scrubbed canvas that takes a **real camera apart**, then
resolves into a photograph — "the instrument was never the point".

It is not an illustration and not a rendered frame sequence. One public
photograph of a camera is cut into four layers along the lens axis by
`scripts/camera-parts.mjs` — front element, focus barrel, mount, body.
Assembled, those layers recompose the original frame pixel-for-pixel;
scrolling pulls them apart along that same axis, so the camera comes apart the
way it screws together.

Four WebP-with-alpha bitmaps (~430 kB total) replace the 100–300 stills
(5–15 MB) a rendered image sequence would need, and because the transform is
continuous the motion is never quantised to a frame index.

The lens hides the body's front face, so lifting it away leaves a hole. The
script reconstructs that face out of the real pixels that were there — the lens
itself, blurred to mush and dropped several stops — behind a feathered mask, so
it reads as an out-of-focus interior rather than a hole punched in the picture.
That matters most on the light theme, where a flat fill is obvious.

Other things worth knowing:

- Scroll progress is smoothed in a `requestAnimationFrame` loop rather than
  applied raw, which removes the stepping caused by wheel deltas and trackpad
  momentum. Progress lives in refs, so scrubbing never re-renders React.
- Device pixel ratio is capped at 2.
- On desktop the camera sits right of centre — the left third carries the
  wordmark and the narrative copy. On phones it centres, and the explosion is
  compressed horizontally so nothing is ever clipped off-canvas.
- Callout labels are clamped to the visible canvas, not to the nominal stage.
- Exactly one callout shows at a time: the lead part of the active beat.

## Themes

**Light is the default; dark is a toggle** in the nav, persisted to
localStorage and applied before first paint so a returning dark-theme visitor
never sees a flash. The site deliberately does *not* follow
`prefers-color-scheme`: the light treatment is the designed default, and dark
is an explicit choice.

Components never name a colour. They use semantic tokens — `page`, `panel`,
`ink`, `ink-soft`, `inverse` — redefined per theme in `globals.css`.
`.surface-invert` flips a section to the *opposite polarity of whatever theme
is active*, so the alternating band rhythm survives in both themes instead of
one section being hard-coded dark.

The canvas can't read CSS variables, so the hero samples the resolved values
whenever the theme changes and hands them to the renderer.

The toggle's markup is identical in both themes — which glyph and label show is
decided in CSS off `[data-theme]`. No hydration mismatch, and the right icon is
showing before the JS bundle has parsed.

## Motion, accessibility, performance

- **Reduced motion** gets a genuinely different layout, not a frozen
  animation: no pin, no scrubbing, one considered still of the camera, and all
  six narrative beats laid out as an editorial list. Counters render their
  final values; reveals rest visible.
- **No-JS** is handled by a `<noscript>` stylesheet, so nothing has to mutate
  the DOM before hydration.
- Sections are Server Components. Motion lives in a few small client islands
  (`Reveals`, `Cursor`, `Hero`, `Stories`, `Services`), so the page ships far
  less JavaScript than making everything interactive would.
- GSAP is dynamically imported, and never loaded at all under reduced motion.
- Every interactive element is a real link or button, reachable by keyboard,
  with a visible `:focus-visible` ring that adapts per surface.
- All photography uses `next/image` with baked LQIP blur placeholders and
  fixed aspect ratios, so there is no layout shift and no pop-in.
- The pointer augments the system cursor with an autofocus bracket rather than
  replacing it — pointer-fine devices only, off under reduced motion.

## Design system

Ink / bone / ember. Square blocks (2px radius ceiling), hairline structural
rules, generous gutters, oversized display type, and camera-style mono
metadata (EXIF strings, indices, specs) used as a consistent voice throughout.

Tokens live in `src/app/globals.css` under `@theme`; copy lives in
`src/lib/content.ts` so the writing can be revised without touching layout.

## Photography

**The studio, the photographer, the projects, the clients and the statistics
are all invented.** The photographs are real works by real photographers —
landscape, architecture and industry from Wikimedia Commons, portrait and
reportage frames from Openverse (CC-licensed Flickr) — re-graded to a single
house treatment (monochrome, lifted blacks, gentle contrast, warm highlight
tint) so that images by many different people read as one photographer's body
of work. Per-file credits and licences are in
`public/photography/ATTRIBUTION.txt`.

A note on the About section: it shows the studio, not a face. Every usable
portrait in the source libraries is a real, identifiable person, and captioning
one of them as the fictional "Adrian Morrow" would misrepresent that
individual. The real people on this site appear as the *subjects* of the work —
which is what they actually are.

The hero camera is CC BY-SA and shows a real Nikon product; see the note at the
foot of ATTRIBUTION.txt. Replace everything in `public/photography/` and
`assets/camera-source.png` with cleared assets before production, then re-run
both scripts above.

## Layout

```
assets/
  camera-source.png      the un-cut camera photograph
scripts/
  blur.mjs               LQIP generator
  camera-parts.mjs       cuts the camera into hero layers
src/
  app/
    layout.tsx           fonts, metadata, theme init, no-JS fallback
    globals.css          theme tokens, type scale, reveal primitives
    page.tsx             section composition
  components/
    hero/camera-rig.ts   layer layout + exploded-view renderer
    hero/hero.tsx        preload, pin, scrub, reduced-motion branch
    theme.tsx            theme store + toggle
    reveals.tsx          one ScrollTrigger setup for the whole page
    counter.tsx          count-up that renders its final value in markup
    cursor.tsx           autofocus-bracket pointer
    nav.tsx  footer.tsx  sections/*
  lib/
    content.ts           all copy and data
    blur.ts              generated LQIPs
    use-prefers-reduced-motion.ts
  fonts/                 self-hosted Archivo / Instrument Serif / JetBrains Mono
public/
  camera/                the four hero layers + manifest.json
  photography/           the graded body of work + ATTRIBUTION.txt
```
