import { formatPhone, GOVCON_REGION, GOVCON_SERVICES, NAICS_NAMES, serviceNaics, type GovconCompany } from "@/lib/govcon-company";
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
  const codes = serviceNaics(c);
  const strip = [
    ...(c.uei ? [["UEI", c.uei, true]] : []),
    ...(c.cage ? [["CAGE code", c.cage, true]] : []),
    ...(active ? [["SAM.gov registration", `Active until ${active}`, false]] : []),
  ] as [string, string, boolean][];
  const contact = [
    ...(poc ? [["Point of contact", poc]] : []),
    ...(c.email ? [["Email", c.email]] : []),
    ...(c.phone ? [["Phone", formatPhone(c.phone)]] : []),
    ["Region", GOVCON_REGION],
  ];

  return (
    <div data-capability-statement className="min-h-screen bg-sheet-desk px-4 py-10 print:min-h-0 print:bg-white print:p-0">
      {/* The site's own header, footer and chat are not part of the sheet, on screen or on paper. */}
      <style>{`
        header,footer,.rlt-bubble,.rlt-panel,body>a[href="#main"]{display:none!important}
        [data-asof]:empty{display:none}
        @page{size:8.5in 11in;margin:0}
        @media print{html,body{background:#fff!important}main{margin:0!important}}
      `}</style>
      <article
        aria-label="Capability statement"
        className="mx-auto box-border flex h-[11in] w-[8.5in] max-w-full flex-col overflow-hidden bg-white px-[0.7in] pb-[0.55in] pt-[0.6in] text-[10.5pt] leading-[1.5] text-black shadow-lift print:max-w-none print:shadow-none"
      >
        <div className="border-b-2 border-black pb-[0.18in]">
          <h1 className="text-[30pt] font-bold leading-none tracking-[-0.025em]">{c.legalName}</h1>
          <p className="mt-[0.09in] text-[11.5pt] tracking-[-0.005em] text-sheet-ink-soft">Capability statement</p>
        </div>

        {strip.length > 0 && (
          <ul className="mt-[0.28in] grid grid-cols-[1fr_1fr_1.5fr] border-y border-black">
            {strip.map(([k, v, mono], i) => (
              <li key={k} className={`py-[0.12in] ${i > 0 ? "border-l border-sheet-line pl-[0.2in]" : ""}`}>
                <span className="block text-[7.5pt] uppercase tracking-[0.12em] text-sheet-stone">{k}</span>
                <span className={`mt-[0.03in] block font-bold ${mono ? `text-[13pt] tracking-[0.05em] ${MONO}` : "text-[11pt]"}`}>{v}</span>
              </li>
            ))}
          </ul>
        )}

        <section className="mt-[0.34in]">
          <H>Who we are</H>
          <p className="max-w-[6.2in]">
            {c.legalName} is a New York company registered to do business with the federal government. We bid on small
            service contracts as the prime contractor and manage each one from the first day to the last invoice.
          </p>
        </section>

        <section className="mt-[0.34in]">
          <H>Core competencies</H>
          <ul className="columns-2 gap-x-[0.4in]">
            {GOVCON_SERVICES.map((s) => (
              <li key={s.name} className="break-inside-avoid py-[0.04in] pl-[0.14in] -indent-[0.14in] before:mr-[0.07in] before:content-['\2013']">
                {s.name}
              </li>
            ))}
          </ul>
          <p className="mt-[0.08in] text-sheet-stone">Services only. We do not supply goods.</p>
        </section>

        <section className="mt-[0.34in]">
          <H>How we work</H>
          <p className="max-w-[6.4in]">
            We are the government&rsquo;s single point of contact. We schedule the work, check it against the scope,
            report to the agency and invoice it. The work itself is performed by local subcontractors, under written
            subcontracts and under our management.
          </p>
        </section>

        {codes.length > 0 && (
          <section className="mt-[0.34in]">
            <H>Service NAICS codes on the SAM.gov registration</H>
            <ul>
              {codes.map((n) => (
                <li key={n} className="grid grid-cols-[0.8in_minmax(0,1fr)] border-b border-sheet-hair py-[0.05in] last:border-b-0">
                  <span className={`font-bold ${MONO}`}>{n}</span>
                  <span>{NAICS_NAMES[n] ?? ""}</span>
                </li>
              ))}
            </ul>
            {small && <p className="mt-[0.05in] text-[8.5pt]">Small business under {small}.</p>}
          </section>
        )}

        <section className="mt-auto border-t-2 border-black pt-[0.16in]">
          <ul className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-[0.4in] gap-y-[0.04in]">
            {contact.map(([k, v]) => (
              <li key={k} className="grid grid-cols-[1.05in_minmax(0,1fr)] items-baseline">
                <span className="text-[8.5pt] uppercase tracking-[0.1em] text-sheet-stone">{k}</span>
                <span className="break-words font-bold">{v}</span>
              </li>
            ))}
          </ul>
          {/* Filled in by scripts/build-capability-pdf.mjs when it prints the sheet, so a reader of the PDF knows its age. */}
          <p data-asof className="mt-[0.14in] text-[8pt] text-sheet-stone" />
        </section>
      </article>
    </div>
  );
}
