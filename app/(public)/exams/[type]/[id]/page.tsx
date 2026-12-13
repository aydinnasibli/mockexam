import type { Metadata } from 'next';
import { Fragment } from 'react';
import 'katex/dist/katex.min.css';
import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import { getActiveExamsForPrerender, getExamById, type PublicExam } from '@/lib/db/exams';
import { getSampleQuestion } from '@/lib/db/questions';
import {
  BASE_URL, EXAM_TRAIL_ROOT, ORGANIZATION_REF, SITE_NAME, absoluteUrl, breadcrumbSchema,
  clampDescription, entitySchema, jsonLd, pageMetadata, type Crumb,
} from '@/lib/shared/seo';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { examTypeLabel } from '@/lib/domain/exam-types';
import { examContent, examPath, typeForSlug, typePath, typeSlug } from '@/lib/domain/exam-content';
import { renderMath } from '@/lib/shared/render-math';
import { FadeUp, Reveal } from '@/components/ui/motion';
import StructureBar from '@/components/ui/StructureBar';
import { SCORE_SCALE, examCodes, missingSections, pad2, shortTypeLabel, structureOf } from '../../structure';
import StartCard from './StartCard';
import { hubTopics, paperAbout, siblingPapers, storedDescription } from './paper-copy';
import { CARD, H1, LABEL, LEDE, TEXT_LINK } from '@/components/ui/type-styles';

/**
 * Prerender every active paper under its own type.
 *
 * Returns BOTH segments, fully paired. This function is called once, with an
 * empty `params` — `[type]/page.tsx` is a sibling leaf, not an ancestor
 * segment, so its own `generateStaticParams` never feeds this one. (Next does
 * fan a child out across parent params, but only when the parent is a LAYOUT
 * in this route's tree. There is no layout at `[type]`.)
 *
 * Which makes the obvious-looking `filter((e) => typeSlug(e.type) ===
 * params.type)` a trap worth naming: `params.type` is `undefined` here, every
 * exam filters out, and an empty return leaves Next with no complete param set
 * for the route. It does not warn — it silently prerenders NOTHING and every
 * paper falls back to on-demand rendering. Measured: 0 prerendered paper routes
 * against the 4 this returns.
 */
export async function generateStaticParams() {
  try {
    // The build's shared catalog snapshot, so the papers prerendered here are
    // exactly the papers the pages render from. See `getActiveExamsForPrerender`.
    const exams = await getActiveExamsForPrerender();
    return exams.map((exam) => ({
      // The type SEGMENT is the slug, not the raw stored value: `general_english`
      // lives under `/exams/english-level/`, and an underscore has no business
      // in a URL.
      type: typeSlug(exam.type),
      id: exam.id,
    }));
  } catch {
    // No database at build time (CI): defer every path to first request.
    return [];
  }
}

export const revalidate = 3600;

interface Props {
  params: Promise<{ type: string; id: string }>;
}

/**
 * A usable meta description for an exam.
 *
 * The old code was `exam.description || <generated>`, which only caught an
 * empty string — the live SAT exam stored the description "SAT", a truthy
 * value that shipped as the page's entire meta description. Anything too short
 * to be a sentence gets the generated fallback instead. `storedDescription`
 * draws that line, so the visible lede under the title draws it identically.
 */
function examDescription(exam: PublicExam): string {
  const generated =
    `${exam.title} — ${examTypeLabel(exam.type)} imtahanına hazırlıq üçün rəsmi formata uyğun sınaq. ` +
    `${exam.totalQuestions} sual, ${exam.durationMinutes} dəqiqə, ${exam.modules.length} modul. ` +
    `Dərhal nəticə və hər sual üçün izahat.`;

  return clampDescription(storedDescription(exam) ?? generated);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type, id } = await params;

  // An unknown type segment cannot name a real paper; checking it first avoids
  // a database read for a URL that is already wrong.
  if (!typeForSlug(type)) return {};

  const exam = await getExamById(id);
  // No metadata for a mismatched type segment: that URL permanently redirects,
  // and describing it would advertise a canonical we are about to move away from.
  if (!exam || examPath(exam) !== `/exams/${type}/${id}`) return {};

  return pageMetadata({
    title: exam.title,
    description: examDescription(exam),
    path: examPath(exam),
    socialTitle: `${exam.title} — ${SITE_NAME}`,
    // `opengraph-image.tsx` next door. Its URL carries a hash suffix that only
    // Next can compute, so Next is left to write the tags.
    ownOgImage: true,
  });
}

