import type { Metadata } from "next";
import { Page } from "@/components/page";
import { Timeline } from "./timeline";
import { Subscribe } from "./subscribe";
import { changelog } from "./source";
import styles from "./changelog.module.css";

export { generateStaticParams } from "./source";
export const dynamicParams = false;
type Props = { params: Promise<{ product: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, feed } = changelog((await params).product);
  return {
    title: `${name} changelog`,
    description: `Release notes for ${name}, including new features, improvements and fixes.`,
    alternates: { types: { "application/rss+xml": feed } },
  };
}

/** The full timeline is readable before the filter controls hydrate. */
export default async function ChangelogPage({ params }: Props) {
  const { product } = await params;
  const { name, feed, github, releases } = changelog(product);
  return (
    <Page back>
      <header className={styles.mast}>
        <h1>Changelog</h1>
        <Subscribe name={name} feed={feed} github={github} />
      </header>
      <Timeline
        key={product}
        product={product}
        github={github}
        releases={releases}
      />
    </Page>
  );
}
