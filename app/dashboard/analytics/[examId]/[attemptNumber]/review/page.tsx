import { notFound, redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { hasExamAccess } from '@/lib/db/entitlements';
import { examPath } from '@/lib/domain/exam-content';
import { getResultDetail } from '@/lib/db/results';
import { getExamByIdAdmin } from '@/lib/db/exams';
import { getExamQuestionsForReview } from '@/lib/actions/questions';
import ReviewClient from './ReviewClient';
import { estimatePlacement, levelTestForType } from '@/lib/domain/placement';

/**
 * Server Actions on this page grade essays with OpenAI (and, on submit, in the
 * background via `after()`), which can take well over the default limit.
 * See `WRITING_CLAIM_TTL_MS` in lib/actions/results.ts.
 */
export const maxDuration = 300;

interface Props {
  params: Promise<{ examId: string; attemptNumber: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { examId, attemptNumber } = await params;
  const exam = await getExamByIdAdmin(examId);
  if (!exam) return {};
  return { title: `${exam.title} — Cəhd #${attemptNumber} İcmalı` };
}

export default async function ReviewPage({ params }: Props) {
  const { examId, attemptNumber: attemptStr } = await params;
  const attemptNumber = parseInt(attemptStr, 10);
  if (isNaN(attemptNumber) || attemptNumber < 1) notFound();

  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  // Fetched together: the denial redirect needs the exam's type to build its
  // canonical `/exams/<type>/<id>` path.
  const [access, exam] = await Promise.all([
    hasExamAccess(userId, examId),
    getExamByIdAdmin(examId),
  ]);
  if (!access) redirect(exam ? examPath(exam) : '/exams');

  /*
   * The live bank is OPTIONAL here.
   *
   * `buildReviewItems` renders the breakdown from the attempt's own answer
   * snapshot and uses the bank only to add explanations and answer-key extras.
   * `getExamQuestionsForReview` throws on its rate limit, so awaiting it
   * unguarded meant a refresh-happy candidate got an error page instead of the
   * review they had already earned. Degrade to the snapshot instead.
   */
  const [result, questions] = await Promise.all([
    getResultDetail(userId, examId, attemptNumber),
    getExamQuestionsForReview(examId, attemptNumber).catch(() => []),
  ]);

  if (!exam || !result) notFound();

  /*
   * A placement attempt also gets its estimated level. Worked out here, from
   * the stored answers and each question's position, rather than stored: the
   * rule lives in one pure function, and changing it re-reads every past
   * attempt consistently.
   */
  const levelTest = levelTestForType(exam.type);
  const orderOf = new Map(questions.map((q) => [q.id, q.order]));
  const placement = levelTest
    ? estimatePlacement(levelTest, result.answers.flatMap((a) => {
        const order = orderOf.get(a.questionId);
        return order === undefined ? [] : [{
          moduleIndex: a.moduleIndex,
          order,
          isCorrect: a.isCorrect,
          writingScore: a.writingScore,
          writingWordCount: a.writingWordCount,
          writingPending: a.writingPending,
        }];
      }))
    : undefined;

  return <ReviewClient exam={exam} questions={questions} result={result} placement={placement} />;
}
