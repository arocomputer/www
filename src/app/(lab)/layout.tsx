import type { Metadata, Viewport } from "next";
import { Carlito } from "next/font/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "./globals.css";

// Calibri is used only when installed; Carlito is the redistributable fallback.
const carlito = Carlito({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-carlito",
  adjustFontFallback: false,
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://intuitum.sh"
).replace(/\/$/, "");

const siteDescription =
  "Intuitum is an applied research lab building tools for the age of AI, in the open.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Intuitum",
    template: "%s / Intuitum",
  },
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

// Native controls and browser chrome stay light regardless of OS preference.
export const viewport: Viewport = {
  themeColor: "#f7f7f8",
  colorScheme: "light",
  interactiveWidget: "resizes-content",
};

type RootLayoutProps = Readonly<{ children: React.ReactNode }>;

/** Shared compact column, navigation, and footer for the lab's public routes. */
export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={carlito.variable}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <div className="site-shell">
          <Header />
          {children}
          <Footer />
        </div>
      </body>
    </html>
  );
}
