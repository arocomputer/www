import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const alt = "Intuitum";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const artwork = readFileSync(
  join(process.cwd(), "public/lockup.svg"),
  "utf8",
).replaceAll('fill="#000000"', 'fill="#DEE6D1"');
const lockup = `data:image/svg+xml;base64,${Buffer.from(artwork).toString("base64")}`;

/** Render the canonical lockup in the homepage palette without network requests. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000000",
        }}
      >
        {/* ImageResponse requires a native image rather than next/image. */}
        <img
          src={lockup}
          alt="Intuitum"
          width={1080}
          height={(1080 * 709) / 4523}
        />
      </div>
    ),
    { ...size },
  );
}
