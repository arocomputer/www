import Link from "next/link";
import { PageFrame } from "@/app/(intuitum)/_components/reading-frame";

/** Keep missing pages inside the same document layout as public routes. */
export default function NotFound() {
  return (
    <PageFrame>
      <div className="document-flow">
        <h1 className="t-page">Page not found</h1>
        <p>
          This page does not exist. <Link href="/">Return to Intuitum</Link>.
        </p>
      </div>
    </PageFrame>
  );
}
