import { ImageResponse } from "next/og";

// The share card for /government-services: typographic, black on white, REALTYLT LLC's name only. The site's
// card (public/og-realtylt.png) carries the real estate brand, which this page is kept apart from (OD14, OD18).
// Built-in next/og, no new dependency, no font file: the default face.
export const alt = "REALTYLT LLC. Government services.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#ffffff",
          color: "#000000",
          padding: "88px 96px",
        }}
      >
        <div style={{ display: "flex", width: "100%", height: 2, background: "#000000" }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1 }}>REALTYLT LLC</div>
          <div style={{ fontSize: 56, marginTop: 28, letterSpacing: "-0.01em", color: "#222222" }}>Government services</div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#555555" }}>Prime contractor for federal service contracts</div>
      </div>
    ),
    size,
  );
}
