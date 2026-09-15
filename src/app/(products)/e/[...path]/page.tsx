import { notFound } from "next/navigation";

/** Unknown e URLs stay on the product site instead of exposing lab routes. */
export default function MissingPage() {
  notFound();
}
