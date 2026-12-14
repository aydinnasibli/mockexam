/**
 * Claiming a guest's work into an account: attempts move and are renumbered
 * after the account's own, a running session and audio claims move unless the
 * account has its own, and the guest is gone afterwards.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { asc, eq } from 'drizzle-orm';

const USER = 'user_claimer';
const GUEST = 'guest_0b9a2f64-0f7e-4f9e-9a43-7c1b3f2d5e10';

vi.mock('@/lib/infra/db', async () => {
  const { db, batch } = await import('@/test/pg');
  Object.assign(db, { batch });
  return { db, txDb: () => ({ db, close: async () => {} }) };
});

const { db, resetDb, seedExam, seedUser } = await import('@/test/pg');
const { examAnswers, examResults, examSessions, playedAudio, users } = await import('@/lib/db/schema');
const { claimGuestWork } = await import('@/lib/db/guest-claim');

async function seedResult(userId: string, examId: string, attemptNumber: number, completedAt: Date) {
  const [row] = await db.insert(examResults).values({
    userId, examId, examTitle: 'E', examTag: 'IELTS', attemptNumber,
    startedAt: completedAt, completedAt, durationSeconds: 60,
    totalQuestions: 1, score: '50.00',
  }).returning({ id: examResults.id });
  return row.id;
}

beforeEach(async () => {
  await resetDb();
  await seedUser(USER);
  await seedUser(GUEST);
  await seedExam('a');
  await seedExam('b');
});

describe('claimGuestWork', () => {
  it('moves attempts after the account’s own, in the order the guest filed them', async () => {
    await seedResult(USER, 'a', 1, new Date('2026-01-01'));
    await seedResult(USER, 'a', 2, new Date('2026-01-02'));
    const g1 = await seedResult(GUEST, 'a', 1, new Date('2026-02-01'));
    const g2 = await seedResult(GUEST, 'a', 2, new Date('2026-02-02'));
    const g3 = await seedResult(GUEST, 'b', 1, new Date('2026-02-03'));
    await db.insert(examAnswers).values({
      resultId: g3, moduleIndex: 0, userAnswer: -1, userAnswerText: 'essay',
      correctIndex: -1, isCorrect: false, writingPending: true,
    });

    const claimed = await claimGuestWork(USER, GUEST);

    const byId = new Map(claimed.map(r => [r.id, r]));
    expect(byId.get(g1)).toMatchObject({ examId: 'a', attemptNumber: 3, hasPendingWriting: false });
    expect(byId.get(g2)).toMatchObject({ examId: 'a', attemptNumber: 4, hasPendingWriting: false });
    expect(byId.get(g3)).toMatchObject({ examId: 'b', attemptNumber: 1, hasPendingWriting: true });

    const rows = await db.select({ userId: examResults.userId, examId: examResults.examId, n: examResults.attemptNumber })
      .from(examResults).orderBy(asc(examResults.examId), asc(examResults.attemptNumber));
    expect(rows).toEqual([
      { userId: USER, examId: 'a', n: 1 },
      { userId: USER, examId: 'a', n: 2 },
      { userId: USER, examId: 'a', n: 3 },
      { userId: USER, examId: 'a', n: 4 },
      { userId: USER, examId: 'b', n: 1 },
    ]);
    expect(await db.select().from(users).where(eq(users.id, GUEST))).toEqual([]);
  });

  it('moves a running session and audio claims unless the account has its own', async () => {
    const now = new Date();
    await db.insert(examSessions).values([
      { userId: GUEST, examId: 'a', startedAt: now, totalSeconds: 100 },
      { userId: GUEST, examId: 'b', startedAt: now, totalSeconds: 200 },
      { userId: USER, examId: 'b', startedAt: now, totalSeconds: 999 },
    ]);
    await db.insert(playedAudio).values([
      { userId: GUEST, examId: 'a', audioUrl: 'x.mp3' },
      { userId: GUEST, examId: 'a', audioUrl: 'y.mp3' },
      { userId: USER, examId: 'a', audioUrl: 'y.mp3' },
    ]);

    await claimGuestWork(USER, GUEST);

    const sessions = await db.select({ userId: examSessions.userId, examId: examSessions.examId, t: examSessions.totalSeconds })
      .from(examSessions).orderBy(asc(examSessions.examId));
    expect(sessions).toEqual([
      { userId: USER, examId: 'a', t: 100 },
      { userId: USER, examId: 'b', t: 999 },
    ]);
    const audio = await db.select({ userId: playedAudio.userId, url: playedAudio.audioUrl })
      .from(playedAudio).orderBy(asc(playedAudio.audioUrl));
    expect(audio).toEqual([
      { userId: USER, url: 'x.mp3' },
      { userId: USER, url: 'y.mp3' },
    ]);
  });

  it('is a no-op the second time, and refuses ids that are not a guest and an account', async () => {
    await seedResult(GUEST, 'a', 1, new Date());
    expect(await claimGuestWork(USER, GUEST)).toHaveLength(1);
    expect(await claimGuestWork(USER, GUEST)).toEqual([]);
    expect(await claimGuestWork(USER, 'user_other')).toEqual([]);
    expect(await claimGuestWork(GUEST, GUEST)).toEqual([]);
  });
});
