import type { ReactNode } from "react";
import { CAPABILITY_PAGE_PATH, CAPABILITY_PDF_PATH, formatPhone, GOVCON_SERVICES, NAICS_NAMES, type GovconCompany } from "@/lib/govcon-company";
import { CopyValue } from "./CopyValue";

/** /government-services, REALTYLT LLC's page for its federal service contracts (GovCon plan 2026-12-03,
 * Task 9.2). A server component with no client code, so every word is in the HTML with scripting off.
 *
 * Who reads it: first, a local business that got our request for a price and wants to know whether it is
 * real; second, a contracting officer looking for a capability statement. So the page answers the first
 * reader's doubts in the order they come, then sets the facts out as a document.
 *
 * Kept apart from the real estate site (OD18): no listing, lead form, real estate call to action or chat
 * here; contact is a mailto only. Every capability fact comes from lib/govcon-company.ts, and a fact that is
 * not set is left out, its row and all. */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2027-07-15" -> "July 15, 2027", without a clock or a time zone. */
export function longDate(iso: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m || Number(m[2]) < 1 || Number(m[2]) > 12) return null;
  return `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`;
}

/** Identifiers (UEI, CAGE, NAICS) are set like the numbers on a form: fixed-width, tabular. */
const MONO = "[font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace] tabular-nums tracking-[0.04em]";

/** Underlined text link in the page's one accent (the moon, at night). 44px tall where it stands alone. */
const LINK =
  "py-2 underline decoration-line-strong decoration-1 underline-offset-[5px] transition-colors hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 border-t border-line">
      <div className="mx-auto grid max-w-[1250px] gap-10 px-4 py-16 md:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:px-8">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id={`${id}-heading`} className="t-h3 max-w-md text-ink">
            {title}
          </h2>
          {intro && <div className="mt-4 max-w-md leading-relaxed text-stone">{intro}</div>}
        </div>
        <div className="min-w-0 max-w-[40rem]">{children}</div>
      </div>
    </section>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-line pt-8 first:border-t-0 first:pt-0">
      <h3 className="t-title text-ink">{title}</h3>
      <div className="mt-3 space-y-3 leading-relaxed text-ink-soft">{children}</div>
    </div>
  );
}

/** A real sequence: numbered, joined by one hairline. */
function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol>
      {items.map((step, i) => (
        <li
          key={i}
          className="relative pb-7 pl-12 leading-relaxed text-ink-soft last:pb-0 before:absolute before:bottom-1 before:left-[15px] before:top-10 before:w-px before:bg-line last:before:hidden"
        >
          <span
            aria-hidden
            className={`absolute left-0 top-0 grid h-8 w-8 place-items-center rounded-full border border-line-strong bg-paper text-sm text-ink ${MONO}`}
          >
            {i + 1}
          </span>
          <span className="block pt-1">{step}</span>
        </li>
      ))}
    </ol>
  );
}

