import Link from 'next/link';
import { Reveal, StaggerContainer } from '@/components/ui/motion';
import { BTN_PRIMARY_SM, BTN_SECONDARY_SM, LABEL } from '@/components/ui/type-styles';
import { DashBody, DashHeader, Empty, FIGURE, PANEL_LINK, Panel, ScoreBadge } from '../ui';

/*
 * The results page as a view. `page.tsx` groups the viewer's attempts and
 * formats every score in its exam's own unit before handing them in.
 */

export interface TypeGroup {
  type: string;
  label: string;
  count: number;
  avg: string;
  best: string;
}

export interface AttemptRow {
  id: string;
  n: number;
  date: string;
  duration: string;
  score: number;
  scoreLabel: string;
  reviewHref: string;
}

export interface ExamResults {
  id: string;
  tag: string;
  title: string;
  minutes: number;
  attemptCount: number;
  best: { score: number; label: string };
  last: { score: number; label: string } | null;
  attempts: AttemptRow[];
  more: boolean;
}

export interface AnalyticsProps {
  totalAttempts: number;
  hasExams: boolean;
  notAttemptedCount: number;
  typeGroups: TypeGroup[];
  exams: ExamResults[];
}

export default function AnalyticsView(p: AnalyticsProps) {
  return (
    <>
      <DashHeader
        label="Nəticələr"
        title="Sınaq analitikası"
        sub="Bütün imtahan cəhdlərinizin tarixi və statistikası."
      />

      <DashBody className="flex flex-col gap-6">
        {p.totalAttempts === 0 ? (
          <Reveal>
            <Panel>
              <Empty
                title="Hələ nəticə yoxdur"
                body="Sınağı bitirdikdən sonra nəticələriniz burada görünəcək."
                action={
                  <Link href={p.hasExams ? '/dashboard' : '/exams'} className={BTN_PRIMARY_SM}>
                    {p.hasExams ? 'Panelə keçin' : 'Sınaqlara baxın'}
                  </Link>
                }
              />
            </Panel>
          </Reveal>
        ) : (
          /* Summary: one row per exam type, never one figure across all of
             them; a band and a percent are not the same quantity. */
          <Reveal className="grid items-stretch gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-center gap-1 rounded-lg border border-rule bg-surface p-6 lg:col-span-3">
              <span className={FIGURE}>{p.totalAttempts}</span>
              <span className={LABEL}>Ümumi cəhd</span>
            </div>
            <Panel title="Növ üzrə nəticə" className="lg:col-span-9">
              <div className="overflow-x-auto">
                <table className="w-full min-w-120 text-left">
                  <thead className={LABEL}>
                    <tr className="border-b border-rule">
                      <th scope="col" className="px-5 py-2.5 font-semibold sm:px-6">İmtahan növü</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">Cəhd</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">Ortalama</th>
                      <th scope="col" className="px-5 py-2.5 text-right font-semibold sm:px-6">Ən yaxşı</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {p.typeGroups.map((g) => (
                      <tr key={g.type}>
                        <th scope="row" className="px-5 py-3 text-base font-semibold text-ink sm:px-6">{g.label}</th>
                        <td className="px-3 py-3 text-right font-mono text-[15px] text-ink-soft tabular-nums">{g.count}</td>
                        <td className="px-3 py-3 text-right font-mono text-[15px] font-semibold text-ink tabular-nums">{g.avg}</td>
                        <td className="px-5 py-3 text-right font-mono text-[15px] font-semibold text-primary tabular-nums sm:px-6">{g.best}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </Reveal>
        )}

        {p.exams.length > 0 && (
          <StaggerContainer className="flex flex-col gap-6">
            {p.exams.map((exam) => (
              <Panel key={exam.id}>
                <div className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-6">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span className="rounded-sm bg-primary-soft px-2 py-1 text-[13px] font-semibold text-primary">{exam.tag}</span>
                      <span className="rounded-sm bg-surface-3 px-2 py-1 text-[13px] font-semibold text-ink-soft">{exam.attemptCount} cəhd</span>
                    </div>
                    {/* h2: the only heading level under the page's h1. */}
                    <h2 className="m-0 text-[17px] leading-snug font-semibold text-ink">{exam.title}</h2>
                    <p className="m-0 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
                      <span className="font-mono">{exam.minutes} dəq</span>
                      <span>Ən yaxşı <ScoreBadge score={exam.best.score}>{exam.best.label}</ScoreBadge></span>
                      {exam.last && <span>Son <ScoreBadge score={exam.last.score}>{exam.last.label}</ScoreBadge></span>}
                    </p>
                  </div>
                  <Link href={`/dashboard/analytics/${exam.id}`} className={`${BTN_SECONDARY_SM} shrink-0`}>
                    Ətraflı analiz
                  </Link>
                </div>

                {/* Attempts. A real table; on a phone it scrolls in its own box. */}
                <div className="overflow-x-auto border-t border-rule">
                  <table className="w-full min-w-110 text-left">
                    <caption className="sr-only">{exam.title}: cəhdlər</caption>
                    <thead className={`${LABEL} bg-surface-2`}>
                      <tr>
                        <th scope="col" className="w-14 px-5 py-2.5 font-semibold sm:px-6">#</th>
                        <th scope="col" className="px-3 py-2.5 font-semibold">Tarix</th>
                        <th scope="col" className="px-3 py-2.5 text-right font-semibold">Müddət</th>
                        <th scope="col" className="px-3 py-2.5 text-right font-semibold">Nəticə</th>
                        <th scope="col" className="px-5 py-2.5 text-right font-semibold sm:px-6"><span className="sr-only">Cavablar</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rule">
                      {exam.attempts.map((r) => (
                        <tr key={r.id}>
                          <td className="px-5 py-2 font-mono text-[13px] text-ink-soft tabular-nums sm:px-6">{r.n}</td>
                          <td className="px-3 py-2 text-[15px] text-ink">{r.date}</td>
                          <td className="px-3 py-2 text-right font-mono text-[13px] text-ink-soft tabular-nums">{r.duration}</td>
                          <td className="px-3 py-2 text-right"><ScoreBadge score={r.score}>{r.scoreLabel}</ScoreBadge></td>
                          <td className="px-5 py-2 text-right sm:px-6">
                            <Link href={r.reviewHref} className={PANEL_LINK}>İcmal</Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {exam.more && (
                  <div className="border-t border-rule px-5 py-2 sm:px-6">
                    <Link href={`/dashboard/analytics/${exam.id}`} className={PANEL_LINK}>Bütün cəhdlərə baxın</Link>
                  </div>
                )}
              </Panel>
            ))}
          </StaggerContainer>
        )}

        {p.notAttemptedCount > 0 && p.totalAttempts > 0 && (
          <Reveal className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rule bg-surface px-5 py-3 sm:px-6">
            <p className="m-0 text-base text-ink-soft">
              <span className="font-mono font-semibold text-ink tabular-nums">{p.notAttemptedCount}</span> sınağa hələ başlamamısınız.
            </p>
            <Link href="/dashboard" className={PANEL_LINK}>Panelə keçin</Link>
          </Reveal>
        )}
      </DashBody>
    </>
  );
}
