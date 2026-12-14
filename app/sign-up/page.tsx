import { redirect } from 'next/navigation';

export const metadata = { robots: { index: false, follow: false } };

/*
 * Where Clerk sends a signed-out visitor who needs to sign up (configured in
 * proxy.ts and on <ClerkProvider>). There is no sign-up PAGE: this hands over
 * to the home page, where AuthModalProvider opens the sign-up modal and returns
 * the visitor to `redirect_url` afterwards.
 */
export default async function SignUpRedirect({ searchParams }: { searchParams: Promise<{ redirect_url?: string }> }) {
  const { redirect_url } = await searchParams;
  const params = new URLSearchParams({ auth: 'sign-up' });
  if (redirect_url) params.set('redirect_url', redirect_url);
  redirect(`/?${params}`);
}
