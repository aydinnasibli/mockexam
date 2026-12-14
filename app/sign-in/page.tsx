import { redirect } from 'next/navigation';

export const metadata = { robots: { index: false, follow: false } };

/*
 * Where Clerk sends a signed-out visitor who needs to sign in (configured in
 * proxy.ts and on <ClerkProvider>). There is no sign-in PAGE: this hands over
 * to the home page, where AuthModalProvider opens the sign-in modal and returns
 * the visitor to `redirect_url` afterwards.
 */
export default async function SignInRedirect({ searchParams }: { searchParams: Promise<{ redirect_url?: string }> }) {
  const { redirect_url } = await searchParams;
  const params = new URLSearchParams({ auth: 'sign-in' });
  if (redirect_url) params.set('redirect_url', redirect_url);
  redirect(`/?${params}`);
}
