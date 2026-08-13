/**
 * All invented editorial content for Morrow Frame.
 * Kept in one place so copy can be revised without touching layout.
 */

export const site = {
  name: "Morrow Frame",
  photographer: "Adrian Morrow",
  tagline: "Visual Stories by Adrian Morrow",
  description:
    "Adrian Morrow is a documentary and editorial photographer working between Lisbon and New York. Eighteen years of long-form visual storytelling for brands, publications and institutions.",
  email: "studio@morrowframe.com",
  phone: "+351 21 040 8817",
  studios: ["Lisbon, PT", "New York, NY"],
} as const;

export const nav = [
  { label: "Experience", href: "#experience" },
  { label: "Work", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Stories", href: "#stories" },
  { label: "About", href: "#about" },
] as const;

/* ------------------------------------------------------------------
   Hero — the camera decomposition narrative.
   Each stage owns a slice of scroll progress (0..1) and names the
   component that separates during it. `part` maps to the canvas rig.
   ------------------------------------------------------------------ */

export type HeroStage = {
  at: number;
  part: string;
  index: string;
  title: string;
  body: string;
  spec: string;
};

export const heroStages: HeroStage[] = [
  {
    at: 0.0,
    part: "assembly",
    index: "00",
    title: "One instrument.",
    body: "Eleven hundred parts, machined to a hundredth of a millimetre, arranged around a single job: hold a moment still.",
    spec: "SYSTEM / COMPLETE",
  },
  {
    at: 0.14,
    part: "lens",
    index: "01",
    title: "It begins with light.",
    body: "Nine elements in seven groups bend the world into a circle fifty millimetres wide. Everything after this is arithmetic.",
    spec: "50MM  ƒ/1.8  9 ELEMENTS",
  },
  {
    at: 0.32,
    part: "focus",
    index: "02",
    title: "Then with distance.",
    body: "One ring decides what is near and what is forgotten. Focus is not a setting. It is the whole argument.",
    spec: "0.4M — ∞  MANUAL OVERRIDE",
  },
  {
    at: 0.52,
    part: "shutter",
    index: "03",
    title: "Then with refusal.",
    body: "A blade falls in one eight-thousandth of a second. Photography is not what you keep — it is everything you agree to let go.",
    spec: "1/8000S  MOUNT & SHUTTER",
  },
  {
    at: 0.7,
    part: "body",
    index: "04",
    title: "The rest is waiting.",
    body: "Magnesium, weather seals, a grip worn smooth over eighteen years. Tools disappear when you stop noticing them.",
    spec: "MAGNESIUM ALLOY  SEALED",
  },
  {
    at: 0.9,
    part: "image",
    index: "05",
    title: "Only the frame survives.",
    body: "The instrument was never the point.",
    spec: "MORROW FRAME / EST. 2008",
  },
];

/* ------------------------------------------------------------------
   Experience
   ------------------------------------------------------------------ */

export type Stat = {
  value: number;
  suffix?: string;
  decimals?: number;
  label: string;
  note: string;
};

export const stats: Stat[] = [
  { value: 18, label: "Years behind the camera", note: "Since 2008" },
  { value: 41, label: "Countries on assignment", note: "Six continents" },
  { value: 240, suffix: "+", label: "Commissioned stories", note: "Editorial & brand" },
  { value: 1.2, suffix: "M", decimals: 1, label: "Frames exposed", note: "Roughly 600 kept" },
];

export const experienceStatement = {
  eyebrow: "Experience / 2008 — 2026",
  heading: "I don't take photographs.\nI wait for them.",
  body: [
    "Eighteen years of showing up early and staying late. Of learning a place before raising a camera. Most of this work is not photography at all — it is patience, research, and the willingness to be uncomfortable for a long time in exchange for four honest seconds.",
    "Clients hire me when a story is difficult, slow, or important. Usually all three.",
  ],
};

/* ------------------------------------------------------------------
   Work — the photographic grid
   ------------------------------------------------------------------ */

export type WorkItem = {
  slug: string;
  title: string;
  place: string;
  year: string;
  discipline: string;
  exif: string;
  /** grid emphasis */
  scale: "tall" | "wide" | "square";
};

export const work: WorkItem[] = [
  {
    slug: "salt-and-iron",
    title: "Salt & Iron",
    place: "Faroe Islands",
    year: "2024",
    discipline: "Documentary",
    exif: "35MM · ƒ/2 · 1/250 · ISO 800",
    scale: "tall",
  },
  {
    slug: "vertical-light",
    title: "Vertical Light",
    place: "Chicago, USA",
    year: "2025",
    discipline: "Architecture",
    exif: "24MM · ƒ/8 · 1/60 · ISO 100",
    scale: "square",
  },
  {
    slug: "the-quiet-machine",
    title: "The Quiet Machine",
    place: "Ruhr Valley, DE",
    year: "2023",
    discipline: "Industry",
    exif: "35MM · ƒ/4 · 1/60 · ISO 1600",
    scale: "wide",
  },
  {
    slug: "nightshift",
    title: "Nightshift",
    place: "Lagos, Nigeria",
    year: "2024",
    discipline: "Reportage",
    exif: "28MM · ƒ/1.8 · 1/80 · ISO 3200",
    scale: "square",
  },
  {
    slug: "atlas-bloom",
    title: "Atlas Bloom",
    place: "Atlas Mountains, MA",
    year: "2023",
    discipline: "Landscape",
    exif: "85MM · ƒ/4 · 1/500 · ISO 200",
    scale: "tall",
  },
  {
    slug: "the-long-room",
    title: "The Long Room",
    place: "Porto, Portugal",
    year: "2025",
    discipline: "Interiors",
    exif: "24MM · ƒ/5.6 · 1/50 · ISO 640",
    scale: "wide",
  },
  {
    slug: "the-keeper",
    title: "The Keeper",
    place: "Lisbon, Portugal",
    year: "2025",
    discipline: "Portraiture",
    exif: "85MM · ƒ/1.4 · 1/160 · ISO 400",
    scale: "tall",
  },
  {
    slug: "small-hours",
    title: "Small Hours",
    place: "Havana, Cuba",
    year: "2024",
    discipline: "Reportage",
    exif: "35MM · ƒ/2 · 1/320 · ISO 800",
    scale: "square",
  },
  {
    slug: "cold-work",
    title: "Cold Work",
    place: "Sheffield, UK",
    year: "2025",
    discipline: "Industry",
    exif: "50MM · ƒ/2.8 · 1/1000 · ISO 1600",
    scale: "wide",
  },
];

/* ------------------------------------------------------------------
   Services
   ------------------------------------------------------------------ */

/* U+2060 word joiner: keeps numeric ranges from breaking after the dash, which
   the tracked-out mono column was doing ("12-" / "30 SELECTS"). */
const wj = "⁠";
const range = (a: string, b: string) => `${a}${wj}–${wj}${b}`;

export const services = [
  {
    index: "01",
    title: "Editorial Portraiture",
    body: "Founders, artists, and people who would rather not be photographed. Available light, real rooms, no retouching beyond the darkroom standard.",
    deliverables: `Half or full day · ${range("12","30")} selects`,
  },
  {
    index: "02",
    title: "Documentary & Reportage",
    body: "Long-form assignments that need weeks, not hours. Embedded coverage with full narrative edit and captioning.",
    deliverables: `${range("5","30")} days · Full edit + captions`,
  },
  {
    index: "03",
    title: "Architecture & Space",
    body: "Buildings photographed as they are used, not as they were rendered. Natural light, corrected verticals, honest tone.",
    deliverables: `${range("1","4")} days · ${range("20","60")} selects`,
  },
  {
    index: "04",
    title: "Brand & Campaign",
    body: "Art direction through delivery for companies that want photography instead of content. Usage negotiated properly.",
    deliverables: "Scoped per campaign",
  },
  {
    index: "05",
    title: "Motion Direction",
    body: "Stills-led film for brands. Same crew, same eye, one visual language across both formats.",
    deliverables: "Stills + 4K motion",
  },
  {
    index: "06",
    title: "Print & Exhibition",
    body: "Archival pigment printing, sequencing, and hanging for gallery and book work. Supervised end to end.",
    deliverables: "Edition & framing managed",
  },
] as const;

/* ------------------------------------------------------------------
   Selected stories
   ------------------------------------------------------------------ */

export type Story = {
  index: string;
  title: string;
  place: string;
  year: string;
  client: string;
  summary: string;
  meta: { frames: string; days: string; format: string };
};

export const stories: Story[] = [
  {
    index: "01",
    title: "Salt & Iron",
    place: "Faroe Islands",
    year: "2024",
    client: "National Geographic",
    summary:
      "Six weeks with the last four families running an open-water fish station on Kalsoy. Shot entirely on available light through a winter that never fully got light.",
    meta: { frames: "8,400 frames", days: "42 days", format: "Editorial feature" },
  },
  {
    index: "02",
    title: "The Quiet Machine",
    place: "Ruhr Valley, Germany",
    year: "2023",
    client: "Stiftung Industriedenkmal",
    summary:
      "Four seasons inside a decommissioned waterworks, made in the year before its pump hall was stripped for scrap. No lighting was brought into the building at any point.",
    meta: { frames: "3,100 frames", days: "28 days", format: "Monograph" },
  },
  {
    index: "03",
    title: "Vertical Light",
    place: "Chicago, USA",
    year: "2025",
    client: "SOM Architects",
    summary:
      "Eleven towers documented from the inside out across one year, tracking how the same rooms behave in January and July light.",
    meta: { frames: "5,700 frames", days: "36 days", format: "Monograph" },
  },
  {
    index: "04",
    title: "Nightshift",
    place: "Lagos, Nigeria",
    year: "2024",
    client: "The Guardian Weekend",
    summary:
      "The city between midnight and five. Market porters, dispatch riders, and generator mechanics who keep a metropolis running while it sleeps.",
    meta: { frames: "6,200 frames", days: "19 days", format: "Photo essay" },
  },
  {
    index: "05",
    title: "Atlas Bloom",
    place: "Atlas Mountains, Morocco",
    year: "2023",
    client: "Self-initiated",
    summary:
      "A study of the saffron and rose harvest at altitude, made across three springs and printed as a limited edition of forty.",
    meta: { frames: "2,900 frames", days: "31 days", format: "Exhibition" },
  },
];

/* ------------------------------------------------------------------
   About
   ------------------------------------------------------------------ */

export const about = {
  eyebrow: "About / Adrian Morrow",
  heading: "Eighteen years,\nmostly waiting.",
  quote:
    "The camera is the least interesting thing in the room. It always has been.",
  body: [
    "I started in 2008 as a picture desk assistant in Lisbon, which mostly meant carrying other people's bags through airports. I learned more in those four years than in any school — chiefly that the photographers worth watching were the ones who spoke least and arrived first.",
    "My work now sits between documentary and editorial. I photograph people at work, buildings in use, and landscapes that are still being argued over. I shoot available light almost exclusively, not out of principle but because rooms tell the truth about themselves when you leave them alone.",
    "I work with a small permanent team and take a limited number of commissions a year so that each one gets the time it needs.",
  ],
  credits: [
    { label: "Clients", value: "National Geographic · The Guardian · SOM · Monocle · Leica · Aesop" },
    { label: "Selected awards", value: "World Press Photo, Nominee 2024 · POYi Award of Excellence 2023 · LensCulture Critics' Choice 2021" },
    { label: "Represented by", value: "Fold Agency, London & Berlin" },
  ],
};

/* ------------------------------------------------------------------
   Booking
   ------------------------------------------------------------------ */

export const booking = {
  eyebrow: "Booking / 2026",
  heading: "Let's make\nsomething slow.",
  body: "Commissions for 2026 are being scheduled now. Documentary projects are typically booked four to six months ahead; portraiture and architecture can usually be placed within a few weeks.",
  availability: [
    { period: "Q1 2026", state: "Fully booked" },
    { period: "Q2 2026", state: "Two slots" },
    { period: "Q3 2026", state: "Open" },
    { period: "Q4 2026", state: "Open" },
  ],
  cta: "Start a commission",
};
