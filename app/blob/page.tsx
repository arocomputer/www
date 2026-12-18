import { redirect } from "next/navigation";

/** blob has no page above its repositories: each is its own front page, and this goes to the website's. */
export default function Blob() {
  redirect("/");
}
