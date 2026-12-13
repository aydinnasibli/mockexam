import Link from 'next/link';
import type { PublicExam } from '@/lib/db/exams';
import { EXAM_TYPES, examTypeLabel, isPublicExamType } from '@/lib/domain/exam-types';
import { EXAM_CONTENT, examContent, examPath, typePath } from '@/lib/domain/exam-content';
import { catalogTypes, registerOrder, structureOf } from './structure';

/*
 * The exam picker (canvas variant 4): programme tiles first, then a panel with
 * the chosen programme's facts beside its papers.
 *
 * One component for `/exams` and every `/exams/[type]` page, as before: the
 * tiles are plain links to the type pages, so "choosing" a programme is a
 * navigation to a real, crawlable URL, never client state. `/exams` itself has
 * no tile selected and lists every paper.
 */

/** Tile names. The content's `shortLabel` is cut for breadcrumbs ("Magistr"), too short here. */
const TILE_NAME: Record<string, string> = {
  dim: 'Buraxılış və qəbul',
  masters: 'Magistratura',
  driving: 'Sürücülük vəsiqəsi',
  general_english: 'İngilis dili (CEFR)',
};

/** The scale printed on a tile: the one fact that tells programmes apart at a glance. */
const TILE_SCALE: Record<string, string> = {
  ielts: '0–9',
  sat: '400–1600',
  toefl: '1–6',
  gre: '130–170',
  general_english: 'A1–C2',
  dim: 'DİM',
  masters: 'DİM',
};

/** At most this many format facts in the panel; the type page's own Format section has them all. */
const PANEL_FACTS = 3;

function tileName(type: string): string {
  return TILE_NAME[type] ?? examTypeLabel(type);
}

interface Props {
  exams: PublicExam[];
  activeType?: string;
  /**
   * On a type page with editorial copy, `TypeContent` supplies the h1, so the
   * masthead heading steps down to a `<p>` at the same size.
   */
  demoteHeadline?: boolean;
}

