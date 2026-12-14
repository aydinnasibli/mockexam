'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSignIn } from '@clerk/nextjs';
import { CodeInput, Field, FormError, GoogleMark, SubmitButton, authMessage } from './shared';
import { BTN_SECONDARY } from '@/components/ui/type-styles';

/*
 * Sign-in, built on Clerk's custom-flow API so no Clerk screen ever opens.
 *
 * Steps:
 *   credentials → (code, when Clerk asks for client trust or an email second
 *   factor) → done
 *   forgot → reset (code + new password) → done
 *
 * `needs_client_trust` is Clerk's new-device check: a correct password from an
 * unrecognised browser still has to confirm an email code.
 */
type Step = 'credentials' | 'code' | 'forgot' | 'reset';

export default function SignInPanel({
  redirectTo, onSwitchToSignUp, onDone,
}: { redirectTo: string; onSwitchToSignUp: () => void; onDone: () => void }) {
  const { signIn, fetchStatus } = useSignIn();
  const router = useRouter();
  const busy = fetchStatus === 'fetching';

  const [step, setStep] = useState<Step>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  async function finish() {
    await signIn.finalize({
      navigate: ({ decorateUrl }) => {
        onDone();
        const url = decorateUrl(redirectTo);
        if (url.startsWith('http')) window.location.href = url;
        else router.push(url);
      },
    });
  }

  /** After any step: finish, ask for a code, or explain why we cannot continue. */
  async function advance() {
    if (signIn.status === 'complete') return finish();
    if (signIn.status === 'needs_client_trust' || signIn.status === 'needs_second_factor') {
      const emailFactor = signIn.supportedSecondFactors.find((f) => f.strategy === 'email_code');
      if (emailFactor) {
        const { error } = await signIn.mfa.sendEmailCode();
        if (error) return setFormError(authMessage(error));
        setCode('');
        setStep('code');
        return;
      }
      return setFormError('Bu hesab üçün əlavə təsdiq tələb olunur. Bizə yazın: info@testcentre.az');
    }
    setFormError('Daxil olmaq alınmadı. Yenidən cəhd edin.');
  }

  async function submitCredentials(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const { error } = await signIn.password({ identifier: email.trim(), password });
    // One message from the returned error. The hook's `errors` is a render
    // snapshot, stale inside this handler, so it cannot decide anything here.
    if (error) return setFormError(authMessage(error));
    await advance();
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const { error } = await signIn.mfa.verifyEmailCode({ code });
    if (error) return setFormError(authMessage(error));
    await advance();
  }

  async function google() {
    setFormError(null);
    const { error } = await signIn.sso({
      strategy: 'oauth_google',
      redirectUrl: redirectTo,
      redirectCallbackUrl: '/sso-callback',
    });
    if (error) setFormError(authMessage(error));
  }

  async function submitForgot(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const created = await signIn.create({ identifier: email.trim() });
    if (created.error) return setFormError(authMessage(created.error));
    const { error } = await signIn.resetPasswordEmailCode.sendCode();
    if (error) return setFormError(authMessage(error));
    setCode('');
    setStep('reset');
  }

  async function submitReset(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const verified = await signIn.resetPasswordEmailCode.verifyCode({ code });
    if (verified.error) return setFormError(authMessage(verified.error));
    const { error } = await signIn.resetPasswordEmailCode.submitPassword({ password: newPassword, signOutOfOtherSessions: true });
    if (error) return setFormError(authMessage(error));
    await advance();
  }

  function back() {
    void signIn.reset();
    setFormError(null);
    setStep('credentials');
  }

  if (step === 'code') {
    return (
      <form onSubmit={submitCode} className="flex flex-col gap-4">
        <p className="m-0 text-[15px] text-ink-soft">
          Bu cihazdan ilk dəfə daxil olursunuz. <span className="font-semibold text-ink">{email}</span> ünvanına
          göndərilən 6 rəqəmli kodu daxil edin.
        </p>
        <Field label="Təsdiq kodu" htmlFor="signin-code"><CodeInput id="signin-code" value={code} onChange={setCode} /></Field>
        <FormError message={formError} />
        <SubmitButton busy={busy}>Təsdiqlə</SubmitButton>
        <div className="flex justify-between gap-3 text-[14px]">
          <button type="button" onClick={() => void signIn.mfa.sendEmailCode()} className="min-h-11 font-semibold text-ink underline underline-offset-4">Kodu yenidən göndər</button>
          <button type="button" onClick={back} className="min-h-11 text-ink-soft underline underline-offset-4">Geri</button>
        </div>
      </form>
    );
  }

  if (step === 'forgot') {
    return (
      <form onSubmit={submitForgot} className="flex flex-col gap-4">
        <p className="m-0 text-[15px] text-ink-soft">E-poçtunuzu yazın, şifrəni yeniləmək üçün kod göndərək.</p>
        <Field label="E-poçt" htmlFor="forgot-email">
          <input id="forgot-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
        </Field>
        <FormError message={formError} />
        <SubmitButton busy={busy}>Kod göndər</SubmitButton>
        <button type="button" onClick={back} className="min-h-11 self-start text-[14px] text-ink-soft underline underline-offset-4">Geri</button>
      </form>
    );
  }

  if (step === 'reset') {
    return (
      <form onSubmit={submitReset} className="flex flex-col gap-4">
        <p className="m-0 text-[15px] text-ink-soft">
          <span className="font-semibold text-ink">{email}</span> ünvanına göndərilən kodu və yeni şifrəni yazın.
        </p>
        <Field label="Kod" htmlFor="reset-code"><CodeInput id="reset-code" value={code} onChange={setCode} /></Field>
        <Field label="Yeni şifrə" htmlFor="reset-password" hint="Ən azı 8 simvol.">
          <input id="reset-password" type="password" autoComplete="new-password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-field" />
        </Field>
        <FormError message={formError} />
        <SubmitButton busy={busy}>Şifrəni yenilə və daxil ol</SubmitButton>
        <button type="button" onClick={back} className="min-h-11 self-start text-[14px] text-ink-soft underline underline-offset-4">Geri</button>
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
      <form onSubmit={submitCredentials} className="flex flex-col gap-4">
        <Field label="E-poçt" htmlFor="signin-email">
          <input id="signin-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
        </Field>
        <Field label="Şifrə" htmlFor="signin-password">
          <input id="signin-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" />
        </Field>
        <button type="button" onClick={() => { setFormError(null); setStep('forgot'); }} className="-mt-1 min-h-11 self-start text-[14px] font-semibold text-ink underline underline-offset-4">
          Şifrəni unutmusunuz?
        </button>
        <FormError message={formError} />
        <SubmitButton busy={busy}>Daxil ol</SubmitButton>
      </form>
      <p className="m-0 text-center text-[14px] text-ink-soft">
        Hesabınız yoxdur?{' '}
        <button type="button" onClick={onSwitchToSignUp} className="min-h-11 font-semibold text-ink underline underline-offset-4">Qeydiyyatdan keçin</button>
      </p>
    </div>
  );
}
