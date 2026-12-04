import { formatPhone, GOVCON_REGION, GOVCON_SERVICES, NAICS_NAMES, type GovconCompany } from "@/lib/govcon-company";
import { longDate } from "./GovernmentServices";

/** The one-page capability statement for contracting officers (GovCon plan 2026-12-03, Task 9.2). One US-Letter
 * sheet, black on white on screen and on paper, built only from lib/govcon-company.ts. It is the source of the
 * checked-in PDF (scripts/build-capability-pdf.mjs prints this route with Playwright).
 *
 * NO STREET ADDRESS, EVER (owner 2026-12-04): the sheet names the region only. No past federal performance and no
 * certification is claimed, because the company has none to claim. A fact that is not set leaves its row off. */

const MONO = "[font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace] tabular-nums";

function H({ children }: { children: string }) {
  return <h2 className="mb-[0.07in] border-b border-black pb-[0.04in] text-[8pt] font-bold uppercase tracking-[0.14em]">{children}</h2>;
}

export function CapabilityStatement({ company: c }: { company: GovconCompany }) {
  const active = c.samActiveUntil ? longDate(c.samActiveUntil) : null;
  const small = c.smallUnder.length ? `NAICS ${c.smallUnder.join(", ")}` : null;
  const poc = c.pointOfContact ? [c.pointOfContact.name, c.pointOfContact.title].filter(Boolean).join(", ") : null;
  const ids = [
    ...(c.uei ? [["UEI", c.uei]] : []),
    ...(c.cage ? [["CAGE", c.cage]] : []),
  ];
  const contact = [
    ...(poc ? [["Point of contact", poc]] : []),
    ...(c.email ? [["Email", c.email]] : []),
    ...(c.phone ? [["Phone", formatPhone(c.phone)]] : []),
    ["Region", GOVCON_REGION],
  ];

  return (
    <div data-capability-statement className="min-h-screen bg-[#17171a] px-4 py-10 print:min-h-0 print:bg-white print:p-0">
      {/* The site's own header, footer and chat are not part of the sheet, on screen or on paper. */}
      <style>{`
        header,footer,.rlt-bubble,.rlt-panel,body>a[href="#main"]{display:none!important}
        @page{size:8.5in 11in;margin:0}
        @media print{html,body{background:#fff!important}main{margin:0!important}}
      `}</style>
      <article
        aria-label="Capability statement"
        className="mx-auto box-border flex h-[11in] w-[8.5in] max-w-full flex-col overflow-hidden bg-white px-[0.7in] pb-[0.55in] pt-[0.6in] text-[10.5pt] leading-[1.5] text-black shadow-[0_30px_80px_rgba(0,0,0,0.5)] print:max-w-none print:shadow-none"
      >
        <div className="flex items-end justify-between gap-6 border-b-2 border-black pb-[0.16in]">
          <div>
            <h1 className="text-[27pt] font-bold leading-none tracking-[-0.025em]">{c.legalName}</h1>
            <p className="mt-[0.08in] text-[11pt] tracking-[-0.005em] text-[#333]">Capability statement</p>
          </div>
          {ids.length > 0 && (
            <ul className="text-right">
              {ids.map(([k, v]) => (
                <li key={k} className="text-[8pt] text-[#555]">
                  {k} <span className={`ml-1 text-[11pt] font-bold tracking-[0.05em] text-black ${MONO}`}>{v}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <section className="mt-[0.3in]">
          <H>Who we are</H>
          <p className="max-w-[6.2in]">
            {c.legalName} is a New York company registered to do business with the federal government. We bid on small
            service contracts as the prime contractor and manage each one from the first day to the last invoice.
            {active ? ` Registered in SAM.gov, active until ${active}.` : ""}
          </p>
        </section>

        <section className="mt-[0.3in]">
          <H>Core competencies</H>
          <ul className="columns-2 gap-x-[0.4in]">
            {GOVCON_SERVICES.map((s) => (
              <li key={s.name} className="break-inside-avoid py-[0.04in] pl-[0.14in] -indent-[0.14in] before:mr-[0.07in] before:content-['\2013']">
                {s.name}
              </li>
            ))}
          </ul>
          <p className="mt-[0.06in] text-[#555]">Services only. We do not supply goods.</p>
        </section>

        <section className="mt-[0.3in]">
          <H>How we work</H>
          <p className="max-w-[6.4in]">
            We are the government&rsquo;s single point of contact. We schedule the work, check it against the scope,
            report to the agency and invoice it. The work itself is performed by local subcontractors, under written
            subcontracts and under our management.
          </p>
        </section>

        {c.naics.length > 0 && (
          <section className="mt-[0.3in]">
            <H>NAICS codes on the SAM.gov registration</H>
            <ul className="columns-2 gap-x-[0.35in] text-[8.5pt] leading-[1.5]">
              {c.naics.map((n) => (
                <li key={n} className="grid grid-cols-[0.5in_minmax(0,1fr)] break-inside-avoid">
                  <span className={`font-bold ${MONO}`}>{n}</span>
                  <span className="text-[#333]">{NAICS_NAMES[n] ?? ""}</span>
                </li>
              ))}
            </ul>
            {small && <p className="mt-[0.05in] text-[8pt]">Small business under {small}.</p>}
          </section>
        )}

        <section className="mt-auto border-t-2 border-black pt-[0.14in]">
          <ul className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-[0.4in] gap-y-[0.03in]">
            {contact.map(([k, v]) => (
              <li key={k} className="grid grid-cols-[1.05in_minmax(0,1fr)] items-baseline">
                <span className="text-[8.5pt] uppercase tracking-[0.1em] text-[#555]">{k}</span>
                <span className="break-words font-bold">{v}</span>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
