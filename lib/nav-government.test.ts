import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FOOTER_NAV, NAV } from "./site";

/** THE GOVERNMENT LINK SITS WHERE THE AI ITEM WAS (GovCon plan 2026-12-03, OD16, OD17).
 *
 * The header's "Government" item is a plain item immediately before Connect, the slot the "AI" item held until
 * 2026-11-20; Connect still closes the nav. The footer carries one quiet line under its link grid rather than a
 * FOOTER_NAV item, so the grid keeps its even count. */
const ROOT = path.resolve(__dirname, "..");
const footer = fs.readFileSync(path.join(ROOT, "components", "site", "Footer.tsx"), "utf8").replace(/\r\n/g, "\n");

describe("the Government link", () => {
  it("is a plain header item immediately before Connect, and Connect is still last", () => {
    const labels = NAV.map((i) => i.label);
    const at = labels.indexOf("Government");
    expect(at).toBeGreaterThan(-1);
    expect(labels.filter((l) => l === "Government")).toHaveLength(1);
    expect(labels[at + 1]).toBe("Connect");
    expect(labels[labels.length - 1]).toBe("Connect");
    const item = NAV[at];
    expect(item).toEqual({ label: "Government", href: "/government-services" });
  });

  it("is one footer line pointing at the page, and the footer grid is unchanged", () => {
    expect(footer.match(/href="\/government-services"/g)).toHaveLength(1);
    expect(footer).toContain("Government services by REALTYLT LLC");
    expect(FOOTER_NAV.map((i) => i.href)).not.toContain("/government-services");
    expect(FOOTER_NAV).toHaveLength(10);
    expect(FOOTER_NAV.length % 2).toBe(0);
  });
});
