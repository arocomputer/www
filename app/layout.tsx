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
 * Inter is the site's only face, served from the site itself. It's the full
 * variable font from rsms/inter (app/assets/fonts, OFL), not Google's copy,
 * because Google's strips the alternates globals.css turns on: open digits
 * (ss01) and the single-storey a (cv11).
 */
const inter = localFont({
  src: "./assets/fonts/inter.woff2",
  weight: "100 900",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Aro - Software for all your creations",
  description:
    "Aro is an independent software company building tools in the open.",
  // One icon everywhere: the block in the light page colour inside a squircle in
  // the dark page colour, the same on light and dark tabs. The PNGs and
  // public/favicon.ico are renders of favicon.svg for browsers without SVG
  // icons; render them again if it changes (rsvg-convert, then ImageMagick for
  // the .ico at 16, 32 and 48). The Apple icon is the same on a full square,
  // since iOS rounds its corners itself.
  icons: {
    icon: [
      { url: favicon.src, type: "image/svg+xml" },
      { url: faviconPng.src, type: "image/png", sizes: "32x32" },
    ],
    apple: { url: appleIcon.src, sizes: "180x180" },
  },
  openGraph: { siteName: "Aro", type: "website" },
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
    <html lang="en" className={inter.variable} suppressHydrationWarning>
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
