'use client';

import 'katex/dist/katex.min.css';
import { useState, useMemo, useTransition, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import MathText from '@/components/ui/MathText';
import PassageText from '@/components/ui/PassageText';
import { reevaluatePendingWriting } from '@/lib/actions/results';
import { formatOverallScore, formatModuleScore } from '@/lib/domain/scoring';
import { buildReviewItems } from '@/lib/domain/review-items';
import { formatAzDate } from '@/lib/shared/az-date';
import {
  CheckCircle2, XCircle, MinusCircle, Clock, ChevronDown,
  ArrowLeft, RotateCcw, BarChart2, FileText, Pencil, TriangleAlert,
} from 'lucide-react';
import type { PublicExam } from '@/lib/db/exams';
import { BTN_PRIMARY_SM, BTN_SECONDARY_SM } from '@/components/ui/type-styles';
import { DASH_H1 } from '../../../../ui';
import type { QuestionData } from '@/lib/actions/questions';
import type { ResultDetail } from '@/lib/db/results';
import type { PlacementEstimate } from '@/lib/domain/placement';
import PlacementResultCard from '@/components/placement/PlacementResultCard';

interface Props {
  exam: PublicExam;
  questions: QuestionData[];
  result: ResultDetail;
  /** Set for placement tests: the estimated level, shown above the answers. */
  placement?: PlacementEstimate;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];


function formatTime(secs: number) {
  if (secs < 60) return `${secs}s`;
  return `${Math.floor(secs / 60)}d ${secs % 60}s`;
}


export default function ReviewClient({ exam, questions, result, placement }: Props) {
  const router = useRouter();
  const [activeModule, setActiveModule] = useState(0);
  const [expandedPassages, setExpandedPassages] = useState<Set<string>>(new Set());
  const [recheckPending, startRecheck] = useTransition();

  /*
   * The attempt drives the review; the live bank only enriches it.
   *
   * This used to iterate the live questions and look each answer up by id — a
   * join that a re-import or a deletion breaks, at which point every question
   * rendered as unanswered and wrong beneath the score the candidate had
   * actually earned, so the page blacked the whole breakdown out instead.
   *
   * `saveExamResult` snapshots what was asked onto each answer row, so the
   * breakdown no longer depends on the join: a missing question costs its
   * explanation, not the review. See `lib/domain/review-items.ts`.
   */
  const items = useMemo(
    () => buildReviewItems(result.answers, questions),
    [result.answers, questions],
  );
  const hasAnswers = result.answers.length > 0;
  const hasPendingWriting = result.answers.some(a => a.writingPending);

  // Silent auto-grade of pending essays when the results page opens. If the AI
  // is unavailable the essay stays pending (the admin panel re-runs it); we do
  // not surface an error to the student.
  function recheckWriting() {
    startRecheck(async () => {
      const res = await reevaluatePendingWriting(exam.id, result.attemptNumber);
      if ('error' in res) return;
      if (res.graded > 0) {
        toast.success('Esseniz qiymətləndirildi.');
        router.refresh();
      } else if (res.pending === 0) {
        router.refresh();
      }
    });
  }

  // Grade any still-pending essays automatically when the results page opens.
  const autoGraded = useRef(false);
  useEffect(() => {
    if (!hasPendingWriting || autoGraded.current) return;
    // Set the guard INSIDE the deferred call, not before it — otherwise Strict
    // Mode's mount→cleanup→mount cycle sets the guard on the first run and the
    // second run skips, so grading never fires.
    const t = setTimeout(() => {
      if (autoGraded.current) return;
      autoGraded.current = true;
      recheckWriting();
    }, 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasPendingWriting]);

  const moduleGroups = exam.modules.map((mod, modIdx) => ({
    mod,
    modIdx,
    qs: items.filter(it => it.moduleIndex === modIdx),
    moduleScore: result.moduleScores.find(m => m.moduleIndex === modIdx),
  }));

  /*
   * Flat, one-based numbering across the whole paper — the number the candidate
   * saw while sitting it. Taken from the answer order rather than from
   * `questions.indexOf`, which was a full scan per card and, once the bank had
   * moved on, returned -1 and printed "Sual 0".
   */
  const numberByKey = useMemo(() => {
    const map = new Map<string, number>();
    items.forEach((it, i) => map.set(it.key, i + 1));
    return map;
  }, [items]);

  const score = result.score;
  const overall = formatOverallScore(result);
  /*
   * A section still with the writing grader is left OUT of the overall figure
   * rather than counted as zero, so what is shown is a mean of the sections
   * already marked. Saying so beats presenting a partial band as a final one —
   * an essay that never grades leaves it partial permanently.
   */
  /*
   * `təxmini` is not hedging — the band tables and the SAT scaled curve are
   * both conversions this platform approximates (see `formatOverallScore`), and
   * a figure printed in the exam's own units reads as that exam's real result
   * unless it says otherwise.
   */
  const overallLabel = (result.examType === 'ielts' ? 'Ümumi bal (band)' : 'Ümumi bal')
    + (overall.approximate ? ' — təxmini' : '')
    + (overall.provisional ? ' — ilkin' : '');

  function togglePassage(qId: string) {
    setExpandedPassages(prev => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId); else next.add(qId);
      return next;
    });
  }

  const scoreTone = score >= 80 ? 'bg-correct-soft text-correct' : score >= 60 ? 'bg-accent-soft text-accent-deep' : 'bg-error-soft text-error';

  return (
    <div className="flex flex-1 flex-col">

      {/* ── Header: what was sat, when, and the result ── */}
      <header className="border-b border-rule">
        <div className="hero-enter shell flex flex-col gap-5 py-8 lg:py-10">
          <Link
            href={`/dashboard/analytics/${exam.id}`}
            className="inline-flex min-h-11 items-center gap-1.5 self-start text-[13px] font-semibold text-ink-soft underline decoration-transparent underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
          >
            <ArrowLeft size={14} /> Analitikaya qayıt
          </Link>

          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-sm bg-primary-soft px-2 py-1 text-[13px] font-semibold text-primary">{exam.tag}</span>
                <span className="rounded-sm bg-surface-3 px-2 py-1 text-[13px] font-semibold text-ink-soft">Cəhd #{result.attemptNumber}</span>
              </div>
              <h1 className={DASH_H1}>{exam.title}</h1>
              <p className="m-0 font-mono text-[13px] text-ink-soft">
                {formatAzDate(result.completedAt)}
                {' · '}{Math.floor(result.durationSeconds / 60)}:{String(result.durationSeconds % 60).padStart(2, '0')} dəq
              </p>
            </div>

            <div className="flex flex-col items-start gap-1 rounded-lg border border-rule bg-surface px-6 py-4">
              <span className="text-[13px] font-semibold text-ink-soft">{overallLabel}</span>
              <span className={`rounded-sm px-2 font-mono text-[28px] leading-[40px] font-semibold tabular-nums ${scoreTone}`}>
                {overall.value}
                {overall.unit !== '%'
                  ? <span className="ml-1.5 text-base">{overall.unit}</span>
                  : '%'}
              </span>
            </div>
          </div>

          {/* Section scores */}
          {(result.moduleScores.length > 0 || (result.examType === 'sat' && typeof result.rwScaled === 'number')) && (
            <div className="flex flex-wrap gap-2">
              {result.examType === 'sat' && typeof result.rwScaled === 'number' && (
                <>
                  <span className="rounded-sm border border-rule bg-surface px-2.5 py-1 text-[13px] font-semibold text-ink">Reading & Writing: {result.rwScaled}</span>
                  <span className="rounded-sm border border-rule bg-surface px-2.5 py-1 text-[13px] font-semibold text-ink">Math: {result.mathScaled}</span>
                </>
              )}
              {result.moduleScores.map(ms => {
                const c = ms.pending
                  ? 'bg-surface-3 text-ink-soft'
                  : ms.scorePercent >= 80 ? 'bg-correct-soft text-correct'
                  : ms.scorePercent >= 60 ? 'bg-accent-soft text-accent-deep'
                  : 'bg-error-soft text-error';
                return (
                  <span key={ms.moduleIndex} className={`rounded-sm px-2.5 py-1 text-[13px] font-semibold ${c}`}>
                    {ms.moduleName}: {formatModuleScore(result.examType, ms)}
                  </span>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Link href={`/exam-session/${exam.id}`} className={BTN_PRIMARY_SM}>
              <RotateCcw size={15} aria-hidden /> Yenidən cəhd et
            </Link>
            <Link href={`/dashboard/analytics/${exam.id}`} className={BTN_SECONDARY_SM}>
              <BarChart2 size={15} aria-hidden /> Analitika
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1 bg-surface-2 py-8 lg:py-10">
      <div className="shell"><div className="max-w-4xl">

        {placement && <PlacementResultCard estimate={placement} />}

        {/* Writing still being graded (auto — no manual action for the student) */}
        {hasPendingWriting && (
          <div role="status" className="mb-6 flex items-start gap-3 rounded-lg border border-rule bg-surface p-5">
            <RotateCcw size={18} className={`mt-0.5 shrink-0 text-primary ${recheckPending ? 'animate-spin' : ''}`} />
            <div>
              <p className="m-0 text-[15px] font-semibold text-ink">Esseniz yoxlanılır</p>
              <p className="m-0 mt-0.5 text-[15px] text-ink-soft">Yazı hissəsi süni intellekt tərəfindən qiymətləndirilir. Ümumi bal hazır olduqda avtomatik yenilənəcək; bu səhifəni bir azdan yeniləyin.</p>
            </div>
          </div>
        )}

        {!hasAnswers ? (
          <div className="rounded-lg border border-rule bg-surface p-8">
            <p className="m-0 mb-2 text-xl font-semibold text-ink">Ətraflı cavab məlumatı yoxdur</p>
            <p className="text-sm text-ink-soft">Bu cəhd üçün sual-cavab məlumatı saxlanılmayıb (köhnə nəticə).</p>
          </div>
        ) : (
          <>
            {/* Module tabs */}
            {exam.modules.length > 1 && (
              <div role="tablist" aria-label="Modullar" className="mb-5 flex gap-2 overflow-x-auto pb-1">
                {moduleGroups.map(({ mod, modIdx, moduleScore }) => (
                  <button
                    key={modIdx}
                    role="tab"
                    aria-selected={activeModule === modIdx}
                    onClick={() => setActiveModule(modIdx)}
                    className={`flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-btn px-4 text-[15px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                      activeModule === modIdx
                        ? 'border border-primary bg-primary text-on-primary'
                        : 'border border-rule bg-surface text-ink hover:bg-surface-2'
                    }`}
                  >
                    {mod.name}
                    {moduleScore && (
                      <span className={`rounded-sm px-1.5 py-0.5 font-mono text-[13px] tabular-nums ${
                        activeModule === modIdx ? 'bg-on-primary/15 text-on-primary' : 'bg-surface-2 text-ink-soft'
                      }`}>
                        {moduleScore.pending
                          ? '…'
                          : result.examType === 'ielts' && typeof moduleScore.band === 'number'
                          ? moduleScore.band.toFixed(1)
                          : `${moduleScore.scorePercent}%`}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Questions */}
            <div className="space-y-4">
              {moduleGroups[activeModule]?.qs.map((q) => {
                const answer = q.answer;
                const questionNo = numberByKey.get(q.key) ?? 0;
                const userChoice = answer.userAnswer;
                const isWriting = q.type === 'writing';
                const isUnanswered = !isWriting && userChoice === -1 && !answer.userAnswerText;
                const isCorrect = answer.isCorrect;
                const timeSecs = answer.timeSeconds;
                const questionPassage = q.passage;
                const hasPassage = !!questionPassage;
                const passageExpanded = expandedPassages.has(q.key);

                const cardBorder = isWriting
                  ? 'border-rule'
                  : isUnanswered
                  ? 'border-rule'
                  : isCorrect
                  ? 'border-correct/40'
                  : 'border-error/40';

                /*
                  Tints are DERIVED from the semantic tokens rather than picked
                  from Tailwind's palette, so they cannot drift away from the
                  ✓/✗ marks sitting on top of them. The page previously mixed
                  the two: `text-ok` (#2F5C3E) on the icon and `bg-green-50`
                  behind it, which are different greens.
                */
                const headerBg = isWriting
                  ? 'bg-accent-soft border-rule'
                  : isUnanswered
                  ? 'bg-surface-2 border-rule'
                  : isCorrect
                  ? 'bg-correct-soft border-correct/25'
                  : 'bg-error-soft border-error/25';

                return (
                  <div key={q.key} className={`overflow-hidden rounded-lg border bg-surface ${cardBorder}`}>
                    {/* Question header */}
                    <div className={`flex min-h-12 flex-wrap items-center justify-between gap-2 border-b px-5 py-2 ${headerBg}`}>
                      <div className="flex items-center gap-3">
                        {isWriting
                          ? <FileText size={16} className="text-ink-soft" />
                          : isUnanswered
                          ? <MinusCircle size={16} className="text-ink-mute" />
                          : isCorrect
                          ? <CheckCircle2 size={16} className="text-correct" />
                          : <XCircle size={16} className="text-error" />
                        }
                        <span className="text-[15px] font-semibold text-ink">
                          Sual {questionNo}
                          {q.type === 'open' && ' (Açıq)'}
                          {q.type === 'matching' && ' (Uyğunlaşdırma)'}
                          {q.type === 'writing' && ' (Yazı)'}
                        </span>
                        {/*
                          Partial credit, shown only where it can occur. A
                          matching task is marked per item, so a candidate who
                          placed three of four correctly earns 3 — the tick/cross
                          alone would report that as a flat wrong answer.
                        */}
                        {answer.marks > 1 && (
                          <span className="rounded-sm bg-surface px-2 py-0.5 font-mono text-[13px] tabular-nums text-ink-soft">
                            {answer.earnedMarks} / {answer.marks} bal
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {timeSecs > 0 && (
                          <span className="flex items-center gap-1 font-mono text-[13px] text-ink-soft">
                            <Clock size={11} /> {formatTime(timeSecs)}
                          </span>
                        )}
                        {hasPassage && (
                          <button
                            onClick={() => togglePassage(q.key)}
                            aria-expanded={passageExpanded}
                            className="flex min-h-11 cursor-pointer items-center gap-1 text-[13px] font-semibold text-ink underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-ink"
                          >
                            Mətn
                            <ChevronDown size={11} className={`transition-transform ${passageExpanded ? 'rotate-180' : ''}`} />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="p-5">
                      {/*
                        Nothing renderable survives for this one.

                        Only reachable for an attempt filed BEFORE the answer
                        snapshot shipped whose question has since been deleted
                        or re-imported. Everything filed since carries its own
                        stem and options, so it renders from the attempt alone.
                        Scoped to the single question rather than blacking out
                        the whole breakdown, which is what used to happen.
                      */}
                      {q.unavailable ? (
                        <div className="flex items-start gap-2.5 rounded-sm border border-accent bg-accent-soft px-4 py-3">
                          <TriangleAlert size={15} className="mt-0.5 shrink-0 text-accent-deep" />
                          <p className="m-0 text-sm leading-relaxed text-ink">
                            Bu sual imtahan bankından silinib və cəhdiniz onun mətnini
                            saxlamayıb, ona görə burada göstərilə bilmir. Cavabınız və balınız
                            isə yuxarıdakı nəticəyə daxildir.
                          </p>
                        </div>
                      ) : (
                      <>
                      {/* Passage (collapsible) */}
                      {hasPassage && passageExpanded && (
                        <div className="passage-body mb-4 max-h-64 overflow-y-auto rounded-sm border border-rule bg-surface-2 p-4 text-ink-soft">
                          <PassageText text={questionPassage} />
                        </div>
                      )}

                      {/* Stem — `whitespace-pre-line` so authored paragraph
                          breaks survive (renderMath emits no <br>). */}
                      <div className="mb-4 text-base leading-relaxed font-semibold whitespace-pre-line text-ink">
                        <MathText text={q.stem} className="leading-relaxed" />
                      </div>

                      {/* MCQ options */}
                      {q.type === 'mcq' && (
                        <div className="space-y-2 mb-4">
                          {q.options.map((opt, i) => {
                            const isUserChoice = userChoice === i;
                            const isCorrectOption = q.correctIndex === i;

                            /*
                              Semantic tokens, not Tailwind's palette. The badge
                              used to be `bg-green-500 text-white`, which is
                              2.28:1 — a WCAG 1.4.3 failure that the project's
                              own `--color-correct` (7.7:1 against `bg`) fixes
                              outright. Same story for the red at 3.76:1.
                            */
                            let cls = 'border border-rule bg-bg text-ink';
                            if (isCorrectOption) cls = 'border-2 border-correct bg-correct-soft text-ink';
                            else if (isUserChoice && !isCorrectOption) cls = 'border-2 border-error bg-error-soft text-ink';

                            /*
                              The tick, the cross and the colour were the ONLY
                              things saying which option was right and which the
                              candidate picked — and every icon here is
                              `aria-hidden`, so a screen reader read four
                              indistinguishable options (WCAG 1.4.1, Use of
                              Colour). This is that information as text.
                            */
                            const marker = isCorrectOption && isUserChoice
                              ? 'Sizin cavabınız — düzgün'
                              : isCorrectOption
                              ? 'Düzgün cavab'
                              : isUserChoice
                              ? 'Sizin cavabınız — yanlış'
                              : null;

                            return (
                              <div key={i} className={`flex min-h-11 items-start gap-3 rounded-sm px-4 py-2.5 ${cls}`}>
                                <span className={`shrink-0 pt-0.5 font-mono text-[13px] font-semibold ${
                                  isCorrectOption ? 'text-correct' : isUserChoice ? 'text-error' : 'text-ink-soft'
                                }`}>
                                  {OPTION_LABELS[i]}
                                </span>
                                <div className="flex-1 text-base">
                                  {marker && <span className="sr-only">{marker}. </span>}
                                  <MathText text={opt} className="leading-relaxed" />
                                </div>
                                {isCorrectOption && <CheckCircle2 size={15} className="text-correct shrink-0 mt-0.5" />}
                                {isUserChoice && !isCorrectOption && <XCircle size={15} className="text-error shrink-0 mt-0.5" />}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Matching review */}
                      {q.type === 'matching' && q.matchItems.length > 0 && (
                        <div className="space-y-2 mb-4">
                          {(() => {
                            let userMatches: number[] = [];
                            try {
                              if (answer.userAnswerText) userMatches = JSON.parse(answer.userAnswerText);
                            } catch { /* ignore */ }
                            return q.matchItems.map((item, idx) => {
                              const userPick = userMatches[idx] ?? -1;
                              const correctPick = q.correctMatching[idx] ?? -1;
                              const itemCorrect = userPick === correctPick;
                              const cls = userPick === -1
                                ? 'border border-rule bg-bg'
                                : itemCorrect
                                ? 'border-2 border-correct bg-correct-soft'
                                : 'border-2 border-error bg-error-soft';
                              return (
                                <div key={idx} className={`flex items-start gap-3 rounded-sm px-4 py-2.5 ${cls}`}>
                                  <span className={`shrink-0 pt-0.5 font-mono text-[13px] font-semibold ${
                                    itemCorrect ? 'text-correct' : userPick === -1 ? 'text-ink-soft' : 'text-error'
                                  }`}>
                                    {idx + 1}
                                  </span>
                                  <div className="flex-1 text-base">
                                    <p className="font-medium text-ink mb-1"><MathText text={item} className="leading-relaxed" /></p>
                                    {userPick >= 0 && !itemCorrect && (
                                      <p className="m-0 text-[15px] text-error">Sizin: {OPTION_LABELS[userPick]}. {q.options[userPick]}</p>
                                    )}
                                    <p className="m-0 text-[15px] font-semibold text-correct">Doğru: {OPTION_LABELS[correctPick]}. {q.options[correctPick]}</p>
                                  </div>
                                  {itemCorrect
                                    ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-correct" />
                                    : <XCircle size={15} className="text-error shrink-0 mt-0.5" />
                                  }
                                </div>
                              );
                            });
                          })()}
                        </div>
                      )}

                      {/*
                        Open-answer review. Previously an open question rendered
                        only its explanation, so the student could see neither
                        what they typed nor what would have been accepted —
                        leaving no way to tell a wrong answer from a typo.
                      */}
                      {q.type === 'open' && (() => {
                        const typed    = answer.userAnswerText.trim();
                        const accepted = q.openAnswers.filter(a => a.trim());
                        return (
                          <div className="space-y-2 mb-4">
                            <div className={`px-4 py-3 rounded-sm ${
                              !typed ? 'border border-rule bg-bg'
                                : isCorrect ? 'border-2 border-correct bg-correct-soft'
                                : 'border-2 border-error bg-error-soft'
                            }`}>
                              <p className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft">
                                <Pencil size={11} /> Sizin cavabınız
                              </p>
                              {typed ? (
                                <p className={`text-sm font-medium m-0 whitespace-pre-wrap ${
                                  isCorrect ? 'text-ink' : 'text-ink'
                                }`}>
                                  {typed}
                                </p>
                              ) : (
                                <p className="text-sm text-ink-mute m-0">Cavab verilməyib.</p>
                              )}
                            </div>

                            {accepted.length > 0 && (
                              <div className="rounded-sm border-2 border-correct bg-correct-soft px-4 py-3">
                                <p className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft">
                                  <CheckCircle2 size={11} className="text-correct" />
                                  {accepted.length > 1 ? 'Qəbul edilən cavablar' : 'Doğru cavab'}
                                </p>
                                <p className="text-sm font-medium text-ink m-0">
                                  {accepted.join('  ·  ')}
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* Writing: student essay + AI feedback */}
                      {q.type === 'writing' && (() => {
                        const writingAnswer = answer;
                        const essay = writingAnswer.userAnswerText;
                        const bandScore = writingAnswer.writingScore;
                        const wordCount = writingAnswer.writingWordCount;
                        const criteria = writingAnswer.writingCriteria ?? [];
                        const aiFeedback = writingAnswer.aiFeedback;
                        const bandColor = bandScore !== undefined
                          ? bandScore >= 7 ? 'text-correct' : bandScore >= 5 ? 'text-accent-deep' : 'text-error'
                          : 'text-ink-mute';
                        return (
                          <div className="space-y-3 mb-4">
                            {essay ? (
                              <div className="rounded-sm border border-rule bg-surface-2 p-4">
                                <p className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft">
                                  <FileText size={11} /> Sizin cavabınız {wordCount ? `· ${wordCount} söz` : ''}
                                </p>
                                <p className="text-sm text-ink leading-relaxed whitespace-pre-wrap">{essay}</p>
                              </div>
                            ) : (
                              <div className="rounded-sm border border-rule bg-surface-2 p-4">
                                <p className="text-sm text-ink-mute">Cavab verilməyib.</p>
                              </div>
                            )}

                            {/* Essay awaiting grading (auto) */}
                            {essay && writingAnswer.writingPending && (
                              <div className="rounded-sm border border-rule bg-surface-2 p-4">
                                <div className="flex items-center gap-2">
                                  <RotateCcw size={14} className={`text-ink-soft ${recheckPending ? 'animate-spin' : ''}`} />
                                  <p className="text-sm font-medium text-ink">Esseniz yoxlanılır…</p>
                                </div>
                                {aiFeedback && <p className="text-sm text-ink leading-relaxed mt-2">{aiFeedback}</p>}
                              </div>
                            )}

                            {/* AI band score */}
                            {!writingAnswer.writingPending && bandScore !== undefined && (
                              <div className="rounded-sm border border-rule bg-surface-2 p-4">
                                <div className="flex items-center justify-between mb-3">
                                  {/* One colour only. This carried `text-ink-mute` as well —
                                      inherited from the shared label class string — and rendered
                                      purple purely because Tailwind emits `text-ink-soft` later
                                      in the stylesheet than `text-ink-mute`. Correct by accident
                                      is not correct: reordering the theme would have silently
                                      turned this label grey. */}
                                  <p className="text-[13px] font-semibold text-ink-soft">AI Qiymətləndirməsi</p>
                                  <span className={`font-mono text-2xl font-semibold tabular-nums ${bandColor}`}>
                                    {bandScore.toFixed(1)} <span className="text-sm font-medium text-ink-mute">/ 9</span>
                                  </span>
                                </div>

                                {criteria.length > 0 && (
                                  <div className="space-y-2 mb-3">
                                    {criteria.map((c, ci) => (
                                      <div key={ci} className="flex items-start gap-2">
                                        <span className={`shrink-0 rounded-sm px-2 py-0.5 font-mono text-[13px] font-semibold tabular-nums ${
                                          c.score >= 7 ? 'bg-correct-soft text-correct' : c.score >= 5 ? 'bg-accent-soft text-accent-deep' : 'bg-error-soft text-error'
                                        }`}>
                                          {c.score}
                                        </span>
                                        <div className="min-w-0">
                                          <p className="text-sm font-medium text-ink">{c.criterion}</p>
                                          <p className="text-sm text-ink-soft leading-relaxed">{c.comment}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {aiFeedback && (
                                  <p className="text-sm text-ink leading-relaxed border-t border-rule pt-3">{aiFeedback}</p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* Image display */}
                      {q.imageUrl && (
                        <div className="mb-4">
                          <Image
                            src={q.imageUrl}
                            alt="Sual diaqramı"
                            width={0}
                            height={0}
                            sizes="(max-width: 768px) 100vw, 28rem"
                            className="h-auto w-full max-w-md rounded-sm border border-rule"
                          />
                        </div>
                      )}

                      {/* Explanation */}
                      {q.explanation && (
                        <div className="mt-3 rounded-sm bg-surface-2 p-4">
                          {/* This one was actually broken: `text-ink-mute` is emitted AFTER
                              `text-ink-soft`, so it won, and the heading rendered grey inside a
                              blue card whose border and body text are both blue. */}
                          <p className="text-[13px] font-semibold text-ink-soft mb-1">İzahat</p>
                          <div className="text-[15px] leading-relaxed text-ink">
                            <MathText text={q.explanation} className="leading-relaxed" />
                          </div>
                        </div>
                      )}

                      {/*
                        The question has since left the bank, so the extras that
                        are NOT snapshotted — the explanation, the accepted open
                        answers, the matching key — cannot be shown. What was
                        asked and how it was marked come from the attempt and
                        are above, unaffected. Said plainly so a missing
                        explanation does not read as an empty one.
                      */}
                      {q.questionMissing && (
                        <p className="m-0 mt-3 text-sm leading-relaxed text-ink-soft">
                          Bu sual imtahan bankında dəyişdirilib və ya silinib — izahat və
                          cavab açarı əlçatan deyil. Yuxarıdakı sual mətni və cavabınız
                          cəhdinizdən olduğu kimi saxlanılıb.
                        </p>
                      )}
                      </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div></div>
      </div>
    </div>
  );
}
