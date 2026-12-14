'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSignIn, useSignUp } from '@clerk/nextjs';
import { CodeInput, Field, FormError, GoogleMark, SubmitButton, authMessage } from './shared';
import { BTN_SECONDARY } from '@/components/ui/type-styles';

/*
 * Sign-up on Clerk's custom-flow API. The instance requires first name, last
 * name, email and password, verifies the email with a 6-digit code, and runs
 * Turnstile bot protection, which renders into `#clerk-captcha` below. That
 * element has to exist when `signUp.password()` is called, or Clerk falls
 * back to an invisible check that silently blocks false positives.
 */
type Step = 'details' | 'code' | 'complete';

/*
 * Fields the 'complete' step can fill. A Google sign-up that Clerk still
 * considers incomplete (say, the Google account has no last name) comes back
 * through /sso-callback → /sign-up → this modal, which picks it up here
 * instead of starting over. No username: it is switched off on the instance.
 */
const COMPLETABLE = new Set(['first_name', 'last_name', 'legal_accepted']);

export default function SignUpPanel({
  redirectTo, onSwitchToSignIn, onDone,
}: { redirectTo: string; onSwitchToSignIn: () => void; onDone: () => void }) {
  const { signUp, errors, fetchStatus } = useSignUp();
  const { signIn } = useSignIn();
  const router = useRouter();
  const busy = fetchStatus === 'fetching';

  // Resume an unfinished Google sign-up when its missing fields are ones we ask for.
  const resumable = signUp.status === 'missing_requirements' && !!signUp.id
    && signUp.missingFields.length > 0 && signUp.missingFields.every((f) => COMPLETABLE.has(f));
  const [step, setStep] = useState<Step>(resumable ? 'complete' : 'details');
  const [firstName, setFirstName] = useState(resumable ? signUp.firstName ?? '' : '');
  const [lastName, setLastName] = useState(resumable ? signUp.lastName ?? '' : '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // The captcha error is the one field error read at render, where it is current.
  const captchaError = errors.fields.captcha ? authMessage(errors.fields.captcha) : null;

  async function submitDetails(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const { error } = await signUp.password({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      emailAddress: email.trim(),
      password,
    });
    // One message from the returned error: the hook's `errors` is a render
    // snapshot and stale inside this handler.
    if (error) return setFormError(authMessage(error));
    const sent = await signUp.verifications.sendEmailCode();
    if (sent.error) return setFormError(authMessage(sent.error));
    setCode('');
    setStep('code');
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const { error } = await signUp.verifications.verifyEmailCode({ code });
    if (error) return setFormError(authMessage(error));
    if (signUp.status !== 'complete') return setFormError('Qeydiyyat tamamlanmadı. Yenidən cəhd edin.');
    await finalize();
  }

  async function finalize() {
    await signUp.finalize({
      navigate: ({ decorateUrl }) => {
        onDone();
        const url = decorateUrl(redirectTo);
        if (url.startsWith('http')) window.location.href = url;
        else router.push(url);
      },
    });
  }

  async function submitComplete(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const { error } = await signUp.update({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      ...(signUp.missingFields.includes('legal_accepted') ? { legalAccepted: true } : {}),
    });
    if (error) return setFormError(authMessage(error));
    if (signUp.status !== 'complete') return setFormError('Qeydiyyat tamamlanmadı. Yenidən cəhd edin.');
    await finalize();
  }

  async function google() {
    setFormError(null);
    // One button for both: Clerk transfers a sign-in for an unknown Google
    // account into a sign-up, and /sso-callback finishes either.
    const { error } = await signIn.sso({ strategy: 'oauth_google', redirectUrl: redirectTo, redirectCallbackUrl: '/sso-callback' });
    if (error) setFormError(authMessage(error));
  }

  if (step === 'complete') {
    return (
      <form onSubmit={submitComplete} className="flex flex-col gap-4">
        <p className="m-0 text-[15px] text-ink-soft">Qeydiyyatı tamamlamaq üçün adınızı və soyadınızı yazın.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ad" htmlFor="complete-first">
            <input id="complete-first" autoComplete="given-name" required value={firstName} onChange={(e) => setFirstName(e.target.value)} className="input-field" />
          </Field>
          <Field label="Soyad" htmlFor="complete-last">
            <input id="complete-last" autoComplete="family-name" required value={lastName} onChange={(e) => setLastName(e.target.value)} className="input-field" />
          </Field>
        </div>
        <FormError message={formError} />
        <SubmitButton busy={busy}>Qeydiyyatı tamamla</SubmitButton>
        <p className="m-0 text-[13px] leading-relaxed text-ink-soft">
          Davam etməklə <Link href="/legal/terms" className="underline underline-offset-2">İstifadə Şərtləri</Link> və{' '}
          <Link href="/legal/privacy" className="underline underline-offset-2">Məxfilik Siyasəti</Link> ilə razılaşırsınız.
        </p>
      </form>
    );
  }

  if (step === 'code') {
    return (
      <form onSubmit={submitCode} className="flex flex-col gap-4">
        <p className="m-0 text-[15px] text-ink-soft">
          <span className="font-semibold text-ink">{email}</span> ünvanına 6 rəqəmli kod göndərdik. Hesabı təsdiqləmək üçün yazın.
        </p>
        <Field label="Təsdiq kodu" htmlFor="signup-code"><CodeInput id="signup-code" value={code} onChange={setCode} /></Field>
        <FormError message={formError} />
        <SubmitButton busy={busy}>Təsdiqlə</SubmitButton>
        <div className="flex justify-between gap-3 text-[14px]">
          <button type="button" onClick={() => void signUp.verifications.sendEmailCode()} className="min-h-11 font-semibold text-ink underline underline-offset-4">Kodu yenidən göndər</button>
          <button type="button" onClick={() => { setStep('details'); setFormError(null); }} className="min-h-11 text-ink-soft underline underline-offset-4">E-poçtu dəyiş</button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <button type="button" onClick={google} disabled={busy} className={`${BTN_SECONDARY} w-full disabled:opacity-60`}>
        <GoogleMark /> Google ilə davam et
      </button>
      <div className="flex items-center gap-3 text-[13px] text-ink-soft" aria-hidden>
        <span className="h-px flex-1 bg-rule" /> və ya <span className="h-px flex-1 bg-rule" />
      </div>
      <form onSubmit={submitDetails} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ad" htmlFor="signup-first">
            <input id="signup-first" autoComplete="given-name" required value={firstName} onChange={(e) => setFirstName(e.target.value)} className="input-field" />
          </Field>
          <Field label="Soyad" htmlFor="signup-last">
            <input id="signup-last" autoComplete="family-name" required value={lastName} onChange={(e) => setLastName(e.target.value)} className="input-field" />
          </Field>
        </div>
        <Field label="E-poçt" htmlFor="signup-email">
          <input id="signup-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
        </Field>
        <Field label="Şifrə" htmlFor="signup-password" hint="Ən azı 8 simvol.">
          <input id="signup-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" />
        </Field>
        {/* Clerk renders its Turnstile bot check here when it needs one. */}
        <div id="clerk-captcha" />
        <FormError message={formError || captchaError} />
        <SubmitButton busy={busy}>Qeydiyyatdan keç</SubmitButton>
        <p className="m-0 text-[13px] leading-relaxed text-ink-soft">
          Qeydiyyatdan keçməklə <Link href="/legal/terms" className="underline underline-offset-2">İstifadə Şərtləri</Link> və{' '}
          <Link href="/legal/privacy" className="underline underline-offset-2">Məxfilik Siyasəti</Link> ilə razılaşırsınız.
        </p>
      </form>
      <p className="m-0 text-center text-[14px] text-ink-soft">
        Hesabınız var?{' '}
        <button type="button" onClick={onSwitchToSignIn} className="min-h-11 font-semibold text-ink underline underline-offset-4">Daxil olun</button>
      </p>
    </div>
  );
}
