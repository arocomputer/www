import styles from "./lockup.module.css";

/**
 * A product's mark beside its name, in proportion at any size: the mark about
 * 1.36 times as wide as the name's capitals are tall, half their height away,
 * and set a touch above their centre. It takes its size from the text around
 * it, so a heading and a list draw the same lockup, and never changes the
 * name's size or its line's height. `color` tints the mark; the name keeps the
 * text's colour.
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
