import Link from 'next/link';
import { Reveal, StaggerContainer } from '@/components/ui/motion';
import { BTN_ON_NAVY, BTN_PRIMARY_SM, BTN_SECONDARY_SM, LABEL } from '@/components/ui/type-styles';
import MyExamsList, { type MyExamRow } from './MyExamsList';
import { DashBody, DashHeader, Empty, FIGURE, PANEL_LINK, Panel, ScoreBadge } from './ui';

/*
 * The kabinet's front page, as a view: every figure is computed by
 * `page.tsx` and handed in, so this renders the same from the database or
 * from fixtures.
 */

export interface TypeAverage { type: string; label: string; avg: number; count: number }

export interface RecentAttempt {
  id: string;
  href: string;
  examTitle: string;
  when: string;
  duration: string;
  score: number;
  scoreLabel: string;
}

export interface ExploreExam {
  id: string;
  href: string;
  tag: string;
  title: string;
  minutes: number;
  questions: number;
}

export interface OverviewProps {
  firstName: string;
  today: string;
  examCount: number;
  attemptCount: number;
  weeklyAttempts: number;
  typeAvgs: TypeAverage[];
  scoreTrend: number | null;
  nextStep: { label: string; desc: string; href: string; cta: string };
  myExams: MyExamRow[];
  explore: ExploreExam[];
  recent: RecentAttempt[];
  countdown: { days: number; dateStr: string; href: string } | null;
}

function Stat({ value, label, note, tone = 'text-ink-soft' }: { value: React.ReactNode; label: string; note?: string; tone?: string }) {
  return (
    <div className="flex flex-col gap-1 p-5 sm:p-6">
      <span className={FIGURE}>{value}</span>
      <span className={LABEL}>{label}</span>
      {note && <span className={`text-sm ${tone}`}>{note}</span>}
    </div>
  );
}

