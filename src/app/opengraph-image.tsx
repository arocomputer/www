import { ImageResponse } from "next/og";

export const alt = "Intuitum";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Flat branded card for link previews. Kept deliberately spare — paper field,
// graphite type and a short line — so it reads as the lab, not a product splash.
// No remote font fetch: ImageResponse's default face is enough for a card, and
// a CDN dependency would make the OG route fail open when egress is tight.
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
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            fontSize: 28,
            color: "#000000",
          }}
        >
          <div style={{ display: "flex", width: 28, height: 28, background: "#000000" }} />
          Intuitum
        </div>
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
            An applied research lab. Diffuse and Solo — products for reviewing
            and writing code.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
