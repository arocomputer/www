import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageFrame } from "@/app/(intuitum)/_components/page-frame";
import { getPost, posts } from "@/app/(intuitum)/writings/posts";

type WritingPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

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

/** Full writing reached from the homepage list, with navigation in the header. */
export default async function WritingPage({ params }: WritingPageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <PageFrame>
      <article className="document-flow">
        <h1 className="t-page">{post.title}</h1>
        <p>
          <time dateTime={post.dateISO}>{post.date}</time>
        </p>
        {post.body.map((para) => (
          <p key={para.slice(0, 48)}>{para}</p>
        ))}
      </article>
    </PageFrame>
  );
}
