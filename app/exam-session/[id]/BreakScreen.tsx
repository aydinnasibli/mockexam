'use client';

import { Coffee, ArrowRight } from 'lucide-react';
import { BTN_PRIMARY, CARD, LABEL } from '@/components/ui/type-styles';
import ModuleIcon from './ModuleIcon';

/**
 * The scheduled break between two sections.
 *
 * `breakAfterMinutes` used to be summed into the single exam countdown, so the
 * SAT's ten-minute break was simply ten more minutes of testing and no break
 * ever appeared. It is now its own window in the session schedule
 * (`lib/domain/exam-timing.ts`), which is what lets this be a real break: the
 * clock on screen counts the BREAK down, and none of it is drawn from the next
 * module's time.
 *
 * Sits at z-100 — above every tool the exam offers. It shared z-95 with the
 * calculator, which renders later in the player and therefore won on SAT (the
 * only exam where the calculator exists), leaving it floating over a screen
 * that is supposed to be a full stop. The formula sheet had the mirror problem
 * at z-90: opened before a break, it ended up BEHIND an opaque overlay with its
 * close button unreachable until the break ended.
 *
 * Skippable, but only through the server. A real exam hall does not let a
 * candidate start the next section early, and this screen used to say so —
 * which left someone who did not want a ten-minute break watching a countdown
 * with nothing to do. `onSkip` asks the SERVER to end the break and rewrite the
 * session schedule; the overlay then closes because the schedule says the next
 * module is open, not because a local flag dismissed it. That is the same rule
 * that kept this undismissable before: the candidate is never on a different
 * clock from the one deciding when their answers stop counting.
 *
 * The break time is forfeited rather than moved onto the next section, so
 * skipping buys nothing but an earlier start — which is why the button says so.
 */

interface Props {
  finishedModuleName: string;
  nextModuleName: string;
  nextModuleType: string;
  nextModuleQuestionCount: number;
  nextModuleMinutes: number;
  /** Seconds left in the break. */
  remaining: number;
  /** Ends the break on the server. Omitted for a session with no schedule. */
  onSkip?: () => void;
  skipping?: boolean;
}

function formatClock(seconds: number) {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.max(0, seconds) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function BreakScreen({
  finishedModuleName, nextModuleName, nextModuleType,
  nextModuleQuestionCount, nextModuleMinutes, remaining, onSkip, skipping = false,
}: Props) {
  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-bg p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Fasilə"
    >
      <div className="enter w-full max-w-lg text-center">
        <span className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-lg bg-primary text-on-primary">
          <Coffee size={22} />
        </span>

        <p className={`${LABEL} m-0 mb-2`}>Fasilə</p>
        <h2 className="m-0 mb-2 text-balance text-[clamp(1.5rem,3vw,2rem)] leading-tight font-bold text-ink">
          {finishedModuleName} bölməsi bitdi
        </h2>
        <p className="m-0 mb-7 text-base text-ink-soft">
          İndi fasilə vaxtıdır. Bu vaxt imtahan vaxtınızdan çıxılmır.
        </p>

        <div
          className={`${CARD} mb-6 px-6 py-6`}
          role="timer"
          aria-live="off"
        >
          <div className={`${LABEL} mb-1`}>Fasilənin bitməsinə</div>
          <div className="font-mono text-5xl font-semibold text-primary tabular-nums">{formatClock(remaining)}</div>
        </div>

        <div className={`${CARD} flex items-center gap-3 p-4 text-left`}>
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-btn bg-primary-soft text-primary">
            <ModuleIcon type={nextModuleType} size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className={`${LABEL} m-0 mb-0.5`}>Növbəti bölmə</p>
            <p className="m-0 truncate text-base font-semibold text-ink">{nextModuleName}</p>
            <p className="m-0 mt-0.5 font-mono text-[13px] text-ink-soft">
              {nextModuleQuestionCount > 0 ? `${nextModuleQuestionCount} sual` : 'Açıq tapşırıq'}
              {nextModuleMinutes > 0 && ` · ${nextModuleMinutes} dəq`}
            </p>
          </div>
          <ArrowRight size={18} className="shrink-0 text-ink-soft" aria-hidden="true" />
        </div>

        {onSkip ? (
          <>
            <button
              type="button"
              className={`${BTN_PRIMARY} mt-6 w-full disabled:opacity-60`}
              onClick={onSkip}
              disabled={skipping}
            >
              {skipping ? 'Başladılır...' : `«${nextModuleName}» bölməsinə keç`}
            </button>
            <p className="m-0 mt-3 text-sm text-ink-soft">
              Qalan fasilə vaxtı itiriləcək — növbəti bölməyə əlavə olunmur.
              Gözləsəniz, bölmə fasilə bitən kimi avtomatik başlayacaq.
            </p>
          </>
        ) : (
          <p className="m-0 mt-5 text-sm text-ink-soft">
            Növbəti bölmə fasilə bitən kimi avtomatik başlayacaq.
          </p>
        )}
      </div>
    </div>
  );
}
