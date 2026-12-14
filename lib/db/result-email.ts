import 'server-only';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/infra/db';
import { examResults, userSettings } from '@/lib/db/schema';
import { getUserContact } from '@/lib/db/users';
import { sendMail } from '@/lib/infra/mail';
import { resultEmail } from '@/lib/domain/emails';
import { absoluteUrl } from '@/lib/shared/seo';
import { captureException } from '@/lib/infra/observability';
import { isGuestId } from '@/lib/infra/candidate';

/**
 * Email a filed result to its candidate, built from the stored row so it shows
 * exactly what the results page shows.
 *
 * Skipped for a candidate who switched result emails off in Settings, for a
 * deleted account, and for a guest, who has no address yet: claiming the
 * attempt into an account sends it then (see `app/claim-results`).
 *
 * Never throws: an email must not fail what triggered it. Keyed on the result
 * id, so it reaches each attempt once.
 */
export async function sendResultEmail(resultId: string): Promise<void> {
  try {
    const [r] = await db
      .select({
        userId:          examResults.userId,
        examId:          examResults.examId,
        examTitle:       examResults.examTitle,
        examType:        examResults.examType,
        attemptNumber:   examResults.attemptNumber,
        score:           examResults.score,
        overallBand:     examResults.overallBand,
        totalScaled:     examResults.totalScaled,
        durationSeconds: examResults.durationSeconds,
        moduleScores:    examResults.moduleScores,
      })
      .from(examResults)
      .where(eq(examResults.id, resultId))
      .limit(1);
    if (!r || isGuestId(r.userId)) return;

    const [pref] = await db
      .select({ emailResults: userSettings.emailResults })
      .from(userSettings)
      .where(eq(userSettings.userId, r.userId))
      .limit(1);
    if (pref && !pref.emailResults) return;

    const contact = await getUserContact(r.userId);
    if (!contact) return;

    await sendMail({
      to: contact.email,
      idempotencyKey: `result/${resultId}`,
      ...resultEmail({
        firstName:       contact.firstName,
        examTitle:       r.examTitle,
        examType:        r.examType ?? '',
        attemptNumber:   r.attemptNumber,
        scorePercent:    Number(r.score),
        overallBand:     r.overallBand == null ? undefined : Number(r.overallBand),
        totalScaled:     r.totalScaled ?? undefined,
        durationSeconds: r.durationSeconds,
        modules: r.moduleScores.map(m => ({
          name:    m.moduleName,
          correct: m.correct,
          total:   m.total,
          percent: m.scorePercent,
          band:    m.band,
          pending: m.pending,
        })),
        reviewUrl: absoluteUrl(`/dashboard/analytics/${encodeURIComponent(r.examId)}/${r.attemptNumber}/review`),
      }),
    });
  } catch (err) {
    void captureException(err, { tags: { action: 'sendResultEmail' }, extra: { resultId } });
  }
}
