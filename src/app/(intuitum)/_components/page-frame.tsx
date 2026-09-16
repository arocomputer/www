import { ReadingFrame } from "./reading-frame";

type PageFrameProps = {
  children: React.ReactNode;
  className?: string;
};

/** Static reading layout for policies, utility pages, and missing routes. */
export function PageFrame({ children, className = "" }: PageFrameProps) {
  return (
    <ReadingFrame>
      <main
        id="main"
        tabIndex={-1}
        className={`reading-main document-page ${className}`}
      >
        {children}
      </main>
    </ReadingFrame>
  );
}
