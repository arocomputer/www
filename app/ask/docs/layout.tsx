import { guides } from "@/utils/guides";
import { readGuide } from "./articles";
import { Navigation } from "./components/navigation";
import { Reading } from "./components/reading";
import "./transitions.css";

/** Keep the outline and search mounted while readers move between guides. */
export default async function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const outlines = await Promise.all(
    guides.map(async (guide) => {
      const sections = await readGuide(guide);
      return sections.slice(1).map(({ heading, id }) => ({ heading, id }));
    }),
  );
  return (
    <Reading>
      <Navigation outlines={outlines} />
      {children}
    </Reading>
  );
}
