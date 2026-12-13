'use client';

import { CheckCircle2 } from 'lucide-react';
import { BTN_PRIMARY_SM, BTN_SECONDARY_SM } from '@/components/ui/type-styles';

/**
 * The last thing between a student and an irreversible submit.
 *
 * It states the unanswered count explicitly, because the most costly mistake
 * here is finishing a timed exam without realising questions were skipped.
 */
export default function SubmitConfirmDialog({
  answeredCount, totalQuestions, submitting, onCancel, onConfirm,
}: {
  answeredCount: number;
  totalQuestions: number;
  submitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const unanswered = totalQuestions - answeredCount;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="submit-confirm-title"
        className="enter w-full max-w-md rounded-lg border border-rule bg-surface p-6 text-left shadow-lg md:p-7"
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-btn bg-primary-soft">
          <CheckCircle2 className="text-primary" size={22} aria-hidden />
        </div>
        <h3 id="submit-confirm-title" className="m-0 mb-3 text-xl leading-snug font-bold text-ink">
          İmtahanı bitirirsiniz?
        </h3>
        <div className="mb-3 rounded-sm bg-surface-2 p-3 text-[15px] text-ink-soft">
          <p className="m-0">
            <span className="font-mono font-semibold text-ink">{answeredCount}</span> / {totalQuestions} sual cavablandı.
          </p>
          {unanswered > 0 && (
            <p className="m-0 mt-1 font-semibold text-accent-deep">{unanswered} sual cavabsız qalır.</p>
          )}
        </div>
        <p className="m-0 mb-6 text-[15px] text-ink-soft">Bu əməliyyat geri qaytarıla bilməz.</p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <button type="button" onClick={onCancel} className={`${BTN_SECONDARY_SM} flex-1`}>
            Davam et
          </button>
          <button
            type="button"
            className={`${BTN_PRIMARY_SM} flex-1 disabled:opacity-60`}
            onClick={onConfirm}
            disabled={submitting}
          >
            {submitting ? 'Göndərilir...' : 'Bitir'}
          </button>
        </div>
      </div>
    </div>
  );
}
