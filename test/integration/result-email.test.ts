/**
 * Result emails: when they go out, how often, and to whom.
 *
 *   - a paper without an essay is final at submit, so it is mailed then;
 *   - a paper with an essay is graded in the background, and mailed once, with
 *     the final band, only when the last essay resolves;
 *   - a candidate who switched result emails off gets nothing.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { eq } from 'drizzle-orm';

const USER = 'user_result_email';
const EXAM = 'ielts-result-email';

vi.mock('@/lib/infra/db', async () => {
  const { db } = await import('@/test/pg');
  return { db, txDb: () => ({ db, close: async () => {} }) };
});

/** Work handed to `after()`; drained explicitly, including nested `after()`s. */
const afterQueue: Array<() => unknown> = [];
async function drainAfter() {
  while (afterQueue.length) await afterQueue.shift()!();
}
vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (fn: () => unknown) => { afterQueue.push(fn); },
}));

const sentMail: Array<{ to: string; subject: string; text: string; idempotencyKey?: string }> = [];
vi.mock('@/lib/infra/mail', () => ({
  sendMail: async (m: (typeof sentMail)[number]) => { sentMail.push(m); return true; },
}));

/** What the grader returns; flipped per test. */
const grader = { pending: false, band: 7 };
vi.mock('@/lib/infra/writing-eval', () => ({
  evaluateWriting: async () => ({
    bandScore: grader.band,
    wordCount: 260,
    criteriaFeedback: [],
    overallComment: 'ok',
    pending: grader.pending,
  }),
}));

/** Who is signed in; null means a guest, identified by the cookie below. */
const session: { userId: string | null } = { userId: USER };
const GUEST = 'guest_5d1c7e2a-3b4f-4a6d-8e9f-0a1b2c3d4e5f';
vi.mock('@clerk/nextjs/server', () => ({
  auth: async () => ({ userId: session.userId, sessionClaims: {} }),
}));
vi.mock('next/headers', () => ({
  cookies: async () => ({ get: (name: string) => (name === 'tc_guest' ? { value: GUEST } : undefined) }),
  headers: async () => new Headers(),
}));
vi.mock('@/lib/infra/rate-limit', () => ({
  isRateLimited: async () => false,
  limited: async () => false,
  clientIp: () => '127.0.0.1',
}));
vi.mock('@/lib/infra/analytics', () => ({
  trackEvent: async () => {},
  ANALYTICS_EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
vi.mock('@/lib/infra/observability', () => ({
  captureException: async () => {},
  captureMessage: async () => {},
}));
vi.mock('next/cache', () => ({ revalidatePath: () => {} }));

const { db, resetDb, seedExam, seedUser } = await import('@/test/pg');
const { examAnswers, questions, users, userSettings } = await import('@/lib/db/schema');
const { saveExamResult } = await import('@/lib/actions/results');

let mcqId = '';
let essayId = '';

async function seed(withEssay: boolean) {
  await seedExam(EXAM, {
    isActive: true,
    modules: [
      { name: 'Reading', type: 'reading', durationMinutes: 60, questions: 1, breakAfterMinutes: 0, isAdaptive: false, instructions: '', layout: 'single' },
      ...(withEssay
        ? [{ name: 'Writing', type: 'writing' as const, durationMinutes: 60, questions: 1, breakAfterMinutes: 0, isAdaptive: false, instructions: '', layout: 'single' as const }]
        : []),
    ],
  });
  const rows = await db.insert(questions).values([
    { examId: EXAM, moduleIndex: 0, order: 0, stem: 'Q1', options: ['a', 'b'], correctIndex: 0 },
    ...(withEssay
      ? [{ examId: EXAM, moduleIndex: 1, order: 0, type: 'writing' as const, stem: 'Discuss.', writingTaskType: 'task2' as const, minWords: 250 }]
      : []),
  ]).returning({ id: questions.id });
  mcqId = rows[0].id;
  essayId = rows[1]?.id ?? '';
}

const submit = (withEssay: boolean) => saveExamResult({
  examId: EXAM,
  startedAt: new Date(Date.now() - 600_000).toISOString(),
  durationSeconds: 600,
  answers: [
    { questionId: mcqId, userAnswer: 0, userAnswerText: '', timeSeconds: 30 },
    ...(withEssay ? [{ questionId: essayId, userAnswer: -1, userAnswerText: 'An essay. '.repeat(40), timeSeconds: 900 }] : []),
  ],
});

beforeEach(async () => {
  afterQueue.length = 0;
  sentMail.length = 0;
  grader.pending = false;
  session.userId = USER;
  await resetDb();
  await seedUser(USER);
  await db.update(users).set({ email: 'candidate@example.org', firstName: 'Aysel' }).where(eq(users.id, USER));
});

describe('result email', () => {
  it('mails a paper without an essay at submit', async () => {
    await seed(false);
    const result = await submit(false);
    if ('error' in result) throw new Error(result.error);
    await drainAfter();

    expect(sentMail).toHaveLength(1);
    expect(sentMail[0]).toMatchObject({ to: 'candidate@example.org', idempotencyKey: `result/${result.resultId}` });
  });

  it('grades an essay in the background, then mails once with the final band', async () => {
    await seed(true);
    const result = await submit(true);
    if ('error' in result) throw new Error(result.error);
    expect(sentMail).toHaveLength(0); // nothing before grading

    await drainAfter();

    const essay = await db.select().from(examAnswers)
      .where(eq(examAnswers.resultId, result.resultId));
    expect(essay.find(a => a.questionId === essayId)?.writingPending).toBe(false);

    expect(sentMail).toHaveLength(1);
    expect(sentMail[0].idempotencyKey).toBe(`result/${result.resultId}`);
    expect(sentMail[0].text).not.toContain('qiymətləndirilir');
  });

  it('sends nothing while the grader cannot finish', async () => {
    grader.pending = true;
    await seed(true);
    const result = await submit(true);
    if ('error' in result) throw new Error(result.error);
    await drainAfter();
    expect(sentMail).toHaveLength(0);
  });

  it('respects the Settings switch', async () => {
    await db.insert(userSettings).values({ userId: USER, emailResults: false });
    await seed(false);
    const result = await submit(false);
    if ('error' in result) throw new Error(result.error);
    await drainAfter();
    expect(sentMail).toHaveLength(0);
  });

  it('files a guest’s attempt with the essay left for the account, and mails nothing', async () => {
    session.userId = null;
    await seedUser(GUEST);
    await seed(true);
    const result = await submit(true);
    if ('error' in result) throw new Error(result.error);
    expect(result.guest).toBe(true);

    await drainAfter();

    const essay = await db.select().from(examAnswers)
      .where(eq(examAnswers.resultId, result.resultId));
    expect(essay.find(a => a.questionId === essayId)?.writingPending).toBe(true);
    expect(sentMail).toHaveLength(0);
  });
});
