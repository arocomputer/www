import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const alt = "Intuitum";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const lockup = `data:image/svg+xml;base64,${readFileSync(join(process.cwd(), "public/lockup.svg")).toString("base64")}`;

/** Local artwork and default image-renderer type keep social previews network-free. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FFFFFF",
          color: "#000000",
          padding: "72px 80px",
        }}
      >
        {/* ImageResponse requires a native image rather than next/image. */}
        <img
          src={lockup}
          alt="Intuitum"
          width={224}
          height={(224 * 709) / 4523}
          style={{ alignSelf: "flex-start" }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div
            style={{
              display: "flex",
              fontSize: 64,
              lineHeight: 1.15,
              letterSpacing: "-0.03em",
              maxWidth: 900,
            }}
          >
            Software that reasons.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 28,
              lineHeight: 1.45,
              color: "#5A5A5A",
              maxWidth: 820,
            }}
          >
            An applied research lab building developer tools.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
