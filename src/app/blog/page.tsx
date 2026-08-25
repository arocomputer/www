import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/PageFrame";
import { posts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Notes on comprehension, reasoning, and the tools we build at Intuitum.",
};

export default function BlogPage() {
  return (
    <PageFrame padded>
      <h1 className="t-page">Blog</h1>
      <p className="t-lead mt-5 text-ink-muted">
        Notes on comprehension, reasoning, and the tools we build.
      </p>

      <ul className="mt-12 border-t border-rule">
        {posts.map((post) => (
          <li key={post.slug} className="border-b border-rule">
            <Link
              href={`/blog/${post.slug}`}
              className="group block py-9 transition-colors duration-150"
            >
              <div className="grid gap-x-10 gap-y-3 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-baseline">
                <time className="t-meta" dateTime={post.dateISO}>
                  {post.date}
                </time>
                <div className="max-w-[44rem]">
                  <h2 className="t-row-title transition-colors duration-150 group-hover:text-ink-muted">
                    {post.title}
                  </h2>
                  <p className="t-body mt-3 text-[0.9375rem] text-ink-muted">
                    {post.excerpt}
                  </p>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </PageFrame>
  );
}
