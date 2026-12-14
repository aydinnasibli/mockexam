'use client';

import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import { BTN_PRIMARY, CARD, LABEL } from '@/components/ui/type-styles';

/**
 * Start rail for an exam: the "Pulsuz" card with the start button, the
 * "Daxildir" list and a one-line note on what is required.
 *
 * Every paper is free, and anyone can start one without an account. An
 * account is asked for at the end, to see the full result (see
 * `lib/infra/candidate.ts`), and the card says so before they start rather
 * than after. The signed-in check runs on the client so the page can still
 * prerender and sit on the CDN. Reading the session on the server would make
 * the whole route dynamic.
 *
 * The signed-out state is what renders on the server and what crawlers see.
 * Both states render the same rows and the same button, so nothing shifts
 * when Clerk resolves after first paint. Only the words change.
 */
const TERMS = [
  { label: 'Qiymət',    value: 'pulsuz' },
  { label: 'Cəhd',      value: 'limitsiz' },
  { label: 'Qeydiyyat', value: 'nəticə üçün', signedIn: 'tamamlanıb' },
];

/** Same class string for the button and the link, so swapping them moves nothing. */
const CTA_CLASS = `${BTN_PRIMARY} w-full`;

interface Props {
  examId: string;
  features: string[];
}

export default function StartCard({ examId, features }: Props) {
  const { isSignedIn, isLoaded } = useAuth();
  const sessionPath = `/exam-session/${encodeURIComponent(examId)}`;
  const signedIn = isLoaded && isSignedIn === true;

  return (
    <div className="flex flex-col gap-6">
      <div className={`${CARD} flex flex-col gap-5 p-6`}>
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[clamp(1.75rem,2.6vw,2.25rem)] leading-none font-bold text-ink">Pulsuz</span>
          <span className="rounded-sm bg-correct-soft px-2 py-1 text-[13px] font-semibold text-correct">Açıqdır</span>
        </div>

        {/* Label/value pairs, so a description list: each value is read
            with the term it answers, "Qiymət: pulsuz". */}
        <dl className="m-0 divide-y divide-rule border-y border-rule">
          {TERMS.map((term) => (
            <div key={term.label} className="flex items-center justify-between gap-4 py-3">
              <dt className={LABEL}>{term.label}</dt>
              <dd className="m-0 text-base font-semibold text-ink">
                {signedIn && term.signedIn ? term.signedIn : term.value}
              </dd>
            </div>
          ))}
        </dl>

        {/*
          prefetch={false}: the session route loads the paper's skeleton, which
          is wasted work for a visitor who is only reading the page.
        */}
        <Link href={sessionPath} prefetch={false} className={CTA_CLASS}>
          Sınağa başla
        </Link>

        <p className="m-0 text-sm text-ink-soft">
          {signedIn
            ? 'Bütün sınaqlar pulsuzdur. Nəticələriniz kabinetinizdə saxlanılır.'
            : 'Hesab olmadan başlayın. Sonda tam nəticəni görmək üçün pulsuz hesab yaradırsınız.'}
        </p>
      </div>

      {features.length > 0 && (
        <div className={`${CARD} overflow-hidden`}>
          <h2 className="m-0 border-b border-rule px-6 py-4 text-[17px] font-semibold text-ink">Daxildir</h2>
          {/* `role="list"`: preflight strips the list style, and Safari stops
              exposing an unstyled list as a list unless the role is explicit. */}
          <ul role="list" className="m-0 divide-y divide-rule p-0">
            {features.map((feature) => (
              <li key={feature} className="flex items-start gap-3 px-6 py-3">
                <svg className="mt-0.5 h-5 w-5 shrink-0 text-correct" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                <span className="text-base text-ink">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
