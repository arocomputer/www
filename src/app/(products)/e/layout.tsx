import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./site.css";
import "./_demo/styles.css";
import { DisclosureInteractions } from "./disclosures";

const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--e-mono" });
const description =
  "A small, extensible coding agent for your terminal. One Rust binary, your choice of model, and extensions in any language.";

export const metadata: Metadata = {
  metadataBase: new URL("https://e.intuitum.sh"),
  title: "E / AI Agent Harness",
  description,
  alternates: { canonical: "https://e.intuitum.sh" },
  icons: { icon: "/e/icon.svg?v=warm-neutral-square" },
  openGraph: {
    title: "E / AI Agent Harness",
    description,
    siteName: "e",
    url: "https://e.intuitum.sh",
    type: "website",
    images: [{ url: "/e/social", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "E / AI Agent Harness",
    description,
    images: ["/e/social"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: "rgb(247 247 244)",
    },
    { media: "(prefers-color-scheme: dark)", color: "rgb(16 15 12)" },
  ],
  colorScheme: "light dark",
};
type LayoutProps = Readonly<{ children: React.ReactNode }>;

/** Independent document and visual identity for e, including subdomain rewrites. */
export default function ELayout({ children }: LayoutProps) {
  return (
    <html lang="en" className={mono.variable}>
      <body>
        <DisclosureInteractions />
        {children}
      </body>
    </html>
  );
}
