import { BackLink } from "./backLink";
import styles from "./page.module.css";

/**
 * The one narrow column every page sits in. Inner pages pass `title`, which
 * puts a heading at the top with a way back above it, named for the page the
 * visitor came from. A page that wants the way back but no heading passes
 * `back`; one with a heading but no way back passes `back={false}`. The
 * homepage passes neither.
 */
export function Page({
  title,
  back = Boolean(title),
  children,
}: {
  title?: string;
  back?: boolean;
  children: React.ReactNode;
}) {
  return (
    <main className={styles.page}>
      {back && <BackLink />}
      {title && <h1 className={styles.title}>{title}</h1>}
      {children}
    </main>
  );
}
