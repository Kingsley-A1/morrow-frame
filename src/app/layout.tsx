import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/lib/content";
import { THEME_INIT } from "@/components/theme";
import "./globals.css";

/* Fonts are vendored into the repo rather than pulled from Google at build
   time: it keeps `next build` hermetic and offline-capable, and removes a
   third-party request from the critical path. */

/* Display + UI. Variable weight, tight tracking at large sizes. */
const archivo = localFont({
  src: "../fonts/Archivo-Variable.woff2",
  weight: "100 900",
  variable: "--font-archivo",
  display: "swap",
});

/* The photographer's voice — pull quotes only. */
const instrument = localFont({
  src: [
    { path: "../fonts/InstrumentSerif-Regular.woff2", style: "normal", weight: "400" },
    { path: "../fonts/InstrumentSerif-Italic.woff2", style: "italic", weight: "400" },
  ],
  variable: "--font-instrument",
  display: "swap",
});

/* Metadata voice — labels, indices, EXIF, counters. */
const jetbrains = localFont({
  src: "../fonts/JetBrainsMono-Variable.woff2",
  weight: "100 800",
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://morrowframe.com"),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  /* Stops mobile browsers turning the phone number and studio addresses into
     their own blue auto-links, which broke the palette on the bone surfaces. */
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    type: "website",
    locale: "en_GB",
    siteName: site.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f2ed" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${instrument.variable} ${jetbrains.variable}`}
    >
      <head>
        {/* Applies a saved theme before first paint, so a dark-theme visitor
            never sees a light flash. It writes data-theme, NOT className —
            className on <html> is React-managed and mutating it would desync
            hydration. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        {/* Reveal animations rest in a hidden state and are released by GSAP.
            Without JS they would stay hidden forever. A <noscript> stylesheet
            fixes that without any runtime class mutation. */}
        <noscript>
          <style>{`.reveal-line > *,.reveal-fade{transform:none!important;opacity:1!important}.reveal-clip{clip-path:none!important}`}</style>
        </noscript>
      </head>
      <body className="antialiased">
        <a
          href="#work"
          className="t-meta sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:bg-ember focus:px-4 focus:py-3 focus:text-white"
        >
          Skip to work
        </a>
        {children}
      </body>
    </html>
  );
}
