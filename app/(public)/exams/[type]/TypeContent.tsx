import type { ExamTypeContent } from '@/lib/domain/exam-content';
import { Reveal } from '@/components/ui/motion';
import { CARD, H2, LABEL, SECTION } from '@/components/ui/type-styles';

/**
 * The editorial half of a type page, rendered BELOW the register.
 *
 * The register above it is the ordinary catalog — same masthead, same tab row,
 * same rows — because a visitor clicking "IELTS" wants the papers, not an
 * article. An earlier version made this an article: heading, two paragraphs,
 * papers somewhere below the fold. It read as a different site.
 *
 * So the split is by ROLE, not by page. The catalog answers "what can I buy";
 * this answers "what is this exam and how is it scored", which is the half that
 * gives the URL something to rank for. Putting it second costs nothing — search
 * engines read the whole document, and visitors who wanted the papers have
 * already found them.
 *
 * Sections render only when their data exists. That is what lets the three
 * Azerbaijani papers ship honestly today: `facts` and `scoring` are empty for
 * them (see `exam-content.ts`), so those blocks are absent rather than filled
 * with regulated numbers nobody verified.
 */
export default function TypeContent({ content }: { content: ExamTypeContent }) {
  return (
    <>
      {/* ── What this exam is, beside its format ──
          `#haqqinda` is the target of the catalog panel's "… haqqında ətraflı" link. */}
      <section id="haqqinda" className={`${SECTION} scroll-mt-20`}>
        <div className="shell grid items-start gap-10 lg:grid-cols-12 lg:gap-8">
          <Reveal className="flex flex-col gap-5 lg:col-span-7">
            {/* The page's h1, and the only one: the register's masthead above
                steps down to a `<p>` whenever this block renders (see
                `demoteHeadline` in `ExamsCatalog`), so the document is titled
                by the programme. */}
            <h1 className={H2}>{content.h1}</h1>
            {content.intro.map((para) => (
              <p key={para.slice(0, 40)} className="m-0 max-w-[65ch] text-lg leading-[1.6] text-ink-soft">
                {para}
              </p>
            ))}
          </Reveal>

          {content.facts.length > 0 && (
            <Reveal as="aside" className="lg:col-span-5">
              <div className={CARD}>
                <h2 className="m-0 border-b border-rule px-6 py-4 text-xl font-semibold text-ink">Format</h2>
                <dl className="m-0 divide-y divide-rule">
                  {content.facts.map((fact) => (
                    <div key={fact.label} className="flex items-baseline justify-between gap-6 px-6 py-3.5">
                      <dt className={`${LABEL} shrink-0`}>{fact.label}</dt>
                      <dd className="m-0 min-w-0 text-right text-base font-semibold text-ink">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* ── Scoring ── */}
      {content.scoring.length > 0 && (
        <section className={`${SECTION} bg-surface-2`}>
          <div className="shell grid items-start gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <h2 className={H2}>Bal necə hesablanır</h2>
            </Reveal>
            <Reveal className={`${CARD} flex flex-col gap-4 p-6 sm:p-8 lg:col-span-8`}>
              {content.scoring.map((para) => (
                <p key={para.slice(0, 40)} className="m-0 max-w-[65ch] text-base leading-[1.65] text-ink-soft">
                  {para}
                </p>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {/* ── FAQ, the homepage's pattern. Also emitted as FAQPage JSON-LD by the page. ── */}
      {content.faq.length > 0 && (
        <section className={SECTION}>
          <div className="shell grid items-start gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <h2 className={H2}>Tez-tez verilən suallar</h2>
            </Reveal>
            <Reveal className="border-t border-rule lg:col-span-8">
              {content.faq.map((item, i) => (
                <details key={item.q} className="group border-b border-rule" open={i === 0}>
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4">
                    <span className="text-[17px] font-semibold text-ink">{item.q}</span>
                    <svg className="h-5 w-5 shrink-0 text-ink transition-transform duration-150 group-open:rotate-180" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M5 7.5l5 5 5-5" />
                    </svg>
                  </summary>
                  <p className="m-0 max-w-[65ch] pr-8 pb-4 text-base text-ink-soft">{item.a}</p>
                </details>
              ))}
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
