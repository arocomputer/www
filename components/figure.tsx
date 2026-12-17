import styles from "./figure.module.css";

/**
 * A wide figure: a thin-bordered card as wide as the homepage reel, reaching
 * past the text column on both sides, with an optional caption under it in the
 * column. For drawings and diagrams that need more room than the text.
 */
export function Figure({
  caption,
  children,
}: {
  caption?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <figure className={styles.figure}>
      <div className={styles.card}>{children}</div>
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  );
}
