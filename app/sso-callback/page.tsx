'use client';

import { AuthenticateWithRedirectCallback } from '@clerk/nextjs';

/*
 * Google sends the visitor back here when Clerk needs to finish the sign-in or
 * sign-up. Every follow-up URL is our own: /sign-in and /sign-up hand over to
 * the Testcentre modal, so no Clerk screen is ever shown.
 */
export default function SSOCallbackPage() {
  return (
    <main className="grid min-h-[60dvh] place-items-center p-8">
      <p className="m-0 text-base text-ink-soft" role="status">Daxil olunur…</p>
      <AuthenticateWithRedirectCallback
        signInUrl="/sign-in"
        signUpUrl="/sign-up"
        firstFactorUrl="/sign-in"
        secondFactorUrl="/sign-in"
        continueSignUpUrl="/sign-up"
        resetPasswordUrl="/sign-in"
        signInFallbackRedirectUrl="/dashboard"
        signUpFallbackRedirectUrl="/dashboard"
      />
    </main>
  );
}
