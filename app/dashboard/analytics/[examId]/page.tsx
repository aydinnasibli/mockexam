import { notFound, redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { getExamResults } from '@/lib/db/results';
import { getExamById, getExamByIdAdmin } from '@/lib/db/exams';
import { isPublicExamType } from '@/lib/domain/exam-types';
import { formatOverallScore, formatModuleScore, roundHalfBand, pickBestAttempt } from '@/lib/domain/scoring';
import { hasExamAccess } from '@/lib/db/entitlements';
import { examPath } from '@/lib/domain/exam-content';
import ExamAnalyticsView from './ExamAnalyticsView';

interface Props {
  params: Promise<{ examId: string }>;
}

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}s ${m}d ${s}s`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('az-AZ', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export async function generateMetadata({ params }: Props) {
  const { examId } = await params;
  const exam = await getExamById(examId);
  if (!exam) return {};
  return { title: `${exam.title} — Nəticələr` };
}

export default async function ExamAnalyticsPage({ params }: Props) {
  const { examId } = await params;
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  /*
   * The exam is fetched ALONGSIDE the access check, not after it, because the
   * denial redirect needs it: papers live at `/exams/<type>/<id>` and the type
   * is only on the record. Sending a denied visitor to the legacy `/exams/<id>`
   * would work — it permanently redirects — but it would spend a round trip to
   * land somewhere this page already knew.
   */
  // `getExamByIdAdmin`: a past buyer keeps their analytics for a paper that
  // is now inactive or of a hidden type; `hasExamAccess` is the gate.
  const [access, exam] = await Promise.all([
    hasExamAccess(userId, examId),
    getExamByIdAdmin(examId),
  ]);
  if (!access) redirect(exam?.isActive && isPublicExamType(exam.type) ? examPath(exam) : '/exams');

  const results = await getExamResults(userId, examId);

  if (!exam) notFound();

  const attempts   = results.length;
  const avg        = attempts > 0 ? Math.round(results.reduce((s, r) => s + r.score, 0) / attempts) : null;
  const last       = results[0] ?? null;

  // Best/average shown in the exam's real units (IELTS band / SAT scaled / %).
  // Ranked in the unit it is DISPLAYED in — taking the maximum percentage and
  // then printing that attempt's band could show a band that was not the best.
  const bestResult = pickBestAttempt(results, exam.type);
  const bestDisp   = bestResult ? formatOverallScore(bestResult) : null;
  // The headline's colour belongs to the attempt actually being shown.
  const best       = bestResult?.score ?? null;
  const avgDisp    = (() => {
    if (exam.type === 'ielts') {
      const bands = results.map(r => r.overallBand).filter((x): x is number => typeof x === 'number');
      return bands.length ? { value: roundHalfBand(bands.reduce((a, b) => a + b, 0) / bands.length).toFixed(1), unit: 'Band' } : null;
    }
    if (exam.type === 'sat') {
      const tot = results.map(r => r.totalScaled).filter((x): x is number => typeof x === 'number');
      return tot.length ? { value: String(Math.round(tot.reduce((a, b) => a + b, 0) / tot.length)), unit: '/ 1600' } : null;
    }
    return avg != null ? { value: String(avg), unit: '%' } : null;
  })();
  const examNetMin = exam.durationMinutes - exam.modules.reduce((s, m) => s + m.breakAfterMinutes, 0);
  const expectedSecPerQ = exam.totalQuestions > 0 ? (examNetMin * 60) / exam.totalQuestions : 0;

  const efficiency = (() => {
    // `last.totalQuestions` is the attempt's own graded count, which can be 0
    // (a bank emptied after the attempt); dividing by it printed NaN.
    if (!last || exam.totalQuestions === 0 || last.totalQuestions === 0 || expectedSecPerQ === 0) return null;
    const actual = last.durationSeconds / last.totalQuestions;
    const ratio = actual / expectedSecPerQ;
    return {
      expected: Math.round(expectedSecPerQ),
      actual: Math.round(actual),
      verdict: ratio < 0.7 ? 'Çox sürətli' : ratio > 1.3 ? 'Yavaş' : 'Normal',
      tone: (ratio < 0.7 ? 'warn' : ratio > 1.3 ? 'error' : 'ok') as 'ok' | 'warn' | 'error',
      modules: exam.modules.map((mod) => ({
        name: mod.name,
        minutes: mod.durationMinutes,
        pct: Math.round(((mod.durationMinutes * 60) / (examNetMin * 60)) * 100),
      })),
    };
  })();

  const breakdown = results.some(r => r.moduleScores.length > 0)
    ? exam.modules.flatMap((mod, modIdx) => {
        const latest = results.find(r => r.moduleScores.some(m => m.moduleIndex === modIdx));
        const ms = latest?.moduleScores.find(m => m.moduleIndex === modIdx);
        if (!ms) return [];
        return [{
          name: mod.name,
          label: exam.type === 'ielts' ? formatModuleScore(exam.type, ms) : `${ms.correct}/${ms.total} · ${ms.scorePercent}%`,
          pct: ms.scorePercent,
        }];
      })
    : [];

  return (
    <ExamAnalyticsView
      exam={{ id: exam.id, tag: exam.tag, title: exam.title, minutes: examNetMin, questions: exam.totalQuestions, modules: exam.modules.length }}
      attempts={attempts}
      best={bestDisp && best != null ? {
        value: bestDisp.value,
        unit: bestDisp.unit,
        // Provisional while a section is still with the writing grader;
        // approximate whenever the unit is a converted band or scaled score.
        label: `${bestDisp.approximate ? 'Ən yaxşı bal (təxmini)' : 'Ən yaxşı bal'}${bestDisp.provisional ? ', ilkin' : ''}`,
      } : null}
      avg={avgDisp}
      trend={[...results].reverse().map((r) => ({ attempt: r.attemptNumber, score: r.score }))}
      efficiency={efficiency}
      breakdown={breakdown}
      history={results.map((r) => {
        const d = formatOverallScore(r);
        return {
          id: r.id,
          n: r.attemptNumber,
          isBest: r.attemptNumber === bestResult?.attemptNumber,
          date: formatDate(r.completedAt),
          duration: formatDuration(r.durationSeconds),
          score: r.score,
          scoreLabel: d.unit !== '%' ? `${d.value} ${d.unit}` : `${d.value}%`,
          reviewHref: `/dashboard/analytics/${exam.id}/${r.attemptNumber}/review`,
          modules: r.moduleScores.map((ms) => ({
            key: ms.moduleIndex,
            label: `${ms.moduleName}: ${formatModuleScore(r.examType, ms)}`,
            pct: ms.scorePercent,
          })),
        };
      })}
    />
  );
}
