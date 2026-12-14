'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RotateCcw, TriangleAlert } from 'lucide-react';
import Wordmark from '@/components/layout/Wordmark';
import { BTN_PRIMARY, BTN_PRIMARY_SM, BTN_SECONDARY, BTN_SECONDARY_SM, CARD, LABEL } from '@/components/ui/type-styles';
import type { PublicExam } from '@/lib/db/exams';

/**
 * The choice offered when an attempt is already running.
 *
 * The player used to resume straight into any session it found, which meant an
 * abandoned attempt could never be escaped: the clock had usually expired, so
 * arriving simply auto-submitted an empty paper. There was no restart anywhere
 * in the product — submitting cleared the session, giving up did not.
 *
 * The clock keeps running behind this screen. That is deliberate and stated: a
 * candidate mid-exam must not be able to buy thinking time by reloading, and
 * pretending otherwise would be the same free-time bug the module schedule
 * exists to close.
 */

interface Props {
  exam: PublicExam;
  /** Seconds left on the whole attempt. */
  remaining: number;
  answeredCount: number;
  totalQuestions: number;
  restarting: boolean;
  onContinue: () => void;
  onRestart: () => void;
  /** Where the brand link goes: the dashboard, or the paper's page for a guest. */
  home: { href: string; label: string };
}

function formatClock(seconds: number) {
  const s = Math.max(0, seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h} saat ${m} dəq` : `${m} dəq`;
}

export default function ResumeScreen({
  exam, remaining, answeredCount, totalQuestions, restarting, onContinue, onRestart, home,
}: Props) {
  const [confirming, setConfirming] = useState(false);
  const expired = remaining <= 0;

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink">
      <header className="flex h-16 shrink-0 items-center border-b border-rule px-4 md:px-8">
        <Link href={home.href} className="flex min-h-11 items-center" aria-label={home.label}>
          <Wordmark />
        </Link>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="hero-enter mx-auto flex max-w-2xl flex-col px-5 py-10 md:py-14">
          <div className="mb-4 flex items-center gap-2">
            <span className="rounded-sm bg-primary-soft px-2 py-1 text-[13px] font-semibold text-primary">{exam.tag}</span>
            <span className={LABEL}>Davam edən cəhd</span>
          </div>

          <h1 className="m-0 mb-3 text-balance text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.15] font-bold tracking-[-0.02em] text-ink">
            {exam.title}
          </h1>

          <p className="m-0 mb-8 text-lg leading-[1.55] text-ink-soft">
            {expired
              ? 'Bu cəhdin vaxtı bitib. Davam etsəniz, cavablarınız dərhal göndəriləcək.'
              : 'Bu imtahanı əvvəl başlamısınız. Qaldığınız yerdən davam edə və ya hamısını yenidən başlada bilərsiniz.'}
          </p>

          <div className={`${CARD} mb-8 grid grid-cols-2 divide-x divide-rule`}>
            <div className="flex flex-col gap-1 p-5">
              <div className={LABEL}>Qalan vaxt</div>
              <div className={`font-mono text-[28px] leading-[34px] font-semibold tabular-nums ${expired ? 'text-error' : 'text-primary'}`}>
                {expired ? 'Bitib' : formatClock(remaining)}
              </div>
            </div>
            <div className="flex flex-col gap-1 p-5">
              <div className={LABEL}>Cavablandırılıb</div>
              <div className="font-mono text-[28px] leading-[34px] font-semibold text-primary tabular-nums">
                {answeredCount}<span className="ml-1 text-base text-ink-soft">/ {totalQuestions}</span>
              </div>
            </div>
          </div>

          {confirming ? (
            <div role="alertdialog" aria-label="Yenidən başlatmanı təsdiqləyin" className="rounded-lg border border-accent bg-accent-soft p-5">
              <div className="mb-2 flex items-center gap-2">
                <TriangleAlert size={17} className="shrink-0 text-accent-deep" />
                <p className="m-0 text-[15px] font-semibold text-ink">Yenidən başlamaq istədiyinizə əminsiniz?</p>
              </div>
              <p className="m-0 mb-5 text-[15px] leading-relaxed text-ink-soft">
                Bu cəhddəki bütün cavablarınız silinəcək və vaxt sıfırdan başlayacaq.
                Bu addımı geri qaytarmaq mümkün deyil.
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={`${BTN_PRIMARY_SM} disabled:opacity-60`} onClick={onRestart} disabled={restarting}>
                  {restarting ? 'Sıfırlanır…' : 'Bəli, yenidən başlat'}
                </button>
                <button type="button" className={`${BTN_SECONDARY_SM} disabled:opacity-60`} onClick={() => setConfirming(false)} disabled={restarting}>
                  Ləğv et
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={BTN_PRIMARY} onClick={onContinue}>
                Davam et
              </button>
              <button type="button" className={BTN_SECONDARY} onClick={() => setConfirming(true)}>
                <RotateCcw size={16} aria-hidden /> Yenidən başlat
              </button>
            </div>
          )}

          {!expired && (
            <p className="m-0 mt-5 text-[15px] font-semibold text-accent-deep">
              Diqqət: bu ekranda da vaxt işləməyə davam edir.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
