import { describe, expect, it } from "vitest";
import {
  GOVCON_COMPANY,
  GOVCON_DESCRIPTION,
  GOVCON_TITLE,
  governmentServicesJsonLd,
  governmentServicesMetadata,
  formatPhone,
  missingFacts,
  publishReady,
  type GovconCompany,
} from "./govcon-company";
import { FILLED } from "@/test/govcon-company-fixture";

/** THE GOVERNMENT PAGE'S FACTS: ONE SOURCE, NOTHING INVENTED, NOTHING PUBLISHED HALF-DONE (GovCon plan
 * 2026-12-03, Task 9.2, OD19). Every OWNER-INPUT fact ships null; publishReady() stays false until the required
 * ones are set, and the page is noindex until then. */



describe("the shipped config", () => {
  it("holds the SAM.gov facts (entity record printed 2026-12-02) and invents nothing SAM does not hold", () => {
    expect(GOVCON_COMPANY.legalName).toBe("REALTYLT LLC");
    expect(GOVCON_COMPANY.uei).toBe("NNWNUATUKZN1");
    expect(GOVCON_COMPANY.cage).toBe("9RYT7");
    expect(GOVCON_COMPANY.samActiveUntil).toBe("2027-07-15");
    expect(GOVCON_COMPANY.pointOfContact).toEqual({ name: "Levan Tsiklauri", title: "Owner" });
    // The owner's home is SAM's physical address: no street address is ever printed (owner 2026-12-04).
    expect(GOVCON_COMPANY).not.toHaveProperty("address");
    expect(JSON.stringify(GOVCON_COMPANY)).not.toMatch(/hooker|12601/i);
    expect(GOVCON_COMPANY.naics).toHaveLength(20)
    expect(GOVCON_COMPANY.naics).not.toContain("531210");
    expect(GOVCON_COMPANY.naics).toContain("561720");
    expect(GOVCON_COMPANY.email).toBe("govcon@realtylt.com");
    expect(GOVCON_COMPANY.phone).toBe("+18454488947");
    expect(GOVCON_COMPANY.subPaymentTerms).toBeNull();
    expect(GOVCON_COMPANY.smallUnder).toEqual([]);
  });

  it("is ready to publish: no required fact is missing", () => {
    expect(missingFacts()).toEqual([]);
    expect(publishReady()).toBe(true);
  });

  it("formats the phone for people and keeps E.164 for machines", () => {
    expect(formatPhone("+18454488947")).toBe("(845) 448-8947");
    expect(formatPhone("not a number")).toBe("not a number");
  });
});

describe("publishReady", () => {
  it("is true with every required fact set", () => {
    expect(missingFacts(FILLED)).toEqual([]);
    expect(publishReady(FILLED)).toBe(true);
  });

  it.each([
    ["uei", null, "UEI"],
    ["uei", "SHORT", "UEI"],
    ["cage", null, "CAGE code"],
    ["cage", "TOO-LONG", "CAGE code"],
    ["naics", [], "NAICS codes"],
    ["naics", ["5617"], "NAICS codes"],
    ["pointOfContact", null, "point of contact"],
    ["email", null, "email"],
    ["email", "not an address", "email"],
  ] as const)("is false when %s is %j", (key, value, label) => {
    const c = { ...FILLED, [key]: value } as GovconCompany;
    expect(publishReady(c)).toBe(false);
    expect(missingFacts(c)).toEqual([label]);
  });

  it("does not need the optional facts (phone, SAM date, small-business codes, payment terms)", () => {
    expect(publishReady({ ...FILLED, phone: null, samActiveUntil: null, smallUnder: [], subPaymentTerms: null })).toBe(true);
  });
});

describe("the page's metadata", () => {
  it("is noindex while the facts are incomplete, and indexable once they are", () => {
    expect(governmentServicesMetadata({ ...GOVCON_COMPANY, email: null }).robots).toEqual({ index: false, follow: true });
    expect(governmentServicesMetadata(GOVCON_COMPANY).robots).toBeUndefined();
    expect(governmentServicesMetadata(FILLED).robots).toBeUndefined();
  });

  it("sets an absolute title, so the real estate brand is not appended, within the length limits", () => {
    const m = governmentServicesMetadata(FILLED);
    expect(m.title).toEqual({ absolute: GOVCON_TITLE });
    expect(GOVCON_TITLE.length).toBeLessThanOrEqual(60);
    expect(GOVCON_DESCRIPTION.length).toBeGreaterThanOrEqual(70);
    expect(GOVCON_DESCRIPTION.length).toBeLessThanOrEqual(160);
    expect(m.alternates?.canonical).toBe("/government-services");
    expect(m.openGraph?.url).toBe("/government-services");
    expect(JSON.stringify(m)).not.toMatch(/RealtyLT\b|og-realtylt/);
  });
});

describe("the JSON-LD", () => {
  it("omits every fact that is not set", () => {
    const ld = governmentServicesJsonLd({ ...GOVCON_COMPANY, email: null, phone: null }, "https://realtylt.com");
    expect(ld).not.toHaveProperty("email");
    expect(ld).not.toHaveProperty("telephone");
    expect(governmentServicesJsonLd({ ...GOVCON_COMPANY, email: null, phone: null, uei: null, cage: null }, "https://realtylt.com")).toEqual({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "REALTYLT LLC",
      url: "https://realtylt.com/government-services",
      areaServed: { "@type": "State", name: "New York" },
    });
    expect(JSON.stringify(ld)).not.toMatch(/null|undefined/);
  });

  it("carries the UEI and CAGE as identifiers once set", () => {
    const ld = governmentServicesJsonLd(FILLED, "https://realtylt.com") as Record<string, unknown>;
    expect(ld.identifier).toEqual([
      { "@type": "PropertyValue", propertyID: "UEI", value: "TESTTESTTEST" },
      { "@type": "PropertyValue", propertyID: "CAGE", value: "TEST0" },
    ]);
    expect(ld.email).toBe("test@example.com");
    expect(ld).not.toHaveProperty("address");
  });

  it("carries the shipped email, telephone, area and identifiers, and no street, ZIP or address", () => {
    const ld = governmentServicesJsonLd(GOVCON_COMPANY, "https://realtylt.com") as Record<string, unknown>;
    expect(ld.email).toBe("govcon@realtylt.com");
    expect(ld.telephone).toBe("+18454488947");
    expect(ld.areaServed).toEqual({ "@type": "State", "name": "New York" });
    expect(ld.identifier).toEqual([
      { "@type": "PropertyValue", propertyID: "UEI", value: "NNWNUATUKZN1" },
      { "@type": "PropertyValue", propertyID: "CAGE", value: "9RYT7" },
    ]);
    expect(ld).not.toHaveProperty("address");
    expect(JSON.stringify(ld)).not.toMatch(/hooker|12601|PostalAddress|streetAddress|postalCode/i);
  });
});