export default function DashboardOverview(p: OverviewProps) {
  const single = p.typeAvgs.length === 1 ? p.typeAvgs[0] : null;

  return (
    <>
      <DashHeader
        label={p.today}
        title={`Xoş gəlmisiniz, ${p.firstName}`}
        sub={p.examCount === 0
          ? 'Başlamaq üçün kataloqdan bir sınaq seçin.'
          : `${p.examCount} aktiv sınaq · ${p.attemptCount} tamamlanan cəhd`}
      />

      <DashBody className="grid items-start gap-6 xl:grid-cols-12">
        {/* ── Main column ── */}
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-8">
          {/* Next step: the one thing worth doing now. */}
          <Reveal className="flex flex-col items-start gap-4 rounded-lg border-2 border-primary bg-primary-soft p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="min-w-0 flex-1">
              <p className="m-0 text-[17px] font-semibold text-ink">{p.nextStep.label}</p>
              <p className="m-0 mt-1 text-base text-ink-soft">{p.nextStep.desc}</p>
            </div>
            <Link href={p.nextStep.href} className={`${BTN_PRIMARY_SM} shrink-0`}>
              {p.nextStep.cta}
            </Link>
          </Reveal>

          {/* Figures */}
          <Reveal className="grid divide-y divide-rule rounded-lg border border-rule bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <Stat
              value={p.examCount}
              label="Sınaqlarım"
              note={p.explore.length > 0 ? `+${p.explore.length} kataloqda` : 'hamısı əlavə olunub'}
            />
            <Stat
              value={p.attemptCount}
              label="Cəhdlər"
              note={p.weeklyAttempts > 0 ? `+${p.weeklyAttempts} bu həftə` : 'bu həftə yoxdur'}
              tone={p.weeklyAttempts > 0 ? 'text-correct' : 'text-ink-soft'}
            />
            {p.typeAvgs.length === 0 ? (
              <Stat value="—" label="Ortalama" />
            ) : single ? (
              <Stat
                value={`${single.avg}%`}
                label={`${single.label} ortalama`}
                note={p.scoreTrend == null ? undefined
                  : `${p.scoreTrend > 0 ? '+' : p.scoreTrend < 0 ? '−' : '±'}${Math.abs(p.scoreTrend)}% son 3 cəhd`}
                tone={p.scoreTrend == null || p.scoreTrend === 0 ? 'text-ink-soft' : p.scoreTrend > 0 ? 'text-correct' : 'text-error'}
              />
            ) : (
              <div className="flex flex-col gap-2 p-5 sm:p-6">
                <span className={LABEL}>Növ üzrə ortalama</span>
                <dl className="m-0 flex flex-col divide-y divide-rule">
                  {p.typeAvgs.map((t) => (
                    <div key={t.type} className="flex items-baseline justify-between gap-3 py-1.5">
                      <dt className="truncate text-sm text-ink-soft">{t.label}</dt>
                      <dd className="m-0 font-mono text-[15px] font-semibold text-primary tabular-nums">{t.avg}%</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </Reveal>

          {/* My exams */}
          <Reveal>
            <Panel
              title="Mənim sınaqlarım"
              action={p.attemptCount > 0 ? <Link href="/dashboard/analytics" className={PANEL_LINK}>Nəticələr</Link> : undefined}
            >
              {p.myExams.length === 0 ? (
                <Empty
                  title="Hələ sınaq yoxdur"
                  body="Kataloqdan bir sınaq seçin. Hamısı pulsuzdur."
                  action={<Link href="/exams" className={BTN_PRIMARY_SM}>Sınaqlara baxın</Link>}
                />
              ) : (
                <MyExamsList exams={p.myExams} />
              )}
            </Panel>
          </Reveal>

          {/* Explore */}
          {p.explore.length > 0 && (
            <section className="flex flex-col gap-4">
              <Reveal className="flex items-center justify-between gap-4">
                <h2 className="m-0 text-xl font-semibold text-ink">Kəşf edin</h2>
                <Link href="/exams" className={PANEL_LINK}>Hamısı</Link>
              </Reveal>
              <StaggerContainer className="grid gap-4 sm:grid-cols-3">
                {p.explore.map((exam) => (
                  <Link
                    key={exam.id}
                    href={exam.href}
                    className="group flex h-full flex-col gap-3 rounded-lg border border-rule bg-surface p-5 transition-colors duration-150 hover:border-ink-mute"
                  >
                    <span className="self-start rounded-sm bg-primary-soft px-2 py-1 text-[13px] font-semibold text-primary">{exam.tag}</span>
                    <h3 className="m-0 mb-auto text-base leading-snug font-semibold text-ink">{exam.title}</h3>
                    <span className="flex items-center gap-3 border-t border-rule pt-3 font-mono text-[13px] text-ink-soft">
                      <span>{exam.minutes} dəq</span>
                      <span>{exam.questions} sual</span>
                      <span className="ml-auto font-sans font-semibold text-ink underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-ink">Bax</span>
                    </span>
                  </Link>
                ))}
              </StaggerContainer>
            </section>
          )}
        </div>

        {/* ── Side column ── */}
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-4">
          {p.countdown && (
            <Reveal as="aside" className="flex flex-col gap-4 rounded-lg bg-primary p-6 text-on-primary">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[13px] font-semibold text-primary-soft">İmtahana qalan vaxt</span>
                <Link href="/dashboard/settings" className="inline-flex min-h-11 items-center text-[13px] font-semibold text-on-primary underline decoration-on-primary/40 underline-offset-4 hover:decoration-on-primary">
                  Dəyişdir
                </Link>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[56px] leading-none font-semibold tabular-nums">{p.countdown.days}</span>
                <span className="text-base text-primary-soft">
                  {p.countdown.days === 0 ? 'Bu gün!' : p.countdown.days === 1 ? 'gün qalıb' : 'gün qalır'}
                </span>
              </div>
              <p className="m-0 border-t border-on-primary/20 pt-3 font-mono text-[13px] text-primary-soft">{p.countdown.dateStr}</p>
              {p.countdown.days <= 14 && (
                <Link href={p.countdown.href} className={`${BTN_ON_NAVY} w-full`}>Sınaqlara baxın</Link>
              )}
            </Reveal>
          )}

          <Reveal>
            <Panel
              title="Son fəaliyyət"
              action={p.recent.length > 0 ? <Link href="/dashboard/analytics" className={PANEL_LINK}>Hamısı</Link> : undefined}
            >
              {p.recent.length > 0 ? (
                <>
                  {/* Each row opens that attempt's answer-by-answer review. */}
                  <ul role="list" className="m-0 divide-y divide-rule p-0">
                    {p.recent.map((r) => (
                      <li key={r.id}>
                        <Link href={r.href} className="flex min-h-16 items-center gap-3 px-5 py-3 transition-colors duration-150 hover:bg-surface-2 sm:px-6">
                          <div className="min-w-0 flex-1">
                            <p className="m-0 truncate text-[15px] font-semibold text-ink">{r.examTitle}</p>
                            <p className="m-0 mt-0.5 font-mono text-[13px] text-ink-soft">{r.when} · {r.duration}</p>
                          </div>
                          <ScoreBadge score={r.score}>{r.scoreLabel}</ScoreBadge>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="m-0 border-t border-rule px-5 py-3 text-sm text-ink-soft sm:px-6">
                    Cavablarınızı görmək üçün bir cəhdi açın.
                  </p>
                </>
              ) : (
                <Empty
                  title="Fəaliyyət yoxdur"
                  body="Sınağı bitirdikdən sonra nəticələriniz burada görünəcək."
                  action={<Link href="/exams" className={BTN_SECONDARY_SM}>Sınaqlara baxın</Link>}
                />
              )}
            </Panel>
          </Reveal>
        </div>
      </DashBody>
    </>
  );
}
