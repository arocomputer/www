import Link from "next/link";
import { Arrow } from "@/app/assets/icons/arrow";
import styles from "./rows.module.css";

export type RowItem = {
  name: string;
  description: string;
  /** Where the row leads. Without it the row is greyed out and inert, showing `status`. */
  href?: string;
  status?: string;
  /** Drawn before the name, in `color`. */
  icon?: React.ComponentType<{ className?: string }>;
  color?: string;
  /** A short fact set faint at the row's end, such as a paper's date. */
  meta?: React.ReactNode;
};

/**
 * A titled list of links: a name, one grey line, and a 5% tint with an arrow on
 * hover. A row without a link is greyed out with its status, such as "Soon",
 * and its icon keeps its `color`. `meta` sits faint at the row's end.
 * The rows bleed 24px past the column so their text lines up with it.
 */
export function Rows({ title, items }: { title?: string; items: RowItem[] }) {
  return (
    <section className={styles.section}>
      {title && <h2 className={styles.title}>{title}</h2>}
      <div className={styles.rows}>
        {items.map(
          ({ name, description, href, status, icon: Icon, color, meta }) => {
            const body = (
              <span>
                <span className={styles.name}>
                  {Icon && <Icon className={styles.icon} />}
                  {name}
                </span>
                <span className={styles.description}>{description}</span>
              </span>
            );
            const style = color
              ? ({ "--icon-color": color } as React.CSSProperties)
              : undefined;
            // Pages here go through Link, so the visit (utils/visits.ts) that
            // back links read survives the move; a full reload would wipe it.
            const Anchor = href?.startsWith("/") ? Link : "a";
            return href ? (
              <Anchor
                key={name}
                className={styles.row}
                href={href}
                style={style}
              >
                {body}
                <span className={styles.meta}>{meta}</span>
                <Arrow className={styles.arrow} />
              </Anchor>
            ) : (
              <div
                key={name}
                className={`${styles.row} ${styles.inert}`}
                style={style}
              >
                {body}
                <span className={styles.status}>{status}</span>
              </div>
            );
          },
        )}
      </div>
    </section>
  );
}
