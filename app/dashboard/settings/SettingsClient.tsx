'use client';

import { useClerk, useUser } from '@clerk/nextjs';
import { SignOutButton } from '@clerk/nextjs';
import Image from 'next/image';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { ChevronRight, Loader2 } from 'lucide-react';
import { saveUserSettings, setResultEmails } from '@/lib/actions/settings';
import { EXAM_TYPES, isPlacementExamType } from '@/lib/domain/exam-types';
import { formatAzDate, todayIsoUtc } from '@/lib/shared/az-date';
import { BTN_PRIMARY_SM, BTN_SECONDARY_SM, LABEL } from '@/components/ui/type-styles';
import { DashBody, DashHeader, Panel } from '../ui';

const FIELD =
  'block h-12 w-full rounded-btn border border-rule bg-surface px-4 text-base text-ink transition-colors duration-150 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none';

// A placement test is something you take to find your level, not an exam you
// prepare for, so it is never offered as a target.
const examTypeOptions = EXAM_TYPES.filter((t) => !isPlacementExamType(t.value));

/** A full-width row that opens something (Clerk's profile dialog). */
function RowLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-5 text-left transition-colors duration-150 hover:bg-surface-2 sm:px-6"
    >
      <span className="text-[15px] font-semibold text-ink">{label}</span>
      <ChevronRight size={18} className="shrink-0 text-ink-soft transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink" />
    </button>
  );
}

interface Props {
  /** Read server-side in page.tsx — see the note there. '' means "not set". */
  initialTargetDate: string;
  initialTargetType: string;
  initialEmailResults: boolean;
}

