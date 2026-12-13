import Link from 'next/link';
import { FillBar, Reveal } from '@/components/ui/motion';
import { BTN_PRIMARY_SM, LABEL } from '@/components/ui/type-styles';
import { DashBody, DashHeader, Empty, FIGURE, PANEL_LINK, Panel, ScoreBadge } from '../../ui';

/*
 * One exam's analysis as a view. Scores arrive formatted in the exam's own
 * unit (band, scaled, percent); `page.tsx` does all the arithmetic.
 */

export interface Figure { value: string; unit: string; note?: string }

export interface HistoryRow {
  id: string;
  n: number;
  isBest: boolean;
  date: string;
  duration: string;
  score: number;
  scoreLabel: string;
  reviewHref: string;
  modules: { key: number; label: string; pct: number }[];
}

export interface ExamAnalyticsProps {
  exam: { id: string; tag: string; title: string; minutes: number; questions: number; modules: number };
  attempts: number;
  best: (Figure & { label: string }) | null;
  avg: Figure | null;
  /** Oldest first. */
  trend: { attempt: number; score: number }[];
  efficiency: {
    expected: number;
    actual: number;
    verdict: string;
    tone: 'ok' | 'warn' | 'error';
    modules: { name: string; minutes: number; pct: number }[];
  } | null;
  breakdown: { name: string; label: string; pct: number }[];
  history: HistoryRow[];
}

const TONE = { ok: 'text-correct', warn: 'text-accent-deep', error: 'text-error' } as const;

function barTone(pct: number) {
  return pct >= 80 ? 'bg-correct' : pct >= 60 ? 'bg-accent' : 'bg-error';
}