export default function ExamsCatalog({ exams, activeType = 'all', demoteHeadline = false }: Props) {
  const present = new Set(exams.map((e) => e.type));

  /*
   * A tile for every programme that has a page to land on. A type page 404s
   * when it has neither copy nor papers (see `resolveType`), so a type with
   * neither gets no tile rather than a link to nothing. Stored types that
   * `EXAM_TYPES` does not know are appended, as `catalogTypes` does. Types
   * the public site does not offer (`HIDDEN_EXAM_TYPES`) never get a tile.
   */
  const tileTypes = [
    ...EXAM_TYPES.map((t) => t.value as string).filter((t) => EXAM_CONTENT[t as keyof typeof EXAM_CONTENT] || present.has(t)),
    ...catalogTypes(exams).filter((t) => !EXAM_TYPES.some((k) => k.value === t)),
  ].filter(isPublicExamType);

  const isAll = activeType === 'all';
  const listed = registerOrder(exams, activeType);
  const openTypes = catalogTypes(exams).filter(isPublicExamType);
  const content = isAll ? undefined : examContent(activeType);
  const facts = content?.facts.slice(0, PANEL_FACTS) ?? [];

  const Headline = demoteHeadline ? 'p' : 'h1';

  return (
    <>
      <section className="shell pt-8 lg:pt-12">
        <Headline className="m-0 mb-4 text-[clamp(2.5rem,5vw,4.25rem)] leading-none font-medium tracking-[-0.042em] text-ink">
          Sınaq imtahanları
        </Headline>
        <p className="m-0 mb-9 max-w-[36em] text-lg leading-[1.55] text-ink-soft lg:text-subhead">
          Əvvəl imtahanı seçin. Hər proqramın sınaqları rəsmi formatdadır və pulsuzdur.
        </p>

        {/* Links, not toggles: each tile is the programme's own page.
            `role="list"`: preflight strips the list style, and Safari then
            stops exposing the list as one unless the role is stated. */}
        <nav aria-label="İmtahan proqramları">
          <ul role="list" className="grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">
            {tileTypes.map((type) => {
              const count = exams.filter((e) => e.type === type).length;
              const isActive = type === activeType;
              return (
                <li key={type}>
                  <Link
                    href={typePath(type)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex h-full min-h-26 flex-col gap-1 rounded-panel border px-4 py-4 transition-colors duration-150 sm:px-5 ${
                      isActive
                        ? 'border-ink bg-ink text-bg'
                        : 'border-rule-strong bg-surface text-ink hover:border-ink'
                    }`}
                  >
                    <span className="text-lg leading-tight font-medium tracking-[-0.02em]">{tileName(type)}</span>
                    {TILE_SCALE[type] && (
                      <span className={`font-mono text-note ${isActive ? 'text-bg/70' : 'text-ink-mute'}`}>
                        {TILE_SCALE[type]}
                      </span>
                    )}
                    <span
                      className={`mt-auto pt-2 text-sm ${
                        isActive ? 'text-bg/70' : count > 0 ? 'text-ok' : 'text-ink-mute'
                      }`}
                    >
                      {count > 0 ? `${count} sınaq açıqdır` : 'Hazırlanır'}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </section>

      <section className="shell pt-8 pb-20 lg:pb-28">
        <div className="flex flex-col overflow-hidden rounded-[20px] border border-rule bg-surface lg:flex-row">

          {/* Programme facts. Only on a type page: `/exams` has no programme
              to describe, so its panel is the list alone. */}
          {!isAll && (
            <div className="border-b border-rule bg-surface-2 p-6 lg:w-[34%] lg:shrink-0 lg:border-r lg:border-b-0 lg:p-9">
              <h2 className="m-0 mb-5 text-heading font-medium tracking-[-0.03em] text-ink">
                {tileName(activeType)}
              </h2>
              {facts.length > 0 && (
                <dl className="m-0 mb-6">
                  {facts.map((fact) => (
                    <div key={fact.label} className="flex items-baseline justify-between gap-4 border-t border-rule-strong py-3 text-body">
                      <dt className="shrink-0 text-ink-soft">{fact.label}</dt>
                      <dd className="m-0 min-w-0 text-right font-medium text-ink">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {content && (
                <a
                  href="#haqqinda"
                  className="inline-flex min-h-11 items-center text-body font-medium text-ink underline underline-offset-4 hover:no-underline"
                >
                  {tileName(activeType)} haqqında ətraflı
                </a>
              )}
            </div>
          )}

          <div className="min-w-0 flex-1 p-5 lg:p-8">
            {listed.length > 0 ? (
              <>
                {isAll ? (
                  <h2 className="m-0 mb-1 text-title font-medium tracking-[-0.02em] text-ink">Bütün sınaqlar</h2>
                ) : null}
                <p className="m-0 mb-3 text-sm text-ink-mute">{listed.length} sınaq · hamısı pulsuz</p>

                <ul role="list" className="border-t border-ink">
                  {listed.map((exam) => {
                    const structure = structureOf(exam);
                    const breakMinutes = exam.modules.reduce((s, m) => s + m.breakAfterMinutes, 0);
                    const examMinutes = exam.durationMinutes - breakMinutes;
                    const adaptive = exam.modules.some((m) => m.isAdaptive);
                    const meta = [
                      breakMinutes > 0 ? `${examMinutes} dəq + ${breakMinutes} dəq fasilə` : `${examMinutes} dəq`,
                      `${exam.totalQuestions} sual`,
                      ...(adaptive ? ['adaptiv'] : []),
                    ].join(' · ');

                    return (
                      <li key={exam.id} className="border-b border-rule">
                        <Link
                          href={examPath(exam)}
                          className="group -mx-3 flex flex-wrap items-center gap-x-7 gap-y-4 px-3 py-5 transition-colors duration-150 hover:bg-bg"
                        >
                          <div className="min-w-0 flex-[1_1_260px]">
                            {isAll && (
                              <span className="mb-1.5 block text-note font-medium text-ink-soft">{tileName(exam.type)}</span>
                            )}
                            <h3 className="m-0 mb-1.5 text-title leading-tight font-medium tracking-[-0.02em] text-ink">
                              {exam.title}
                            </h3>
                            <p className="m-0 mb-3 text-sm text-ink-soft">{meta}</p>

                            {structure.total > 0 && (
                              <>
                                {/* Decorative: the legend and the meta line
                                    above carry what the bar shows. */}
                                <div aria-hidden className="flex h-2 max-w-85 gap-0.75">
                                  {structure.blocks.map((block, i) => (
                                    <span
                                      key={i}
                                      className={block.fill}
                                      style={{ flex: `${block.minutes} 1 0` }}
                                    />
                                  ))}
                                </div>
                                <ul role="list" className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 text-note text-ink-soft">
                                  {structure.bands.map((band) => (
                                    <li key={band.label} className="flex items-center gap-1.5">
                                      <span aria-hidden className={`h-2 w-2 shrink-0 ${band.fill}`} />
                                      {band.label}
                                    </li>
                                  ))}
                                </ul>
                              </>
                            )}
                          </div>

                          <span className="inline-flex min-h-11 items-center rounded-full border border-ink px-5 text-sm font-medium text-ink transition-colors duration-200 group-hover:bg-ink group-hover:text-bg">
                            Pulsuz başla <span aria-hidden className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5">→</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <div className="flex min-h-60 flex-col justify-center py-2">
                <p className="m-0 mb-2 text-title font-medium tracking-[-0.02em] text-ink">
                  {isAll ? 'Sınaqlar hazırlanır' : `${tileName(activeType)} sınaqları hazırlanır`}
                </p>
                <p className="m-0 mb-5 max-w-[44ch] text-base leading-[1.55] text-ink-soft">
                  Hazır olanda bu siyahıda görünəcək.
                  {openTypes.length > 0 && ' Hələlik açıq olan proqramlardan birini seçə bilərsiniz.'}
                </p>
                {openTypes.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {openTypes.map((type) => (
                      <Link
                        key={type}
                        href={typePath(type)}
                        className="inline-flex min-h-11 items-center rounded-full border border-ink px-5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-ink hover:text-bg"
                      >
                        {tileName(type)} sınaqları
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
