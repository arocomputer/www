import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getPost, posts } from "@/app/(intuitum)/writings/posts";

type WritingPageProps = {
  params: Promise<{ slug: string }>;
};

/** Pre-render every published essay. */
export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

/** Set the essay title, canonical URL, and publication date. */
export async function generateMetadata({
  params,
}: WritingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/writings/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.dateISO,
    },
  };
}

/** Render a published essay with its date and a return link to the index. */
export default async function WritingPage({ params }: WritingPageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <main id="main" tabIndex={-1} className="reading-main">
      <article className="writing-article">
        <h1>{post.title}</h1>
        <p className="writing-date">
          <time dateTime={post.dateISO}>{post.date}</time>
        </p>
        {post.body.map((para) => (
          <p key={para.slice(0, 48)}>{para}</p>
        ))}
      </article>
      <Link className="writing-back" href="/writings">
        All writings
      </Link>
    </main>
  );
}