/** The homepage's progress figure: navy line, white dots, the latest in terracotta. */
function TrendChart({ points }: { points: { attempt: number; score: number }[] }) {
  const W = 460, H = 150, padL = 40, padR = 32, padT = 12, padB = 28;
  const cw = W - padL - padR, ch = H - padT - padB;
  const x = (i: number) => padL + (points.length === 1 ? cw / 2 : (i / (points.length - 1)) * cw);
  const y = (s: number) => padT + (1 - s / 100) * ch;
  const line = points.map((p, i) => `${x(i)},${y(p.score)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img"
      aria-label={`Bal dinamikası: ${points.map((p) => `cəhd ${p.attempt}, ${p.score}%`).join('; ')}`}>
      {[0, 50, 100].map((g) => (
        <g key={g}>
          <line x1={padL} x2={W - padR} y1={y(g)} y2={y(g)} stroke="#E8E5DC" />
          <text x={2} y={y(g) + 4} fontFamily="var(--font-mono)" fontSize="12" fill="#5A5A5A">{g}%</text>
        </g>
      ))}
      <polyline points={line} fill="none" stroke="#12354E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => {
        const lastPoint = i === points.length - 1;
        return (
          <g key={p.attempt}>
            {lastPoint
              ? <circle cx={x(i)} cy={y(p.score)} r="6" fill="#C84B24" />
              : <circle cx={x(i)} cy={y(p.score)} r="5" fill="#FFFFFF" stroke="#12354E" strokeWidth="2.5" />}
            <text x={x(i)} y={H - 6} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="12"
              fontWeight={lastPoint ? 600 : 400} fill={lastPoint ? '#1A1A1A' : '#5A5A5A'}>
              Cəhd {p.attempt}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function ExamAnalyticsView(p: ExamAnalyticsProps) {
  const startHref = `/exam-session/${p.exam.id}`;

  return (
    <>
      <DashHeader
        label={
          <Link href="/dashboard/analytics" className="inline-flex min-h-11 items-center gap-1.5 text-[13px] font-semibold text-ink-soft underline decoration-transparent underline-offset-4 transition-colors hover:text-ink hover:decoration-ink">
            ← Bütün nəticələr
          </Link>
        }
        title={p.exam.title}
        sub={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="rounded-sm bg-primary-soft px-2 py-1 text-[13px] font-semibold text-primary">{p.exam.tag}</span>
            <span className="font-mono text-[13px]">{p.exam.minutes} dəq · {p.exam.questions} sual · {p.exam.modules} modul</span>
          </span>
        }
        action={<Link href={startHref} className={`${BTN_PRIMARY_SM} shrink-0`}>{p.attempts === 0 ? 'İmtahana başla' : 'Yenidən cəhd et'}</Link>}
      />

      <DashBody className="flex flex-col gap-6">
        {p.attempts === 0 ? (
          <Reveal>
            <Panel>
              <Empty
                title="Hələ nəticə yoxdur"
                body="Bu imtahana ilk cəhdinizi tamamlayın; nəticələr burada görünəcək."
                action={<Link href={startHref} className={BTN_PRIMARY_SM}>İmtahana başla</Link>}
              />
            </Panel>
          </Reveal>
        ) : (
          <>
            {/* Figures */}
            <Reveal className="grid divide-y divide-rule rounded-lg border border-rule bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                p.best && { value: p.best.value, unit: p.best.unit, label: p.best.label },
                p.avg && { value: p.avg.value, unit: p.avg.unit, label: 'Ortalama bal' },
                { value: String(p.attempts), unit: '', label: 'Ümumi cəhd' },
              ].filter(Boolean).map((f) => (
                <div key={f!.label} className="flex flex-col gap-1 p-5 sm:p-6">
                  <span className={FIGURE}>
                    {f!.value}
                    {f!.unit === '%' ? '%' : f!.unit && <span className="ml-1.5 text-base font-semibold text-ink-soft">{f!.unit}</span>}
                  </span>
                  <span className={LABEL}>{f!.label}</span>
                </div>
              ))}
            </Reveal>

            <div className="grid items-start gap-6 xl:grid-cols-2">
              {p.trend.length > 1 && (
                <Reveal>
                  <Panel title="Bal dinamikası" action={<span className="font-mono text-[13px] text-ink-soft">{p.trend.map((t) => `${t.score}%`).join(' → ')}</span>}>
                    <div className="p-5 sm:p-6"><TrendChart points={p.trend} /></div>
                  </Panel>
                </Reveal>
              )}

              {p.breakdown.length > 0 && (
                <Reveal>
                  <Panel title="Modul üzrə bölgü" action={<span className="text-[13px] font-semibold text-ink-soft">Son cəhd əsasında</span>}>
                    <ul role="list" className="m-0 flex flex-col gap-4 p-5 sm:p-6">
                      {p.breakdown.map((m) => (
                        <li key={m.name}>
                          <div className="mb-1.5 flex items-baseline justify-between gap-3">
                            <span className="truncate text-[15px] font-semibold text-ink">{m.name}</span>
                            <span className="shrink-0 font-mono text-[13px] font-semibold text-ink tabular-nums">{m.label}</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-sm bg-surface-3">
                            <FillBar percent={m.pct} className={barTone(m.pct)} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </Panel>
                </Reveal>
              )}
            </div>

            {/* Time efficiency */}
            {p.efficiency && (
              <Reveal>
                <Panel title="Vaxt effektivliyi">
                  <dl className="m-0 grid divide-y divide-rule border-b border-rule sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    <div className="flex flex-col-reverse gap-1 p-5 sm:p-6">
                      <dt className={LABEL}>Gözlənilən, sual başına</dt>
                      <dd className={`m-0 ${FIGURE}`}>{p.efficiency.expected} san</dd>
                    </div>
                    <div className="flex flex-col-reverse gap-1 p-5 sm:p-6">
                      <dt className={LABEL}>Son cəhddə, sual başına</dt>
                      <dd className={`m-0 ${FIGURE}`}>{p.efficiency.actual} san</dd>
                    </div>
                    <div className="flex flex-col-reverse gap-1 p-5 sm:p-6">
                      <dt className={LABEL}>Temp</dt>
                      <dd className={`m-0 text-[28px] leading-[34px] font-bold ${TONE[p.efficiency.tone]}`}>{p.efficiency.verdict}</dd>
                    </div>
                  </dl>
                  <div className="p-5 sm:p-6">
                    <p className={`${LABEL} m-0 mb-3`}>Modullar üzrə ayrılan vaxt</p>
                    <ul role="list" className="m-0 flex flex-col gap-3 p-0">
                      {p.efficiency.modules.map((m) => (
                        <li key={m.name} className="flex items-center gap-4">
                          <span className="w-32 shrink-0 truncate text-[15px] text-ink">{m.name}</span>
                          <div className="h-2 flex-1 overflow-hidden rounded-sm bg-surface-3">
                            <FillBar percent={m.pct} className="bg-primary" />
                          </div>
                          <span className="w-16 shrink-0 text-right font-mono text-[13px] text-ink-soft tabular-nums">{m.minutes} dəq</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Panel>
              </Reveal>
            )}

            {/* Attempt history */}
            <Reveal>
              <Panel title="Cəhd tarixi">
                <ul role="list" className="m-0 divide-y divide-rule p-0">
                  {p.history.map((r) => (
                    <li key={r.id} className="flex flex-col gap-3 p-5 sm:px-6">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="m-0 flex flex-wrap items-center gap-2 text-[17px] font-semibold text-ink">
                            Cəhd <span className="font-mono tabular-nums">{r.n}</span>
                            {r.isBest && <span className="rounded-sm bg-correct-soft px-2 py-1 text-[13px] font-semibold text-correct">Ən yaxşı</span>}
                          </p>
                          <p className="m-0 mt-0.5 font-mono text-[13px] text-ink-soft">{r.date} · {r.duration}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <ScoreBadge score={r.score}>{r.scoreLabel}</ScoreBadge>
                          {/* The page students come back for: their answers. */}
                          <Link href={r.reviewHref} className={PANEL_LINK}>Cavablara baxın</Link>
                        </div>
                      </div>
                      {r.modules.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {r.modules.map((m) => (
                            <span key={m.key} className="rounded-sm border border-rule bg-bg px-2 py-1 text-[13px] text-ink">
                              {m.label}
                            </span>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </Panel>
            </Reveal>
          </>
        )}
      </DashBody>
    </>
  );
}
