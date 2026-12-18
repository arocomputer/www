import styles from "./lockup.module.css";

/**
 * A product's mark beside its name, in proportion at any size: the mark a
 * little taller than the text (16px beside 15px, as the homepage lists the
 * products) with half a letter's gap. It takes its size from the text
 * around it, so a heading and a list draw the same lockup. `color` tints
 * the mark; the name keeps the text's colour.
 */
export function Lockup({
  icon: Icon,
  color,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  color?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={styles.lockup}
      style={color ? ({ "--mark": color } as React.CSSProperties) : undefined}
    >
      <Icon className={styles.mark} />
      {children}
    </span>
  );
}
