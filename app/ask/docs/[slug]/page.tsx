import { Example } from "../components/example";
import { notFound } from "next/navigation";
import { Arrow } from "@/app/assets/icons/arrow";
import { guides, guidePath } from "@/utils/guides";
import { readGuide } from "../articles";
import Link from "next/link";
import entrance from "@/components/entrance.module.css";
import styles from "../docs.module.css";

export const dynamicParams = false;

/** Only the guides in the contents have routes. */
export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

/** Use the introduction as the search engine summary. */
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) notFound();
  return {
    title: guide.title + " - Ask documentation",
    description: (await readGuide(guide))[0].text.split(/(?<=\.) /)[0],
  };
}

/** The article stays readable without JavaScript. Copy controls, collapsible contents and search use the browser. */
export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const index = guides.findIndex((g) => g.slug === slug);
  const guide = guides[index];
  if (!guide) notFound();
  const sections = await readGuide(guide);
  const previous = guides[index - 1];
  const next = guides[index + 1];
  return (
    <main className={styles.article}>
      <article className={entrance.cascade}>
        <h1>{guide.title}</h1>
        {sections.map(({ heading, id, blocks }) => (
          <section key={id}>
            {heading && (
              <h2 id={id}>
                <a href={"#" + id}>{heading}</a>
              </h2>
            )}
            {blocks.map((block, i) =>
              block.code !== undefined ? (
                <Example key={i} code={block.code} />
              ) : (
                <div key={i} dangerouslySetInnerHTML={{ __html: block.html }} />
              ),
            )}
          </section>
        ))}
      </article>
      <nav
        aria-label="Adjacent guides"
        className={`${styles.pager} ${entrance.appear}`}
      >
        {previous && (
          <Link
            rel="prev"
            href={guidePath(previous.slug)}
            aria-label={"Previous guide, " + previous.title}
          >
            <Arrow back />
            {previous.title}
          </Link>
        )}
        {next && (
          <Link
            rel="next"
            href={guidePath(next.slug)}
            aria-label={"Next guide, " + next.title}
          >
            {next.title}
            <Arrow />
          </Link>
        )}
      </nav>
    </main>
  );
}
