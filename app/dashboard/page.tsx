import { redirect } from 'next/navigation';
import { auth, currentUser } from '@clerk/nextjs/server';
import { readGuestId } from '@/lib/infra/candidate';
import { getAllExams } from '@/lib/db/exams';
import { getUserResults } from '@/lib/db/results';
import { getUserSettings } from '@/lib/actions/settings';
import { formatOverallScore } from '@/lib/domain/scoring';
import { ownedExamIds } from '@/lib/db/entitlements';
import { reconcilePurchase } from '@/lib/payments/reconcile';
import { PAYMENTS_ENABLED } from '@/lib/shared/payments';
import { captureException } from '@/lib/infra/observability';
import type { MyExamRow } from './MyExamsList';
import DashboardOverview from './DashboardOverview';

import { examTypeLabel, isPublicExamType } from '@/lib/domain/exam-types';
import { examPath, typePath } from '@/lib/domain/exam-content';

function weekAgoMs(): number {
  return Date.now() - 7 * 24 * 60 * 60 * 1000;
}

function todayString() {
  const text = new Date().toLocaleDateString('az-AZ', {
    weekday: 'long', day: 'numeric', month: 'long',
  });
  return text.charAt(0).toLocaleUpperCase('az-AZ') + text.slice(1);
}

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString('az-AZ', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });
}

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const metadata = { title: 'Panel' };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ purchased?: string; claim?: string }>;
}) {
  const user = await currentUser();
  if (!user) return (await auth()).redirectToSignIn();

  // A guest cookie on a signed-in visitor means work done as a guest has not
  // been moved into the account yet: they signed up from the navbar rather
  // than their result page, or the Google flow dropped the return address.
  // /claim-results moves it and clears the cookie. When the move fails it
  // returns here with ?claim=failed and keeps the cookie, so the next visit
  // retries instead of looping.
  const { purchased, claim } = await searchParams;
  if (claim !== 'failed' && await readGuestId()) redirect('/claim-results');

  // The bank redirects here on success (?purchased=<examId>). If the webhook
  // hasn't landed yet, reconcile against Epoint's get-status so the buyer gets
  // access immediately instead of staring at a page that doesn't show the exam.
  // Parked with the rest of checkout: while payments are off nothing redirects
  // here with the param, and a hand-typed one must not reach Epoint's API.
  if (PAYMENTS_ENABLED && purchased) {
    // Never let a reconcile hiccup break the dashboard render — but report it.
    // A buyer who lands here without access is a support ticket, and swallowing
    // the cause silently is how it stays unexplained.
    try {
      await reconcilePurchase(user.id, purchased);
    } catch (err) {
      void captureException(err, {
        tags: { page: 'dashboard', step: 'reconcilePurchase' },
        extra: { userId: user.id, examId: purchased },
      });
    }
  }

  /*
   * The WHOLE catalog, not just the active part.
   *
   * A purchased exam that an admin has since deactivated must stay on its
   * buyer's dashboard — filtering through the active catalog made both the exam
   * and its entire result history vanish from the page of the person who paid
   * for it. `exploreExams` re-applies the active filter below, so nothing off
   * sale is ever offered.
   */
  const [allExams, results, purchasedIds, userSettings] = await Promise.all([
    getAllExams(),
    getUserResults(user.id),
    ownedExamIds(user.id),
    getUserSettings(),
  ]);

  const owned = new Set(purchasedIds);
  const purchasedExams = allExams.filter(e => owned.has(e.id));
  // Only what is actually on sale can be explored.
  const exploreExams   = allExams.filter(e => e.isActive && isPublicExamType(e.type) && !owned.has(e.id)).slice(0, 3);

  const lastResultByExam = new Map<string, (typeof results)[0]>();
  for (const r of results) {
    if (!lastResultByExam.has(r.examId)) lastResultByExam.set(r.examId, r);
  }

  /*
   * Only results whose exam still exists.
   *
   * Each of these links to a review page that resolves the exam and calls
   * `notFound()` when it is gone — so an attempt on a DELETED exam rendered as
   * a dead link on the candidate's own dashboard. `allExams` now includes
   * inactive ones, so merely taking an exam off sale no longer erases the
   * candidate's history of sitting it; only a real deletion does.
   */
  const liveExamIds = new Set(allExams.map(e => e.id));
  const recentResults = results.filter(r => liveExamIds.has(r.examId)).slice(0, 6);

  const resultsByType = new Map<string, typeof results>();
  for (const r of results) {
    const exam = allExams.find(e => e.id === r.examId);
    if (!exam) continue;
    if (!resultsByType.has(exam.type)) resultsByType.set(exam.type, []);
    resultsByType.get(exam.type)!.push(r);
  }
  const typeAvgs = Array.from(resultsByType.entries()).map(([type, typeResults]) => ({
    type,
    label: examTypeLabel(type),
    avg: Math.round(typeResults.reduce((s, r) => s + r.score, 0) / typeResults.length),
    count: typeResults.length,
  })).sort((a, b) => b.count - a.count);

  const weeklyAttempts = results.filter(r => new Date(r.completedAt).getTime() >= weekAgoMs()).length;

  const dominantType = typeAvgs.length > 0 ? typeAvgs[0].type : null;
  const dominantResults = dominantType
    ? results.filter(r => allExams.find(e => e.id === r.examId)?.type === dominantType)
    : [];
  const last3Avg = dominantResults.length >= 3
    ? Math.round(dominantResults.slice(0, 3).reduce((s, r) => s + r.score, 0) / 3)
    : null;
  const prev3Avg = dominantResults.length >= 6
    ? Math.round(dominantResults.slice(3, 6).reduce((s, r) => s + r.score, 0) / 3)
    : dominantResults.length >= 4
      ? Math.round(dominantResults.slice(3).reduce((s, r) => s + r.score, 0) / (dominantResults.length - 3))
      : null;
  const scoreTrend = last3Avg != null && prev3Avg != null ? last3Avg - prev3Avg : null;

  const countdown = (() => {
    if (!userSettings?.targetExamDate) return null;
    const target = new Date(userSettings.targetExamDate);
    const now    = new Date();
    now.setHours(0, 0, 0, 0);
    target.setHours(0, 0, 0, 0);
    const days = Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (days < 0) return null;
    const type = (userSettings.targetExamType ?? 'sat') as string;
    return {
      days, type,
      dateStr: new Date(userSettings.targetExamDate).toLocaleDateString('az-AZ', {
        day: 'numeric', month: 'long', year: 'numeric',
      }),
    };
  })();

  const nextStep = (() => {
    if (purchasedExams.length === 0) return {
      label: 'İlk sınağınızı əldə edin',
      desc: 'Mövcud sınaqları kəşf edin və hazırlığa başlayın.',
      href: '/exams', cta: 'Kataloqa bax',
    };
    // Names the exam, not its type. This used to read "<TAG> sınağınızı
    // başladın!", which looked like the platform was pitching a product the
    // student hadn't bought — when in fact it is one they already own and
    // simply haven't opened.
    const untouched = purchasedExams.find(e => !lastResultByExam.has(e.id));
    if (untouched) return {
      label: 'Başlanmamış sınağınız var',
      desc: `"${untouched.title}" — hələ heç bir cəhd etməmisiniz.`,
      href: `/exam-session/${untouched.id}`, cta: 'İndi başla',
    };
    const worst = purchasedExams
      .map(e => ({ exam: e, score: lastResultByExam.get(e.id)!.score }))
      .sort((a, b) => a.score - b.score)[0];
    if (worst.score < 80) return {
      label: 'Nəticənizi yaxşılaşdırın',
      desc: `"${worst.exam.title}" — son nəticə ${worst.score}%.`,
      href: `/exam-session/${worst.exam.id}`, cta: 'Yenidən cəhd et',
    };
    return {
      label: 'Yeni sınaq kəşf edin',
      desc: 'Bütün sınaqlarınızda yaxşı nəticə göstərdiniz.',
      href: '/exams', cta: 'Kataloqa bax',
    };
  })();

  // Flattened for the client list, which owns the search/filter/sort controls.
  const myExamRows: MyExamRow[] = purchasedExams.map(exam => {
    const last = lastResultByExam.get(exam.id) ?? null;
    const disp = last ? formatOverallScore(last) : null;
    return {
      id:                exam.id,
      title:             exam.title,
      tag:               exam.tag,
      type:              exam.type,
      typeLabel:         examTypeLabel(exam.type),
      minutes:           exam.durationMinutes - exam.modules.reduce((s, m) => s + m.breakAfterMinutes, 0),
      totalQuestions:    exam.totalQuestions,
      attemptCount:      results.filter(r => r.examId === exam.id).length,
      lastScore:         last?.score ?? null,
      lastScoreLabel:    disp ? (disp.unit !== '%' ? `${disp.value} ${disp.unit}` : `${disp.value}%`) : null,
      lastAttemptNumber: last?.attemptNumber ?? null,
      lastCompletedAt:   last?.completedAt ?? null,
    };
  });

  return (
    <DashboardOverview
      firstName={user.firstName ?? 'Tələbə'}
      today={todayString()}
      examCount={purchasedExams.length}
      attemptCount={results.length}
      weeklyAttempts={weeklyAttempts}
      typeAvgs={typeAvgs}
      scoreTrend={scoreTrend}
      nextStep={nextStep}
      myExams={myExamRows}
      explore={exploreExams.map((exam) => ({
        id: exam.id,
        href: examPath(exam),
        tag: exam.tag,
        title: exam.title,
        minutes: exam.durationMinutes - exam.modules.reduce((s, m) => s + m.breakAfterMinutes, 0),
        questions: exam.totalQuestions,
      }))}
      recent={recentResults.map((r) => {
        const d = formatOverallScore(r);
        return {
          id: r.id,
          href: `/dashboard/analytics/${r.examId}/${r.attemptNumber}/review`,
          examTitle: r.examTitle,
          when: shortDate(r.completedAt),
          duration: formatDuration(r.durationSeconds),
          score: r.score,
          scoreLabel: d.unit !== '%' ? `${d.value} ${d.unit}` : `${d.value}%`,
        };
      })}
      countdown={countdown && {
        days: countdown.days,
        dateStr: countdown.dateStr,
        href: typePath(countdown.type),
      }}
    />
  );
}
