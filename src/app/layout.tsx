import type { Metadata, Viewport } from "next";
import { EB_Garamond, Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import { Sidebar } from "@/components/Sidebar";
import { Footer } from "@/components/Footer";
import "./globals.css";

// Runs before first paint so a saved light/dark choice applies with no flash.
// `system` leaves the attribute off, so the OS setting (via `color-scheme`) wins.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;}catch(e){}})();`;

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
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

export const metadata: Metadata = {
  title: {
    default: "Intuitum",
    template: "%s | Intuitum",
  },
  description: "We build software that reasons.",
  // Favicon assets are picked up automatically from Next's App Router file
  // conventions in src/app: icon.svg (modern browsers), favicon.ico (16/32/48,
  // universal + Safari), and apple-icon.png (iOS). Regenerate the raster assets
  // from icon.svg with scripts/gen-favicons.sh.
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f2ec" },
    { media: "(prefers-color-scheme: dark)", color: "#17150f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${garamond.variable} ${geistMono.variable} ${sourceSerif.variable}`}
      // The pre-paint themeScript below sets `data-theme` on <html> from
      // localStorage before React hydrates, so the client attribute won't match
      // the server (which can't read localStorage). Suppress the mismatch for
      // this element only — without it React logs a hydration error (and Next's
      // dev overlay blocks the page on the phone), which leaves the client
      // components stuck: the particle mark never paints and the theme toggle
      // stops responding, while native links still work.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Sidebar />
        {/* Centered shell: sidebar + content, capped and centered in the
            viewport rather than hugging the left edge. */}
        <div className="mx-auto" style={{ maxWidth: "var(--shell-w)" }}>
          {/* Outer rule sits flush against the logo (left). Inset by the
              sidebar's padding; the inner padding makes up the difference so the
              content frame stays put. */}
          <div className="lg:mx-[var(--nav-pad)] lg:border-l lg:border-rule lg:pr-[calc(var(--sidebar-w)_-_var(--nav-pad))] lg:pl-[calc(var(--sidebar-w)_-_var(--nav-pad))]">
            {children}
          </div>
        </div>
        {/* Full-bleed: the footer sits outside the centered shell so its top
            rule runs edge-to-edge across the viewport, terminating the page's
            vertical frame rules. */}
        <Footer />
      </body>
    </html>
  );
}
