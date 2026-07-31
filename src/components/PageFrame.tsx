type PageFrameProps = {
  children: React.ReactNode;
  /** Standard prose interior: the shared clamp() padding plus an overflow-x
   *  clip. Pages that manage their own interior (the homepage, whose particle
   *  mark needs different clipping) leave this off. */
  padded?: boolean;
};

/**
 * Shared page frame — the 824px content column with the full-height vertical
 * hairline rules. On desktop the frame is a fixed width, left-anchored beside
 * the sidebar with fixed insets, so the rules stay put when the window is
 * resized.
 *
 * The `padded` interior's overflow-x:clip establishes a horizontal clip
 * boundary so text selection's "gap fill" is bounded to the text column
 * instead of escalating up to <body> and painting a full-viewport-width
 * rectangle. It clips nothing real — padded pages are prose only.
 */
export function PageFrame({ children, padded = false }: PageFrameProps) {
  return (
    <main>
      <div className="mx-auto w-full lg:mx-0" style={{ maxWidth: "824px" }}>
        <div className="mx-[var(--page-margin)] min-h-svh border-x border-rule lg:mx-[52px]">
          {padded ? (
            <div
              className="overflow-x-clip"
              style={{
                paddingInline: "clamp(20px, 3vw, 40px)",
                paddingBlock: "clamp(64px, 9vw, 120px)",
              }}
            >
              {children}
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </main>
  );
}
