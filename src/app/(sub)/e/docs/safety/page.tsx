import { permanentRedirect } from "next/navigation";

/** Preserve old safety links after moving the article out of documentation. */
export default function SafetyRedirect() {
  permanentRedirect("/e/legal/safety");
}
