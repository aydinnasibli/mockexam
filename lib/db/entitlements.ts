import 'server-only';
import { and, eq, exists, notInArray, or, sql } from 'drizzle-orm';
import { db } from '@/lib/infra/db';
import { examResults, examSessions, exams, purchases } from '@/lib/db/schema';
import { HIDDEN_EXAM_TYPES } from '@/lib/domain/exam-types';

/**
 * Single definition of "this user may sit this exam".
 *
 * Every gate — pages, server actions, route handlers — must go through here.
 *
 * Test Centre is free: anyone, signed in or a guest (see
 * `lib/infra/candidate.ts`), may sit any ACTIVE paper of a type the site
 * currently offers (see `HIDDEN_EXAM_TYPES`). An account is needed only to see
 * the full result.
 *
 * An INACTIVE or hidden-type paper stays open to anyone who bought it while payments were
 * running. Deactivation takes a paper out of the catalog; it must not lock a
 * past buyer out of an exam they paid for, or out of the review pages for
 * attempts they already filed. The purchase lookup is served index-only by
 * `purchases_entitlement_idx`.
 *
 * The Epoint checkout, webhook and `purchases` table are dormant rather than
 * removed, so payments can be switched back on by changing this function.
 */
export async function hasExamAccess(userId: string, examId: string): Promise<boolean> {
  // An empty `userId` asks about a visitor with no identity yet: only the open
  // catalog applies, since a purchase can never match it.
  if (!examId) return false;
  const [row] = await db
    .select({ id: exams.id })
    .from(exams)
    .where(and(
      eq(exams.id, examId),
      or(
        and(eq(exams.isActive, true), notInArray(exams.type, [...HIDDEN_EXAM_TYPES])),
        exists(
          db.select({ one: sql`1` })
            .from(purchases)
            .where(and(
              eq(purchases.userId, userId),
              eq(purchases.examId, examId),
              eq(purchases.status, 'COMPLETED'),
            )),
        ),
      ),
    ))
    .limit(1);
  return row !== undefined;
}

/**
 * Exam ids on this user's own shelf: the papers they have started, finished,
 * or bought before Test Centre went free.
 *
 * With every active paper open to everyone, "owned" no longer means "paid
 * for". It means "mine": the dashboard lists these under the user's exams and
 * offers the rest of the catalog under Explore.
 */
export async function ownedExamIds(userId: string): Promise<string[]> {
  if (!userId) return [];
  const [bought, started, finished] = await Promise.all([
    db.selectDistinct({ examId: purchases.examId })
      .from(purchases)
      .where(and(eq(purchases.userId, userId), eq(purchases.status, 'COMPLETED'))),
    db.selectDistinct({ examId: examSessions.examId })
      .from(examSessions)
      .where(eq(examSessions.userId, userId)),
    db.selectDistinct({ examId: examResults.examId })
      .from(examResults)
      .where(eq(examResults.userId, userId)),
  ]);
  return [...new Set([...bought, ...started, ...finished].map(r => r.examId))];
}
