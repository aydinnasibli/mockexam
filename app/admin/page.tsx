import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { clerkClient } from '@clerk/nextjs/server';

import { and, count, desc, eq, gte, sql } from 'drizzle-orm';
import { db } from '@/lib/infra/db';
import { examAnswers, examResults, exams as examsTable, users } from '@/lib/db/schema';
import SeedButton from './SeedButton';
import ResyncTotalsButton from './ResyncTotalsButton';
import AdminPageHeader from './PageHeader';
import { requireAdminPage } from '@/lib/infra/admin';
import { GUEST_PREFIX, isGuestId } from '@/lib/infra/candidate';
import { formatOverallScore } from '@/lib/domain/scoring';
import Button, { ButtonArrow } from '@/components/ui/Button';

export const metadata = { title: 'Admin Paneli' };

/*
 * The overview of a FREE platform: who signed up, what is on offer, and what
 * candidates are actually doing with it. Revenue and sales figures left with
 * checkout (lib/shared/payments.ts); the purchase records themselves are kept
 * in the database, they are just not what this page is for any more.
 */
async function getStats() {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [activeExams, totalExams, attempts, attemptsWeek, pendingEssays, recentAttempts] = await Promise.all([
    db.select({ n: count() }).from(examsTable).where(eq(examsTable.isActive, true)).then(r => r[0].n),
    db.select({ n: count() }).from(examsTable).then(r => r[0].n),
    db.select({ n: count() }).from(examResults).then(r => r[0].n),
    db.select({ n: count() }).from(examResults).where(gte(examResults.completedAt, weekAgo)).then(r => r[0].n),
    // Guest essays are not queued: they are graded once claimed into an account.
    db.select({ n: count() }).from(examAnswers)
      .innerJoin(examResults, eq(examResults.id, examAnswers.resultId))
      .where(and(eq(examAnswers.writingPending, true), sql`left(${examResults.userId}, ${GUEST_PREFIX.length}) <> ${GUEST_PREFIX}`))
      .then(r => r[0].n),
    db.select({
      id: examResults.id,
      examId: examResults.examId,
      examTitle: examResults.examTitle,
      examType: examResults.examType,
      attemptNumber: examResults.attemptNumber,
      completedAt: examResults.completedAt,
      score: examResults.score,
      overallBand: examResults.overallBand,
      totalScaled: examResults.totalScaled,
      moduleScores: examResults.moduleScores,
      userId: examResults.userId,
      email: users.email,
      userDeletedAt: users.deletedAt,
    })
      .from(examResults)
      .leftJoin(users, eq(users.id, examResults.userId))
      .orderBy(desc(examResults.completedAt))
      .limit(8),
  ]);

  const clerk = await clerkClient();
  const totalUsers = await clerk.users.getCount();

  return { totalUsers, activeExams, totalExams, attempts, attemptsWeek, pendingEssays, recentAttempts };
}

