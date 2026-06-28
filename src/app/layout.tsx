import type { Metadata } from "next";
import { IBM_Plex_Mono, Instrument_Sans, Instrument_Serif } from "next/font/google";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

import "./globals.css";

const body = Instrument_Serif({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400"],
});

const headline = Instrument_Sans({
  variable: "--font-headline",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const label = IBM_Plex_Mono({
  variable: "--font-label",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://intuitum.xyz"),
  title: {
    default: "Intuitum",
    template: "%s · Intuitum",
  },
  description:
    "Intuitum operates Solo, an AI-native code editor built for developers who bring their own models.",
  openGraph: {
    title: "Intuitum",
    description:
      "Intuitum operates Solo, an AI-native code editor built for developers who bring their own models.",
    url: "https://intuitum.xyz",
    siteName: "Intuitum",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${headline.variable} ${label.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
