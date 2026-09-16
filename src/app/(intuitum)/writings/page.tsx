import type { Metadata } from "next";
import Link from "next/link";
import { posts } from "./posts";

export const metadata: Metadata = {
  title: "Writings",
  description: "Notes on software, AI, and what we are building at Intuitum.",
  alternates: { canonical: "/writings" },
};

/** List published essays in publication order. */
export default function WritingsPage() {
  return (
    <main id="main" tabIndex={-1} className="reading-main writings-index">
      <h1>Writings</h1>
      <ul className="writings-list">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link href={`/writings/${post.slug}`}>
              <time dateTime={post.dateISO}>{post.date}</time>
              <h2>{post.title}</h2>
              <p>{post.excerpt}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
