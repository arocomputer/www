import type { Metadata, Viewport } from "next";
import { EB_Garamond, Geist, Geist_Mono, Spectral } from "next/font/google";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const spectral = Spectral({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-spectral",
});
const garamond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-garamond",
});

export const metadata: Metadata = {
  title: "Intuitum",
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
      className={`${geist.variable} ${garamond.variable} ${geistMono.variable} ${spectral.variable}`}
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
      </body>
    </html>
  );
}
