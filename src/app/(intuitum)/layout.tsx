import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";

const font = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-identity",
  display: "swap",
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
  // Next.js exposes the icon and social image defined beside this layout.
};

// All Intuitum routes use the same dark browser chrome.
export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  interactiveWidget: "resizes-content",
};

type RootLayoutProps = Readonly<{ children: React.ReactNode }>;

/** Shared typography and accessible entry point for every Intuitum route. */
export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={font.variable}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div className="site-shell">{children}</div>
      </body>
    </html>
  );
}
