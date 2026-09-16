import { notFound } from "next/navigation";

/** Keep unmatched Intuitum URLs inside its own layout and 404 page. */
export default function MissingPage() {
  notFound();
}
