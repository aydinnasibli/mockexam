import { NextResponse, after, type NextRequest } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/infra/db';
import { examResults } from '@/lib/db/schema';
import { claimGuestWork, type ClaimedResult } from '@/lib/db/guest-claim';
import { isResultId } from '@/lib/db/results';
import { sendResultEmail } from '@/lib/db/result-email';
import { GUEST_COOKIE, readGuestId } from '@/lib/infra/candidate';
import { trackEvent, ANALYTICS_EVENTS } from '@/lib/infra/analytics';
import { captureException } from '@/lib/infra/observability';

/**
 * Where a guest lands after signing up or in from their result preview.
 *
 * Moves everything done under the guest cookie into the account (see
 * `claimGuestWork`), clears the cookie, and opens the full review of the
 * attempt they came from. That page grades any essays on load, which is the
 * paid step that waited for the account; an attempt with nothing left to
 * grade is emailed from here instead.
 *
 * A Route Handler rather than a page, because only a handler (or an action)
 * can clear the cookie, and the move must not happen on a mere render.
 */
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const resultId = request.nextUrl.searchParams.get('result') ?? '';
  const { userId } = await auth();

  // Not signed in after all (the modal was closed, or the link was shared):
  // back to the preview, which offers the account again.
  if (!userId) {
    const back = isResultId(resultId) ? `/results/${resultId}` : '/';
    return NextResponse.redirect(new URL(back, request.url));
  }

  const guestId = await readGuestId();
  let claimed: ClaimedResult[] = [];
  if (guestId) {
    try {
      claimed = await claimGuestWork(userId, guestId);
    } catch (err) {
      // The cookie is kept, so a later visit retries the move. The flag stops
      // the dashboard from sending the visitor straight back here.
      void captureException(err, { tags: { action: 'claimGuestWork' } });
      return NextResponse.redirect(new URL('/dashboard?claim=failed', request.url));
    }
  }

  let target = '/dashboard';
  if (isResultId(resultId)) {
    const [row] = await db
      .select({ examId: examResults.examId, attemptNumber: examResults.attemptNumber })
      .from(examResults)
      .where(and(eq(examResults.id, resultId), eq(examResults.userId, userId)))
      .limit(1);
    if (row) {
      target = `/dashboard/analytics/${encodeURIComponent(row.examId)}/${row.attemptNumber}/review`;
    }
  }

  if (claimed.length > 0) {
    after(async () => {
      for (const r of claimed) {
        if (!r.hasPendingWriting) await sendResultEmail(r.id);
      }
      await trackEvent(ANALYTICS_EVENTS.guestResultsClaimed, userId, {
        attempts: claimed.length,
        examIds: [...new Set(claimed.map(r => r.examId))],
      });
    });
  }

  const response = NextResponse.redirect(new URL(target, request.url));
  if (guestId) response.cookies.delete(GUEST_COOKIE);
  return response;
}
