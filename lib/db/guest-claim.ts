import 'server-only';
import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '@/lib/infra/db';
import { examResults, examSessions, playedAudio, users } from '@/lib/db/schema';
import { isGuestId } from '@/lib/infra/candidate';

export interface ClaimedResult {
  id: string;
  examId: string;
  attemptNumber: number;
  hasPendingWriting: boolean;
}

/**
 * Move everything a guest did into the account they just signed up or in to.
 *
 * Results are renumbered as they move: a guest's attempt #1 lands after the
 * account's own attempts at that paper, in the order the guest filed them, so
 * `(user_id, exam_id, attempt_number)` stays unique and history reads in time
 * order. The new numbers are all above the account's current maximum and
 * distinct from each other, so no row collides with another mid-update.
 *
 * A running session and played-audio claims move too, unless the account
 * already has its own for that paper; the account's copy wins, and the guest's
 * leftover goes with the guest row, whose delete cascades.
 *
 * One `db.batch`, which Neon runs as a single transaction: the work is moved
 * completely or not at all. Repeating it is harmless, because the guest row and
 * everything under it is gone after the first success.
 */
export async function claimGuestWork(userId: string, guestId: string): Promise<ClaimedResult[]> {
  if (!userId || isGuestId(userId) || !isGuestId(guestId)) return [];

  const pending = await db
    .select({ id: examResults.id })
    .from(examResults)
    .where(eq(examResults.userId, guestId))
    .orderBy(asc(examResults.completedAt));
  const ids = pending.map(r => r.id);

  /*
   * Every subquery in an UPDATE reads the table as it was before the statement,
   * so the guest's rows are still the guest's while each new number is worked
   * out: the account's current maximum for that paper, plus this row's place
   * among the guest's own attempts at it. The outer row is named by its table
   * (`exam_results.…`) because the subqueries alias their own copy.
   */
  const accountMax = sql`(SELECT coalesce(max(u.attempt_number), 0) FROM exam_results u
                           WHERE u.user_id = ${userId} AND u.exam_id = exam_results.exam_id)`;
  const guestRank = sql`(SELECT count(*) FROM exam_results g
                          WHERE g.user_id = ${guestId} AND g.exam_id = exam_results.exam_id
                            AND (g.completed_at, g.id) <= (exam_results.completed_at, exam_results.id))`;

  await db.batch([
    db.insert(users).values({ id: userId }).onConflictDoNothing({ target: users.id }),
    db.update(examResults)
      .set({ userId, attemptNumber: sql`${accountMax} + ${guestRank}` })
      .where(eq(examResults.userId, guestId)),
    db.update(examSessions)
      .set({ userId })
      .where(and(
        eq(examSessions.userId, guestId),
        sql`NOT EXISTS (SELECT 1 FROM exam_sessions o
                         WHERE o.user_id = ${userId} AND o.exam_id = exam_sessions.exam_id)`,
      )),
    db.update(playedAudio)
      .set({ userId })
      .where(and(
        eq(playedAudio.userId, guestId),
        sql`NOT EXISTS (SELECT 1 FROM played_audio o
                         WHERE o.user_id = ${userId} AND o.exam_id = played_audio.exam_id
                           AND o.audio_url = played_audio.audio_url)`,
      )),
    db.delete(users).where(eq(users.id, guestId)),
  ]);

  if (ids.length === 0) return [];

  const moved = await db
    .select({
      id: examResults.id,
      examId: examResults.examId,
      attemptNumber: examResults.attemptNumber,
      // Spelled out: Drizzle renders columns unqualified here, and `"id"` would
      // bind to the wrong table inside the subquery.
      pendingAnswers: sql<number>`(SELECT count(*)::int FROM exam_answers a
                                    WHERE a.result_id = exam_results.id AND a.writing_pending)`,
    })
    .from(examResults)
    .where(and(eq(examResults.userId, userId), inArray(examResults.id, ids)));

  return moved.map(r => ({
    id: r.id,
    examId: r.examId,
    attemptNumber: r.attemptNumber,
    hasPendingWriting: Number(r.pendingAnswers) > 0,
  }));
}
