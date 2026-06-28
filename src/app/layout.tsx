import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://example.com"),
  title: {
    default: "Fresh Start",
    template: "%s · Fresh Start",
  },
  description: "A fresh Next.js site scaffold.",
  openGraph: {
    title: "Fresh Start",
    description: "A fresh Next.js site scaffold.",
    url: "https://example.com",
    siteName: "Fresh Start",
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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
