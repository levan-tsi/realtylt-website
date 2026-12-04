import type { Metadata } from "next";

/** REALTYLT LLC's capability facts for /government-services (GovCon plan 2026-12-03, Task 9.2, OD19).
 *
 * ONE source. Every fact marked OWNER-INPUT is null (or empty) until the owner gives it, and a null fact is
 * left off the page: its row is not rendered, never printed as a placeholder. `publishReady()` stays false
 * while a required fact is missing, and the page is `noindex` and absent from both site maps until it is
 * true. The CRM keeps its own copy of these facts (settings.govcon.company); the two are compared by hand
 * before any push (plan, orchestrator step 8). Never invent a value here. */

export interface GovconCompany {
  legalName: string;
  uei: string | null;
  cage: string | null;
  naics: readonly string[];
  smallUnder: readonly string[];
  /** YYYY-MM-DD */
  samActiveUntil: string | null;
  pointOfContact: { name: string; title: string | null } | null;
  email: string | null;
  phone: string | null;
  subPaymentTerms: string | null;
}

export const GOVCON_COMPANY: GovconCompany = {
  legalName: "REALTYLT LLC",
  // The next six facts are read from the SAM.gov entity record for REALTYLT LLC (printed 2026-12-02, saved as
  // exhibit I of the DIBBS package: page 1 identity, page 3 contact and NAICS codes).
  // NO STREET ADDRESS, EVER (owner 2026-12-04): SAM's physical address is his home; this site never prints it,
  // so the config has no field for one.
  uei: "NNWNUATUKZN1",
  cage: "9RYT7",
  // The codes on the SAM profile, in SAM's order, EXCEPT 531210 (offices of real estate agents and brokers, SAM's
  // primary code): this page carries no real estate content (OD18). The eight in GOVCON_SERVICES are candidates;
  // only 561710 and 561720 are on the profile.
  naics: [
    "236115", "236116", "236118", "236210", "236220", "238110", "238220", "238320", "314910", "326111",
    "326112", "326199", "541611", "561110", "561210", "561499", "561599", "561710", "561720", "561790",
  ],
  smallUnder: [], // OWNER-INPUT: the SAM entity page does not list small-business status per code (it is in Reps and Certs, not printed)
  samActiveUntil: "2027-07-15", // SAM page 1: Active Registration, expiration Jul 15, 2027
  pointOfContact: { name: "Levan Tsiklauri", title: "Owner" }, // SAM page 3: Government Business POC
  email: "govcon@realtylt.com", // the GovCon mailbox (owner 2026-12-04). SAM holds a personal Gmail address; price requests come FROM this address, so it is not used.
  phone: "+18454488947", // the GovCon number (owner 2026-12-04), stored E.164; shown as (845) 448-8947 by formatPhone(). SAM holds a personal number; not used.
  subPaymentTerms: null, // OWNER-INPUT: how and when subcontractors are paid (not held by SAM)
};

export const GOVCON_PAGE_PATH = "/government-services";
/** The printable one-page capability statement, and the PDF printed from it (scripts/build-capability-pdf.mjs). */
export const CAPABILITY_PAGE_PATH = "/government-services/capability-statement";
export const CAPABILITY_PDF_PATH = "/downloads/REALTYLT-LLC-capability-statement.pdf";

/** The kinds of service contract REALTYLT LLC pursues, in plain words (the ranking in
 * govcon/NAICS-RESEARCH.md, section 3). Services, never supplies. `naics` is the candidate code; the page
 * prints it beside the name only when the owner has confirmed it is on his SAM profile (GOVCON_COMPANY.naics). */
export const GOVCON_SERVICES: readonly { name: string; naics: string }[] = [
  { name: "Janitorial and window cleaning", naics: "561720" },
  { name: "Landscaping, grounds care and snow removal", naics: "561730" },
  { name: "Pest control", naics: "561710" },
  { name: "Waste and recycling collection", naics: "562111" },
  { name: "Equipment repair, including generators and fire systems", naics: "811310" },
  { name: "Document shredding", naics: "561990" },
  { name: "Court reporting and transcription", naics: "561492" },
  { name: "Training courses", naics: "611430" },
];

/** The registration's codes that are for the services we contract (the page shows these first, the rest collapsed;
 * the capability statement shows only these). One split, used by both. */
export function serviceNaics(c: GovconCompany = GOVCON_COMPANY): string[] {
  return c.naics.filter((n) => GOVCON_SERVICES.some((s) => s.naics === n));
}

