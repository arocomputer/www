import type { Metadata } from "next";

/** A link to a product's docs or changelog shows the product's own picture (scripts/preview.mjs). */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ product: string }>;
}): Promise<Metadata> {
  const { product } = await params;
  return {
    openGraph: {
      siteName: "Aro",
      type: "website",
      images: {
        url: `/${product}/opengraph-image.png`,
        width: 1200,
        height: 630,
      },
    },
  };
}

export default function ProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
