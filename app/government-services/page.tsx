import { GovernmentServices } from "@/components/govcon/GovernmentServices";
import { GOVCON_COMPANY, governmentServicesJsonLd, governmentServicesMetadata } from "@/lib/govcon-company";
import { jsonLdScript } from "@/lib/jsonld";
import { SITE } from "@/lib/site";

// REALTYLT LLC's government services page (GovCon plan 2026-12-03, Task 9.2). Title, description, canonical,
// share card and `noindex` (while publishReady() is false) all come from lib/govcon-company.ts.
export const metadata = governmentServicesMetadata(GOVCON_COMPANY);

export default function GovernmentServicesPage() {
  return (
    <>
      {/* One Organization block for REALTYLT LLC, facts that are set only. The layout's site-wide block stays. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(governmentServicesJsonLd(GOVCON_COMPANY, SITE.url)) }}
      />
      <GovernmentServices company={GOVCON_COMPANY} />
    </>
  );
}
