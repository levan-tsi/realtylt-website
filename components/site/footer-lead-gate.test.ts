import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

/** The real estate lead form in the footer is hidden on /government-services only (owner, 2026-12-03). */

let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

import { FooterLeadGate, isGovernmentPath } from "./FooterLeadGate";

const render = () => renderToStaticMarkup(createElement(FooterLeadGate, null, createElement("form", null, "lead")));

describe("FooterLeadGate", () => {
  beforeEach(() => {
    pathname = "/";
  });

  it("hides the form on the government services page", () => {
    pathname = "/government-services";
    expect(render()).toBe("");
  });

  it.each(["/", "/buying", "/connect", "/government", "/government-services-extra", "/blog/government-services"])(
    "keeps the form on %s",
    (p) => {
      pathname = p;
      expect(render()).toContain("<form");
      expect(isGovernmentPath(p)).toBe(false);
    },
  );

  it("is what Footer.tsx wraps the form section in, and only that section", () => {
    const src = fs.readFileSync(path.join(__dirname, "Footer.tsx"), "utf8").replace(/\r\n/g, "\n");
    const m = /<FooterLeadGate>([\s\S]*?)<\/FooterLeadGate>/.exec(src);
    expect(m).not.toBeNull();
    expect(m![1]).toContain("<LeadForm");
    expect(m![1]).toContain('aria-labelledby="footer-form-heading"');
    expect(src.match(/<LeadForm/g)).toHaveLength(1);
  });
});