/** Minutes per question, the derived column in the module table. */
function pace(minutes: number, questions: number): string {
  if (questions <= 0) return '—';
  return `${(minutes / questions).toFixed(2)}′`;
}

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** How much of a reading passage the specimen panel prints before it elides. */
const PASSAGE_EXCERPT = 320;

/** Cuts at a sentence end where there is one nearby, so the excerpt does not
 *  stop mid-clause. */
function passageExcerpt(passage: string): string {
  const text = passage.trim();
  if (text.length <= PASSAGE_EXCERPT) return text;

  const window = text.slice(0, PASSAGE_EXCERPT);
  const stop = Math.max(window.lastIndexOf('. '), window.lastIndexOf('? '), window.lastIndexOf('! '));
  return stop > PASSAGE_EXCERPT * 0.6 ? `${window.slice(0, stop + 1)} […]` : `${window.trimEnd()}…`;
}

export default async function ExamPaper({ params }: Props) {
  const { type, id } = await params;
  if (!typeForSlug(type)) notFound();

  const exam = await getExamById(id);
  if (!exam) notFound();

  /*
   * The paper, insisted upon through its OWN type segment.
   *
   * `/exams/sat/ielts-academic-1` describes a paper that does not exist. Served
   * as-is it would be a second working URL for the same content — a duplicate
   * competing with the real one and splitting whatever ranking it earns, which
   * is the precise failure this whole restructure exists to remove.
   *
   * A mismatch is a permanent redirect rather than a 404: the paper is real and
   * the visitor should still reach it, while search engines are told plainly
   * which URL counts.
   */
  if (examPath(exam) !== `/exams/${type}/${id}`) permanentRedirect(examPath(exam));

  return <ExamDetails exam={exam} />;
}

/**
 * The paper itself. Takes the resolved exam rather than an id: the route above
 * has already loaded it to check the type segment, and re-reading it here would
 * be a second database round-trip for a record already in hand.
 */
