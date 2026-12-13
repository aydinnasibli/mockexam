'use client';

import { Lock, X } from 'lucide-react';
import { LABEL } from '@/components/ui/type-styles';
import type { PublicExam } from '@/lib/db/exams';
import type { SessionQuestion } from '@/lib/actions/questions';
import { isQuestionAnswered, type AnswerState } from '@/lib/domain/answered';

/**
 * The jump-to-question drawer.
 *
 * Grouped by module rather than as one flat run of 98 buttons, because that is
 * how a student thinks about where they are in a paper. Each cell encodes two
 * independent facts — answered and flagged — and the aria-label spells both out,
 * since colour alone would not carry them.
 */

interface ModuleGroup {
  mod: PublicExam['modules'][number];
  modIdx: number;
  qs: SessionQuestion[];
}

interface Props {
  questionsByModule: ModuleGroup[];
  indexById: Map<string, number>;
  /** The three answer maps, so answeredness has one definition. See `lib/domain/answered.ts`. */
  answerState: AnswerState;
  flagged: Set<string>;
  currentIdx: number;
  /**
   * The module whose clock is running, or null when every module is reachable
   * (a session started before per-module timing shipped, or a break).
   *
   * Questions outside it are shown but not clickable. Leaving them live meant a
   * click bounced silently back to the open module, which reads as a broken
   * button rather than as a closed section.
   */
  openModuleIndex: number | null;
  answeredCount: number;
  totalQuestions: number;
  onGoTo: (idx: number) => void;
  onClose: () => void;
}

export default function QuestionGrid({
  questionsByModule, indexById, answerState,
  flagged, currentIdx, openModuleIndex, answeredCount, totalQuestions, onGoTo, onClose,
}: Props) {

  return (
    <div className="fixed inset-0 z-40 bg-ink/25 pt-15 md:pt-17" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="question-nav-title"
        className="enter absolute top-15 right-0 bottom-0 w-full max-w-sm overflow-y-auto border-l border-rule bg-surface shadow-lg [--rise:0px] md:top-17"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-rule px-5 py-3">
          <div>
            <p id="question-nav-title" className="m-0 text-[17px] font-semibold text-ink">Sual navigasiyası</p>
            <p className="m-0 mt-0.5 font-mono text-[13px] text-ink-soft">
              {answeredCount}/{totalQuestions} cavablandı
              {flagged.size > 0 && ` · ${flagged.size} işarəli`}
            </p>
          </div>
          <button onClick={onClose} aria-label="Sual siyahısını bağla" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-btn text-ink transition-colors hover:bg-surface-2">
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-5 p-5">
          {questionsByModule.map(({ mod, modIdx, qs }) => {
            const locked = openModuleIndex !== null && modIdx !== openModuleIndex;
            return (
            <div key={modIdx} className={locked ? 'opacity-55' : ''}>
              <p className={`${LABEL} m-0 mb-2 flex items-center gap-1.5`}>
                {mod.name}
                {locked && <Lock size={11} aria-hidden="true" />}
              </p>
              <div className="flex flex-wrap gap-2">
                {qs.map(q => {
                  const globalIdx = indexById.get(q.id) ?? 0;
                  const answered  = isQuestionAnswered(q, answerState);
                  const isFlagged = flagged.has(q.id);
                  const isCurrent = globalIdx === currentIdx;
                  return (
                    <button
                      key={q.id}
                      onClick={() => onGoTo(globalIdx)}
                      disabled={locked}
                      aria-current={isCurrent ? 'true' : undefined}
                      aria-label={`Sual ${globalIdx + 1}${answered ? ' — cavablandırılıb' : ' — cavablandırılmayıb'}${isFlagged ? ', işarələnib' : ''}${locked ? ', bu bölmə bağlıdır' : ''}`}
                      className={`h-11 w-11 rounded-sm font-mono text-[13px] font-semibold tabular-nums transition-colors ${
                        isCurrent ? 'ring-2 ring-primary ring-offset-2' : ''
                      } ${locked ? 'cursor-not-allowed' : 'cursor-pointer'} ${
                        answered
                          ? isFlagged ? 'bg-accent text-on-primary' : 'bg-primary text-on-primary'
                          : isFlagged
                            ? 'border border-accent bg-accent-soft text-accent-deep'
                            : 'bg-surface-2 text-ink hover:bg-surface-3'
                      }`}
                    >
                      {globalIdx + 1}
                    </button>
                  );
                })}
                {qs.length === 0 && <p className="m-0 text-sm text-ink-soft">Bu modulda sual yoxdur</p>}
              </div>
              {locked && (
                <p className="m-0 mt-1.5 text-[13px] text-ink-soft">
                  {modIdx < (openModuleIndex ?? 0) ? 'Vaxtı bitib' : 'Hələ açılmayıb'}
                </p>
              )}
            </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-4 border-t border-rule px-5 py-3 text-[13px] text-ink-soft">
          <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-[2px] bg-primary" /> Cavablandı</span>
          <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-[2px] bg-accent" /> İşarəli</span>
          <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-[2px] bg-surface-2 ring-1 ring-rule" /> Cavabsız</span>
        </div>
      </div>
    </div>
  );
}
