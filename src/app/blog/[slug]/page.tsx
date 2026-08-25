import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/PageFrame";
import { bodyText } from "@/lib/ui";
import { getPost, posts } from "@/lib/posts";

// Quiet mono control — same register as footer index links and legal metadata.
// (preview does not yet have the shared BackLink used on main.)
const backLinkClass =
  "inline-block font-mono text-[0.8125rem] leading-[normal] text-ink-muted transition-colors duration-150 hover:text-ink focus-visible:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink";

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.dateISO,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <PageFrame padded>
      <Link href="/blog" className={backLinkClass}>
        ← Blog
      </Link>
      <h1 className="t-page mt-5 max-w-[22ch]">{post.title}</h1>
      <p className="mt-5 font-mono text-[0.8125rem] text-ink-faint">
        <time dateTime={post.dateISO}>{post.date}</time>
      </p>

      <div className="mt-8 border-t border-rule" />

      <div className="mt-10 max-w-[42rem] space-y-5">
        {post.body.map((para) => (
          <p key={para.slice(0, 48)} className={bodyText}>
            {para}
          </p>
        ))}
      </div>
    </PageFrame>
  );
}
