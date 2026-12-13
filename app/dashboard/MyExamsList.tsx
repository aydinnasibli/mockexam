'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { StaggerContainer, StaggerItem } from '@/components/ui/motion';
import Link from 'next/link';
import { BTN_PRIMARY_SM } from '@/components/ui/type-styles';
import { PANEL_LINK, ScoreBadge } from './ui';

/** Search and sort controls: the public form fields' box, at 44px. */
const FIELD =
  'block h-11 w-full rounded-btn border border-rule bg-surface text-base text-ink placeholder:text-ink-mute transition-colors duration-150 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none';

/** One of the viewer's exams, flattened by the server for the client list. */
export interface MyExamRow {
  id: string;
  title: string;
  tag: string;
  type: string;
  typeLabel: string;
  minutes: number;
  totalQuestions: number;
  attemptCount: number;
  /** Percent score of the most recent attempt; null when never attempted. */
  lastScore: number | null;
  /** Same attempt rendered in the exam's own unit (Band / 1600 / %). */
  lastScoreLabel: string | null;
  lastAttemptNumber: number | null;
  /** ISO timestamp of the most recent attempt, for the "recent" ordering. */
  lastCompletedAt: string | null;
}

type SortKey = 'suggested' | 'recent' | 'title' | 'score';

const SORT_LABELS: Record<SortKey, string> = {
  suggested: 'Tövsiyə olunan',
  recent:    'Son cəhd',
  title:     'Ad (A–Z)',
  score:     'Ən aşağı nəticə',
};

/**
 * Ranking behind the default "Tövsiyə olunan" order.
 *
 * The list used to come out in exam creation order — an ordering that says
 * nothing about the student, so a never-opened exam could sit below three they
 * had already aced. Untouched exams surface first, then weak results, then the
 * rest; ties fall back to the most recent attempt.
 */
function suggestedRank(e: MyExamRow): number {
  if (e.attemptCount === 0) return 0;             // never started
  if ((e.lastScore ?? 100) < 80) return 1;        // room to improve
  return 2;                                        // done well
}

