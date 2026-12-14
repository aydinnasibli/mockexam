'use client';

import { memo } from 'react';
import { Flag } from 'lucide-react';
import MathText from '@/components/ui/MathText';
import { MAX_ANSWER_TEXT_CHARS } from '@/lib/domain/grading';
import type { SessionQuestion } from '@/lib/actions/questions';

/**
 * A run of gap-fill questions shown as one form, the way the paper prints it.
 *
 * IELTS listening opens with form and note completion: five or ten one-line
 * gaps ("Date of arrival: ___") that the recording moves through quickly. As
 * full `QuestionCard`s each gap took a badge row, a stem and a two-row textarea,
 * so a laptop screen held two of them and the candidate was scrolling while the
 * audio ran on. Here each gap is one line with its box where the blank is, so
 * the whole set is readable at a glance before the recording reaches it.
 */

/** Two or more underscores mark the blank in an authored stem. */
const BLANK = /_{2,}/;

export interface GapFillItem {
  question: SessionQuestion;
  /** One-based number as the candidate and the answer key count it. */
  number: number;
  value: string;
  flagged: boolean;
}

interface GapFillGroupProps {
  items: GapFillItem[];
  onOpenChange: (questionId: string, value: string) => void;
  onToggleFlag: (questionId: string) => void;
}

/**
 * Reading tasks author their instructions on the task's first question, ahead
 * of an em dash: "Questions 16-18: Complete the sentences below. … — Clearing
 * the site … ___". Inside a one-line gap that instruction would run into the
 * sentence, so it is lifted out as the form's heading. The authored
 * "Questions 16-18:" prefix is dropped: the screen prints its own numbers, and
 * the two need not agree.
 */
const INSTRUCTION_SPLIT = ' — ';
const QUESTIONS_PREFIX = /^Questions?\s+\d+(?:\s*[-–]\s*\d+)?\s*:\s*/i;

function splitInstruction(stem: string): { instruction: string; sentence: string } {
  const at = stem.indexOf(INSTRUCTION_SPLIT);
  // Only a split whose sentence still holds the blank is an instruction.
  if (at < 0 || !BLANK.test(stem.slice(at))) return { instruction: '', sentence: stem };
  return {
    instruction: stem.slice(0, at).replace(QUESTIONS_PREFIX, '').trim(),
    sentence: stem.slice(at + INSTRUCTION_SPLIT.length).trim(),
  };
}

const GapRow = memo(function GapRow({
  question: q, stem, number, value, flagged, onOpenChange, onToggleFlag,
}: GapFillItem & { stem: string } & Omit<GapFillGroupProps, 'items'>) {
  const match = BLANK.exec(stem);
  const before = match ? stem.slice(0, match.index) : stem;
  const after = match ? stem.slice(match.index + match[0].length) : '';
  // The word right after the blank ("." or "room.") stays on the box's line,
  // so a narrow screen never strands a lone full stop beneath it.
  const glue = /^\S*/.exec(after)?.[0] ?? '';
  const rest = after.slice(glue.length);
  const filled = value.trim().length > 0;

  const input = (
    <input
      type="text"
      value={value}
      onChange={e => onOpenChange(q.id, e.target.value)}
      maxLength={MAX_ANSWER_TEXT_CHARS}
      placeholder={String(number)}
      aria-label={`${number}-ci sualın cavabı`}
      autoComplete="off"
      autoCapitalize="off"
      spellCheck={false}
      className={`mx-1 my-0.5 inline-block h-11 w-36 sm:w-52 rounded-btn border bg-surface px-3 align-middle font-sans text-base text-ink outline-none transition-[border-color] duration-200 placeholder:text-center placeholder:font-mono placeholder:text-[13px] placeholder:text-ink-mute focus:border-primary focus:ring-1 focus:ring-primary ${
        filled ? 'border-primary' : 'border-rule'
      }`}
    />
  );

  return (
    <li
      id={`q-${q.id}`}
      style={{ scrollMarginTop: '1rem' }}
      className="flex items-start gap-3 border-t border-rule py-1.5 first:border-t-0"
    >
      <span className="mt-2.5 flex h-6 min-w-6 shrink-0 items-center justify-center rounded-sm bg-primary px-1 font-mono text-[12px] font-semibold text-on-primary tabular-nums">
        {number}
      </span>
      <div className="min-w-0 flex-1 py-2 text-base leading-relaxed text-ink md:text-[17px]">
        <MathText text={before} />
        <span className="whitespace-nowrap">
          {input}
          {glue && <MathText text={glue} />}
        </span>
        {rest && <MathText text={rest} />}
      </div>
      <button
        type="button"
        onClick={() => onToggleFlag(q.id)}
        aria-pressed={flagged}
        aria-label={`${number}-ci sualı sonra baxmaq üçün işarələ`}
        title={flagged ? 'İşarəli' : 'İşarələ'}
        className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-btn border transition-colors duration-150 ${
          flagged ? 'border-accent bg-accent-soft text-accent-deep' : 'border-transparent text-ink-mute hover:bg-surface-2 hover:text-ink'
        }`}
      >
        <Flag size={14} />
      </button>
    </li>
  );
});

function GapFillGroup({ items, onOpenChange, onToggleFlag }: GapFillGroupProps) {
  if (items.length === 0) return null;
  const first = items[0].number;
  const last = items[items.length - 1].number;
  const { instruction, sentence: firstStem } = splitInstruction(items[0].question.stem);
  return (
    <section aria-label={`Suallar ${first}–${last}`}>
      <p className="mb-2 text-[13px] font-semibold text-ink-soft">
        {items.length > 1 ? `Suallar ${first}–${last}` : `Sual ${first}`} · Boşluqları doldurun
      </p>
      {instruction && (
        <p className="mb-3 text-[15px] leading-relaxed whitespace-pre-line text-ink">
          <MathText text={instruction} />
        </p>
      )}
      <ol className="m-0 list-none rounded-sm border border-rule bg-bg px-4 py-1">
        {items.map((item, i) => (
          <GapRow
            key={item.question.id}
            {...item}
            stem={i === 0 ? firstStem : item.question.stem}
            onOpenChange={onOpenChange}
            onToggleFlag={onToggleFlag}
          />
        ))}
      </ol>
    </section>
  );
}

export default GapFillGroup;
