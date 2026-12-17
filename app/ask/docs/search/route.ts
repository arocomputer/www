import { guides, guidePath } from "@/utils/guides";
import { readGuide } from "../articles";

export const dynamic = "force-static";

/** A single static, same-origin index loaded the first time a reader opens search. */
export async function GET() {
  const articles = await Promise.all(guides.map((guide) => readGuide(guide)));
  return Response.json(
    guides.flatMap((guide, i) =>
      articles[i].map(({ heading, id, text }) => ({
        page: guide.title,
        heading,
        text,
        href: guidePath(guide.slug) + (id ? "#" + id : ""),
      })),
    ),
  );
}
