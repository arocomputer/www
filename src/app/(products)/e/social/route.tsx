import { ImageResponse } from "next/og";
import { Logo } from "../_components/logo";

const sharePalette = {
  paper: "rgb(250 250 250)",
  ink: "rgb(36 36 36)",
  rule: "rgb(217 217 217)",
} as const;

/** Share image preserves the product site's single column and horizontal rules. */
export function GET() {
  return new ImageResponse(
    <div
      style={{
        background: sharePalette.paper,
        color: sharePalette.ink,
        display: "flex",
        width: "100%",
        height: "100%",
        padding: 32,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          border: `1px solid ${sharePalette.rule}`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            padding: "18px 32px",
            borderBottom: `1px solid ${sharePalette.rule}`,
          }}
        >
          <Logo height={50} />
          <span style={{ fontSize: 20 }}>by Intuitum</span>
        </div>
        <div style={{ display: "flex", flex: 1, flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 16,
              flex: 1,
              padding: 32,
            }}
          >
            <span style={{ fontSize: 58, fontWeight: 600 }}>
              The small, fast coding agent
            </span>
            <span style={{ fontSize: 58, fontWeight: 600 }}>
              you can put anywhere.
            </span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "24px 32px",
              borderTop: `1px solid ${sharePalette.rule}`,
              fontSize: 21,
              lineHeight: 1.6,
            }}
          >
            <span>One Rust binary. Your choice of model.</span>
            <span>e.intuitum.sh</span>
          </div>
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
