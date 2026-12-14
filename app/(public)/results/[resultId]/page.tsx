import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { getResultById } from '@/lib/db/results';
import { getExamByIdAdmin } from '@/lib/db/exams';
import { readGuestId } from '@/lib/infra/candidate';
import { formatModuleScore, formatOverallScore } from '@/lib/domain/scoring';
import { examPath } from '@/lib/domain/exam-content';
import { CARD, H1, LABEL } from '@/components/ui/type-styles';
import UnlockPanel from './UnlockPanel';

/** One candidate's attempt: never indexed. */
export const metadata: Metadata = {
  title: 'Nəticəniz',
  robots: { index: false, follow: false },
};

interface Props {
  params: Promise<{ resultId: string }>;
}

/**
 * The result a guest sees after finishing a paper without an account.
 *
 * The scores are shown in full; what an account adds is listed beside them:
 * the question-by-question review, the AI writing mark, history and the email.
 * Signing up or in returns through `/claim-results`, which moves the attempt
 * into the account and opens its full review.
 *
 * Only the guest who sat it can open it: the cookie holding their id is the
 * proof. A signed-in visitor is sent to the full review instead, through the
 * claim route if the attempt is still under their old guest id.
 */
export default async function GuestResultPage({ params }: Props) {
  const { resultId } = await params;
  const result = await getResultById(resultId);
  if (!result) notFound();

  const [{ userId }, guestId] = await Promise.all([auth(), readGuestId()]);
  if (userId) {
    if (result.userId === userId) {
      redirect(`/dashboard/analytics/${encodeURIComponent(result.examId)}/${result.attemptNumber}/review`);
    }
    if (guestId && result.userId === guestId) redirect(`/claim-results?result=${result.id}`);
    notFound();
  }
  if (!guestId || result.userId !== guestId) notFound();

  const exam = await getExamByIdAdmin(result.examId);
  const overall = formatOverallScore(result);
  const writingPending = result.moduleScores.some((m) => m.pending);
  const overallLabel = (result.examType === 'ielts' ? 'Ümumi bal (band)' : 'Ümumi bal')
    + (overall.approximate ? ' — təxmini' : '')
    + (overall.provisional ? ' — ilkin' : '');
  const minutes = Math.floor(result.durationSeconds / 60);

  return (
    <>
      <section className="border-b border-rule">
        <div className="shell flex flex-col gap-4 py-10 lg:py-14">
          <span className={LABEL}>İmtahan tamamlandı</span>
          <h1 className={H1}>{result.examTitle}</h1>
          <p className="m-0 font-mono text-[13px] text-ink-soft">
            {result.totalQuestions} sual · {minutes} dəq
          </p>
        </div>
      </section>

      <section className="border-b border-rule bg-surface-2 py-10 lg:py-14">
        <div className="shell grid items-start gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className={`${CARD} flex flex-col gap-2 px-6 py-5`}>
              <span className={LABEL}>{overallLabel}</span>
              <span className="font-mono text-[clamp(2.25rem,4vw,3rem)] leading-none font-semibold tabular-nums text-ink">
                {overall.value}
                {overall.unit === '%' ? '%' : <span className="ml-2 text-lg">{overall.unit}</span>}
              </span>
              {writingPending && (
                <p className="m-0 max-w-[60ch] text-[15px] leading-relaxed text-ink-soft">
                  Yazı hissəsi hələ qiymətləndirilməyib, ona görə ümumi bal yalnız digər bölmələrdən hesablanıb.
                </p>
              )}
            </div>

            {result.moduleScores.length > 0 && (
              <div className={`${CARD} overflow-hidden`}>
                <h2 className="m-0 border-b border-rule px-6 py-4 text-[17px] font-semibold text-ink">Bölmələr üzrə</h2>
                <ul role="list" className="m-0 divide-y divide-rule p-0">
                  {result.examType === 'sat' && typeof result.rwScaled === 'number' && (
                    <>
                      <ScoreRow name="Reading & Writing" value={String(result.rwScaled)} />
                      <ScoreRow name="Math" value={String(result.mathScaled ?? '—')} />
                    </>
                  )}
                  {result.moduleScores.map((ms) => (
                    <ScoreRow
                      key={ms.moduleIndex}
                      name={ms.moduleName}
                      value={ms.pending ? 'Hesabla açılır' : formatModuleScore(result.examType, ms)}
                      detail={ms.pending ? undefined : `${ms.correct} / ${ms.total}`}
                      muted={ms.pending}
                    />
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:col-span-5">
            <UnlockPanel
              resultId={result.id}
              writingPending={writingPending}
              examHref={exam ? examPath(exam) : '/exams'}
            />
          </aside>
        </div>
      </section>
    </>
  );
}

function ScoreRow({ name, value, detail, muted }: { name: string; value: string; detail?: string; muted?: boolean }) {
  return (
    <li className="flex items-center justify-between gap-4 px-6 py-3.5">
      <span className="min-w-0 text-base font-semibold text-ink">{name}</span>
      <span className="flex shrink-0 items-baseline gap-3">
        {detail && <span className="font-mono text-[13px] text-ink-mute">{detail}</span>}
        <span className={`font-mono text-[15px] font-semibold tabular-nums ${muted ? 'text-ink-mute' : 'text-ink'}`}>{value}</span>
      </span>
    </li>
  );
}
