import Link from 'next/link';
import type { PublicExam } from '@/lib/db/exams';
import { EXAM_TYPES, examTypeLabel, isPublicExamType } from '@/lib/domain/exam-types';
import { EXAM_CONTENT, examContent, examPath, typePath } from '@/lib/domain/exam-content';
import { catalogTypes, registerOrder, structureOf } from './structure';
import { FadeUp, Reveal, StaggerContainer } from '@/components/ui/motion';
import { CARD, H1, H2, LABEL, LEDE, SECTION, TEXT_LINK } from '@/components/ui/type-styles';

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
   * The page's h1. A type page passes its programme heading ("SAT sınaq
   * imtahanları"), so the largest text on the page is also the h1 and names
   * the programme. It used to print the generic register title here and set
   * the real h1 two sections down at h2 size, which left every hub looking
   * the same above the fold and its visual and document outlines disagreeing.
   */
  headline?: string;
}

export default function ExamsCatalog({ exams, activeType = 'all', headline = 'Sınaq imtahanları' }: Props) {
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

  return (
    <>
      {/* ── MASTHEAD + programme tiles ── */}
      <section className="border-b border-rule">
        <div className="shell flex flex-col gap-8 py-12 lg:py-16">
          <FadeUp className="flex flex-col gap-4">
            <h1 className={H1}>{headline}</h1>
            <p className={LEDE}>
              Əvvəl imtahanı seçin. Hər proqramın sınaqları rəsmi formatdadır və pulsuzdur.
            </p>
          </FadeUp>

          {/* Links, not toggles: each tile is the programme's own page.
              `role="list"`: preflight strips the list style, and Safari then
              stops exposing the list as one unless the role is stated. */}
          <FadeUp delay={0.08}>
            <nav aria-label="İmtahan proqramları">
              <ul role="list" className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]">
                {tileTypes.map((type) => {
                  const count = exams.filter((e) => e.type === type).length;
                  const isActive = type === activeType;
                  return (
                    <li key={type}>
                      <Link
                        href={typePath(type)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex h-full min-h-28 flex-col gap-1 rounded-lg p-4 transition-colors duration-150 sm:p-5 ${
                          isActive
                            ? 'border-2 border-primary bg-primary-soft'
                            : 'border border-rule bg-surface hover:border-ink-mute'
                        }`}
                      >
                        <span className="text-[17px] leading-snug font-semibold text-ink">{tileName(type)}</span>
                        {TILE_SCALE[type] && (
                          <span className="font-mono text-[13px] text-ink-soft">{TILE_SCALE[type]}</span>
                        )}
                        <span className="mt-auto pt-3">
                          <span
                            className={`inline-flex rounded-sm px-2 py-1 text-[13px] font-semibold ${
                              count > 0 ? 'bg-correct-soft text-correct' : 'bg-surface-3 text-ink-soft'
                            }`}
                          >
                            {count > 0 ? `${count} sınaq açıqdır` : 'Tezliklə'}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </FadeUp>
        </div>
      </section>

      {/* ── PAPERS (and, on a type page, the programme's facts) ── */}
      <section className={`${SECTION} bg-surface-2`}>
        <div className="shell grid items-start gap-6 lg:grid-cols-12">
          {/* Programme facts. Only on a type page: `/exams` has no programme
              to describe, so its band is the list alone. */}
          {!isAll && (
            <Reveal as="aside" className={`${CARD} flex flex-col gap-5 p-6 lg:col-span-4`}>
              <h2 className="m-0 text-xl font-semibold text-ink">{tileName(activeType)}</h2>
              {facts.length > 0 && (
                <dl className="m-0 divide-y divide-rule border-y border-rule">
                  {facts.map((fact) => (
                    <div key={fact.label} className="flex items-baseline justify-between gap-4 py-3">
                      <dt className={`${LABEL} shrink-0`}>{fact.label}</dt>
                      <dd className="m-0 min-w-0 text-right text-base font-semibold text-ink">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {content && (
                <a href="#haqqinda" className={`${TEXT_LINK} inline-flex min-h-11 items-center self-start`}>
                  {tileName(activeType)} haqqında ətraflı
                </a>
              )}
            </Reveal>
          )}

          <div className={`min-w-0 ${isAll ? 'lg:col-span-12' : 'lg:col-span-8'}`}>
            {listed.length > 0 ? (
              <>
                <Reveal className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className={isAll ? H2 : 'm-0 text-xl font-semibold text-ink'}>
                    {isAll ? 'Bütün sınaqlar' : 'Sınaqlar'}
                  </h2>
                  <span className="text-sm text-ink-soft">{listed.length} sınaq · hamısı pulsuz</span>
                </Reveal>

                <StaggerContainer as="ul" className="flex flex-col gap-4">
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
                      <li key={exam.id}>
                        <Link
                          href={examPath(exam)}
                          className={`${CARD} group flex flex-wrap items-center gap-x-8 gap-y-5 p-6 transition-colors duration-150 hover:border-ink-mute`}
                        >
                          <div className="min-w-0 flex-[1_1_260px]">
                            {isAll && <span className={`${LABEL} mb-1 block`}>{tileName(exam.type)}</span>}
                            <h3 className="m-0 mb-1 text-xl leading-snug font-semibold text-ink">{exam.title}</h3>
                            <p className="m-0 mb-4 font-mono text-[13px] text-ink-soft tabular-nums">{meta}</p>

                            {structure.total > 0 && (
                              <>
                                {/* Decorative: the legend and the meta line
                                    above carry what the bar shows. */}
                                <div aria-hidden className="flex h-2 max-w-96 gap-0.75 overflow-hidden rounded-sm">
                                  {structure.blocks.map((block, i) => (
                                    <span key={i} className={block.fill} style={{ flex: `${block.minutes} 1 0` }} />
                                  ))}
                                </div>
                                <ul role="list" className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-soft">
                                  {structure.bands.map((band) => (
                                    <li key={band.label} className="flex items-center gap-1.5">
                                      <span aria-hidden className={`h-2 w-2 shrink-0 rounded-[2px] ${band.fill}`} />
                                      {band.label}
                                    </li>
                                  ))}
                                </ul>
                              </>
                            )}
                          </div>

                          <span className="inline-flex min-h-11 items-center justify-center rounded-btn bg-primary px-6 text-[15px] font-semibold text-on-primary transition-colors duration-150 group-hover:bg-primary-hover">
                            Sınağa başla
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </StaggerContainer>
              </>
            ) : (
              <Reveal className={`${CARD} flex min-h-60 flex-col justify-center gap-3 p-6 sm:p-8`}>
                <p className="m-0 text-xl font-semibold text-ink">
                  {isAll ? 'Sınaqlar hazırlanır' : `${tileName(activeType)} sınaqları hazırlanır`}
                </p>
                <p className="m-0 max-w-[48ch] text-base text-ink-soft">
                  Hazır olanda bu siyahıda görünəcək.
                  {openTypes.length > 0 && ' Hələlik açıq olan proqramlardan birini seçə bilərsiniz.'}
                </p>
                {openTypes.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {openTypes.map((type) => (
                      <Link
                        key={type}
                        href={typePath(type)}
                        className="inline-flex min-h-11 items-center rounded-btn border border-ink-mute bg-surface px-5 text-[15px] font-semibold text-ink transition-colors duration-150 hover:bg-surface-2"
                      >
                        {tileName(type)} sınaqları
                      </Link>
                    ))}
                  </div>
                )}
              </Reveal>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
