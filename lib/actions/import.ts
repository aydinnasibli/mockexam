'use server';

import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { checkRole } from '@/lib/infra/admin';
import { limited } from '@/lib/infra/rate-limit';
import type { ExamRef } from '@/lib/domain/exam-content';
import { captureException } from '@/lib/infra/observability';
import { revalidateExam } from '@/lib/db/exam-totals';
import { writeExamImport } from '@/lib/db/import-exam';

export type { ImportPayload } from '@/lib/db/import-exam';

/**
 * Admin JSON import. Validation and the transactional write live in
 * `lib/db/import-exam.ts`, shared with `npm run exams:push`.
 */
export async function importExamFromJson(
  parsedJson: unknown,
): Promise<{ error: string } | undefined> {
  let examId: string;
  // Set inside the try, read after it — `revalidateExam` has to run outside,
  // because the `redirect` that follows it throws a control-flow signal a
  // catch block would swallow.
  let examRef: ExamRef | null = null;

  try {
    if (!(await checkRole('admin'))) return { error: 'Forbidden' };
    // Rewrites an entire question bank per call, so it gets the heavy tier
    // rather than the ordinary console budget.
    const { userId: adminId } = await auth();
    if (adminId && await limited('adminHeavy', 'import', adminId)) {
      return { error: 'Çox tez-tez idxal etdiniz. Bir az gözləyin.' };
    }

    const result = await writeExamImport(parsedJson);
    if (!result.ok) return { error: result.error };
    examId = result.examId;
    examRef = result.ref;
  } catch (err) {
    void captureException(err, { tags: { action: 'importExamFromJson' } });
    return { error: 'Fayl yüklənərkən daxili server xətası baş verdi.' };
  }

  // Next.js redirect must be outside try-catch to function correctly
  revalidateExam(examRef);
  redirect(`/admin/exams/${examId}/questions`); // Redirect straight to the questions view
}
