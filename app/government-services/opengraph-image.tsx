import { ImageResponse } from "next/og";
import { GOVCON_COMPANY } from "@/lib/govcon-company";

// The share card for /government-services, drawn in the page's own language: the night ground and moon-white
// type of the capability panel, hairline rules, the identifiers set like numbers on a form, and the numbered
// rail of "what happens next". REALTYLT LLC's name only: the site's card (public/og-realtylt.png) carries the
// real estate brand, which this page is kept apart from (OD14, OD18). No address of any kind on it.
// Built-in next/og, no new dependency, no font file: the default face.
export const alt = "REALTYLT LLC. Government services.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const MOON = "#f2f2ee";
const HAZE = "#a3a6ad";
const LINE = "rgba(255,255,255,0.16)";
const MONO = "ui-monospace, Menlo, Consolas, monospace";

export default function OpengraphImage() {
  const ids = [
    ...(GOVCON_COMPANY.uei ? [["UEI", GOVCON_COMPANY.uei]] : []),
    ...(GOVCON_COMPANY.cage ? [["CAGE", GOVCON_COMPANY.cage]] : []),
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#131417",
          color: MOON,
          padding: "72px 88px 64px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: "0.18em", color: HAZE }}>FOR CONTRACTING OFFICERS</div>
          <div style={{ display: "flex", alignItems: "center" }}>
            {[1, 2, 3, 4].map((n) => (
              <div key={n} style={{ display: "flex", alignItems: "center" }}>
                <div
                  style={{
                    display: "flex",
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    border: `1.5px solid ${n === 1 ? MOON : LINE}`,
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 20,
                    fontFamily: MONO,
                    color: n === 1 ? MOON : HAZE,
                  }}
                >
                  {n}
                </div>
                {n < 4 && <div style={{ display: "flex", width: 36, height: 1.5, background: LINE }} />}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 128, fontWeight: 700, letterSpacing: "-0.035em", lineHeight: 1 }}>REALTYLT LLC</div>
          <div style={{ display: "flex", fontSize: 54, marginTop: 26, letterSpacing: "-0.01em", color: HAZE }}>Government services</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", width: "100%", height: 1.5, background: LINE }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 28 }}>
            <div style={{ display: "flex", fontSize: 26, color: HAZE, whiteSpace: "nowrap" }}>Prime contractor for federal services</div>
            <div style={{ display: "flex" }}>
              {ids.map(([k, v]) => (
                <div key={k} style={{ display: "flex", alignItems: "baseline", marginLeft: 34 }}>
                  <div style={{ display: "flex", fontSize: 20, letterSpacing: "0.12em", color: HAZE }}>{k}</div>
                  <div style={{ display: "flex", fontSize: 30, marginLeft: 12, fontFamily: MONO, letterSpacing: "0.04em" }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
