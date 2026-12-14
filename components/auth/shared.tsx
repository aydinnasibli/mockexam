'use client';

import type { ReactNode } from 'react';
import { BTN_PRIMARY } from '@/components/ui/type-styles';

/*
 * Pieces shared by the sign-in and sign-up modals and the account settings
 * forms. Everything a student reads is Azerbaijani: Clerk's own messages are
 * English, so known error codes are translated here and anything unknown
 * falls back to a generic sentence rather than leaking English mid-form.
 */

const MESSAGES: Record<string, string> = {
  form_identifier_not_found: 'Bu e-poçtla hesab tapılmadı.',
  form_password_incorrect: 'Şifrə yanlışdır.',
  form_password_pwned: 'Bu şifrə məlum məlumat sızmalarında görünüb. Başqa şifrə seçin.',
  form_password_pwned__sign_in: 'Bu şifrə məlum məlumat sızmalarında görünüb. "Şifrəni unutmusunuz?" ilə yenisini təyin edin.',
  form_password_length_too_short: 'Şifrə çox qısadır. Ən azı 8 simvol olsun.',
  form_password_not_strong_enough: 'Şifrə kifayət qədər güclü deyil.',
  form_password_validation_failed: 'Şifrə yanlışdır.',
  form_identifier_exists: 'Bu e-poçtla artıq hesab var. Daxil olun.',
  form_param_format_invalid: 'Format düzgün deyil. Yoxlayın.',
  form_param_nil: 'Bu sahəni doldurun.',
  form_param_missing: 'Bu sahəni doldurun.',
  form_code_incorrect: 'Kod yanlışdır.',
  verification_expired: 'Kodun vaxtı bitib. Yeni kod istəyin.',
  verification_failed: 'Kod yanlışdır.',
  too_many_requests: 'Çox sayda cəhd. Bir az gözləyib yenidən yoxlayın.',
  session_exists: 'Artıq daxil olmusunuz.',
  captcha_invalid: 'Bot yoxlaması uğursuz oldu. Səhifəni yeniləyib yenidən cəhd edin.',
  captcha_unavailable: 'Bot yoxlaması yüklənmədi. Səhifəni yeniləyin.',
  form_new_password_matches_current: 'Yeni şifrə köhnəsi ilə eyni olmamalıdır.',
  form_email_address_exists: 'Bu e-poçt artıq istifadə olunur.',
  user_locked: 'Hesab müvəqqəti bloklanıb. Bir az sonra yenidən cəhd edin.',
};

const FALLBACK = 'Xəta baş verdi. Yenidən cəhd edin.';

interface CodedError { code?: string; errors?: Array<{ code?: string }> }

/** The Clerk error code inside whatever shape this API returned or threw. */
export function errorCode(e: unknown): string | undefined {
  if (!e || typeof e !== 'object') return undefined;
  const err = e as CodedError;
  return err.errors?.[0]?.code ?? err.code;
}

/** An Azerbaijani sentence for any Clerk error (returned, thrown, or a field error). */
export function authMessage(e: unknown): string {
  const code = errorCode(e);
  return (code && MESSAGES[code]) || FALLBACK;
}

export function Field({
  label, htmlFor, error, children, hint,
}: { label: string; htmlFor: string; error?: string | null; children: ReactNode; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[14px] font-semibold text-ink">{label}</label>
      {children}
      {hint && !error && <p className="m-0 text-[13px] text-ink-soft">{hint}</p>}
      {error && <p role="alert" className="m-0 text-[13px] font-semibold text-error">{error}</p>}
    </div>
  );
}

export function FormError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="m-0 rounded-sm bg-error-soft px-3 py-2.5 text-[14px] font-semibold text-error">
      {message}
    </p>
  );
}

export function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={busy} className={`${BTN_PRIMARY} w-full disabled:opacity-60`}>
      {busy ? 'Gözləyin…' : children}
    </button>
  );
}

/** A 6-digit code input that phones offer to fill from the email. */
export function CodeInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <input
      id={id}
      name="code"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
      required
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
      className="input-field text-center font-mono text-xl tracking-[0.5em]"
    />
  );
}

/** Google's "G", drawn from its four brand colours, for the Google button. */
export function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
      <path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
    </svg>
  );
}

/** Where to go after signing in: a same-site path only, never an open redirect. */
export function safeRedirect(target: string | null | undefined, fallback = '/dashboard'): string {
  if (!target) return fallback;
  if (target.startsWith('/') && !target.startsWith('//')) return target;
  try {
    const url = new URL(target);
    if (url.origin === window.location.origin) return url.pathname + url.search + url.hash;
  } catch { /* not a URL */ }
  return fallback;
}
