import { ImageResponse } from "next/og";
import { Logo } from "../logo";

/** Share image preserves the product site's single column and horizontal rules. */
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#fafafa",
          color: "#242424",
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
            border: "1px solid #d9d9d9",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              padding: "18px 32px",
              borderBottom: "1px solid #d9d9d9",
            }}
          >
            <Logo height={50} />
            <span style={{ fontSize: 20 }}>the terminal coding agent</span>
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
                A small coding agent
              </span>
              <span style={{ fontSize: 58, fontWeight: 600 }}>
                for the terminal.
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "24px 32px",
                borderTop: "1px solid #d9d9d9",
                fontSize: 21,
                lineHeight: 1.6,
              }}
            >
              <span>One Rust binary. Your choice of model.</span>
              <span>e.intuitum.sh</span>
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
