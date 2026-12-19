import styles from "./diagram.module.css";

/**
 * Replacing a file safely, as a timeline left to right: the temporary file is
 * written, then synced (the bar across its strands); `rename` moves the name,
 * the lane along the bottom, from the original to the new file; then the
 * directory is synced. Each strand stands for a line of the document; lengths
 * are schematic. Phones get the same drawing top to bottom.
 */
const N = 8;
/** Where each strand starts being written: ragged, like lines of text. */
const JAG = [0, 18, 6, 24, 12, 30, 4, 20];
const STAGES = [
  { name: "Write temporary file", at: 160, to: 440 },
  { name: "Sync file", at: 480 },
  { name: "Replace", at: 740 },
  { name: "Sync directory", at: 960 },
];

/** Landscape: the temporary file's strands, the original's, and the name lane. */
const T = (i: number) => 100 + i * 9;
const O = (i: number) => 200 + i * 9;
const LANE = 290;

/** Portrait: the same, turned on its side. */
const PT = (i: number) => 104 + i * 7;
const PO = (i: number) => 24 + i * 7;
const P_TRACK = 180;
const P_STAGES = [
  { name: "Write", at: 80, to: 200 },
  { name: "Sync file", at: 240 },
  { name: "Replace", at: 340 },
  { name: "Sync directory", at: 410 },
];

const strands = Array.from({ length: N }, (_, i) => i);

export function SaveSequence() {
  return (
    <>
      <svg
        className={`${styles.diagram} ${styles.landscape}`}
        viewBox="0 0 1120 320"
        role="img"
        aria-label="The original keeps its name while a temporary file is written and synced. Replace moves the name to the new file. The directory is synced after."
      >
        <path className={styles.track} d="M80 44H1040" />
        <path
          className={styles.span}
          d={`M${STAGES[0].at} 44H${STAGES[0].to}`}
        />
        <g className={styles.labels}>
          {STAGES.map(({ name, at }, n) => (
            <text key={name} x={at} y="24" textAnchor={n ? "middle" : "start"}>
              {name}
            </text>
          ))}
          <text x="160" y="88">
            Temporary file
          </text>
          <text x="80" y="188">
            Original
          </text>
        </g>
        <g className={styles.ticks}>
          {STAGES.slice(1).map(({ at }) => (
            <circle key={at} cx={at} cy="44" r="3.5" />
          ))}
        </g>
        <g className={styles.guide}>
          <path
            d={`M480 52V${T(0) - 8}M740 52V${O(0) - 8}M960 52V${O(0) - 8}`}
          />
        </g>

        <g className={styles.old}>
          {strands.map((i) => (
            <path key={i} d={`M80 ${O(i)}H740`} />
          ))}
        </g>
        <path className={styles.lane} d={`M80 ${LANE}H740`} />
        <text className={styles.file} x="80" y={LANE + 22}>
          report.txt
        </text>
        <g className={styles.new}>
          {strands.map((i) => (
            <path
              key={i}
              d={`M${160 + JAG[i]} ${T(i)}H520C620 ${T(i)} 620 ${O(i)} 720 ${O(i)}H1040`}
            />
          ))}
          <path className={styles.laneNew} d={`M740 ${LANE}H1040`} />
          <rect
            className={styles.bar}
            x="478"
            y={T(0) - 6}
            width="4"
            height={T(N - 1) - T(0) + 12}
            rx="2"
          />
          <rect
            className={styles.bar}
            x="958"
            y={O(0) - 6}
            width="4"
            height={O(N - 1) - O(0) + 12}
            rx="2"
          />
        </g>
        <path className={styles.switch} d={`M740 ${LANE - 6}V${LANE + 6}`} />
      </svg>

      <svg
        className={`${styles.diagram} ${styles.portrait}`}
        viewBox="0 0 340 470"
        role="img"
        aria-label="The original keeps its name while a temporary file is written and synced. Replace moves the name to the new file; the directory is synced after."
      >
        <path
          className={styles.track}
          d={`M${P_TRACK} ${P_STAGES[0].at}V450`}
        />
        <path
          className={styles.span}
          d={`M${P_TRACK} ${P_STAGES[0].at}V${P_STAGES[0].to}`}
        />
        <g className={styles.labels}>
          {P_STAGES.map(({ name, at, to }) => (
            <text key={name} x={P_TRACK + 14} y={(to ? (at + to) / 2 : at) + 6}>
              {name}
            </text>
          ))}
          <text x={PO(0)} y="26">
            Original
          </text>
          <text x={PT(0)} y="66">
            Temporary
          </text>
        </g>
        <g className={styles.ticks}>
          {P_STAGES.slice(1).map(({ at }) => (
            <circle key={at} cx={P_TRACK} cy={at} r="3.5" />
          ))}
        </g>
        <g className={styles.guide}>
          <path
            d={`M${PT(N - 1) + 8} 240H${P_TRACK - 8}M${PO(N - 1) + 8} 340H${P_TRACK - 8}M${PO(N - 1) + 8} 410H${P_TRACK - 8}`}
          />
        </g>

        <g className={styles.old}>
          {strands.map((i) => (
            <path key={i} d={`M${PO(i)} 40V340`} />
          ))}
        </g>
        <path className={styles.lane} d="M8 40V340" />
        <g className={styles.new}>
          {strands.map((i) => (
            <path
              key={i}
              d={`M${PT(i)} ${80 + JAG[i] * 0.6}V256C${PT(i)} 292 ${PO(i)} 292 ${PO(i)} 328V450`}
            />
          ))}
          <path className={styles.laneNew} d="M8 340V450" />
          <rect
            className={styles.bar}
            x={PT(0) - 6}
            y="238"
            width={PT(N - 1) - PT(0) + 12}
            height="4"
            rx="2"
          />
          <rect
            className={styles.bar}
            x={PO(0) - 6}
            y="408"
            width={PO(N - 1) - PO(0) + 12}
            height="4"
            rx="2"
          />
        </g>
        <path className={styles.switch} d="M2 340H14" />
      </svg>
    </>
  );
}
