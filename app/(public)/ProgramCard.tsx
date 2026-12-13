'use client';

import Link from 'next/link';
import { useState } from 'react';

export interface HomePaper {
  id: string;
  title: string;
  /** Tab label when a programme has several papers: the CEFR level, else "Sınaq N". */
  shortLabel: string;
  path: string;
  totalQuestions: number;
  durationMinutes: number;
  modules: Array<{ name: string; type: string; durationMinutes: number; questions: number }>;
}

export interface HomeProgram {
  type: string;
  label: string;
  /** One line under the title; empty when there is nothing verified to say. */
  note: string;
  papers: HomePaper[];
}

/** A writing module's "questions" are tasks. */
function unit(moduleType: string) {
  return moduleType === 'writing' ? 'tapşırıq' : 'sual';
}

/**
 * One live programme on the home page.
 *
 * Built from the database, so a new programme or paper appears here without a
 * code change. A programme with several papers gets tabs; the module rows,
 * the totals and the start link follow the selected paper.
 */
export default function ProgramCard({ program }: { program: HomeProgram }) {
  const [index, setIndex] = useState(0);
  const paper = program.papers[index];
  const several = program.papers.length > 1;
  const title = several ? program.label : paper.title;

  return (
    <article className="flex flex-col justify-between gap-6 rounded-lg border border-rule bg-surface p-6 sm:p-8">
      <div className="flex flex-col gap-4">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="m-0 text-2xl leading-[1.25] font-semibold tracking-[-0.01em] text-ink">{title}</h3>
            {program.note && <p className="m-0 mt-1 text-sm text-ink-soft">{program.note}</p>}
          </div>
          <span className="shrink-0 rounded-sm bg-correct-soft px-2 py-1 text-[13px] font-semibold text-correct">
            Açıqdır
          </span>
        </header>

        {several && (
          <div className="flex flex-wrap gap-2" role="group" aria-label={`${program.label} sınaqları`}>
            {program.papers.map((p, i) => {
              const selected = i === index;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setIndex(i)}
                  className={`min-h-11 min-w-11 cursor-pointer rounded-btn px-4 font-mono text-[15px] font-semibold tabular-nums transition-colors duration-150 ${
                    selected
                      ? 'bg-primary text-on-primary'
                      : 'border border-rule bg-surface-2 text-ink hover:bg-surface-3'
                  }`}
                >
                  {p.shortLabel}
                </button>
              );
            })}
          </div>
        )}

        <dl
          className="m-0 grid gap-4 border-y border-rule py-4"
          style={{ gridTemplateColumns: `repeat(${Math.min(paper.modules.length, 3)}, minmax(0, 1fr))` }}
        >
          {paper.modules.map((m) => (
            <div key={m.name} className="min-w-0">
              <dt className="text-[13px] font-semibold text-ink-soft">{m.name}</dt>
              <dd className="m-0 mt-1 font-mono text-[15px] font-semibold text-ink tabular-nums">
                {m.durationMinutes} dəq / {m.questions} {unit(m.type)}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-4">
        <span className="font-mono text-[15px] font-semibold text-ink-soft tabular-nums">
          {paper.totalQuestions} sual · {paper.durationMinutes} dəqiqə
        </span>
        <Link
          href={paper.path}
          className="inline-flex min-h-11 items-center justify-center rounded-btn bg-primary px-6 text-[15px] font-semibold text-on-primary transition-colors duration-150 hover:bg-primary-hover"
        >
          Sınağa başla
        </Link>
      </footer>
    </article>
  );
}