export default function SettingsClient({ initialTargetDate, initialTargetType, initialEmailResults }: Props) {
  const { user }           = useUser();
  const { openUserProfile } = useClerk();

  const firstName   = user?.firstName ?? 'İstifadəçi';
  const fullName    = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'İstifadəçi';
  const email       = user?.emailAddresses?.[0]?.emailAddress ?? '';
  const imageUrl    = user?.imageUrl;
  // `toLocaleDateString('az-AZ')` renders differently under Node's ICU than in
  // a browser, which in a client component is a hydration mismatch. See
  // `formatAzDate`.
  const memberSince = user?.createdAt ? formatAzDate(user.createdAt) : '';

  const [targetDate, setTargetDate]  = useState(initialTargetDate);
  const [targetType, setTargetType]  = useState(initialTargetType);
  const [isPending, startTransition] = useTransition();
  const [emailResults, setEmailResults] = useState(initialEmailResults);
  const [emailPending, startEmailTransition] = useTransition();

  function toggleResultEmails() {
    const next = !emailResults;
    setEmailResults(next); // optimistic; rolled back below on failure
    startEmailTransition(async () => {
      const res = await setResultEmails(next);
      if ('error' in res) {
        setEmailResults(!next);
        toast.error(res.error ?? 'Xəta baş verdi');
      } else {
        toast.success(next ? 'Nəticə məktubları aktivdir' : 'Nəticə məktubları dayandırıldı');
      }
    });
  }

  function handleSaveGoal() {
    startTransition(async () => {
      const res = await saveUserSettings({
        targetExamDate: targetDate || null,
        targetExamType: targetType || null,
      });
      if ('error' in res) {
        toast.error(res.error ?? 'Xəta baş verdi');
      } else {
        toast.success('Saxlanıldı');
      }
    });
  }

  /*
   * Computed once on mount, not during render: `new Date()` in a render body
   * differs between the server pass and the client pass around a UTC midnight,
   * which would hand the date input a different `min` than the markup shipped
   * with.
   */
  const [today] = useState(() => todayIsoUtc());

  return (
    <>
      <DashHeader label="Hesab" title="Parametrlər" sub="Hesab məlumatlarınızı və imtahan hədəfinizi idarə edin." />

      <DashBody>
        <div className="flex max-w-3xl flex-col gap-6">
          {/* Profile */}
          <Panel title="Profil">
            <div className="flex items-center gap-5 border-b border-rule p-5 sm:px-6">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt=""
                  width={60}
                  height={60}
                  className="h-15 w-15 shrink-0 rounded-full object-cover ring-1 ring-rule"
                />
              ) : (
                <div className="flex h-15 w-15 shrink-0 items-center justify-center rounded-full bg-primary">
                  <span className="text-xl font-bold text-on-primary">{firstName[0]}</span>
                </div>
              )}
              <div className="min-w-0">
                <p className="m-0 text-[17px] leading-tight font-semibold text-ink">{fullName}</p>
                <p className="m-0 mt-1 truncate text-[15px] text-ink-soft">{email}</p>
                {memberSince && (
                  <p className="m-0 mt-1 font-mono text-[13px] text-ink-soft">Üzv olduğu tarix: {memberSince}</p>
                )}
              </div>
            </div>
            <dl className="m-0 divide-y divide-rule border-b border-rule">
              <div className="flex items-center justify-between gap-4 px-5 py-3 sm:px-6">
                <dt className={LABEL}>Ad Soyad</dt>
                <dd className="m-0 truncate text-[15px] font-semibold text-ink">{fullName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-5 py-3 sm:px-6">
                <dt className={LABEL}>E-poçt</dt>
                <dd className="m-0 max-w-[60%] truncate text-[15px] font-semibold text-ink">{email}</dd>
              </div>
            </dl>
            <RowLink label="Profili düzənlə: ad, şəkil, e-poçt" onClick={() => openUserProfile()} />
          </Panel>

          {/* Target exam goal */}
          <Panel title="İmtahan hədəfi">
            <div className="flex flex-col gap-5 p-5 sm:p-6">
              <p className="m-0 text-[15px] text-ink-soft">Hədəf tarixinizi təyin edin; paneldə geri sayım görünəcək.</p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[13px] font-semibold text-ink" htmlFor="target-type">İmtahan növü</label>
                  <select id="target-type" value={targetType} onChange={e => setTargetType(e.target.value)} className={`${FIELD} pr-10`}>
                    <option value="">Seçin...</option>
                    {examTypeOptions.map(o => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-[13px] font-semibold text-ink" htmlFor="target-date">İmtahan tarixi</label>
                  <input
                    id="target-date"
                    type="date"
                    value={targetDate}
                    min={today}
                    onChange={e => setTargetDate(e.target.value)}
                    className={FIELD}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={handleSaveGoal} disabled={isPending} className={`${BTN_PRIMARY_SM} disabled:cursor-wait disabled:opacity-60`}>
                  {isPending && <Loader2 size={15} className="animate-spin" />}
                  Yadda saxla
                </button>
                {(targetDate || targetType) && (
                  <button
                    type="button"
                    onClick={() => { setTargetDate(''); setTargetType(''); }}
                    className="min-h-11 cursor-pointer px-2 text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
                  >
                    Sıfırla
                  </button>
                )}
              </div>
            </div>
          </Panel>

          {/* Email */}
          <Panel title="E-poçt">
            {/* A real switch: the whole row is the control, at least 44px
                tall, and its state is announced via aria-checked. */}
            <button
              type="button"
              role="switch"
              aria-checked={emailResults}
              onClick={toggleResultEmails}
              disabled={emailPending}
              className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 px-5 py-3 text-left transition-colors duration-150 hover:bg-surface-2 disabled:cursor-wait sm:px-6"
            >
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold text-ink">Nəticə məktubları</span>
                <span className="mt-0.5 block text-sm text-ink-soft">Hər sınaqdan sonra nəticəni e-poçtla göndəririk.</span>
              </span>
              <span
                aria-hidden
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150 ${emailResults ? 'bg-primary' : 'bg-rule-strong'}`}
              >
                <span className={`inline-block h-5 w-5 rounded-full bg-surface shadow-sm transition-transform duration-150 ${emailResults ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
              </span>
            </button>
          </Panel>

          {/* Security */}
          <Panel title="Təhlükəsizlik">
            <RowLink label="Şifrəni dəyiş" onClick={() => openUserProfile()} />
          </Panel>

          {/* Account. Signing out is not destructive, so it is not red. */}
          <Panel title="Hesab">
            <div className="p-5 sm:p-6">
              <SignOutButton>
                <button type="button" className={BTN_SECONDARY_SM}>Hesabdan çıx</button>
              </SignOutButton>
            </div>
          </Panel>
        </div>
      </DashBody>
    </>
  );
}
