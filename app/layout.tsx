import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import appleIcon from "./assets/block/apple.png";
import faviconPng from "./assets/block/favicon.png";
import favicon from "./assets/block/favicon.svg";
import { Footer } from "@/components/footer";
import { VisitTracker } from "@/components/tracker";
import { BEFORE_PAINT } from "@/utils/intro";
import { SITE_URL } from "@/utils/site";
import "./globals.css";

/**
 * Inter is the site's only face, served from the site itself. It's cut from
 * rsms/inter's variable font (app/assets/fonts, OFL; scripts/inter.py), not
 * Google's copy, because Google's strips the alternates globals.css turns on:
 * open digits (ss01) and the single-storey a (cv11).
 */
const inter = localFont({
  src: "./assets/fonts/inter.woff2",
  weight: "400 700",
  variable: "--font-inter",
});

/** Inter's Greek, Cyrillic, Vietnamese and symbols, which a browser fetches only for a page that shows one: the range is all that scripts/inter.py leaves out of the file above. */
const rest = localFont({
  src: "./assets/fonts/rest.woff2",
  weight: "400 700",
  variable: "--font-rest",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+100-130, U+132-151, U+154-2BA, U+2BD-2C5, U+2C7-2D9, U+2DB, U+2DD-1FFF, U+2070-20AB, U+20AD-2121, U+2123-218F, U+2194-2211, U+2213-2214, U+2216-2317, U+2319-24FF, U+25A0-2BFF, U+2C60-2E7F, U+A640-A7FF, U+AB30-AB6F, U+FB00-FB06, U+1F100-1F1FF, U+1F800-1F8FF",
    },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Aro - Software for all your creations",
  description:
    "Aro is an independent software company building tools in the open.",
  // One icon everywhere: the block in the light page colour inside a squircle in
  // the dark page colour, the same on light and dark tabs. The PNGs here and in
  // public/ (with favicon.ico) are renders of favicon.svg for browsers without
  // SVG icons, and app/manifest.ts points Android at the 192 and 512 ones;
  // render them again if it changes (rsvg-convert, then ImageMagick for the
  // .ico at 16, 32 and 48). The Apple icon is the same on a full square, since
  // iOS rounds its corners itself.
  icons: {
    icon: [
      { url: favicon.src, type: "image/svg+xml" },
      { url: faviconPng.src, type: "image/png", sizes: "32x32" },
    ],
    apple: { url: appleIcon.src, sizes: "180x180" },
  },
  // Its picture is opengraph-image.png, beside this file (scripts/preview.mjs).
  openGraph: { siteName: "Aro", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f10" },
  ],
};

/** The document every page shares: the font, the tokens, the visit
 * tracker that lets back links name where you came from, and the footer. <html> skips
 * React's attribute check because the intro's script marks it before React
 * loads (utils/intro.ts). */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${rest.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
      </head>
      <body>
        <VisitTracker />
        {children}
        <Footer />
      </body>
    </html>
  );
}