/** NAICS titles for the capability statement, in plain words. A code with no entry prints alone. */
export const NAICS_NAMES: Readonly<Record<string, string>> = {
  "561720": "Janitorial services",
  "561730": "Landscaping services",
  "561710": "Exterminating and pest control services",
  "562111": "Solid waste collection",
  "811310": "Commercial and industrial machinery repair and maintenance",
  "561990": "All other support services",
  "561492": "Court reporting and stenotype services",
  "611430": "Professional and management development training",
  "561790": "Other services to buildings and dwellings",
  // The remaining codes on the SAM profile, titled as SAM prints them.
  "236115": "New single-family housing construction (except for-sale builders)",
  "236116": "New multifamily housing construction (except for-sale builders)",
  "236118": "Residential remodelers",
  "236210": "Industrial building construction",
  "236220": "Commercial and institutional building construction",
  "238110": "Poured concrete foundation and structure contractors",
  "238220": "Plumbing, heating, and air-conditioning contractors",
  "238320": "Painting and wall covering contractors",
  "314910": "Textile bag and canvas mills",
  "326111": "Plastics bag and pouch manufacturing",
  "326112": "Plastics packaging film and sheet (including laminated) manufacturing",
  "326199": "All other plastics product manufacturing",
  "541611": "Administrative management and general management consulting services",
  "561110": "Office administrative services",
  "561210": "Facilities support services",
  "561499": "All other business support services",
  "561599": "All other travel arrangement and reservation services",
};

/** "+18454488947" -> "(845) 448-8947". Anything that is not a plain US number is returned as it was stored. */
export function formatPhone(p: string): string {
  const m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(p);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : p;
}

/** Where the work is done. A region only, never a street (owner 2026-12-04). */
export const GOVCON_REGION = "Hudson Valley, New York";

const set = (s: string | null | undefined): s is string => typeof s === "string" && s.trim().length > 0;

/** The required facts that are missing (or malformed), in plain words. Empty = ready. */
export function missingFacts(c: GovconCompany = GOVCON_COMPANY): string[] {
  const missing: string[] = [];
  if (!set(c.uei) || !/^[A-Z0-9]{12}$/.test(c.uei)) missing.push("UEI");
  if (!set(c.cage) || !/^[A-Z0-9]{5}$/.test(c.cage)) missing.push("CAGE code");
  if (c.naics.length === 0 || c.naics.some((n) => !/^\d{6}$/.test(n))) missing.push("NAICS codes");
  if (!c.pointOfContact || !set(c.pointOfContact.name)) missing.push("point of contact");
  if (!set(c.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) missing.push("email");
  return missing;
}

/** True only when every required fact is set. The orchestrator never pushes the page while this is false. */
export function publishReady(c: GovconCompany = GOVCON_COMPANY): boolean {
  return missingFacts(c).length === 0;
}

export const GOVCON_TITLE = "Government services from REALTYLT LLC";
export const GOVCON_DESCRIPTION =
  "REALTYLT LLC takes on federal service contracts as the prime contractor and buys the work from local New York businesses.";

/** The page's metadata. The title is ABSOLUTE: the root template would append " | RealtyLT", the brand of the
 * real estate site, and this page is REALTYLT LLC's and kept separate from it (plan U9, OD18). The share card is
 * the route's own opengraph-image; the layout's card and site name would carry the real estate brand. */
export function governmentServicesMetadata(c: GovconCompany = GOVCON_COMPANY): Metadata {
  return {
    title: { absolute: GOVCON_TITLE },
    description: GOVCON_DESCRIPTION,
    alternates: { canonical: GOVCON_PAGE_PATH },
    // An unfinished page can never be indexed.
    ...(publishReady(c) ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title: GOVCON_TITLE,
      description: GOVCON_DESCRIPTION,
      url: GOVCON_PAGE_PATH,
      siteName: c.legalName,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: GOVCON_TITLE,
      description: GOVCON_DESCRIPTION,
    },
  };
}

/** One schema.org Organization block, built only from facts that are set. */
export function governmentServicesJsonLd(c: GovconCompany = GOVCON_COMPANY, siteUrl: string) {
  const identifier = [
    ...(set(c.uei) ? [{ "@type": "PropertyValue", propertyID: "UEI", value: c.uei }] : []),
    ...(set(c.cage) ? [{ "@type": "PropertyValue", propertyID: "CAGE", value: c.cage }] : []),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: c.legalName,
    url: `${siteUrl}${GOVCON_PAGE_PATH}`,
    ...(set(c.email) ? { email: c.email } : {}),
    ...(set(c.phone) ? { telephone: c.phone } : {}),
    areaServed: { "@type": "State", name: "New York" },
    ...(identifier.length ? { identifier } : {}),
  };
}
