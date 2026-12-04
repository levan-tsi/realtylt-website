import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FAQ, GovernmentServices, longDate } from "@/components/govcon/GovernmentServices";
import { GOVCON_COMPANY, GOVCON_SERVICES } from "@/lib/govcon-company";
import { FILLED } from "@/test/govcon-company-fixture";

/** /government-services (GovCon plan 2026-12-03, Task 9.2). Rendered, because what matters is what a reader
 * gets: no missing fact printed, no real estate call to action, no vendor name, the owner's plain voice. */

const ROOT = path.resolve(__dirname, "..", "..");
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\r\n/g, "\n");
const render = (company = GOVCON_COMPANY) => renderToStaticMarkup(createElement(GovernmentServices, { company }));
const textOf = (html: string) =>
  html
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&rsquo;/g, "'")
    .replace(/&[a-z]+;/g, " ")
    .replace(/\s+/g, " ");

const VENDORS = /pdf-lib|google|gmail|supabase|vercel|twilio|vapi|hermes|openai|anthropic|claude|n8n|posthog/i;
const FORBIDDEN = /broker|realtor|listing|\bmls\b/i;

describe.each([
  ["with the shipped facts", GOVCON_COMPANY],
  ["with a filled test config", FILLED],
])("the page %s", (_, company) => {
  const html = render(company);
  const text = textOf(html);

  it("prints no missing fact, placeholder or internal marker", () => {
    expect(text).not.toMatch(/OWNER-INPUT|\bnull\b|undefined|\bTBD\b|NaN/);
    expect(html).not.toMatch(/<dd[^>]*>\s*<\/dd>/);
  });

  it("has no h1 of its own markup besides the one, and headings in order", () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  });

  it("carries no real estate call to action, lead form or chat", () => {
    expect(html).not.toContain('href="/connect"');
    expect(html).not.toContain("/api/lead");
    expect(html).not.toMatch(/<form[\s>]/);
    expect(html).not.toMatch(/home value|cash offer/i);
    expect(html).toContain(".rlt-bubble,.rlt-panel{display:none!important}");
  });

  it("names no vendor and never the forbidden words", () => {
    expect(text).not.toMatch(VENDORS);
    expect(text).not.toMatch(FORBIDDEN);
  });

  it("has no em dash and no exclamation mark in what a visitor reads", () => {
    expect(text).not.toMatch(/—|&mdash;/);
    expect(text).not.toContain("!");
  });

  it("lists every service and keeps the separation line", () => {
    for (const s of GOVCON_SERVICES) expect(text).toContain(s.name);
    expect(text).toContain("separate from the real estate services on the rest of this site");
  });

  it("has at most six questions", () => {
    expect(FAQ.length).toBeLessThanOrEqual(6);
    expect(html.match(/<details data-faq/g)).toHaveLength(FAQ.length);
  });
});

describe("the capability statement", () => {
  it("leaves every unset fact's row off the page", () => {
    const bare = { ...GOVCON_COMPANY, email: null, phone: null };
    const dts = [...render(bare).matchAll(/<dt[^>]*>([^<]*)<\/dt>/g)].map((m) => m[1]);
    expect(dts).toEqual(["Legal name", "UEI", "CAGE code", "NAICS codes", "Registered in SAM.gov", "Point of contact"]);
    expect(render(bare)).not.toContain("mailto:");
    expect(render(bare)).not.toContain("tel:");
    expect(render()).not.toMatch(/hooker|12601|<address|streetAddress|PostalAddress/i);
    expect(render()).not.toContain("NAICS 562111");
  });

  it("shows every set fact, the mail link with its address as visible text", () => {
    const html = render(FILLED);
    const dts = [...html.matchAll(/<dt[^>]*>([^<]*)<\/dt>/g)].map((m) => m[1]);
    expect(dts).toEqual([
      "Legal name",
      "UEI",
      "CAGE code",
      "NAICS codes",
      "Small business under",
      "Registered in SAM.gov",
      "Point of contact",
      "Email",
      "Phone",
    ]);
    expect(html).toMatch(/<a href="mailto:test@example.com"[^>]*>test@example.com<\/a>/);
    expect(html).toMatch(/<a href="tel:\+10000000000"[^>]*>\(000\) 000-0000<\/a>/);
    expect(textOf(html)).toContain("Active until January 31, 2099");
    expect(textOf(html)).toContain("561720 Janitorial services");
    // A confirmed code shows beside its service; a candidate code does not.
    expect(textOf(html)).toContain("NAICS 561720");
    expect(textOf(html)).not.toContain("NAICS 562111");
  });

  it("prints the subcontractor payment terms when set, the default sentence otherwise", () => {
    expect(textOf(render())).toContain("Payment terms are written into each subcontract before any work starts.");
    expect(textOf(render({ ...FILLED, subPaymentTerms: "Within 15 days of the agency paying us." }))).toContain(
      "Within 15 days of the agency paying us.",
    );
  });

  it("formats the SAM date without a clock", () => {
    expect(longDate("2027-07-15")).toBe("July 15, 2027");
    expect(longDate("2027-13-01")).toBeNull();
    expect(longDate("soon")).toBeNull();
  });
});

