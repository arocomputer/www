import { redirect } from "next/navigation";
import { collections, guidePath } from "@/utils/guides";
import { collection } from "./articles";

export const dynamicParams = false;

export function generateStaticParams() {
  return collections.map(({ product }) => ({ product }));
}

export default async function DocsIndex({
  params,
}: {
  params: Promise<{ product: string }>;
}) {
  const { product } = await params;
  redirect(guidePath(product, collection(product).guides[0].slug));
}
