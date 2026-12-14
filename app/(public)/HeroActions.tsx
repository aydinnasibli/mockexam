'use client';

import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import { useAuthModal } from '@/components/auth/AuthModal';
import { BTN_ON_NAVY as ON_NAVY, BTN_PRIMARY as PRIMARY, BTN_SECONDARY as SECONDARY } from '@/components/ui/type-styles';

/*
 * The home page's session-dependent calls to action.
 *
 * Client components because the home page is prerendered (ISR): reading the
 * session on the server would make it dynamic. The signed-out version is what
 * the prerendered HTML carries, so crawlers and first paint see the sign-up
 * offer; a signed-in visitor gets the dashboard link once Clerk resolves. Both
 * versions keep the same size, so the swap moves nothing.
 */

/** Hero: sign up (or open the dashboard) plus the way into the full catalog. */
export default function HeroActions() {
  const { openSignUp } = useAuthModal();
  const { isLoaded, isSignedIn } = useAuth();
  const signedIn = isLoaded && isSignedIn;

  return (
    <div className="flex flex-wrap items-center gap-4 pt-1">
      {signedIn ? (
        <Link href="/dashboard" className={PRIMARY}>Kabinetə keçin</Link>
      ) : (
        <button type="button" onClick={() => openSignUp()} className={PRIMARY}>Pulsuz qeydiyyat</button>
      )}
      <Link href="/exams" className={SECONDARY}>Sınaqlara baxın</Link>
    </div>
  );
}

/** The closing navy band's button. */
export function ClosingAction() {
  const { openSignUp } = useAuthModal();
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    return <a href="#sinaqlar" className={ON_NAVY}>Sınaq seçin</a>;
  }
  return (
    <button type="button" onClick={() => openSignUp()} className={ON_NAVY}>Pulsuz qeydiyyat</button>
  );
}
