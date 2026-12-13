import Link from 'next/link';
import type { PublicExam } from '@/lib/db/exams';
import { CONTENT_TYPES, EXAM_CONTENT, typePath } from '@/lib/domain/exam-content';
import { Reveal, StaggerContainer, StaggerItem } from '@/components/ui/motion';
import { CARD, H2, SECTION } from '@/components/ui/type-styles';

/**
 * Every programme with the description its own hub gives — rendered on `/exams`
 * only, below the register.
 *
 * The register lists PAPERS, so on its own the catalog said little beyond
 * titles, figures and prices: under 150 words, the lowest word count on the
 * site, and its only route to the hubs was a tab row of one-word labels. This
 * gives every hub a contextual link from the catalog, anchored on the hub's own
 * heading and followed by its own description — read from the same
 * `EXAM_CONTENT` record the hub renders, so the two can never disagree.
 *
 * All hubs are listed, including those with nothing on sale yet: a hub explains
 * its exam before the first paper exists, which is why the sitemap lists them
 * too. Type pages do not render this — they ARE one of these entries.
 */
export default function ProgramIndex({ exams }: { exams: readonly PublicExam[] }) {
  return (
    <section className={SECTION}>
      <div className="shell flex flex-col gap-8">
        <Reveal className="flex max-w-2xl flex-col gap-2">
          <h2 className={H2}>İmtahan növləri</h2>
          <p className="m-0 text-base text-ink-soft">
            Hər imtahan növünün öz səhifəsi var: imtahan haqqında məlumat, həmin növün bütün
            sınaqları və tez-tez verilən suallar orada bir yerdə toplanıb.
          </p>
        </Reveal>

        {/* `role="list"`: preflight strips the list style, and Safari then
            stops exposing the list as one unless the role is stated. */}
        <StaggerContainer as="ul" className="grid gap-4 sm:grid-cols-2">
          {CONTENT_TYPES.map((type) => {
            const content = EXAM_CONTENT[type]!;
            const count = exams.filter((exam) => exam.type === type).length;
            return (
              <StaggerItem as="li" key={type} className={`${CARD} flex flex-col gap-3 p-6`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h3 className="m-0 text-xl leading-snug font-semibold text-ink">
                    <Link
                      href={typePath(type)}
                      className="underline decoration-ink/30 underline-offset-4 transition-colors duration-150 hover:decoration-ink"
                    >
                      {content.h1}
                    </Link>
                  </h3>
                  <span
                    className={`shrink-0 rounded-sm px-2 py-1 text-[13px] font-semibold ${
                      count > 0 ? 'bg-correct-soft text-correct' : 'bg-surface-3 text-ink-soft'
                    }`}
                  >
                    {count > 0 ? `${count} sınaq açıqdır` : 'Tezliklə'}
                  </span>
                </div>
                <p className="m-0 max-w-[60ch] text-base text-ink-soft">{content.metaDescription}</p>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
