import type { Metadata, Viewport } from "next";
import {
  EB_Garamond,
  Geist,
  Geist_Mono,
  Source_Serif_4,
  Space_Grotesk,
} from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});
// Body serif — Source Serif 4 (variable font, full weight range).
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
});
const garamond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-garamond",
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://intuitum.sh"
).replace(/\/$/, "");

const siteDescription =
  "Intuitum is an applied research lab building Diffuse for pull-request review, Runframe for agent-driven software delivery, and 𝑒 for coding in the terminal.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Intuitum",
    template: "%s / Intuitum",
  },
  // Deliberately not a third restatement of the h1 and the lead — this is the
  // text search results and link previews show, so it names the products.
  description: siteDescription,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Intuitum",
    title: "Intuitum",
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: "Intuitum",
    description: siteDescription,
  },
  // App Router picks up src/app/icon.svg / opengraph-image automatically and
  // emits the icon and OG endpoints used by browsers and link previews.
};

// Native browser UI (scrollbars, form controls, autofill, status bar) follows
// the active palette via the `color-scheme` property in globals.css.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

/** Runs before first paint so the dark class is present before any stylesheet
 *  application can flash the wrong background. Stored choice wins; otherwise
 *  the OS preference decides. Keep this in lockstep with ThemeToggle, which
 *  persists the same key. */
const themeBoot = `try{var t=localStorage.getItem("theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      /* The theme boot script mutates this element's class before hydration;
         suppress the expected attribute mismatch (children still hydrate
         strictly). */
      suppressHydrationWarning
      className={`${geist.variable} ${garamond.variable} ${geistMono.variable} ${sourceSerif.variable} ${spaceGrotesk.variable}`}
    >
      <body>
        {/* Blocking script, first in the body: sets the theme class before
            first paint so the wrong background never flashes. */}
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