export function GovernmentServices({ company: c }: { company: GovconCompany }) {
  const confirmed = new Set(c.naics);
  const active = c.samActiveUntil ? longDate(c.samActiveUntil) : null;
  const mail = c.email ? (
    <a href={`mailto:${c.email}`} className={`${LINK} break-words text-ink`}>
      {c.email}
    </a>
  ) : null;
  const mailDark = c.email ? (
    <a
      href={`mailto:${c.email}`}
      className="break-words py-2 underline decoration-white/40 decoration-1 underline-offset-[5px] transition-colors hover:decoration-moon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moon"
    >
      {c.email}
    </a>
  ) : null;

  // The codes we contract under come first; the rest of the SAM profile sits one click down.
  const serviceCodes = c.naics.filter((n) => GOVCON_SERVICES.some((s) => s.naics === n));
  const otherCodes = c.naics.filter((n) => !serviceCodes.includes(n));

  const codeRow = (n: string) => (
    <li key={n} className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-3 py-1">
      <span className={`text-moon ${MONO}`}>{n}</span>
      <span className="text-haze">{NAICS_NAMES[n] ?? ""}</span>
    </li>
  );

  const glance = [
    ...(c.uei ? [{ label: "UEI", value: c.uei }] : []),
    ...(c.cage ? [{ label: "CAGE", value: c.cage }] : []),
    ...(active ? [{ label: "SAM.gov registration active until", value: active, plain: true }] : []),
  ];

  const lightLink =
    "break-all py-2 text-lg underline decoration-line-strong decoration-1 underline-offset-[5px] transition-colors hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
  const contactRows: { label: string; value: ReactNode; copy?: string }[] = [
    ...(c.email
      ? [{ label: "Email", copy: c.email, value: <a href={`mailto:${c.email}`} className={lightLink}>{c.email}</a> }]
      : []),
    ...(c.phone
      ? [{ label: "Phone", copy: formatPhone(c.phone), value: <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className={`${lightLink} ${MONO}`}>{formatPhone(c.phone)}</a> }]
      : []),
    ...(c.uei ? [{ label: "UEI", copy: c.uei, value: <span className={`text-lg ${MONO}`}>{c.uei}</span> }] : []),
    ...(c.cage ? [{ label: "CAGE code", copy: c.cage, value: <span className={`text-lg ${MONO}`}>{c.cage}</span> }] : []),
    ...(active ? [{ label: "SAM.gov", value: <span>Registered in SAM.gov, active until {active}</span> }] : []),
  ];

  const downloadBtn = (dark: boolean) => (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <a
        href={CAPABILITY_PDF_PATH}
        download
        className={`inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border px-5 py-3 text-center text-base font-semibold sm:w-auto transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
          dark
            ? "border-moon bg-moon text-night hover:bg-white focus-visible:outline-moon"
            : "border-ink bg-ink text-paper hover:bg-ink-soft focus-visible:outline-ink"
        }`}
      >
        Download capability statement (PDF)
      </a>
      <a
        href={CAPABILITY_PAGE_PATH}
        className={`${dark ? "text-haze hover:text-moon focus-visible:outline-moon" : "text-stone hover:text-ink focus-visible:outline-ink"} py-2 text-sm underline underline-offset-[5px] focus-visible:outline-2 focus-visible:outline-offset-2`}
      >
        View the printable page
      </a>
    </div>
  );

  const facts: { label: string; value: ReactNode }[] = [
    { label: "Legal name", value: c.legalName },
    ...(c.uei
      ? [
          {
            label: "UEI",
            value: (
              <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className={`text-xl ${MONO}`}>{c.uei}</span>
                <CopyValue value={c.uei} label="UEI" />
              </span>
            ),
          },
        ]
      : []),
    ...(c.cage
      ? [
          {
            label: "CAGE code",
            value: (
              <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className={`text-xl ${MONO}`}>{c.cage}</span>
                <CopyValue value={c.cage} label="CAGE code" />
              </span>
            ),
          },
        ]
      : []),
    ...(c.naics.length
      ? [
          {
            label: "NAICS codes",
            value: (
              <div>
                {serviceCodes.length > 0 && (
                  <>
                    <p className="text-sm text-haze">Codes for the services we contract</p>
                    <ul className="mt-2">{serviceCodes.map((n) => <li key={n} className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-3 py-1"><span className={MONO}>{n}</span><span>{NAICS_NAMES[n] ?? ""}</span></li>)}</ul>
                  </>
                )}
                {otherCodes.length > 0 && (
                  <details className="group mt-4 border-t border-white/10 pt-3">
                    <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-3 text-haze transition-colors hover:text-moon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moon [&::-webkit-details-marker]:hidden">
                      <span aria-hidden className="grid h-5 w-5 place-items-center text-lg leading-none transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none">
                        +
                      </span>
                      {serviceCodes.length > 0 ? "Other codes on the registration" : "All codes on the registration"} ({otherCodes.length})
                    </summary>
                    <ul className="mt-2 text-sm md:columns-2 md:gap-x-8 [&>li]:break-inside-avoid">{otherCodes.map(codeRow)}</ul>
                  </details>
                )}
              </div>
            ),
          },
        ]
      : []),
    ...(c.smallUnder.length
      ? [{ label: "Small business under", value: `NAICS ${c.smallUnder.join(", ")}` }]
      : []),
    ...(active ? [{ label: "Registered in SAM.gov", value: `Active until ${active}` }] : []),
    ...(c.pointOfContact
      ? [{ label: "Point of contact", value: [c.pointOfContact.name, c.pointOfContact.title].filter(Boolean).join(", ") }]
      : []),
    ...(mailDark ? [{ label: "Email", value: mailDark }] : []),
    ...(c.phone
      ? [
          {
            label: "Phone",
            value: (
              <a
                href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}
                className="py-2 underline decoration-white/40 decoration-1 underline-offset-[5px] transition-colors hover:decoration-moon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moon"
              >
                {formatPhone(c.phone)}
              </a>
            ),
          },
        ]
      : []),
  ];

  return (
    // Body copy never leaves one word alone on its last line.
    <div className="[&_li]:[text-wrap:pretty] [&_p]:[text-wrap:pretty]">
      {/* The real estate chat assistant never shows on this page. public/rlt-chat.js returns early when the
          page loads here; this covers a visitor who arrived from another page of the site, where the
          widget had already started. Removed with the page when the visitor leaves. */}
      <style>{".rlt-bubble,.rlt-panel{display:none!important}"}</style>

      <header className="mx-auto grid max-w-[1250px] gap-12 px-4 pb-16 pt-16 md:pb-24 md:pt-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-20 lg:px-8">
        <div>
          <h1 className="t-h1 max-w-[14ch] text-ink">Government services from REALTYLT LLC</h1>
          <p className="t-lead mt-8 max-w-[36rem] text-ink-soft">
            REALTYLT LLC is a New York company registered to do business with the federal government. We bid on
            small service contracts as the prime contractor and manage them from the first day to the last
            invoice.
          </p>
          {glance.length > 0 && (
            <ul aria-label="Registration at a glance" className="mt-10 flex max-w-[36rem] flex-wrap gap-x-10 gap-y-5 border-t border-line pt-6">
              {glance.map((g) => (
                <li key={g.label}>
                  <span className="block text-sm text-stone">{g.label}</span>
                  <span className={`mt-1 block text-ink ${"plain" in g ? "" : `text-lg ${MONO}`}`}>{g.value}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="On this page" className="rounded-2xl border border-line bg-mist p-6 md:p-8">
          <p className="t-title text-ink">Did we ask you for a price?</p>
          <p className="mt-2 leading-relaxed text-stone">
            You are in the right place. Start here, or go straight to the part you need.
          </p>
          <ul className="mt-5 border-t border-line">
            {[
              ["#price", "What we ask for and what happens next"],
              ["#verify", "How to check who we are"],
              ["#capability", "Capability statement, for contracting officers"],
            ].map(([href, label]) => (
              <li key={href} className="border-b border-line">
                <a
                  href={href}
                  className="flex min-h-[48px] items-center py-2 text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <Section
        id="price"
        title="If we asked you for a price"
        intro={<p>Most people reach this page from our email or after a call. This is what that request is, and what it is not.</p>}
      >
        <div className="space-y-10">
          <Block title="Why you heard from us">
            <p>
              A federal agency has published a notice for a service your business offers, in or near your area. We
              found your business through public business directories and asked whether you would price the work.
            </p>
          </Block>

          <Block title="What we ask for">
            <p>
              We email you the scope, the place, the dates and the deadline, and ask for your price in writing, by
              email. Sending a price costs nothing and commits you to nothing. A phone call never commits anyone.
            </p>
          </Block>

          <Block title="What happens next">
            <div className="pt-2">
              <Steps
                items={[
                  "You reply by email with your written price, and any questions you have about the scope.",
                  "We compare the written prices we receive and submit our own bid to the agency.",
                  "If the agency awards us the contract with your price, we sign a written subcontract with you before any work starts.",
                  "You do the work. We manage the contract: we schedule, check the work against the scope, report to the agency and invoice it.",
                ]}
              />
            </div>
            <p className="pt-2 text-stone">
              Not every bid wins, and we may not choose your price. We never show your price to another business.
            </p>
          </Block>

          <Block title="How you are paid">
            <p>{c.subPaymentTerms ?? "Payment terms are written into each subcontract before any work starts."}</p>
          </Block>

          <div className="rounded-2xl border border-line-strong bg-mist p-6 md:p-7">
            <h3 className="t-title text-ink">What we never ask for</h3>
            <p className="mt-3 leading-relaxed text-ink-soft">
              We never ask you for money, a fee, or your bank details to receive a request or to send us a price.
              If someone using our name asks you to pay anything, do not pay. Write to us instead.
            </p>
          </div>

          <Block title="How to stop hearing from us">
            <p>Reply &ldquo;unsubscribe&rdquo; to any of our emails, or use the unsubscribe link at the bottom of it, and we stop.</p>
          </Block>
        </div>
      </Section>

      <Section
        id="prime"
        title="What we do as the prime"
        intro={
          <p>
            We are the government&rsquo;s single point of contact. We schedule the work, check it against the
            scope, report, and invoice. The work itself is done by a local business we hire for that contract.
          </p>
        }
      >
        <h3 className="t-title text-ink">The services we contract for</h3>
        <p className="mt-3 leading-relaxed text-stone">Services only. We do not supply goods.</p>
        <ul className="mt-6 border-t border-line">
          {GOVCON_SERVICES.map((s) => (
            <li key={s.name} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line py-4 text-ink-soft">
              <span>{s.name}</span>
              {confirmed.has(s.naics) && <span className={`text-sm text-stone ${MONO}`}>NAICS {s.naics}</span>}
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="verify"
        title="How to check who we are"
        intro={<p>You should not have to take our word for it. Our registration is listed in SAM.gov&rsquo;s public search.</p>}
      >
        <Steps
          items={[
            <>
              Open{" "}
              <a href="https://sam.gov/search/?index=ei" target="_blank" rel="noopener noreferrer" className={`${LINK} text-ink`}>
                SAM.gov<span className="sr-only"> (opens in a new tab)</span>
              </a>
              , the official U.S. government website where businesses register to compete for federal contracts.
            </>,
            <>
              Search for {c.legalName}
              {c.uei ? <>, or for our UEI, <span className={`text-ink ${MONO}`}>{c.uei}</span></> : null}.
            </>,
            <>Check that the name matches what we sent you.</>,
          ]}
        />
        {mail && <p className="mt-8 leading-relaxed text-ink-soft">Our requests for a price come from {mail}.</p>}
      </Section>

      <section id="capability" aria-labelledby="capability-heading" className="scroll-mt-24 border-t border-line">
        <div className="mx-auto max-w-[1250px] px-4 py-16 md:py-24 lg:px-8">
          <div className="mx-auto max-w-[56rem] overflow-hidden rounded-3xl border border-white/10 bg-night-raise text-moon shadow-edge">
            <div className="border-b border-white/10 px-6 py-7 md:px-10 md:py-9">
              <p className="t-eyebrow text-haze">For contracting officers</p>
              <h2 id="capability-heading" className="t-h3 mt-2 text-moon">
                Capability statement
              </h2>
              <p className="mt-3 max-w-[34rem] leading-relaxed text-haze [text-wrap:pretty]">
                Prime contractor for federal service contracts. The work is performed by local subcontractors under
                our management.
              </p>
              <div className="mt-6">{downloadBtn(true)}</div>
            </div>
            <dl className="px-6 md:px-10">
              {facts.map((f) => (
                <div
                  key={f.label}
                  className="grid gap-1 border-b border-white/10 py-5 last:border-b-0 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-8 md:py-6"
                >
                  <dt className="text-sm text-haze sm:pt-1">{f.label}</dt>
                  <dd className="min-w-0 break-words text-moon">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <Section id="questions" title="Questions businesses ask us">
        <div className="border-t border-line">
          {FAQ.map((f, i) => (
            <details key={f.q} data-faq open={i === 0} className="group border-b border-line">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-ink transition-colors hover:text-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
                <h3 className="text-lg font-semibold leading-snug [text-wrap:pretty]">{f.q}</h3>
                <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center text-2xl font-light leading-none text-stone transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none">
                  +
                </span>
              </summary>
              <p className="max-w-[38rem] pb-6 leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-24 border-t border-line">
        <div className="mx-auto grid max-w-[1250px] gap-10 px-4 py-16 md:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:px-8">
          <div>
            <p className="t-eyebrow text-stone">For contracting officers</p>
            <h2 id="contact-heading" className="t-h2 mt-3 max-w-[14ch] text-ink [text-wrap:balance]">
              Contracting officers: write or call.
            </h2>
            <p className="t-lead mt-6 max-w-[30rem] text-ink-soft">
              {c.email ? <>Email is the fastest way to reach us. You can also reply to the email we sent you.</> : <>Reply to the email we sent you, and it reaches us.</>}
            </p>
          </div>
          {contactRows.length > 0 && (
            <ul aria-label="Contact and registration" className="min-w-0 max-w-[40rem] overflow-hidden rounded-3xl border border-line-strong bg-mist lg:self-start">
              {contactRows.map((r) => (
                <li key={r.label} className="grid gap-1 border-b border-line px-6 py-5 last:border-b-0 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:items-center sm:gap-6 md:px-8">
                  <span className="text-sm text-stone">{r.label}</span>
                  <span className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 text-ink">
                    {r.value}
                    {r.copy && <CopyValue value={r.copy} label={r.label} tone="light" />}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="lg:col-span-2">{downloadBtn(false)}</div>
          <p className="max-w-[40rem] border-t border-line pt-6 text-sm leading-relaxed text-stone lg:col-span-2">
            Government services are provided by REALTYLT LLC and are separate from the real estate services on the
            rest of this site.
          </p>
        </div>
      </section>
    </div>
  );
}

/** Real answers to the doubts a business has after our email. Six at most. */
export const FAQ: readonly { q: string; a: string }[] = [
  {
    q: "Is this a real contract?",
    a: "Yes. Every request is for work in a notice a federal agency has published. Federal agencies publish most contract opportunities on SAM.gov. Our request gives you the scope, the place and the dates you need to price the work. The agency and the notice are named in the written subcontract, before any work starts.",
  },
  {
    q: "Does sending a price commit me to anything?",
    a: "No. A price is not a contract. Nothing is agreed until we both sign a written subcontract, and that only happens if the agency awards the contract to us.",
  },
  {
    q: "Does it cost anything?",
    a: "No. There is no fee to receive a request, to send a price, or to be considered.",
  },
  {
    q: "Do I need to register with the government?",
    a: "Not to send us a price. SAM.gov registration is for businesses that apply for federal awards directly, and REALTYLT LLC is the one that applies. If a contract needs something from you, such as a licence or proof of insurance, we tell you before you price it.",
  },
  {
    q: "Will you share my price?",
    a: "No. Your price is used only to build our bid. We never show it to another business.",
  },
  {
    q: "Why don't you do the work yourselves?",
    a: "On these contracts our job is management: one point of contact for the agency, the schedule, the quality checks and the paperwork. The work is done best by a local business that already does it every day.",
  },
];
