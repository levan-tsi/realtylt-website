import type { Metadata } from "next";

/** REALTYLT LLC's capability facts for /government-services (GovCon plan 2026-12-03, Task 9.2, OD19).
 *
 * ONE source. Every fact marked OWNER-INPUT is null (or empty) until the owner gives it, and a null fact is
 * left off the page: its row is not rendered, never printed as a placeholder. `publishReady()` stays false
 * while a required fact is missing, and the page is `noindex` and absent from both site maps until it is
 * true. The CRM keeps its own copy of these facts (settings.govcon.company); the two are compared by hand
 * before any push (plan, orchestrator step 8). Never invent a value here. */

export interface GovconAddress {
  street: string;
  locality: string;
  region: string;
  postalCode: string;
}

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
  address: GovconAddress | null;
  subPaymentTerms: string | null;
}

export const GOVCON_COMPANY: GovconCompany = {
  legalName: "REALTYLT LLC",
  uei: null, // OWNER-INPUT: 12 characters, from SAM.gov
  cage: null, // OWNER-INPUT: 5 characters, from SAM.gov
  naics: [], // OWNER-INPUT: only the codes on his SAM profile (the eight in GOVCON_SERVICES are candidates, not facts)
  smallUnder: [], // OWNER-INPUT: codes under which REALTYLT LLC represents itself small in SAM
  samActiveUntil: null, // OWNER-INPUT: YYYY-MM-DD (the design says 2027-07-15; confirm on SAM.gov before use)
  pointOfContact: null, // OWNER-INPUT: { name, title }
  email: null, // OWNER-INPUT: "govcon@realtylt.com" once the mailbox exists and receives
  phone: null, // OWNER-INPUT: the GovCon number, once bought (Phase 6)
  // OWNER-INPUT: REALTYLT LLC's postal address. The plan's candidate is the site's own address
  // (1097 Route 55 Suite 9, Lagrangeville, NY 12540); left null until he confirms it is the LLC's and it
  // matches the CRM's GovCon postal_address, because a capability statement with a wrong address is worse
  // than one without.
  address: null,
  subPaymentTerms: null, // OWNER-INPUT: how and when subcontractors are paid
};

export const GOVCON_PAGE_PATH = "/government-services";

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
};

const set = (s: string | null | undefined): s is string => typeof s === "string" && s.trim().length > 0;

/** The required facts that are missing (or malformed), in plain words. Empty = ready. */
export function missingFacts(c: GovconCompany = GOVCON_COMPANY): string[] {
  const missing: string[] = [];
  if (!set(c.uei) || !/^[A-Z0-9]{12}$/.test(c.uei)) missing.push("UEI");
  if (!set(c.cage) || !/^[A-Z0-9]{5}$/.test(c.cage)) missing.push("CAGE code");
  if (c.naics.length === 0 || c.naics.some((n) => !/^\d{6}$/.test(n))) missing.push("NAICS codes");
  if (!c.pointOfContact || !set(c.pointOfContact.name)) missing.push("point of contact");
  if (!set(c.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) missing.push("email");
  if (!c.address || ![c.address.street, c.address.locality, c.address.region, c.address.postalCode].every(set)) {
    missing.push("postal address");
  }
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
    ...(c.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: c.address.street,
            addressLocality: c.address.locality,
            addressRegion: c.address.region,
            postalCode: c.address.postalCode,
            addressCountry: "US",
          },
        }
      : {}),
    ...(identifier.length ? { identifier } : {}),
  };
}
