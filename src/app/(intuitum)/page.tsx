import Link from "next/link";
import { PageFrame } from "@/app/(intuitum)/_components/page-frame";
import { posts } from "@/app/(intuitum)/writings/posts";

/** Lab introduction, product directory, and writing in a compact editorial column. */
export default function Home() {
  return (
    <PageFrame>
      <div className="home-intro home-copy">
        <h1 className="t-h1">
          we build tools for the age of AI, in the{" "}
          <a
            href="https://github.com/intuitums"
            className="underline underline-offset-2"
          >
            open
          </a>
          .
        </h1>
        <p>
          Intuitum is an applied research lab working on how software
          understands and acts on complex systems.
        </p>
      </div>

      <section className="home-section" aria-labelledby="products-heading">
        <h2 id="products-heading" className="t-h2">
          Our products
        </h2>
        <ul className="mt-3">
          <li>
            <a
              className="index-row group hover:text-ink-muted"
              href="https://github.com/intuitums/diffuse"
            >
              <span>Diffuse</span>
              <span className="transition-colors group-hover:text-highlight">
                pull-request review
              </span>
            </a>
          </li>
          <li>
            <a
              className="index-row group hover:text-ink-muted"
              href="https://e.intuitum.sh"
            >
              <span className="product-e">𝑒</span>
              <span className="transition-colors group-hover:text-highlight">
                agent harness
              </span>
            </a>
          </li>
        </ul>
      </section>

      <section className="home-section" aria-labelledby="research-heading">
        <h2 id="research-heading" className="t-h2">
          Our research
        </h2>
        <p className="home-copy">
          can a tool justify a decision in terms of the codebase you actually
          maintain, and can it say when it cannot? that is the bar our work is
          organized around.
        </p>
        <p className="home-copy">
          the lab is where we decide which parts of the problem are worth
          hardening. our products are how that work meets a developer.
        </p>
      </section>

      <section
        id="writings"
        className="home-section"
        aria-labelledby="writing-heading"
      >
        <h2 id="writing-heading" className="t-h2">
          Our Writing
        </h2>
        <ul className="mt-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/writings/${post.slug}`}
                className="index-row group hover:text-ink-muted"
              >
                <span>{post.title}</span>
                <time
                  dateTime={post.dateISO}
                  className="transition-colors group-hover:text-highlight"
                >
                  {post.date}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" aria-labelledby="contact-heading">
        <h2 id="contact-heading" className="t-h2">
          Get in touch
        </h2>
        <p className="home-copy">
          research, products, press, hiring, or anything else. tell us why
          you&apos;re reaching out and we&apos;ll get back to you.
        </p>
        <p>
          <Link href="/contact" className="underline underline-offset-2">
            send us a note
          </Link>
          {" or "}
          <a
            href="mailto:hi@intuitum.sh"
            className="underline underline-offset-2"
          >
            hi@intuitum.sh
          </a>
        </p>
      </section>
    </PageFrame>
  );
}
