'use client';

import Link from 'next/link';
import { useAuth, SignInButton, SignUpButton } from '@clerk/nextjs';

/**
 * The home hero's call to action, which depends on the session.
 *
 * A client component for the reason `SignedInOnly` gives: the home page is
 * prerendered (ISR), and reading the session on the server would make it
 * dynamic. The signed-out version is what the prerendered HTML carries, so
 * crawlers and first paint see the sign-up offer; a signed-in visitor gets
 * the dashboard link once Clerk resolves. Both versions have the same two
 * rows, so the swap does not move anything below.
 */
export default function HeroActions() {
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    return (
      <div>
        <Link
          href="/dashboard"
          className="group inline-flex min-h-13 items-center gap-2.5 rounded-full bg-ink px-7 text-body font-medium text-bg transition-colors duration-150 hover:bg-ink-hover active:translate-y-px"
        >
          Kabinetə keç <span aria-hidden className="transition-transform duration-150 group-hover:translate-x-0.5">→</span>
        </Link>
        <p className="m-0 mt-4 text-sm text-ink-mute">
          Yeni sınaq lazımdır?{' '}
          <Link href="/exams" className="inline-flex min-h-11 items-center text-ink underline underline-offset-4 hover:no-underline">
            Sınaqlara baxın
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <SignUpButton mode="modal">
        <button className="inline-flex min-h-13 cursor-pointer items-center rounded-full bg-ink px-7 text-body font-medium text-bg transition-colors duration-150 hover:bg-ink-hover active:translate-y-px">
          Pulsuz qeydiyyat
        </button>
      </SignUpButton>
      <p className="m-0 mt-4 text-sm text-ink-mute">
        Hesabınız var?{' '}
        <SignInButton mode="modal">
          <button className="inline-flex min-h-11 cursor-pointer items-center text-ink underline underline-offset-4 hover:no-underline">
            Daxil olun
          </button>
        </SignInButton>
      </p>
    </div>
  );
}
