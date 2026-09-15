import Link from "next/link";

/** A missing product URL keeps the visitor inside e's independent site. */
export default function NotFound() {
  return (
    <div className="e-site">
      <main id="main" className="e-shell min-h-screen p-12">
        <p>e / 404</p>
        <h1 className="mt-8 text-2xl">Nothing here yet.</h1>
        <Link className="e-text-link" href="/e">
          Back to e
        </Link>
      </main>
    </div>
  );
}
