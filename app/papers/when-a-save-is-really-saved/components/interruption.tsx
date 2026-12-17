import styles from "./diagram.module.css";

/**
 * What the destination holds if the save stops partway through writing: a
 * direct overwrite leaves the start of the new document and nothing after
 * (dashed, where its lines should be); a separate temporary file leaves the
 * original whole. Line lengths are schematic, not measurements.
 */
const ROWS = [
  { method: "Direct overwrite", result: "Incomplete", partial: true },
  {
    method: "Separate temporary file",
    result: "Original intact",
    partial: false,
  },
];

/** Each line's end, ragged like text, and where the interrupted write stopped. */
const ENDS = [540, 500, 530, 470, 520, 540, 440, 510];
const STOP = [200, 218, 206, 224, 212, 230, 204, 220];

export function SaveInterruption() {
  return (
    <div className={styles.comparison}>
      {ROWS.map(({ method, result, partial }) => (
        <div key={method} className={styles.row}>
          <span className={styles.method}>{method}</span>
          <svg
            className={styles.diagram}
            viewBox="0 0 560 84"
            role="img"
            aria-label={`${method}: ${result}`}
          >
            {ENDS.map((end, i) => {
              const y = 10 + i * 9;
              return partial ? (
                <g key={i}>
                  <path
                    className={styles.missing}
                    d={`M${STOP[i] + 10} ${y}H${end}`}
                  />
                  <path className={styles.newStill} d={`M20 ${y}H${STOP[i]}`} />
                  <circle className={styles.dot} cx={STOP[i]} cy={y} r="2.5" />
                </g>
              ) : (
                <path
                  key={i}
                  className={styles.oldStill}
                  d={`M20 ${y}H${end}`}
                />
              );
            })}
          </svg>
          <span className={partial ? styles.bad : styles.good}>{result}</span>
        </div>
      ))}
    </div>
  );
}
