import type { Metadata, Viewport } from "next";
import { EB_Garamond, Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import { Sidebar } from "@/components/Sidebar";
import { Footer } from "@/components/Footer";
import "./globals.css";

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

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://intuitum.xyz"
).replace(/\/$/, "");

const siteDescription =
  "Intuitum is an applied research lab. We build Diffuse and Solo — products for reviewing and writing code that reason about whole systems, not just the next token.";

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

// Light-only system — one theme color, no prefers-color-scheme variants.
export const viewport: Viewport = {
  themeColor: "#fafafa",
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
    >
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
