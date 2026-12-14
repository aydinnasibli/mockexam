import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { FadeUp, Reveal } from '@/components/ui/motion';
import { H1, LABEL, LEDE, SECTION } from '@/components/ui/type-styles';
import { getPlacementExam } from '@/lib/db/exams';
import { LEVEL_TESTS, levelTestPath } from '@/lib/domain/placement';
import { breadcrumbSchema, jsonLd, pageMetadata, webPageSchema, type Crumb } from '@/lib/shared/seo';

export const revalidate = 3600;

const TITLE = 'Səviyyə testləri';
const DESCRIPTION =
  'Xarici dil səviyyənizi pulsuz yoxlayın. Bir test, beş bacarıq və hər bacarıq üzrə təxmini səviyyə: hazırlığa haradan başlayacağınızı bilin.';

const TRAIL: readonly Crumb[] = [
  { name: 'Ana səhifə', short: 'Ana', path: '/' },
  { name: TITLE, path: '/level-test' },
];

/* Languages announced but not built yet. Shown, not linked. */
const COMING = ['Alman dili'];

export const metadata: Metadata = pageMetadata({ title: `${TITLE} — dil səviyyənizi tapın`, description: DESCRIPTION, path: '/level-test' });

export default async function LevelTestIndex() {
  const tests = await Promise.all(
    LEVEL_TESTS.map(async (t) => ({ test: t, exam: await getPlacementExam(t.type) })),
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(webPageSchema({ type: 'CollectionPage', path: '/level-test', name: TITLE, description: DESCRIPTION })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema(TRAIL)) }} />
      <Breadcrumb trail={TRAIL} />

      <section className="border-b border-rule">
        <FadeUp className="shell flex flex-col gap-4 py-12 lg:py-16">
          <span className={LABEL}>Səviyyə testi</span>
          <h1 className={H1}>Dil səviyyənizi tapın</h1>
          <p className={LEDE}>{DESCRIPTION}</p>
        </FadeUp>
      </section>

      <section className={`${SECTION} bg-surface-2`}>
        <Reveal className="shell grid gap-5 md:grid-cols-2">
          {tests.map(({ test, exam }) => (
            <Link
              key={test.slug}
              href={levelTestPath(test)}
              className="group flex flex-col gap-4 rounded-lg bg-primary p-8 text-on-primary sm:p-10"
            >
              <span className="flex flex-wrap items-center gap-2">
                <span className="rounded-sm bg-on-primary/10 px-2 py-1 text-[13px] font-semibold">{exam ? 'Açıqdır' : 'Hazırlanır'}</span>
                {exam && (
                  <span className="font-mono text-[13px] text-primary-soft">
                    {exam.totalQuestions} tapşırıq · {exam.durationMinutes} dəq
                  </span>
                )}
              </span>
              <h2 className="m-0 text-[clamp(1.5rem,2.4vw,2rem)] leading-tight font-bold group-hover:underline group-hover:decoration-on-primary/40 group-hover:underline-offset-[6px]">
                {test.language}
              </h2>
              <p className="m-0 text-base leading-relaxed text-primary-soft">
                Qrammatika, lüğət, oxu, dinləmə və yazı. Nəticə: hər bacarıq üzrə təxmini səviyyə (Pre-A1–B2).
              </p>
              <span className="mt-auto inline-flex min-h-12 w-fit items-center gap-2 rounded-btn bg-bg px-6 text-[15px] font-semibold text-ink">
                Testə bax <ArrowRight size={16} aria-hidden />
              </span>
            </Link>
          ))}
          {COMING.map((language) => (
            <div key={language} className="flex flex-col gap-4 rounded-lg border border-rule bg-surface p-8 sm:p-10">
              <span className="w-fit rounded-sm bg-surface-3 px-2 py-1 text-[13px] font-semibold text-ink-soft">Tezliklə</span>
              <h2 className="m-0 text-[clamp(1.5rem,2.4vw,2rem)] leading-tight font-bold text-ink">{language}</h2>
              <p className="m-0 text-base leading-relaxed text-ink-soft">Hazırlanır.</p>
            </div>
          ))}
        </Reveal>
      </section>
    </>
  );
}
