import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";

export const metadata: Metadata = {
  title: "Products",
  description: "Software built by Intuitum: 𝑒, Runframe, and Diffuse.",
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
          <p><a href="https://github.com/intuitums/diffuse" className="underline underline-offset-2">View source</a></p>
        </section>
        <section className="document-flow">
          <h2 className="t-h2">Runframe</h2>
          <p>
            An open-source factory for your SDLC. Orchestrates fleets of coding
            agents across your SDLC, defined as code, on any model or harness,
            with humans at the checkpoints you choose.
          </p>
          <p><a href="https://runframe.app" className="underline underline-offset-2">Visit Runframe</a></p>
        </section>
        <section className="document-flow">
          <h2 className="t-h2"><span className="product-e">𝑒</span></h2>
          <p>
            An open-source agent harness. Extend it with your own tools,
            commands, themes, and skills.
          </p>
          <p><a href="https://github.com/intuitums/e" className="underline underline-offset-2">View source</a></p>
        </section>
      </div>
    </PageFrame>
  );
}
