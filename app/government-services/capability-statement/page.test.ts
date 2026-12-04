import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CapabilityStatement } from "@/components/govcon/CapabilityStatement";
import { GovernmentServices } from "@/components/govcon/GovernmentServices";
import { CAPABILITY_PDF_PATH, GOVCON_COMPANY, GOVCON_SERVICES, serviceNaics } from "@/lib/govcon-company";
import { metadata } from "./page";

/** The one-page capability statement (GovCon plan 2026-12-03, Task 9.2): its content, that it stays out of search,
 * that the PDF is checked in, and that no street address or ZIP is on any of it (owner 2026-12-04). */
const text = (h: string) => h.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[#\w]+;/g, " ").replace(/\s+/g, " ");
const html = renderToStaticMarkup(createElement(CapabilityStatement, { company: GOVCON_COMPANY }));

describe("the capability statement sheet", () => {
  it("carries the name, UEI, CAGE, services, NAICS codes, email, phone and region", () => {
    const t = text(html);
    for (const v of ["REALTYLT LLC", "NNWNUATUKZN1", "9RYT7", "govcon@realtylt.com", "(845) 448-8947", "Hudson Valley, New York", "561720", "Janitorial services", "Service NAICS codes on the SAM.gov registration"]) expect(t).toContain(v);
    for (const s of GOVCON_SERVICES) expect(t).toContain(s.name);
  });

  it("lists only the service codes: no construction or manufacturing code beside \"services only\"", () => {
    const t = text(html);
    expect(serviceNaics(GOVCON_COMPANY)).toEqual(["561710", "561720"]);
    for (const n of GOVCON_COMPANY.naics) expect(t.includes(n), n).toBe(serviceNaics(GOVCON_COMPANY).includes(n));
    expect(t).not.toMatch(/construction|manufacturing|plastics|textile/i);
  });

  it("claims no set-aside, certification or past performance (the PDF is printed from this markup; the script checks the same words)", () => {
    expect(text(html)).not.toMatch(/8\(a\)|hubzone|woman-owned|veteran|past performance/i);
    expect(fs.readFileSync(path.resolve(__dirname, "..", "..", "..", "scripts", "build-capability-pdf.mjs"), "utf8")).toContain("hubzone|woman-owned|veteran|past performance");
  });

  it("leaves room for the build-time As of line", () => {
    expect(html).toContain("data-asof");
  });

  it("has no street address, ZIP, address block or claim of past performance or certification", () => {
    expect(html).not.toMatch(/hooker|12601|<address|streetAddress|PostalAddress|\b\d{5}(-\d{4})?\b(?!\w)/i.test(text(html)) ? /./ : /hooker|12601|<address/i);
    expect(text(html)).not.toMatch(/\b\d{5}\b|past performance|certified|guarantee|\bawarded\b/i);
  });

  it("is one US-Letter sheet that hides the site chrome", () => {
    expect(html).toContain("h-[11in] w-[8.5in]");
    expect(html).toContain("@page{size:8.5in 11in;margin:0}");
    expect(html).toContain("header,footer");
  });
});

describe("the route", () => {
  it("is noindex and canonical to the main page", () => {
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(metadata.alternates?.canonical).toBe("/government-services");
  });
});

describe("the PDF", () => {
  const file = path.resolve(__dirname, "..", "..", "..", "public", ...CAPABILITY_PDF_PATH.split("/"));
  it("is checked in, is a PDF and has exactly one US-Letter page", () => {
    const b = fs.readFileSync(file).toString("latin1");
    expect(b.startsWith("%PDF-")).toBe(true);
    expect((b.match(/\/Type\s*\/Page[^s]/g) ?? []).length).toBe(1);
    expect(b).toMatch(/\/MediaBox\s*\[\s*0\s+0\s+612(\.0+)?\s+792(\.0+)?\s*\]/);
  });

  it("is offered on the page as a download", () => {
    const page = renderToStaticMarkup(createElement(GovernmentServices, { company: GOVCON_COMPANY }));
    expect(page).toContain(`href="${CAPABILITY_PDF_PATH}"`);
    expect(page).toContain("Download capability statement (PDF)");
  });
});
