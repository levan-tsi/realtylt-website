// Prints /government-services/capability-statement to public/downloads/REALTYLT-LLC-capability-statement.pdf
// with Playwright's own Chromium (no new dependency). One US-Letter page; fails if it is not exactly one page
// or if the text carries a street address or ZIP (owner 2026-12-04: his home address is never public).
//   BASE=http://127.0.0.1:3107 node scripts/build-capability-pdf.mjs
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import path from "node:path";

const BASE = process.env.BASE || "http://127.0.0.1:3100";
const OUT = path.resolve("public/downloads/REALTYLT-LLC-capability-statement.pdf");

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const res = await page.goto(`${BASE}/government-services/capability-statement`, { waitUntil: "networkidle" });
  if (!res || !res.ok()) throw new Error(`page answered ${res && res.status()}`);
  // The sheet's age, taken now: "As of December 2026".
  const asOf = `As of ${new Date().toLocaleString("en-US", { month: "long", year: "numeric" })}`;
  await page.evaluate((t) => { document.querySelector("[data-asof]").textContent = t; }, asOf);
  const text = await page.innerText("[data-capability-statement]");
  if (/hooker|12601|\b\d{1,5}\s+\w+\s+(street|st|ave|avenue|road|rd|drive|dr|lane|ln)\b/i.test(text)) throw new Error("street address or ZIP in the sheet");
  if (!/^As of [A-Z][a-z]+ \d{4}$/.test(await page.innerText("[data-asof]"))) throw new Error("the As of line is missing or malformed");
  if (/8\(a\)|hubzone|woman-owned|veteran|past performance/i.test(text)) throw new Error("a certification or past performance claim is on the sheet");
  const pdf = await page.pdf({ format: "Letter", printBackground: true, preferCSSPageSize: true, tagged: true, outline: true, margin: { top: "0", right: "0", bottom: "0", left: "0" } });
  const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
  if (pages !== 1) throw new Error(`the statement is ${pages} pages, expected 1`);
  writeFileSync(OUT, pdf);
  console.log(`wrote ${OUT} (${pdf.length} bytes, ${pages} page)`);
} finally {
  await browser.close();
}
