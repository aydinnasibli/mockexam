/**
 * Free access: any signed-in account may sit any ACTIVE paper; an inactive
 * paper stays open only to someone who bought it while payments were running.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

const USER = 'user_free';

vi.mock('@/lib/infra/db', async () => {
  const { db } = await import('@/test/pg');
  return { db, txDb: () => ({ db, close: async () => {} }) };
});

const { db, resetDb, seedExam, seedUser } = await import('@/test/pg');
const { examResults, examSessions, purchases } = await import('@/lib/db/schema');
const { hasExamAccess, ownedExamIds } = await import('@/lib/db/entitlements');

beforeEach(async () => {
  await resetDb();
  await seedUser(USER);
  await seedExam('active', { isActive: true });
  await seedExam('hidden', { isActive: false });
  await seedExam('hidden-bought', { isActive: false });
  await db.insert(purchases).values({
    userId: USER, examId: 'hidden-bought', transactionId: 'txn',
    amountCents: 1500, status: 'COMPLETED',
  });
});

describe('hasExamAccess', () => {
  it('opens every active paper without a purchase', async () => {
    expect(await hasExamAccess(USER, 'active')).toBe(true);
  });

  it('keeps an inactive paper closed to someone who never bought it', async () => {
    expect(await hasExamAccess(USER, 'hidden')).toBe(false);
  });

  it('keeps an inactive paper open to a past buyer', async () => {
    expect(await hasExamAccess(USER, 'hidden-bought')).toBe(true);
  });

  it('ignores a purchase that never completed', async () => {
    await db.insert(purchases).values({
      userId: USER, examId: 'hidden', transactionId: 'txn-pending',
      amountCents: 1500, status: 'PENDING',
    });
    expect(await hasExamAccess(USER, 'hidden')).toBe(false);
  });

  it('opens an active paper to a visitor with no identity yet, and nothing else', async () => {
    // Anyone may start a paper; the guest id is minted when they press Start.
    expect(await hasExamAccess('', 'active')).toBe(true);
    expect(await hasExamAccess('', 'hidden')).toBe(false);
    expect(await hasExamAccess('', 'hidden-bought')).toBe(false);
  });

  it('refuses a missing exam id or exam', async () => {
    expect(await hasExamAccess(USER, '')).toBe(false);
    expect(await hasExamAccess(USER, 'nope')).toBe(false);
  });
});

describe('ownedExamIds', () => {
  it('lists papers the user bought, started or finished, once each', async () => {
    await db.insert(examSessions).values({
      userId: USER, examId: 'active', startedAt: new Date(), totalSeconds: 1800,
    });
    await db.insert(examResults).values({
      userId: USER, examId: 'active', examTitle: 'A', examTag: 'IELTS', attemptNumber: 1,
      startedAt: new Date(), completedAt: new Date(), durationSeconds: 60,
      totalQuestions: 1, score: '100.00',
    });
    expect((await ownedExamIds(USER)).sort()).toEqual(['active', 'hidden-bought']);
  });

  it('is empty for a user who has done nothing', async () => {
    await seedUser('user_new');
    expect(await ownedExamIds('user_new')).toEqual([]);
  });
});

describe('hidden exam types', () => {
  it('closes an active paper of a hidden type to non-buyers', async () => {
    await seedExam('dim-1', { isActive: true, type: 'dim' });
    expect(await hasExamAccess(USER, 'dim-1')).toBe(false);
  });

  it('keeps it open to a past buyer', async () => {
    await seedExam('dim-2', { isActive: true, type: 'dim' });
    await db.insert(purchases).values({
      userId: USER, examId: 'dim-2', transactionId: 'txn-dim',
      amountCents: 1500, status: 'COMPLETED',
    });
    expect(await hasExamAccess(USER, 'dim-2')).toBe(true);
  });
});
