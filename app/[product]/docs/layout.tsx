import { collection, readGuide } from "./articles";
import { Navigation } from "./components/navigation";
import { Reading } from "./components/reading";
import "./transitions.css";

/** Keep the outline and search mounted while readers move between guides. */
export default async function DocsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ product: string }>;
}) {
  const docs = collection((await params).product);
  const outlines = await Promise.all(
    docs.guides.map(async (guide) => {
      const sections = await readGuide(docs, guide);
      return sections.slice(1).map(({ heading, id }) => ({ heading, id }));
    }),
  );
  return (
    <Reading product={docs.product}>
      <Navigation docs={docs} outlines={outlines} />
      {children}
    </Reading>
  );
}
