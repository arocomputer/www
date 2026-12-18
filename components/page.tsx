import { ViewTransition } from "react";
import { BackLink } from "./back";
import entrance from "./entrance.module.css";
import styles from "./page.module.css";

/**
 * The standard narrow column for site pages. Inner pages pass `title`, which
 * puts a heading at the top with a way back above it, named for the page the
 * visitor came from. A page that wants the way back but no heading passes
 * `back`; one with a heading but no way back passes `back={false}`. The
 * homepage passes neither.
 *
 * A page with its own end passes `bare`: the site footer leaves it out
 * (components/footer.tsx), and it keeps less room below its last line.
 *
 * Every page enters with the blur cascade in entrance.module.css. On a link
 * navigation the page being left fades out over it (`page-out` in
 * globals.css), so the screen is never empty between the two.
 */
export function Page({
  title,
  back = Boolean(title),
  bare,
  children,
}: {
  title?: string;
  back?: boolean;
  bare?: boolean;
  children: React.ReactNode;
}) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <main
        className={`${styles.page} ${entrance.cascade}`}
        data-bare={bare || undefined}
      >
        {back && <BackLink />}
        {title && <h1 className={styles.title}>{title}</h1>}
        {children}
      </main>
    </ViewTransition>
  );
}
