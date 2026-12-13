'use client';

import { FastForward } from 'lucide-react';
import { BTN_PRIMARY_SM, BTN_SECONDARY_SM } from '@/components/ui/type-styles';

/**
 * Confirmation for handing back the rest of a section.
 *
 * The cost is one-way and easy to miss: the section's remaining minutes are
 * forfeited, not moved onto the next one, and its questions lock the moment the
 * candidate agrees. So this states the unanswered count for THIS section and
 * the time being given up, in the same shape as the submit dialog — the two
 * decisions are neighbours in the header and should read alike.
 */
export default function FinishModuleDialog({
  moduleName, nextModuleName, answeredCount, totalQuestions, remainingLabel, busy, onCancel, onConfirm,
}: {
  moduleName: string;
  nextModuleName: string;
  answeredCount: number;
  totalQuestions: number;
  remainingLabel: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const unanswered = totalQuestions - answeredCount;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="finish-module-title"
        className="enter w-full max-w-md rounded-lg border border-rule bg-surface p-6 text-left shadow-lg md:p-7"
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-btn bg-primary-soft">
          <FastForward className="text-primary" size={22} aria-hidden />
        </div>
        <h3 id="finish-module-title" className="m-0 mb-3 text-xl leading-snug font-bold text-ink">
          «{moduleName}» bölməsini bitirirsiniz?
        </h3>
        <div className="mb-3 rounded-sm bg-surface-2 p-3 text-[15px] text-ink-soft">
          <p className="m-0">
            <span className="font-mono font-semibold text-ink">{answeredCount}</span> / {totalQuestions} sual cavablandı.
          </p>
          {unanswered > 0 && (
            <p className="m-0 mt-1 font-semibold text-accent-deep">{unanswered} sual cavabsız qalır.</p>
          )}
        </div>
        <p className="m-0 mb-6 text-[15px] text-ink-soft">
          Qalan <span className="font-mono font-semibold text-ink">{remainingLabel}</span> vaxt itiriləcək və bu bölmənin
          sualları bağlanacaq. «{nextModuleName}» dərhal başlayacaq.
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <button type="button" onClick={onCancel} className={`${BTN_SECONDARY_SM} flex-1`}>
            Davam et
          </button>
          <button
            type="button"
            className={`${BTN_PRIMARY_SM} flex-1 disabled:opacity-60`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Bağlanır...' : 'Bölməni bitir'}
          </button>
        </div>
      </div>
    </div>
  );
}
