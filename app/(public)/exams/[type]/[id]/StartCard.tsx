'use client';

import Link from 'next/link';
import { useAuth, useClerk } from '@clerk/nextjs';
import { MONO_LABEL } from '@/components/ui/type-styles';

/**
 * Start rail for an exam: the ink "Pulsuz" card, the "Daxildir" ledger and a
 * one-line note on what is required.
 *
 * Every paper is free; the only requirement is an account. The signed-in
 * check runs on the client so the page can still prerender and sit on the
 * CDN. Reading the session on the server would make the whole route dynamic.
 *
 * The signed-out state is what renders on the server and what crawlers see.
 * Both states render the same rows and a CTA of identical size, so nothing
 * shifts when Clerk resolves after first paint. Only the words change.
 */
const TERMS = [
  { label: 'Qiymət',    value: 'pulsuz' },
  { label: 'Cəhd',      value: 'limitsiz' },
  { label: 'Qeydiyyat', value: 'tələb olunur', signedIn: 'tamamlanıb' },
];

/** Same class string for the button and the link, so swapping them moves nothing. */
const CTA_CLASS =
  'group flex w-full items-center justify-center gap-2.5 rounded-btn bg-bg px-6 py-3.75 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface active:translate-y-px';

interface Props {
  examId: string;
  features: string[];
}

export default function StartCard({ examId, features }: Props) {
  const { isSignedIn, isLoaded } = useAuth();
  const { redirectToSignUp } = useClerk();
  const sessionPath = `/exam-session/${encodeURIComponent(examId)}`;
  const signedIn = isLoaded && isSignedIn === true;

  return (
    <>
      <div className="overflow-hidden rounded-panel bg-primary text-bg">
        <div className="px-6.5 pt-6.5 pb-5.5">
          <div className="flex items-baseline justify-between gap-3 border-b border-bg/18 pb-5.5">
            <span className="font-mono text-display-sm leading-[0.88] font-light tracking-[-0.045em] lg:text-display-md">
              Pulsuz
            </span>
          </div>

          {/* Label/value pairs, so a description list: each value is read
              with the term it answers — "Qiymət: pulsuz". */}
          <dl className="m-0 mb-5.5">
            {TERMS.map((term, i) => (
              <div
                key={term.label}
                className={`flex items-center justify-between py-3.25 ${
                  i < TERMS.length - 1 ? 'border-b border-bg/10' : ''
                }`}
              >
                <dt className="text-sm text-bg/55">{term.label}</dt>
                <dd className="m-0 font-mono text-note text-bg">
                  {signedIn && term.signedIn ? term.signedIn : term.value}
                </dd>
              </div>
            ))}
          </dl>

          {signedIn ? (
            /*
              prefetch={false}: the session route is auth-gated and loads the
              paper's skeleton, which is wasted work for a visitor who is only
              reading the page.
            */
            <Link href={sessionPath} prefetch={false} className={CTA_CLASS}>
              Sınağa başla
              <span aria-hidden className="transition-transform duration-150 group-hover:translate-x-0.5">→</span>
            </Link>
          ) : (
            /*
              Signed-out visitors go to sign-UP, not sign-in: most of them have
              no account yet. Clerk's sign-up page links to sign-in for those
              who do, and both return straight into the exam.
            */
            <button
              type="button"
              disabled={!isLoaded}
              onClick={() => void redirectToSignUp({ redirectUrl: sessionPath })}
              className={`${CTA_CLASS} disabled:opacity-60`}
            >
              Qeydiyyatdan keç və başla
              <span aria-hidden className="transition-transform duration-150 group-hover:translate-x-0.5">→</span>
            </button>
          )}
        </div>

        <div className="border-t border-bg/12 bg-bg/5 px-6.5 pt-4 pb-5">
          <p className={`${MONO_LABEL} m-0 text-caption tracking-[0.12em] text-bg/55`}>
            {signedIn ? 'pulsuz · dərhal başla' : 'pulsuz · yalnız qeydiyyat'}
          </p>
        </div>
      </div>

      {features.length > 0 && (
        <div className="mt-6">
          {/* A heading set as the same mono caption: it titles the list for a
              screen reader's heading navigation as well as for the eye. */}
          <h2 className={`${MONO_LABEL} border-b border-ink pb-2.5 text-ink-mute`}>Daxildir</h2>
          {/* `role="list"`: preflight strips the list style, and Safari stops
              exposing an unstyled list as a list unless the role is explicit. */}
          <ul role="list">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-2.5 border-b border-rule py-2.75">
                <span className="font-mono text-xs text-correct" aria-hidden>✓</span>
                <span className="text-sm text-ink">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="m-0 mt-5 text-note leading-[1.6] text-ink-mute">
        Bütün sınaqlar pulsuzdur. Başlamaq üçün yalnız hesab yaratmaq kifayətdir.
      </p>
    </>
  );
}