describe("the contact block", () => {
  it("shows email, phone, UEI, CAGE and the SAM.gov status, with links, and no street or ZIP", () => {
    const html = render();
    const t = textOf(html);
    expect(html).toContain('href="mailto:govcon@realtylt.com"');
    expect(html).toContain('href="tel:+18454488947"');
    expect(t).toContain("(845) 448-8947");
    expect(t).toContain("NNWNUATUKZN1");
    expect(t).toContain("9RYT7");
    expect(t).toContain("Registered in SAM.gov, active until July 15, 2027");
    expect(html).not.toMatch(/hooker|12601|<address|streetAddress|PostalAddress/i);
  });

  it("invents no promise, number or past performance", () => {
    expect(textOf(render())).not.toMatch(/within \d+|hours|past performance|years of experience|certified|guarantee/i);
  });
});

describe("the page's source", () => {
  it("is a server component built from the one config", () => {
    const page = read("app/government-services/page.tsx");
    const view = read("components/govcon/GovernmentServices.tsx");
    for (const src of [page, view]) expect(src).not.toMatch(/^["']use client["']/m);
    expect(page).toContain("governmentServicesMetadata(GOVCON_COMPANY)");
    expect(page).toContain("<GovernmentServices company={GOVCON_COMPANY} />");
  });

  it("the share card is the built-in next/og, typographic, with no real estate brand", () => {
    // Comments stripped: the header comment names the site card it is kept apart from.
    const og = read("app/government-services/opengraph-image.tsx").replace(/^\s*\/\/.*$/gm, "");
    expect(og).toContain('from "next/og"');
    expect(og).toContain("REALTYLT LLC");
    expect(og).not.toMatch(/RealtyLT|og-realtylt|logo/);
    expect(og).toContain("width: 1200, height: 630");
    expect(og).not.toMatch(/hooker|12601|street|address|zip/i);
  });
});

describe("the chat assistant", () => {
  it("returns early on the government services page (source pin)", () => {
    const js = read("public/rlt-chat.js");
    expect(js.startsWith("(function() {\n  'use strict';\n")).toBe(true);
    const head = js.slice(0, 400);
    expect(head).toContain("if (location.pathname.indexOf('/government-services') === 0) return;");
  });
});

describe("the two site maps", { timeout: 30000 }, () => {
  afterEach(() => {
    vi.doUnmock("@/lib/govcon-company");
    vi.resetModules();
  });

  const load = async (ready: boolean) => {
    vi.resetModules();
    vi.doMock("@/lib/govcon-company", async (orig) => ({
      ...(await orig<typeof import("@/lib/govcon-company")>()),
      publishReady: () => ready,
    }));
    const sitemap = (await import("@/app/sitemap")).default;
    const { getDirectory } = await import("@/app/sitemap/directory");
    const xml = (await sitemap()).map((e) => new URL(e.url).pathname);
    const dir = (await getDirectory()).flatMap((s) => s.groups.flatMap((g) => g.links.map((l) => l.href)));
    return { xml, dir };
  };

  it("leave the page out while it is not ready (it is noindex)", async () => {
    const { xml, dir } = await load(false);
    expect(xml).not.toContain("/government-services");
    expect(dir).not.toContain("/government-services");
  });

  it("list it as shipped, with the real facts", async () => {
    vi.resetModules();
    const sitemap = (await import("@/app/sitemap")).default;
    const xml = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(xml.filter((p) => p === "/government-services")).toHaveLength(1);
  });

  it("list it exactly once each when it is ready", async () => {
    const { xml, dir } = await load(true);
    expect(xml.filter((p) => p === "/government-services")).toHaveLength(1);
    expect(dir.filter((p) => p === "/government-services")).toHaveLength(1);
  });
});
