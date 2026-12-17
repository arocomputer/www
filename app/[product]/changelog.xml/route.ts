import { changelog } from "../changelog/source";
import { rss } from "./feed";
export { generateStaticParams } from "../changelog/source";
export const dynamic = "force-static";
export const dynamicParams = false;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ product: string }> },
) {
  return new Response(rss(changelog((await params).product)), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
