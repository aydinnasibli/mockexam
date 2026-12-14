import type { Metadata } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { getActiveExamsForPrerender, getPlacementExam } from '@/lib/db/exams';
import { LEVEL_TESTS, levelTestPath } from '@/lib/domain/placement';
import { examPath } from '@/lib/domain/exam-content';
import { PUBLIC_EXAM_TYPE_VALUES, examTypeLabel, isPlacementExamType } from '@/lib/domain/exam-types';
import {
  HOME_URL, ORGANIZATION_REF, SITE_ALTERNATE_NAME, SITE_NAME, WEBSITE_ID, faqSchema, jsonLd,
  pageMetadata,
} from '@/lib/shared/seo';
import { HOME_FAQ } from '@/lib/domain/home-faq';
import HomeContent, { type HomeLevelTest, type UpcomingProgram } from './HomeContent';
import type { HomePaper, HomeProgram } from './ProgramCard';

// The per-type exam counts are read at build time. Without this the page is
// prerendered once and the numbers stay frozen until the next deploy.
export const revalidate = 3600;

/*
 * The search title leads with what is searched for; the brand closes it.
 *
 * It used to open with "Testcentre", a name nobody searches yet on a young
 * domain, and spend the rest on a tagline — so the words that match a query
 * ("onlayn sınaq imtahanı") were absent from the one line Google weighs most.
 * The brand does not need the lead position to be seen: Google prints the site
 * name, from the WebSite markup below, above every result on its own line.
 *
 * No programme names. Testcentre is a general mock-exam platform, not an
 * IELTS/SAT/TOEFL site, and a title listing three programmes both misdescribes
 * it and dates the moment a new one ships. Each programme's own query ("IELTS
 * sınaq imtahanı") belongs to its hub, whose title leads with it.
 *
 * Kept under 60 characters so it is not truncated.
 */
const HOME_TITLE = 'Azərbaycanın onlayn sınaq imtahanı platforması — Testcentre';

/**
 * The tagline keeps the SOCIAL card. A share into WhatsApp or Telegram is
 * already a brand context — someone is recommending the site by name — and
 * there the statement of what Testcentre is reads better than a keyword line.
 */
const HOME_SOCIAL_TITLE = 'Testcentre — Azərbaycanın onlayn sınaq imtahanı platforması';

export const metadata: Metadata = {
  ...pageMetadata({
    title: HOME_TITLE,
    description:
      'IELTS, TOEFL, SAT və ingilis dili səviyyə imtahanlarına onlayn hazırlaşın. Real format, vaxt limiti, dərhal nəticə və hər sual üçün izahat.',
    path: '/',
    socialTitle: HOME_SOCIAL_TITLE,
  }),
  // `absolute` opts out of the root layout's "%s — Testcentre" template, which
  // would otherwise append the brand name to a title that already ends in it.
  title: { absolute: HOME_TITLE },
};

/*
 * `WebSite` is what Google's site-name system reads, and only from the home
 * page — without it the result header falls back to a guess, typically the
 * bare domain. `url` must be the canonical home page, so it is built on the
 * same origin as the canonical tag rather than restated.
 *
 * `@id` is what every page's `isPartOf` points at, and `publisher` ties the site
 * to the organisation node in the root layout. `alternateName` is the one other
 * name Google may pick for the site; its guidance is to state the same pair on
 * the Organization, which the layout does from the same constant.
 */
const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAME,
  url: HOME_URL,
  inLanguage: 'az',
  publisher: ORGANIZATION_REF,
};

/** One verified line per programme card, under its title. */
const SCALE_NOTE: Record<string, string> = {
  ielts: 'Qiymətləndirmə 0–9 band şkalası üzrə aparılır',
};

/** What each programme without papers will cover, for the coming-soon list. */
const UPCOMING_NOTE: Record<string, string> = {
  sat:   'Digital SAT Reading & Writing və Math bölmələri',
  toefl: 'TOEFL iBT tam formatlı sınaq imtahanı',
};

export default async function Page() {
  /*
   * Degrade to an empty catalog at BUILD time, and only at build time.
   *
   * A build against an unreachable database used to die here, which is not only
   * a CI concern: a Neon cold start during a deploy would take the whole deploy
   * with it. But the unconditional `.catch(() => [])` that fixed that also
   * applied at request time, and this page carries `revalidate = 3600` — so one
   * blip during a background revalidation rendered a homepage with no programs
   * and ISR stored it as a perfectly good page for the next hour.
   *
   * `getActiveExamsForPrerender` draws that line: swallow during `next build`,
   * throw at request time, where a failed revalidation leaves the last good
   * copy in place and retries. See its docblock.
   */
  const exams = await getActiveExamsForPrerender();

  /*
   * Everything the page says about a programme comes from this one grouping:
   * a programme with active papers gets a card, a public programme without
   * any is listed as coming soon. A new paper or programme shows up here with
   * no code change.
   */
  const byType = new Map<string, HomePaper[]>();
  for (const exam of exams) {
    const papers = byType.get(exam.type) ?? [];
    papers.push({
      id: exam.id,
      title: exam.title,
      shortLabel: '',
      path: examPath(exam),
      totalQuestions: exam.totalQuestions,
      durationMinutes: exam.durationMinutes,
      modules: exam.modules.map((m) => ({
        name: m.name, type: m.type, durationMinutes: m.durationMinutes, questions: m.questions,
      })),
    });
    byType.set(exam.type, papers);
  }

  const programs: HomeProgram[] = [];
  const upcoming: UpcomingProgram[] = [];
  for (const type of PUBLIC_EXAM_TYPE_VALUES) {
    // Placement tests have their own band below, never a programme card or a
    // "coming soon" row: the catalog read above leaves them out on purpose.
    if (isPlacementExamType(type)) continue;
    const papers = (byType.get(type) ?? []).sort((a, b) => a.title.localeCompare(b.title, 'az'));
    const label = examTypeLabel(type);
    if (papers.length === 0) {
      upcoming.push({ type, label, note: UPCOMING_NOTE[type] ?? '' });
      continue;
    }
    const levels = papers.map((p) => p.title.match(/\b([ABC][12])\b/)?.[1] ?? null);
    const allLevels = levels.every(Boolean);
    papers.forEach((p, i) => { p.shortLabel = levels[i] ?? `Sınaq ${i + 1}`; });
    programs.push({
      type,
      label,
      note: papers.length > 1
        ? allLevels
          ? `${levels.slice(0, -1).join(', ')} və ${levels[levels.length - 1]} səviyyələri üzrə ${papers.length} ayrı sınaq`
          : `${papers.length} sınaq`
        : SCALE_NOTE[type] ?? '',
      papers,
    });
  }

  /*
   * The level-test band shows the first language with an active placement
   * paper, with its real size; no active paper, no band. Same build-time rule
   * as the catalog above: a database blip during `next build` drops the band,
   * at request time it throws so ISR keeps the last good page.
   */
  let levelTest: HomeLevelTest | null = null;
  for (const test of LEVEL_TESTS) {
    const exam = await getPlacementExam(test.type).catch((err) => {
      if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) return null;
      throw err;
    });
    if (!exam) continue;
    levelTest = {
      language: test.language,
      path: levelTestPath(test),
      skills: test.skills.map((s) => s.name),
      tasks: exam.totalQuestions,
      minutes: exam.durationMinutes,
    };
    break;
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema) }}
      />
      {/* The FAQ section on this page renders exactly these questions. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema(HOME_FAQ)) }}
      />
      <HomeContent programs={programs} upcoming={upcoming} levelTest={levelTest} />
    </>
  );
}
