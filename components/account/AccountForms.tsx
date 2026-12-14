'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { useReverification, useSession, useUser } from '@clerk/nextjs';
import { isReverificationCancelledError } from '@clerk/nextjs/errors';
import type { EmailAddressResource, SessionVerificationLevel } from '@clerk/nextjs/types';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { CodeInput, Field, FormError, authMessage } from '@/components/auth/shared';
import { BTN_PRIMARY_SM, BTN_SECONDARY_SM } from '@/components/ui/type-styles';

/*
 * Account management in Testcentre's own UI: name, photo, email, password.
 * Nothing here opens a Clerk screen, including Clerk's "confirm it's you"
 * step: sensitive changes run through `useReverification`, and when Clerk asks
 * for a fresh verification, `ReverifyDialog` below sends an email code and
 * checks it itself.
 */

type Reverify = { complete: () => void; cancel: () => void; level: SessionVerificationLevel | undefined };

/** The shared reverification state for every sensitive action on the page. */
function useReverifyState() {
  const [pending, setPending] = useState<Reverify | null>(null);
  const options = { onNeedsReverification: (p: Reverify) => setPending(p) };
  const dialog = pending ? (
    <ReverifyDialog
      level={pending.level}
      onComplete={() => { pending.complete(); setPending(null); }}
      onCancel={() => { pending.cancel(); setPending(null); }}
    />
  ) : null;
  return { options, dialog };
}

function friendly(e: unknown): string | null {
  if (isReverificationCancelledError(e)) return null; // the user closed it; nothing to say
  return authMessage(e);
}

/* ─────────────────────────── profile ─────────────────────────── */

export function ProfileForm() {
  const { user } = useUser();
  // Mounted only once the user has loaded, so the name fields start filled.
  return user ? <ProfileFormLoaded key={user.id} /> : null;
}

