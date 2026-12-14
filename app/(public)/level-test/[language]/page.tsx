import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { FadeUp, Reveal } from '@/components/ui/motion';
import { CARD, H1, H2, LABEL, LEDE, SECTION, TEXT_LINK } from '@/components/ui/type-styles';
import { getPlacementExam } from '@/lib/db/exams';
import { LEVEL_DESCRIPTIONS, LEVEL_TESTS, PLACEMENT_LEVELS, levelTestBySlug, levelTestPath } from '@/lib/domain/placement';
import { breadcrumbSchema, jsonLd, pageMetadata, webPageSchema, type Crumb } from '@/lib/shared/seo';
import StartCard from '../../exams/[type]/[id]/StartCard';

export function generateStaticParams() {
  return LEVEL_TESTS.map((t) => ({ language: t.slug }));
}

export const dynamicParams = false;
export const revalidate = 3600;

interface Props {
  params: Promise<{ language: string }>;
}

/** Azerbaijani section names for the stored (English) module names. */
const SECTION_NAMES: Record<string, string> = {
  Grammar: 'Qrammatika',
  Vocabulary: 'Lüğət',
  Reading: 'Oxu',
  Listening: 'Dinləmə',
  Writing: 'Yazı',
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const test = levelTestBySlug((await params).language);
  if (!test) return {};
  return pageMetadata({
    title: `${test.language} səviyyə testi — pulsuz, onlayn`,
    description: `${test.language} səviyyənizi pulsuz yoxlayın: qrammatika, lüğət, oxu, dinləmə və yazı. Nəticədə hər bacarıq üzrə və ümumi təxmini səviyyə (Pre-A1–B2).`,
    path: levelTestPath(test),
  });
}

export default async function LevelTestPage({ params }: Props) {
  const test = levelTestBySlug((await params).language);
  if (!test) notFound();
  const exam = await getPlacementExam(test.type);

  const path = levelTestPath(test);
  const title = `${test.language} səviyyə testi`;
  const trail: readonly Crumb[] = [
    { name: 'Ana səhifə', short: 'Ana', path: '/' },
    { name: 'Səviyyə testləri', short: 'Səviyyə testi', path: '/level-test' },
    { name: title, short: test.language, path },
  ];
  const description = `${test.language} səviyyənizi tapın: beş bacarıq üzrə test və təxmini səviyyə nəticəsi.`;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(webPageSchema({ path, name: title, description })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema(trail)) }} />
      <Breadcrumb trail={trail} />

      <section className="border-b border-rule">
        <FadeUp className="shell flex flex-col gap-4 py-12 lg:py-16">
          <span className={LABEL}>Səviyyə testi</span>
          <h1 className={H1}>{title}</h1>
          <p className={LEDE}>
            Hazırlığa haradan başlayacağınızı bilmək üçün bir dəfə keçin. Nəticə hər bacarıq üzrə və ümumi təxmini
            səviyyənizi göstərir, sonra sizə uyğun sınağı tövsiyə edir.
          </p>
        </FadeUp>
      </section>

      <section className={`${SECTION} bg-surface-2`}>
        <div className="shell grid items-start gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-8 lg:col-span-8">
            {/* ── The paper ── */}
            <Reveal className={`${CARD} overflow-hidden`}>
              <h2 className="m-0 border-b border-rule px-6 py-4 text-xl font-semibold text-ink">Testin quruluşu</h2>
              {exam ? (
                <table className="w-full border-collapse text-left text-[15px]">
                  <thead>
                    <tr className="border-b border-rule bg-surface-2 text-[13px] text-ink-soft">
                      <th scope="col" className="px-6 py-2.5 font-semibold">Bölmə</th>
                      <th scope="col" className="px-4 py-2.5 text-right font-semibold">Tapşırıq</th>
                      <th scope="col" className="px-6 py-2.5 text-right font-semibold">Vaxt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exam.modules.map((m) => (
                      <tr key={m.name} className="border-b border-rule last:border-b-0">
                        <th scope="row" className="px-6 py-3 font-semibold text-ink">{SECTION_NAMES[m.name] ?? m.name}</th>
                        <td className="px-4 py-3 text-right font-mono text-ink-soft">{m.questions}</td>
                        <td className="px-6 py-3 text-right font-mono text-ink-soft">{m.durationMinutes} dəq</td>
                      </tr>
                    ))}
                    <tr className="bg-surface-2">
                      <th scope="row" className="px-6 py-3 font-semibold text-ink">Cəmi</th>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-ink">{exam.totalQuestions}</td>
                      <td className="px-6 py-3 text-right font-mono font-semibold text-ink">{exam.durationMinutes} dəq</td>
                    </tr>
                  </tbody>
                </table>
              ) : (
                <p className="m-0 px-6 py-5 text-base text-ink-soft">Test hazırlanır. Tezliklə burada olacaq.</p>
              )}
            </Reveal>

            {/* ── How the result works ── */}
            <Reveal className="flex flex-col gap-4">
              <h2 className={H2}>Nəticə necə hesablanır</h2>
              <div className="flex max-w-[65ch] flex-col gap-4 text-base leading-[1.7] text-ink-soft">
                <p className="m-0">
                  Hər bölmə asandan çətinə doğru bloklara bölünüb. Bir bacarıq üzrə səviyyəniz, ardıcıl olaraq ən azı
                  60% düzgün cavab verdiyiniz ən çətin blokdur. Yazı tapşırığı süni intellekt vasitəsilə qiymətləndirilir.
                  Ümumi səviyyə bacarıqlar sıralandıqda ortada qalan nəticədir (median), ona görə bir güclü bacarıq nəticəni şişirtmir.
                </p>
                <p className="m-0">
                  Bu, təxmini yerləşdirmə nəticəsidir: rəsmi sertifikat deyil və CEFR-ə statistik olaraq kalibrlənməyib.
                  Danışıq bacarığı onlayn yoxlanılmır. Test ən çox B2 səviyyəsini müəyyən edə bilir; nəticəniz B2-dən
                  yüksək ola bilərsə, bunu ayrıca qeyd edirik.
                </p>
              </div>
              <ul role="list" className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
                {PLACEMENT_LEVELS.map((level) => (
                  <li key={level} className={`${CARD} flex gap-3 p-4`}>
                    <span className="w-14 shrink-0 font-mono text-[15px] font-semibold text-ink">{level}</span>
                    <span className="text-[15px] leading-snug text-ink-soft">{LEVEL_DESCRIPTIONS[level]}</span>
                  </li>
                ))}
              </ul>
              <p className="m-0 text-base text-ink-soft">
                CEFR səviyyələri haqqında ətraflı:{' '}
                <Link href="/blog/english-levels-a1-c2" className={TEXT_LINK}>A1-dən C2-yə hər səviyyə nə deməkdir</Link>
              </p>
            </Reveal>
          </div>

          <aside className="lg:sticky lg:top-24 lg:col-span-4">
            {exam ? (
              <StartCard examId={exam.id} features={['Qrammatika, lüğət, oxu, dinləmə, yazı', 'Hər bacarıq üzrə təxmini səviyyə', 'Sizə uyğun sınaq tövsiyəsi']} />
            ) : (
              <div className={`${CARD} p-6 text-base text-ink-soft`}>Test tezliklə açılacaq.</div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
