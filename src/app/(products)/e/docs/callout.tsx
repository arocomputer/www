import type { ReactNode } from "react";

/**
 * A note a guide marks with GitHub's alert syntax (`> [!NOTE]`, `> [!WARNING]`,
 * …), which the import turns into this. GitHub renders the same lines as an
 * alert and the binary prints them verbatim, so a guide gains a callout by
 * writing markdown — no component, no change here.
 */
const LABELS: Record<string, string> = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  caution: "Caution",
};

export function Callout({
  kind,
  children,
}: {
  kind: string;
  children: ReactNode;
}) {
  return (
    <aside className="e-doc-callout" data-kind={kind}>
      <p className="e-doc-callout-label">{LABELS[kind] ?? "Note"}</p>
      <div className="e-doc-callout-body">{children}</div>
    </aside>
  );
}
