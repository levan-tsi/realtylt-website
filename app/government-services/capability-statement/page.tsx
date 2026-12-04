import type { Metadata } from "next";
import { CapabilityStatement } from "@/components/govcon/CapabilityStatement";
import { GOVCON_COMPANY, GOVCON_PAGE_PATH } from "@/lib/govcon-company";

// The printable one-page capability statement. The PDF in public/downloads is printed from this route. It repeats
// the main page's facts, so it is kept out of search (noindex) and out of the sitemaps; the main page is canonical.
export const metadata: Metadata = {
  title: { absolute: "Capability statement, REALTYLT LLC" },
  description: "One-page capability statement for REALTYLT LLC.",
  alternates: { canonical: GOVCON_PAGE_PATH },
  robots: { index: false, follow: true },
};

export default function CapabilityStatementPage() {
  return <CapabilityStatement company={GOVCON_COMPANY} />;
}
