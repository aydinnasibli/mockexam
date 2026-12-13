'use client';

import Link from 'next/link';
import { useAuth, SignUpButton } from '@clerk/nextjs';

/*
 * The home page's session-dependent calls to action.
 *
 * Client components because the home page is prerendered (ISR): reading the
 * session on the server would make it dynamic. The signed-out version is what
 * the prerendered HTML carries, so crawlers and first paint see the sign-up
 * offer; a signed-in visitor gets the dashboard link once Clerk resolves. Both
 * versions keep the same size, so the swap moves nothing.
 */

const PRIMARY =
  'inline-flex min-h-12 cursor-pointer items-center justify-center rounded-btn bg-primary px-8 text-[15px] font-semibold text-on-primary transition-colors duration-150 hover:bg-primary-hover';
const SECONDARY =
  'inline-flex min-h-12 items-center justify-center rounded-btn border border-ink-mute bg-surface px-8 text-[15px] font-semibold text-ink transition-colors duration-150 hover:bg-surface-2';
const ON_NAVY =
  'inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center rounded-btn bg-bg px-8 text-[15px] font-semibold text-ink transition-colors duration-150 hover:bg-surface-2';

/** Hero: sign up (or open the dashboard) plus a jump to the exam list. */
export default function HeroActions() {
  const { isLoaded, isSignedIn } = useAuth();
  const signedIn = isLoaded && isSignedIn;

  return (
    <div className="flex flex-wrap items-center gap-4 pt-1">
      {signedIn ? (
        <Link href="/dashboard" className={PRIMARY}>Kabinetə keçin</Link>
      ) : (
        <SignUpButton mode="modal">
          <button type="button" className={PRIMARY}>Pulsuz qeydiyyat</button>
        </SignUpButton>
      )}
      <a href="#sinaqlar" className={SECONDARY}>Sınaqlara baxın</a>
    </div>
  );
}

/** The closing navy band's button. */
export function ClosingAction() {
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    return <a href="#sinaqlar" className={ON_NAVY}>Sınaq seçin</a>;
  }
  return (
    <SignUpButton mode="modal">
      <button type="button" className={ON_NAVY}>Pulsuz qeydiyyat</button>
    </SignUpButton>
  );
}
