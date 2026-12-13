import { auth } from '@clerk/nextjs/server';
import { getUserResults } from '@/lib/db/results';
import { getActiveExams } from '@/lib/db/exams';
import { formatOverallScore } from '@/lib/domain/scoring';
import { examTypeLabel } from '@/lib/domain/exam-types';
import { ownedExamIds } from '@/lib/db/entitlements';
import AnalyticsView from './AnalyticsView';

export const metadata = { title: 'Nəticələr' };

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('az-AZ', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

type ScoreFields = {
  score: number;
  examType?: string;
  overallBand?: number;
  totalScaled?: number;
};

/**
 * Average and best for ONE exam type, expressed in that type's own unit.
 *
 * Aggregating across types was meaningless: a 100% General English paper and a
 * Band 6.5 IELTS paper are not comparable quantities, so a single "best" told
 * the student nothing except which of their exams happened to be easiest.
 * Bands and scaled scores are averaged natively; anything else stays a percent.
 */
function aggregate(type: string | undefined, rs: ScoreFields[]): { avg: string; best: string; isPercent: boolean } {
  const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

  if (type === 'ielts' && rs.every(r => typeof r.overallBand === 'number')) {
    const bands = rs.map(r => r.overallBand!);
    // IELTS reports to the nearest half band — averaging to 2dp would invent
    // precision the scale does not have.
    const avg = Math.round(mean(bands) * 2) / 2;
    return { avg: `${avg.toFixed(1)} Band`, best: `${Math.max(...bands).toFixed(1)} Band`, isPercent: false };
  }

  if (type === 'sat' && rs.every(r => typeof r.totalScaled === 'number')) {
    const scaled = rs.map(r => r.totalScaled!);
    return { avg: `${Math.round(mean(scaled))}`, best: `${Math.max(...scaled)}`, isPercent: false };
  }

  const pct = rs.map(r => r.score);
  return { avg: `${Math.round(mean(pct))}%`, best: `${Math.max(...pct)}%`, isPercent: true };
}

export default async function AnalyticsPage() {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  const [results, allExams, owned] = await Promise.all([
    getUserResults(userId),
    getActiveExams(),
    ownedExamIds(userId),
  ]);

  const purchasedIds = new Set(owned);
  const purchasedExams = allExams.filter(e => purchasedIds.has(e.id));

  const byExam = new Map<string, typeof results>();
  for (const r of results) {
    if (!byExam.has(r.examId)) byExam.set(r.examId, []);
    byExam.get(r.examId)!.push(r);
  }

  const attemptedExams = purchasedExams.filter(e => byExam.has(e.id));
  const notAttemptedCount = purchasedExams.length - attemptedExams.length;

  const totalAttempts = results.length;

  // Grouped by exam type so averages compare like with like. The type is taken
  // from the exam record, falling back to whatever the result stored, so
  // attempts on an exam that was later removed still land in a group.
  const typeGroups = (() => {
    const byType = new Map<string, typeof results>();
    for (const r of results) {
      const type = allExams.find(e => e.id === r.examId)?.type ?? r.examType ?? 'other';
      if (!byType.has(type)) byType.set(type, []);
      byType.get(type)!.push(r);
    }
    return Array.from(byType.entries())
      .map(([type, rs]) => ({
        type,
        label: examTypeLabel(type),
        count: rs.length,
        ...aggregate(type, rs),
        avgPercent: Math.round(rs.reduce((s, r) => s + r.score, 0) / rs.length),
      }))
      .sort((a, b) => b.count - a.count);
  })();

  const label = (r: (typeof results)[number]) => {
    const d = formatOverallScore(r);
    return d.unit !== '%' ? `${d.value} ${d.unit}` : `${d.value}%`;
  };

  return (
    <AnalyticsView
      totalAttempts={totalAttempts}
      hasExams={purchasedExams.length > 0}
      notAttemptedCount={notAttemptedCount}
      typeGroups={typeGroups.map(({ type, label: typeLabel, count, avg, best }) => ({ type, label: typeLabel, count, avg, best }))}
      exams={attemptedExams.map((exam) => {
        const examResults = byExam.get(exam.id)!;
        const bestResult = examResults.reduce((a, b) => (b.score > a.score ? b : a));
        const last = examResults[0];
        return {
          id: exam.id,
          tag: exam.tag,
          title: exam.title,
          minutes: exam.durationMinutes - exam.modules.reduce((s, m) => s + m.breakAfterMinutes, 0),
          attemptCount: examResults.length,
          best: { score: bestResult.score, label: label(bestResult) },
          last: examResults.length > 1 ? { score: last.score, label: label(last) } : null,
          attempts: examResults.slice(0, 3).map((r) => ({
            id: r.id,
            n: r.attemptNumber,
            date: formatDate(r.completedAt),
            duration: formatDuration(r.durationSeconds),
            score: r.score,
            scoreLabel: label(r),
            reviewHref: `/dashboard/analytics/${exam.id}/${r.attemptNumber}/review`,
          })),
          more: examResults.length > 3,
        };
      })}
    />
  );
}
