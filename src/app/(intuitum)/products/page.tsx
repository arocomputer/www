import type { Metadata } from "next";
import { PageFrame } from "@/app/(intuitum)/_components/reading-frame";

export const metadata: Metadata = {
  title: "Products",
  description: "Software built by Intuitum: 𝑒 and Diffuse.",
};

/** Product descriptions with plain destination links in the shared column. */
export default function ProductsPage() {
  return (
    <PageFrame>
      <div className="document-flow">
        <h1 className="t-page">Our products</h1>
        <section className="document-flow">
          <h2 className="t-h2">Diffuse</h2>
          <p>
            Diffuse reviews pull requests against the systems they change, with
            the model of the codebase the change touches.
          </p>
          <p>
            <a
              href="https://github.com/intuitums/diffuse"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
            >
              View source
            </a>
          </p>
        </section>
        <section className="document-flow">
          <h2 className="t-h2">
            <span className="product-e">𝑒</span>
          </h2>
          <p>
            The small, fast coding agent you can put anywhere. Extend it with
            your own tools, commands, themes, and skills.
          </p>
          <p>
            <a
              href="https://e.intuitum.sh"
              className="underline underline-offset-2"
            >
              Visit e
            </a>
          </p>
        </section>
      </div>
    </PageFrame>
  );
}