async function ExamDetails({ exam }: { exam: PublicExam }) {
  const totalBreak = exam.modules.reduce((s, m) => s + m.breakAfterMinutes, 0);
  const examTime = exam.durationMinutes - totalBreak;
  const description = examDescription(exam);
  const structure = structureOf(exam);

  /** This paper's canonical path — the same one `generateMetadata` pins. */
  const url = examPath(exam);

  // Sections this paper does not simulate. Computed once: it is read twice
  // below, and it walks the module list each time.
  const absentSections = missingSections(exam.type, exam.modules);

  // The specimen comes from this exam's own bank; `moduleIndex` names the
  // module it sits in, when the exam still declares one at that index. The
  // catalog is read alongside it — neither query depends on the other, and in
  // sequence they were two round-trips where one wait would do.
  const [sample, allExams] = await Promise.all([
    getSampleQuestion(exam.id),
    // The prerender-aware read, as the rule in its own docblock requires: this
    // page prerenders and this call reads the catalog. `getActiveExams()` here
    // would fail a build that got its params through and then lost the database
    // — and the only thing riding on it is the display CODE, which already has
    // a per-type fallback below.
    getActiveExamsForPrerender(),
  ]);
  const sampleModule = sample ? exam.modules[sample.moduleIndex]?.name?.trim() : undefined;

  // What the page says about the paper in prose. Generated from the record —
  // see `paper-copy.ts` for why nothing here is written per paper.
  const lede = storedDescription(exam);
  const [aboutContents, aboutAfterwards] = paperAbout(exam);
  const hub = examContent(exam.type);
  const siblings = siblingPapers(allExams, exam);

  // The code is the one the catalog register prints, so a visitor arriving from
  // /exams sees the same identifier in the breadcrumb.
  // Short form: the breadcrumb bar sets 10px mono, where "General English
  // (CEFR)" would wrap the row.
  const typeLabel = examContent(exam.type)?.shortLabel ?? shortTypeLabel(exam.type, examTypeLabel(exam.type));

  const code = examCodes(allExams, (type) => shortTypeLabel(type, examTypeLabel(type))).get(exam.id)
    ?? shortTypeLabel(exam.type, examTypeLabel(exam.type));

  // Fourth figure: the program's published maximum where there is one,
  // otherwise the (unlimited) attempt allowance rather than an invented number.
  const scale = SCORE_SCALE[exam.type];
  const figures = [
    { value: `${examTime}′`, label: 'müddət' },
    { value: String(exam.totalQuestions), label: 'sual' },
    { value: pad2(exam.modules.length), label: 'modul' },
    scale ? { value: scale, label: 'maksimum bal' } : { value: '∞', label: 'cəhd' },
  ];

  /*
   * Four levels, not three. The paper genuinely sits under its type now, and
   * saying so is the point of nesting the route: it declares the topical
   * relationship between `/exams/ielts` and this paper, which a flat trail
   * could only imply. The type step is also the only internal link from a paper
   * back up to its programme page, which is what gives those pages a crawl path
   * from somewhere other than the footer.
   *
   * `short` on the last step: the bar sets 10px mono in one non-wrapping row,
   * where a full paper title would run off the end — so it prints the code the
   * register uses while the schema carries the real title.
   */
  const trail: Crumb[] = [
    ...EXAM_TRAIL_ROOT,
    { name: typeLabel, path: typePath(exam.type) },
    { name: exam.title, short: code, path: url },
  ];

  const pageUrl = absoluteUrl(url);

  /*
   * These pages sell a named product at a fixed price with instant delivery,
   * which is exactly what Product/Offer describes — previously the only
   * structured data here was a breadcrumb, so none of that was machine-readable.
   * `priceValidUntil` is deliberately omitted: we have no scheduled price
   * change, and a stale date reads as an expired offer.
   *
   * The seller is the organisation NODE, by `@id`, not a second anonymous
   * organisation that happens to share its name. See `ORGANIZATION_REF`.
   */
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${pageUrl}#product`,
    name: exam.title,
    description,
    category: `${examTypeLabel(exam.type)} sınaq imtahanı`,
    brand: { '@type': 'Brand', name: SITE_NAME },
    url: pageUrl,
    /*
     * The SITE card, not this paper's own.
     *
     * The per-paper card is a metadata-file route, and because this page sits
     * in a route group its URL carries a hash suffix Next derives at build
     * time (`getMetadataRouteSuffix`). Page code cannot know that suffix, and
     * the obvious `${url}/opengraph-image` is a 404 — which is what this line
     * used to emit. Reproducing Next's hashing here would be worse: it would
     * work until the day the route moved, then break silently again. The
     * site-wide card is a real 1200×630 image at a stable path, so Product
     * keeps a resolvable `image` and the per-paper card still reaches every
     * social platform through the `og:image` Next writes for us.
     */
    image: `${BASE_URL}/opengraph-image`,
    sku: exam.id,
    offers: {
      '@type': 'Offer',
      // Every paper is free for a signed-in account; see lib/shared/payments.ts.
      price: 0,
      priceCurrency: 'AZN',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      url: pageUrl,
      seller: ORGANIZATION_REF,
    },
  };

  /*
   * `Product` says this is a thing for sale; `Course` says what it actually is.
   * Both belong on the page — an answer engine asked "IELTS sınaq imtahanı
   * hardan tapa bilərəm" matches an educational program, not a SKU.
   *
   * Not for a rich result: Google retired Course Info in 2025. The markup stays
   * because it is still the most exact machine-readable statement of what the
   * page offers, and because its required fields — `offers.category` among
   * them — are kept anyway, so a consumer that validates strictly finds nothing
   * missing.
   *
   * `about` is the exam as an entity, the same node the hub page is about, so a
   * paper and its programme resolve to one IELTS. A type with no editorial
   * record falls back to its name.
   *
   * Every value is derived from the paper's own record. `courseWorkload` is the
   * exam's real duration in ISO 8601, and `courseMode: 'online'` is simply true.
   * Nothing here is asserted that the page does not already state.
   */
  const courseSchema = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    '@id': `${pageUrl}#course`,
    name: exam.title,
    description,
    url: pageUrl,
    inLanguage: 'az',
    provider: ORGANIZATION_REF,
    about: entitySchema(examContent(exam.type)?.entity ?? { name: examTypeLabel(exam.type) }),
    isAccessibleForFree: true,
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
      courseWorkload: `PT${exam.durationMinutes}M`,
      inLanguage: 'az',
    },
    offers: {
      '@type': 'Offer',
      category: 'Free',
      price: 0,
      priceCurrency: 'AZN',
      availability: 'https://schema.org/InStock',
      url: pageUrl,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema(trail)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(courseSchema) }}
      />

      <Breadcrumb trail={trail} />

      {/* ── HEAD: code, title, the paper's own description, key figures ── */}
      <section className="border-b border-rule">
        <FadeUp className="shell flex flex-col gap-5 py-12 lg:py-16">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[13px] font-semibold text-ink-soft">{code}</span>
            <span className="rounded-sm bg-correct-soft px-2 py-1 text-[13px] font-semibold text-correct">Açıqdır</span>
          </div>

          <h1 className={H1}>{exam.title}</h1>

          {/* The paper's own description, as its author wrote it. Omitted
              rather than generated when there is none: "Sınaq haqqında" below
              already says everything that can be derived. */}
          {lede && <p className={LEDE}>{lede}</p>}

          {/* Key figures: a description list, each numeral the value of the
              label beneath it. `dt` must precede its `dd`, so each cell stacks
              in reverse to keep the numeral on top. */}
          <dl className={`${CARD} m-0 mt-3 grid max-w-3xl grid-cols-2 sm:grid-cols-4`}>
            {figures.map((figure, i) => (
              <div
                key={figure.label}
                className={[
                  'flex flex-col-reverse justify-end gap-1 p-5',
                  i % 2 === 0 ? 'border-r border-rule' : '',
                  i < 2 ? 'border-b border-rule sm:border-b-0' : '',
                  i === 1 ? 'sm:border-r' : '',
                  i === 2 ? 'sm:border-r' : '',
                ].filter(Boolean).join(' ')}
              >
                <dt className={LABEL}>{figure.label}</dt>
                <dd className="m-0 font-mono text-[28px] leading-[34px] font-semibold text-primary tabular-nums">
                  {figure.value}
                </dd>
              </div>
            ))}
          </dl>
        </FadeUp>
      </section>

      <section className="border-b border-rule bg-surface-2 py-12 lg:py-16">
        <div className="shell grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* ── Left: the specification, card by card ── */}
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
            {/* ── Timeline ── */}
            {structure.total > 0 && (
              <Reveal as="section" className={`${CARD} p-6`}>
                <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 className="m-0 text-xl font-semibold text-ink">Vaxt xətti</h2>
                  {totalBreak > 0 && (
                    <span className="min-w-0 font-mono text-[13px] text-ink-soft">
                      fasilə daxil {exam.durationMinutes} dəq
                    </span>
                  )}
                </div>

                <StructureBar
                  blocks={structure.blocks}
                  total={structure.total}
                  heightClass="h-11 lg:h-12"
                  gapClass="gap-0.75"
                  labelBreaks
                  figureClass="px-3 font-mono text-[13px] font-semibold"
                />

                {/* Labels track the same flex ratios, so each sits under its
                    own block. */}
                <div className="mt-2 flex gap-0.75">
                  {structure.blocks.map((block, i) => (
                    <div key={i} className="min-w-1 overflow-hidden" style={{ flex: block.minutes }}>
                      <span className="block truncate text-[13px] font-semibold text-ink-soft">{block.label}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            )}

            {/* ── Module table ── */}
            {exam.modules.length > 0 && (
              <Reveal as="section" className={`${CARD} p-6`}>
                <h2 className="m-0 mb-4 text-xl font-semibold text-ink">Modullar</h2>
                {/*
                  A real table, so a screen reader reads each module's figures
                  against their column. `table-fixed` takes the column widths
                  from the header row. The two optional columns are
                  `display: none` below `sm`, so a break row repeats the same
                  five cells rather than spanning.
                */}
                <table className="w-full table-fixed">
                  <caption className="sr-only">Modullar üzrə sual sayı və vaxt bölgüsü</caption>
                  <thead className={LABEL}>
                    <tr className="border-b border-rule">
                      <th scope="col" className="w-12 py-2 pr-4 text-left font-semibold sm:w-14">№</th>
                      <th scope="col" className="py-2 text-left font-semibold">Modul</th>
                      <th scope="col" className="hidden w-24 py-2 pl-4 text-right font-semibold sm:table-cell">Sual</th>
                      <th scope="col" className="w-20 py-2 pl-4 text-right font-semibold sm:w-24">Vaxt</th>
                      <th scope="col" className="hidden w-28 py-2 pl-4 text-right font-semibold sm:table-cell">Sual/dəq</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exam.modules.map((mod, i) => (
                      <Fragment key={i}>
                        <tr className="border-b border-rule last:border-b-0">
                          <td className="py-3.5 pr-4 font-mono text-[13px] text-ink-soft">{pad2(i + 1)}</td>
                          <th scope="row" className="py-3.5 text-left text-base font-semibold wrap-break-word text-ink">
                            {mod.name}
                          </th>
                          <td className="hidden py-3.5 pl-4 text-right font-mono text-[15px] text-ink sm:table-cell">
                            {mod.questions > 0 ? mod.questions : '—'}
                          </td>
                          <td className="py-3.5 pl-4 text-right font-mono text-[15px] text-ink">{mod.durationMinutes} dəq</td>
                          <td className="hidden py-3.5 pl-4 text-right font-mono text-[13px] text-ink-soft sm:table-cell">
                            {pace(mod.durationMinutes, mod.questions)}
                          </td>
                        </tr>
                        {mod.breakAfterMinutes > 0 && (
                          <tr className="border-b border-rule bg-surface-2">
                            <td />
                            <td className="py-2.5 text-[13px] font-semibold text-ink-soft">
                              {mod.breakAfterMinutes} dəq fasilə
                            </td>
                            <td className="hidden sm:table-cell" />
                            <td />
                            <td className="hidden sm:table-cell" />
                          </tr>
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>

                {/*
                  Stated before starting, not discovered during the exam: a
                  section we do not offer is a real difference from the exam
                  being simulated.
                */}
                {absentSections.length > 0 && (
                  <p className="m-0 mt-4 rounded-sm bg-surface-2 p-4 text-base text-ink-soft">
                    <span className="mr-2 font-semibold text-ink">Qeyd:</span>
                    Bu sınaqda {absentSections.join(', ')} bölməsi yoxdur.
                    Qalan bölmələr tam formatda verilir və bal yalnız həmin bölmələr üzrə hesablanır.
                  </p>
                )}
              </Reveal>
            )}

            {/* ── About: the paper in prose ── */}
            <Reveal as="section" className={`${CARD} flex flex-col gap-4 p-6`}>
              <h2 className="m-0 text-xl font-semibold text-ink">Sınaq haqqında</h2>
              <p className="m-0 max-w-[65ch] text-base leading-[1.65] text-ink-soft">{aboutContents}</p>
              <p className="m-0 max-w-[65ch] text-base leading-[1.65] text-ink-soft">{aboutAfterwards}</p>
              {hub && (
                <p className="m-0 max-w-[65ch] text-base leading-[1.65] text-ink-soft">
                  Bu imtahan növü üzrə {hubTopics(hub)}{' '}
                  <Link href={typePath(exam.type)} className={TEXT_LINK}>{hub.h1}</Link>{' '}
                  səhifəsindədir.
                </p>
              )}
            </Reveal>

            {/* ── Sample question ──
                A real question from this exam's own bank: the first scorable
                MCQ in module order. Omitted when the bank holds nothing
                suitable. */}
            {sample && (
              <Reveal as="section" className={`${CARD} overflow-hidden`}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-rule px-6 py-4">
                  <h2 className="m-0 text-xl font-semibold text-ink">Nümunə sual</h2>
                  <span className="min-w-0 text-[13px] font-semibold text-ink-soft">
                    {sampleModule ? `${sampleModule} · ` : ''}
                    {exam.totalQuestions} sualdan biri
                  </span>
                </div>

                <div className="flex flex-col gap-5 p-6">
                  {/* The panel is a specimen, not a reading task, so it carries
                      the opening of the passage only. */}
                  {sample.passage && (
                    <div className="border-l-2 border-rule pl-4">
                      <div className={`${LABEL} mb-1 block`}>Mətn</div>
                      <p
                        className="m-0 text-base leading-[1.6] text-ink-soft"
                        dangerouslySetInnerHTML={{ __html: renderMath(passageExcerpt(sample.passage)) }}
                      />
                    </div>
                  )}

                  <p
                    className="m-0 text-lg leading-[1.45] font-semibold text-ink"
                    dangerouslySetInnerHTML={{ __html: renderMath(sample.stem) }}
                  />

                  {/* The correct option is announced as well as coloured.
                      `role="list"`: preflight strips the list style, and
                      Safari drops an unstyled list's semantics without it. */}
                  <ol role="list" className="m-0 grid gap-2 p-0 sm:grid-cols-2">
                    {sample.options.map((option, i) => {
                      const correct = i === sample.correctIndex;
                      return (
                        <li
                          key={i}
                          className={`flex min-h-11 items-baseline gap-3 rounded-sm px-4 py-2.5 ${
                            correct ? 'border-2 border-correct bg-correct-soft' : 'border border-rule bg-bg'
                          }`}
                        >
                          <span className={`font-mono text-[13px] font-semibold ${correct ? 'text-correct' : 'text-ink-soft'}`}>
                            {OPTION_KEYS[i] ?? i + 1}
                          </span>
                          <span
                            className="min-w-0 text-base text-ink"
                            dangerouslySetInnerHTML={{ __html: renderMath(option) }}
                          />
                          {correct && <span className="sr-only">(düzgün cavab)</span>}
                        </li>
                      );
                    })}
                  </ol>

                  {sample.explanation && (
                    <div className="rounded-sm bg-surface-2 p-4">
                      <div className="mb-1 text-[13px] font-semibold text-ink">İzahat</div>
                      <p
                        className="m-0 text-base leading-[1.6] text-ink-soft"
                        dangerouslySetInnerHTML={{ __html: renderMath(sample.explanation) }}
                      />
                    </div>
                  )}
                </div>
              </Reveal>
            )}

            {/* ── Other papers in this programme ── */}
            {siblings.shown.length > 0 && (
              <Reveal as="section" className={`${CARD} overflow-hidden`}>
                <h2 className="m-0 border-b border-rule px-6 py-4 text-xl font-semibold text-ink">
                  Digər {typeLabel} sınaqları
                </h2>
                <ul role="list" className="m-0 divide-y divide-rule p-0">
                  {siblings.shown.map((paper) => {
                    const paperMinutes = paper.durationMinutes -
                      paper.modules.reduce((s, m) => s + m.breakAfterMinutes, 0);
                    return (
                      <li key={paper.id}>
                        <Link
                          href={examPath(paper)}
                          className="group flex min-h-14 flex-wrap items-center justify-between gap-x-6 gap-y-1 px-6 py-3 transition-colors duration-150 hover:bg-surface-2"
                        >
                          <span className="min-w-0 text-base font-semibold text-ink underline decoration-transparent underline-offset-4 transition-colors duration-150 group-hover:decoration-ink">
                            {paper.title}
                          </span>
                          {/* The same figures, in the same units, as the
                              paper's row in the catalog. */}
                          <span className="shrink-0 font-mono text-[13px] text-ink-soft">
                            {paper.totalQuestions} sual · {paperMinutes} dəq · Pulsuz
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                {siblings.more && (
                  <div className="border-t border-rule px-6 py-3">
                    <Link href={typePath(exam.type)} className={`${TEXT_LINK} inline-flex min-h-11 items-center`}>
                      Bütün {typeLabel} sınaqları
                    </Link>
                  </div>
                )}
              </Reveal>
            )}
          </div>

          {/* ── Right: start rail. First on a phone, so the start button is
              not below every card. ── */}
          <div className="order-first min-w-0 lg:sticky lg:top-22 lg:order-none lg:col-span-4">
            <StartCard examId={exam.id} features={exam.features} />
          </div>
        </div>
      </section>
    </>
  );
}
