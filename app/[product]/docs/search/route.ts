import { collections, guidePath } from "@/utils/guides";
import { collection, readGuide } from "../articles";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return collections.map(({ product }) => ({ product }));
}

/** A single static, same-origin index loaded the first time a reader opens search. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ product: string }> },
) {
  const { product } = await params;
  const docs = collection(product);
  const { guides } = docs;
  const articles = await Promise.all(
    guides.map((guide) => readGuide(docs, guide)),
  );
  return Response.json(
    guides.flatMap((guide, i) =>
      articles[i].map(({ heading, id, text }) => ({
        page: guide.title,
        heading,
        text,
        href: guidePath(product, guide.slug) + (id ? "#" + id : ""),
      })),
    ),
  );
}