function ProfileFormLoaded() {
  const { user } = useUser();
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!user) return null;
  const initial = (user.firstName?.[0] ?? '?').toUpperCase();

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setBusy(true);
    try {
      await user.update({ firstName: firstName.trim(), lastName: lastName.trim() });
      toast.success('Ad yeniləndi');
    } catch (err) {
      setError(authMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function setPhoto(file: File | null) {
    if (!user) return;
    if (file && file.size > 10 * 1024 * 1024) return setError('Şəkil 10 MB-dan böyük olmamalıdır.');
    setError(null);
    setPhotoBusy(true);
    try {
      await user.setProfileImage({ file });
      toast.success(file ? 'Şəkil yeniləndi' : 'Şəkil silindi');
    } catch (err) {
      setError(authMessage(err));
    } finally {
      setPhotoBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div className="flex flex-col gap-6 p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-5">
        {user.hasImage ? (
          <Image src={user.imageUrl} alt="" width={64} height={64} className="h-16 w-16 shrink-0 rounded-full object-cover ring-1 ring-rule" />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary">
            <span className="text-xl font-bold text-on-primary">{initial}</span>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" id="avatar-file"
            onChange={(e) => void setPhoto(e.target.files?.[0] ?? null)} />
          <label htmlFor="avatar-file" className={`${BTN_SECONDARY_SM} cursor-pointer ${photoBusy ? 'pointer-events-none opacity-60' : ''}`}>
            {photoBusy && <Loader2 size={15} className="animate-spin" />} Şəkil yüklə
          </label>
          {user.hasImage && (
            <button type="button" disabled={photoBusy} onClick={() => void setPhoto(null)} className="min-h-11 px-2 text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink disabled:opacity-60">
              Sil
            </button>
          )}
        </div>
      </div>

      <form onSubmit={saveName} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ad" htmlFor="profile-first">
            <input id="profile-first" autoComplete="given-name" required value={firstName} onChange={(e) => setFirstName(e.target.value)} className="input-field" />
          </Field>
          <Field label="Soyad" htmlFor="profile-last">
            <input id="profile-last" autoComplete="family-name" required value={lastName} onChange={(e) => setLastName(e.target.value)} className="input-field" />
          </Field>
        </div>
        <FormError message={error} />
        <button type="submit" disabled={busy || (firstName === (user.firstName ?? '') && lastName === (user.lastName ?? ''))} className={`${BTN_PRIMARY_SM} w-fit disabled:opacity-60`}>
          {busy && <Loader2 size={15} className="animate-spin" />} Yadda saxla
        </button>
      </form>
    </div>
  );
}

/* ─────────────────────────── email ─────────────────────────── */

export function EmailForm() {
  const { user } = useUser();
  const { options, dialog } = useReverifyState();
  const [editing, setEditing] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [pendingAddress, setPendingAddress] = useState<EmailAddressResource | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createEmail = useReverification((email: string) => user!.createEmailAddress({ email }), options);
  const makePrimary = useReverification((id: string) => user!.update({ primaryEmailAddressId: id }), options);
  const removeAddress = useReverification((address: EmailAddressResource) => address.destroy(), options);

  if (!user) return null;
  const current = user.primaryEmailAddress?.emailAddress ?? '';

  function reset() {
    setEditing(false);
    setNewEmail('');
    setPendingAddress(null);
    setCode('');
    setError(null);
  }

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const address = await createEmail(newEmail.trim());
      await address.prepareVerification({ strategy: 'email_code' });
      setPendingAddress(address);
    } catch (err) {
      const msg = friendly(err);
      if (msg) setError(msg);
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!pendingAddress || !user) return;
    setError(null);
    setBusy(true);
    try {
      const verified = await pendingAddress.attemptVerification({ code });
      if (verified.verification.status !== 'verified') throw new Error('not verified');
      const previous = user.primaryEmailAddress;
      await makePrimary(verified.id);
      // The old address would otherwise stay on the account as a second
      // sign-in email; changing the email means replacing it.
      if (previous && previous.id !== verified.id) await removeAddress(previous);
      toast.success('E-poçt dəyişdirildi');
      reset();
    } catch (err) {
      const msg = friendly(err);
      if (msg) setError(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 p-5 sm:p-6">
      {!editing ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="m-0 text-[13px] font-semibold text-ink-soft">Hazırkı e-poçt</p>
            <p className="m-0 mt-1 truncate text-[15px] font-semibold text-ink">{current}</p>
          </div>
          <button type="button" onClick={() => setEditing(true)} className={BTN_SECONDARY_SM}>Dəyiş</button>
        </div>
      ) : !pendingAddress ? (
        <form onSubmit={sendCode} className="flex flex-col gap-4">
          <Field label="Yeni e-poçt" htmlFor="new-email" hint="Bu ünvana təsdiq kodu göndərəcəyik.">
            <input id="new-email" type="email" autoComplete="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="input-field" />
          </Field>
          <FormError message={error} />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className={`${BTN_PRIMARY_SM} disabled:opacity-60`}>
              {busy && <Loader2 size={15} className="animate-spin" />} Kod göndər
            </button>
            <button type="button" onClick={reset} className="min-h-11 px-2 text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4">Ləğv et</button>
          </div>
        </form>
      ) : (
        <form onSubmit={verify} className="flex flex-col gap-4">
          <p className="m-0 text-[15px] text-ink-soft">
            <span className="font-semibold text-ink">{pendingAddress.emailAddress}</span> ünvanına göndərilən 6 rəqəmli kodu yazın.
          </p>
          <Field label="Təsdiq kodu" htmlFor="email-code"><CodeInput id="email-code" value={code} onChange={setCode} /></Field>
          <FormError message={error} />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className={`${BTN_PRIMARY_SM} disabled:opacity-60`}>
              {busy && <Loader2 size={15} className="animate-spin" />} Təsdiqlə
            </button>
            <button type="button" onClick={() => void pendingAddress.prepareVerification({ strategy: 'email_code' })} className="min-h-11 px-2 text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4">Kodu yenidən göndər</button>
            <button type="button" onClick={reset} className="min-h-11 px-2 text-[15px] text-ink-soft underline underline-offset-4">Ləğv et</button>
          </div>
        </form>
      )}
      {dialog}
    </div>
  );
}

/* ─────────────────────────── password ─────────────────────────── */

export function PasswordForm() {
  const { user } = useUser();
  const { options, dialog } = useReverifyState();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updatePassword = useReverification(
    (params: { currentPassword?: string; newPassword: string }) =>
      user!.updatePassword({ ...params, signOutOfOtherSessions: true }),
    options,
  );

  if (!user) return null;
  // An account made with Google has no password yet: it can SET one, which
  // also lets it sign in with email and password from then on.
  const hasPassword = user.passwordEnabled;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (next.length < 8) return setError('Yeni şifrə ən azı 8 simvol olmalıdır.');
    if (next !== confirm) return setError('Şifrələr uyğun gəlmir.');
    setBusy(true);
    try {
      await updatePassword(hasPassword ? { currentPassword: current, newPassword: next } : { newPassword: next });
      toast.success(hasPassword ? 'Şifrə dəyişdirildi' : 'Şifrə təyin edildi');
      setCurrent(''); setNext(''); setConfirm('');
    } catch (err) {
      const msg = friendly(err);
      if (msg) setError(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 p-5 sm:p-6">
      {!hasPassword && (
        <p className="m-0 text-[15px] text-ink-soft">Hesabınız Google ilə yaradılıb. Şifrə təyin etsəniz, e-poçt və şifrə ilə də daxil ola bilərsiniz.</p>
      )}
      {hasPassword && (
        <Field label="Hazırkı şifrə" htmlFor="pw-current">
          <input id="pw-current" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} className="input-field" />
        </Field>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Yeni şifrə" htmlFor="pw-new" hint="Ən azı 8 simvol.">
          <input id="pw-new" type="password" autoComplete="new-password" required minLength={8} value={next} onChange={(e) => setNext(e.target.value)} className="input-field" />
        </Field>
        <Field label="Yeni şifrə (təkrar)" htmlFor="pw-confirm">
          <input id="pw-confirm" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className="input-field" />
        </Field>
      </div>
      <p className="m-0 text-[13px] text-ink-soft">Şifrə dəyişəndə digər cihazlardakı sessiyalar bağlanır.</p>
      <FormError message={error} />
      <button type="submit" disabled={busy} className={`${BTN_PRIMARY_SM} w-fit disabled:opacity-60`}>
        {busy && <Loader2 size={15} className="animate-spin" />} {hasPassword ? 'Şifrəni dəyiş' : 'Şifrə təyin et'}
      </button>
      {dialog}
    </form>
  );
}

/* ─────────────────────── "confirm it's you" ─────────────────────── */

function ReverifyDialog({
  level, onComplete, onCancel,
}: { level: SessionVerificationLevel | undefined; onComplete: () => void; onCancel: () => void }) {
  const { session } = useSession();
  const [target, setTarget] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
    if (started.current || !session) return;
    started.current = true;
    void (async () => {
      try {
        const verification = await session.startVerification({ level: level ?? 'first_factor' });
        const factor = verification.supportedFirstFactors?.find((f) => f.strategy === 'email_code');
        if (verification.status !== 'needs_first_factor' || !factor || factor.strategy !== 'email_code') {
          setError('Təsdiq üçün e-poçt kodu mövcud deyil. Hesabdan çıxıb yenidən daxil olun.');
          return;
        }
        await session.prepareFirstFactorVerification({ strategy: 'email_code', emailAddressId: factor.emailAddressId });
        setTarget(factor.safeIdentifier ?? '');
      } catch (err) {
        setError(authMessage(err));
      }
    })();
  }, [session, level]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!session) return;
    setError(null);
    setBusy(true);
    try {
      await session.attemptFirstFactorVerification({ strategy: 'email_code', code });
      onComplete();
    } catch (err) {
      setError(authMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="reverify-title"
      onCancel={(e) => { e.preventDefault(); onCancel(); }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg border border-rule bg-surface p-0 text-left shadow-lg backdrop:bg-ink/40"
    >
      <form onSubmit={submit} className="flex flex-col gap-4 p-6">
        <h2 id="reverify-title" className="m-0 text-xl font-bold text-ink">Siz olduğunuzu təsdiqləyin</h2>
        <p className="m-0 text-[15px] text-ink-soft">
          Bu dəyişiklik üçün təsdiq lazımdır.{target ? <> <span className="font-semibold text-ink">{target}</span> ünvanına göndərilən kodu yazın.</> : ' Kod göndərilir…'}
        </p>
        <Field label="Təsdiq kodu" htmlFor="reverify-code"><CodeInput id="reverify-code" value={code} onChange={setCode} /></Field>
        <FormError message={error} />
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy || !target} className={`${BTN_PRIMARY_SM} disabled:opacity-60`}>
            {busy && <Loader2 size={15} className="animate-spin" />} Təsdiqlə
          </button>
          <button type="button" onClick={onCancel} className="min-h-11 px-2 text-[15px] text-ink-soft underline underline-offset-4">Ləğv et</button>
        </div>
      </form>
    </dialog>
  );
}

/** A titled sub-section inside a settings panel. */
export function AccountSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-b border-rule last:border-b-0">
      <h3 className="m-0 px-5 pt-5 text-[15px] font-semibold text-ink sm:px-6">{title}</h3>
      {children}
    </section>
  );
}
