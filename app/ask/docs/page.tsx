import { redirect } from "next/navigation";

/** The index opens the introduction, which has a stable URL of its own. */
export default function DocsIndex() {
  redirect("/ask/docs/what-is-ask");
}
