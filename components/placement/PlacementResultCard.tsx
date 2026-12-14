import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LEVEL_DESCRIPTIONS, type PlacementEstimate } from '@/lib/domain/placement';
import { BTN_PRIMARY_SM } from '@/components/ui/type-styles';

/*
 * The placement result: an ESTIMATED level per skill and overall.
 *
 * Every line here says "təxmini" (estimated) and the footnote says what the
 * result is not. The paper behind it is not statistically calibrated to CEFR
 * (see lib/domain/placement.ts), so presenting this as a certified level would
 * be a claim the site cannot stand behind.
 */
export default function PlacementResultCard({ estimate }: { estimate: PlacementEstimate }) {
  const { overall, skills, mayBeHigher, next } = estimate;

  return (
    <section aria-labelledby="placement-result" className="mb-8 overflow-hidden rounded-lg bg-primary text-on-primary">
      <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
        <div className="flex max-w-[60ch] flex-col gap-3">
          <h2 id="placement-result" className="m-0 text-[15px] font-semibold text-primary-soft">Təxmini səviyyəniz</h2>
          <p className="m-0 font-mono text-[clamp(2.5rem,5vw,3.5rem)] leading-none font-semibold">
            {overall ?? '—'}
          </p>
          {overall && <p className="m-0 text-lg leading-relaxed">{LEVEL_DESCRIPTIONS[overall]}</p>}
          {mayBeHigher && (
            <p className="m-0 text-base text-primary-soft">
              Ən çətin tapşırıqlarda demək olar ki, səhv etməmisiniz: səviyyəniz B2-dən yüksək ola bilər. Bu test C1 səviyyəsini
              müəyyən etmir, IELTS sınağı ilə yoxlamağı tövsiyə edirik.
            </p>
          )}
          {next && (
            <Link href={next.href} className={`${BTN_PRIMARY_SM} mt-2 w-fit bg-bg text-ink hover:bg-surface-2`}>
              Növbəti addım: {next.label} <ArrowRight size={15} aria-hidden />
            </Link>
          )}
        </div>

        <ul role="list" className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 lg:w-[26rem] lg:shrink-0">
          {skills.map((s) => (
            <li key={s.name} className="flex flex-col gap-1 rounded-md bg-on-primary/10 px-4 py-3">
              <span className="text-[13px] font-semibold text-primary-soft">{s.name}</span>
              <span className="font-mono text-xl font-semibold">
                {s.level ?? '—'}
                {s.orBelow && <span className="ml-1 font-sans text-[13px] font-normal text-primary-soft">və ya aşağı</span>}
              </span>
              <span className="font-mono text-[12px] text-primary-soft">{s.detail}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="m-0 border-t border-on-primary/15 px-6 py-4 text-[13px] leading-relaxed text-primary-soft sm:px-8">
        Bu təxmini yerləşdirmə nəticəsidir: rəsmi sertifikat deyil və CEFR-ə statistik olaraq kalibrlənməyib. Danışıq bacarığı
        onlayn yoxlanılmır. Yazı hələ yoxlanılırsa, ümumi səviyyə yazı olmadan hesablanır.
      </p>
    </section>
  );
}