export default async function AdminOverviewPage() {
  await requireAdminPage();
  const stats = await getStats();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Admin"
        title="Ümumi baxış."
        meta="Platformanın ümumi vəziyyəti"
        action={
          <Button size="sm" href="/admin/exams/new">
            Yeni imtahan <ButtonArrow />
          </Button>
        }
      />

      {/* Figures. One ruled band, the way the home hero states its numbers —
          not four drop-shadowed tiles with an icon apiece.
          The 1px gap over a rule-coloured ground draws the dividers, so they
          land correctly at 1, 2 and 4 columns without any nth-child rules. */}
      <div className="rounded-panel border border-rule bg-surface mb-6 grid grid-cols-1 gap-px overflow-hidden bg-rule sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Ümumi istifadəçi', value: String(stats.totalUsers) },
          { label: 'Aktiv imtahan',    value: String(stats.activeExams),  sub: `Ümumi ${stats.totalExams}` },
          { label: 'Cəhdlər',          value: String(stats.attempts),     sub: `Son 7 gün: ${stats.attemptsWeek}` },
          { label: 'Yoxlanılan esse',  value: String(stats.pendingEssays), sub: stats.pendingEssays > 0 ? 'Süni intellekt növbəsində' : 'Növbə boşdur' },
        ].map(({ label, value, sub }) => (
          <div key={label} className="bg-surface px-5 py-5">
            <div className="font-mono font-light tracking-[-0.03em] tabular-nums lining-nums leading-none text-ink text-3xl">{value}</div>
            <p className="font-mono text-caption font-normal tracking-[0.14em] uppercase text-ink-mute m-0 mt-2.5">{label}</p>
            {sub && <p className="m-0 mt-1.5 text-note text-ink-mute">{sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent attempts */}
        <div className="rounded-panel border border-rule bg-surface lg:col-span-2">
          <div className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3.5">
            <h2 className="m-0 text-body font-medium tracking-[-0.01em] text-ink">Son cəhdlər</h2>
            <Link
              href="/admin/users"
              className="flex items-center gap-1 text-note font-medium text-ink-soft transition-colors hover:text-ink"
            >
              İstifadəçilər <ArrowRight size={13} />
            </Link>
          </div>
          {stats.recentAttempts.length === 0 ? (
            <p className="m-0 px-5 py-14 text-center text-sm text-ink-soft">Hələ cəhd yoxdur</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="app-table">
                <thead>
                  <tr>
                    <th>İstifadəçi</th>
                    <th>İmtahan</th>
                    <th>Nəticə</th>
                    <th>Tarix</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentAttempts.map((a) => {
                    const shown = formatOverallScore({
                      examType: a.examType ?? undefined,
                      score: Number(a.score),
                      overallBand: a.overallBand == null ? undefined : Number(a.overallBand),
                      totalScaled: a.totalScaled ?? undefined,
                      moduleScores: a.moduleScores,
                    });
                    return (
                      <tr key={a.id}>
                        <td>
                          {/* A guest has no Clerk account to open. */}
                          {isGuestId(a.userId) ? (
                            <span className="text-ink-mute">Qonaq</span>
                          ) : (
                            <Link href={`/admin/users/${a.userId}`} className="text-ink-soft hover:text-ink hover:underline">
                              {a.userDeletedAt ? 'Silinmiş hesab' : (a.email ?? a.userId.slice(-10))}
                            </Link>
                          )}
                        </td>
                        <td className="font-medium text-ink">
                          {a.examTitle} <span className="font-normal text-ink-mute">#{a.attemptNumber}</span>
                        </td>
                        <td className="num text-ink">
                          {shown.value}{shown.unit === '%' ? '%' : ` ${shown.unit}`}
                          {shown.provisional && <span className="ml-1 text-xs text-ink-mute">(ilkin)</span>}
                        </td>
                        <td className="num text-xs text-ink-mute">
                          {new Date(a.completedAt).toLocaleDateString('az-AZ')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Side rail */}
        <div className="flex flex-col gap-6">
          {/* Quick links */}
          <div className="rounded-panel border border-rule bg-surface">
            <div className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3.5">
              <h2 className="m-0 text-body font-medium tracking-[-0.01em] text-ink">Sürətli keçidlər</h2>
            </div>
            <div className="px-5">
              {[
                { href: '/admin/exams',   label: 'İmtahanları idarə et' },
                { href: '/admin/writing', label: 'Yazı qiymətləndirməsi' },
                { href: '/admin/users',   label: 'İstifadəçilərə bax' },
              ].map(({ href, label }, i) => (
                <Link
                  key={href}
                  href={href}
                  className={`group flex items-center justify-between gap-4 py-3.5 ${i > 0 ? 'border-t border-rule-soft' : ''}`}
                >
                  <span className="text-sm font-medium text-ink-soft transition-colors group-hover:text-ink">
                    {label}
                  </span>
                  <ArrowRight size={14} className="shrink-0 text-ink-mute transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink" />
                </Link>
              ))}
            </div>
          </div>

          {/* Database */}
          <div className="rounded-panel border border-rule bg-surface">
            <div className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3.5">
              <h2 className="m-0 text-body font-medium tracking-[-0.01em] text-ink">Verilənlər bazası</h2>
            </div>
            <div className="p-5">
              <p className="m-0 mb-4 text-sm text-ink-soft">
                Standart imtahan kataloqunu DB-yə idxal et. Mövcud imtahanlar keçilir.
              </p>
              <SeedButton />
              <ResyncTotalsButton />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