export default function MyExamsList({ exams }: { exams: MyExamRow[] }) {
  const [query, setQuery]   = useState('');
  const [type, setType]     = useState<string>('all');
  const [sort, setSort]     = useState<SortKey>('suggested');

  // Only offer a type filter when there is more than one type to choose between.
  const types = useMemo(() => {
    const seen = new Map<string, string>();
    for (const e of exams) if (!seen.has(e.type)) seen.set(e.type, e.typeLabel);
    return Array.from(seen.entries()).map(([value, label]) => ({ value, label }));
  }, [exams]);

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('az-AZ');
    const filtered = exams.filter(e => {
      if (type !== 'all' && e.type !== type) return false;
      if (!q) return true;
      return (
        e.title.toLocaleLowerCase('az-AZ').includes(q) ||
        e.tag.toLocaleLowerCase('az-AZ').includes(q) ||
        e.typeLabel.toLocaleLowerCase('az-AZ').includes(q)
      );
    });

    const sorted = [...filtered];
    switch (sort) {
      case 'title':
        sorted.sort((a, b) => a.title.localeCompare(b.title, 'az-AZ'));
        break;
      case 'recent':
        // Never-attempted exams have no date; they sort last here rather than
        // pretending to be infinitely old.
        sorted.sort((a, b) => {
          const at = a.lastCompletedAt ? Date.parse(a.lastCompletedAt) : -1;
          const bt = b.lastCompletedAt ? Date.parse(b.lastCompletedAt) : -1;
          return bt - at;
        });
        break;
      case 'score':
        sorted.sort((a, b) => (a.lastScore ?? -1) - (b.lastScore ?? -1));
        break;
      default:
        sorted.sort((a, b) => {
          const rank = suggestedRank(a) - suggestedRank(b);
          if (rank !== 0) return rank;
          const at = a.lastCompletedAt ? Date.parse(a.lastCompletedAt) : 0;
          const bt = b.lastCompletedAt ? Date.parse(b.lastCompletedAt) : 0;
          return bt - at;
        });
    }
    return sorted;
  }, [exams, query, type, sort]);

  // The controls only earn their space once the list is long enough to search.
  const showControls = exams.length > 3;

  return (
    <>
      {showControls && (
        <div className="flex flex-col gap-3 border-b border-rule p-5 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-soft"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Sınaq axtar…"
                aria-label="Sınaqlarım arasında axtar"
                className={`${FIELD} pr-11 pl-10`}
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  aria-label="Axtarışı təmizlə"
                  className="absolute top-1/2 right-1 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center text-ink-soft transition-colors hover:text-ink"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <label className="shrink-0">
              <span className="sr-only">Sıralama</span>
              <select
                value={sort}
                onChange={e => setSort(e.target.value as SortKey)}
                className={`${FIELD} pr-10 pl-4 text-[15px]`}
              >
                {(Object.keys(SORT_LABELS) as SortKey[]).map(k => (
                  <option key={k} value={k}>{SORT_LABELS[k]}</option>
                ))}
              </select>
            </label>
          </div>

          {types.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {[{ value: 'all', label: 'Hamısı' }, ...types].map(t => {
                const active = type === t.value;
                return (
                  <button
                    key={t.value}
                    onClick={() => setType(t.value)}
                    aria-pressed={active}
                    className={`min-h-11 cursor-pointer rounded-btn px-4 text-[15px] font-semibold transition-colors duration-150 ${
                      active
                        ? 'border border-primary bg-primary text-on-primary'
                        : 'border border-rule bg-surface text-ink hover:bg-surface-2'
                    }`}
                  >
                    {t.label}
                    <span className="ml-1.5 font-mono text-[13px] tabular-nums opacity-70">
                      {t.value === 'all' ? exams.length : exams.filter(e => e.type === t.value).length}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="flex flex-col items-start gap-3 p-6">
          <p className="m-0 text-base text-ink-soft">
            &ldquo;{query}&rdquo; üçün sınaq tapılmadı.
          </p>
          <button
            onClick={() => { setQuery(''); setType('all'); }}
            className="min-h-11 cursor-pointer text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
          >
            Filtrləri sıfırla
          </button>
        </div>
      ) : (
        <StaggerContainer as="ul" className="m-0 divide-y divide-rule p-0">
          {visible.map(exam => (
            <StaggerItem as="li" key={exam.id} className="flex flex-col gap-4 p-5 sm:px-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="rounded-sm bg-primary-soft px-2 py-1 text-[13px] font-semibold text-primary">{exam.tag}</span>
                    {exam.attemptCount > 0
                      ? <span className="rounded-sm bg-surface-3 px-2 py-1 text-[13px] font-semibold text-ink-soft">{exam.attemptCount} cəhd</span>
                      : <span className="rounded-sm bg-accent-soft px-2 py-1 text-[13px] font-semibold text-accent-deep">Başlanmayıb</span>}
                  </div>
                  <h3 className="m-0 text-[17px] leading-snug font-semibold text-ink">{exam.title}</h3>
                  <p className="m-0 mt-1 font-mono text-[13px] text-ink-soft">{exam.minutes} dəq · {exam.totalQuestions} sual</p>
                </div>
                {exam.lastScore != null && exam.lastScoreLabel && (
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[13px] font-semibold text-ink-soft">Son nəticə</span>
                    <ScoreBadge score={exam.lastScore}>{exam.lastScoreLabel}</ScoreBadge>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <Link href={`/exam-session/${exam.id}`} className={BTN_PRIMARY_SM}>
                  {exam.lastScore != null ? 'Yenidən cəhd et' : 'Sınağa başla'}
                </Link>
                {exam.lastScore != null && (
                  <>
                    <Link href={`/dashboard/analytics/${exam.id}/${exam.lastAttemptNumber}/review`} className={PANEL_LINK}>İcmal</Link>
                    <Link href={`/dashboard/analytics/${exam.id}`} className={PANEL_LINK}>Analiz</Link>
                  </>
                )}
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}
    </>
  );
}
