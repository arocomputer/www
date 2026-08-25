type PageFrameProps = {
  children: React.ReactNode;
  /** Add the standard document padding and horizontal text-selection clip. */
  padded?: boolean;
};

/** Centered content frame shared by landing and document pages. */
export function PageFrame({ children, padded = false }: PageFrameProps) {
  return (
    <main className="mx-auto w-full max-w-[1040px] px-[var(--page-margin)]">
      <div className="min-h-svh">
        {padded ? (
          <div
            className="overflow-x-clip"
            style={{
              paddingInline: "clamp(24px, 5vw, 64px)",
              paddingBlock: "clamp(72px, 10vw, 136px)",
            }}
          >
            {children}
          </div>
        ) : (
          children
        )}
      </div>
    </main>
  );
}
