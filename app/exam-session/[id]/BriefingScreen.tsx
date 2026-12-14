'use client';

import Link from 'next/link';
import { TriangleAlert } from 'lucide-react';
import Wordmark from '@/components/layout/Wordmark';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, LABEL } from '@/components/ui/type-styles';
import type { PublicExam } from '@/lib/db/exams';
import type { SessionQuestion } from '@/lib/actions/questions';
import { moduleIcon } from './module-icon';

/**
 * Everything the student sees before the clock exists.
 *
 * This is a separate screen rather than a branch inside the player because it
 * is a different thing: there is no session, no timer and no question yet, and
 * the whole point of the briefing is that pressing "Başla" — not loading the
 * page — is what starts the server clock.
 *
 * Rendering the module breakdown here is deliberate: a student should be able
 * to see how long each section is, and whether there is listening audio they
 * only get one pass at, before committing to the timer.
 */

interface ModuleGroup {
  mod: PublicExam['modules'][number];
  modIdx: number;
  qs: SessionQuestion[];
}

interface Props {
  exam: PublicExam;
  questions: SessionQuestion[];
  questionsByModule: ModuleGroup[];
  /** 'loading' shows the spinner; anything else shows the briefing. */
  loading: boolean;
  starting: boolean;
  hasNoQuestions: boolean;
  onStart: () => void;
  /** Signed out: told up front that the result needs a free account. */
  guest: boolean;
  /** Where "back" goes: the dashboard, or the paper's page for a guest. */
  home: { href: string; label: string };
}

export default function BriefingScreen({
  exam, questions, questionsByModule, loading, starting, hasNoQuestions, onStart, guest, home,
}: Props) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink">
      <header className="flex h-16 shrink-0 items-center border-b border-rule px-4 md:px-8">
        <Link href={home.href} className="flex min-h-11 items-center" aria-label={home.label}>
          <Wordmark />
        </Link>
      </header>

      {loading ? (
        <div role="status" className="flex flex-1 flex-col items-center justify-center gap-4">
          <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-rule border-t-primary" />
          <p className="m-0 text-[15px] text-ink-soft">Hazırlanır…</p>
        </div>
      ) : (
        <main className="flex-1 overflow-y-auto">
          <section className="border-b border-rule">
            <div className="hero-enter mx-auto flex max-w-3xl flex-col gap-4 px-5 py-10 md:py-12">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-sm bg-primary-soft px-2 py-1 text-[13px] font-semibold text-primary">{exam.tag}</span>
                <span className={LABEL}>İmtahan brifinqi</span>
              </div>
              <h1 className="m-0 text-balance text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.15] font-bold tracking-[-0.02em] text-ink">
                {exam.title}
              </h1>
              <p className="m-0 max-w-[60ch] text-lg leading-[1.55] text-ink-soft">
                Başlamazdan əvvəl imtahanın quruluşunu nəzərdən keçirin. Vaxt yalnız
                aşağıdakı düyməyə basdıqdan sonra işləməyə başlayacaq.
              </p>

              {/* Headline numbers */}
              <dl className={`${CARD} m-0 mt-2 grid grid-cols-3 divide-x divide-rule`}>
                {[
                  { label: 'Müddət', value: exam.durationMinutes, unit: 'dəq' },
                  { label: 'Sual', value: questions.length },
                  { label: 'Bölmə', value: exam.modules.length },
                ].map((f) => (
                  <div key={f.label} className="flex flex-col-reverse gap-1 p-4 sm:p-5">
                    <dt className={LABEL}>{f.label}</dt>
                    <dd className="m-0 font-mono text-[28px] leading-[34px] font-semibold text-primary tabular-nums">
                      {f.value}{f.unit && <span className="ml-1 text-base text-ink-soft">{f.unit}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <div className="bg-surface-2">
            <div className="mx-auto flex max-w-3xl flex-col gap-6 px-5 py-8 md:py-10">
              {/* Module breakdown */}
              <section className={`${CARD} overflow-hidden`}>
                <h2 className="m-0 border-b border-rule px-5 py-4 text-[17px] font-semibold text-ink">İmtahanın quruluşu</h2>
                <ol role="list" className="m-0 divide-y divide-rule p-0">
                  {questionsByModule.map(({ mod, modIdx, qs }) => {
                    const Icon = moduleIcon(mod.type);
                    return (
                      <li key={modIdx} className="flex items-start gap-4 p-5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-btn bg-primary-soft text-primary">
                          <Icon size={18} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-mono text-[13px] text-ink-soft">{String(modIdx + 1).padStart(2, '0')}</span>
                            <span className="text-base font-semibold text-ink">{mod.name}</span>
                          </div>
                          <p className="m-0 mt-0.5 font-mono text-[13px] text-ink-soft">
                            {qs.length > 0 ? `${qs.length} sual` : 'Açıq tapşırıq'}
                            {mod.durationMinutes > 0 && ` · təxminən ${mod.durationMinutes} dəq`}
                          </p>
                          {mod.instructions && (
                            <p className="m-0 mt-2 text-[15px] leading-relaxed text-ink-soft">{mod.instructions}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>

              {/* Rules */}
              <section className={`${CARD} border-l-4 border-l-accent p-5`}>
                <h2 className="m-0 mb-3 flex items-center gap-2 text-[17px] font-semibold text-ink">
                  <TriangleAlert size={17} className="text-accent-deep" aria-hidden /> Başlamazdan əvvəl
                </h2>
                <ul className="m-0 flex list-disc flex-col gap-2 pl-5 text-[15px] leading-relaxed text-ink-soft marker:text-accent">
                {exam.modules.length > 1 && (
                  <li><span className="font-medium text-ink">Hər bölmənin öz vaxtı var.</span> Bölmənin vaxtı bitdikdə suallar bağlanır, növbəti bölmə avtomatik açılır və geri qayıtmaq mümkün olmur.</li>
                )}
                <li>Bölməni erkən bitirmək olmaz — qalan vaxtı cavablarınızı yoxlamaq üçün istifadə edin. İstifadə olunmayan vaxt növbəti bölməyə keçmir.</li>
                {exam.modules.some(m => m.breakAfterMinutes > 0) && (
                  <li>Fasilə vaxtı imtahan vaxtından çıxılmır.</li>
                )}
                <li>Vaxt serverdə saxlanılır — səhifəni yeniləmək və ya bağlamaq sayğacı dayandırmır.</li>
                <li>Vaxt bitdikdə imtahan avtomatik təhvil verilir.</li>
                <li>Cavablarınız avtomatik yadda saxlanılır; qayıdanda qaldığınız yerdən davam edirsiniz.</li>
                {exam.modules.some(m => m.layout === 'block') && (
                  <li>Bəzi bölmələrdə bir hissənin bütün sualları eyni ekranda göstərilir — səs başlamazdan əvvəl hamısını oxuyun.</li>
                )}
                {questions.some(q => q.hasAudio) && (
                  <li>Dinləmə audioları <span className="font-medium text-ink">yalnız bir dəfə</span> oxunur — dayandırmaq və geri sarmaq mümkün deyil.</li>
                )}
                </ul>
              </section>

              {/* Said before the clock starts, not after the paper is done:
                  finding out at the end would feel like a trap. */}
              {guest && (
                <section className={`${CARD} p-5`}>
                  <h2 className="m-0 mb-2 text-[17px] font-semibold text-ink">Hesab olmadan başlaya bilərsiniz</h2>
                  <p className="m-0 max-w-[60ch] text-[15px] leading-relaxed text-ink-soft">
                    İmtahanı indi keçin. Sonda bölmələr üzrə balınızı görəcəksiniz. Tam nəticə, yəni hər sualın
                    izahı, yazı hissəsinin qiymətləndirilməsi və tarixçə üçün pulsuz hesab yaratmaq kifayətdir.
                    Cəhdiniz hesabınıza köçürülür.
                  </p>
                </section>
              )}

              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  className={`${BTN_PRIMARY} disabled:cursor-not-allowed disabled:opacity-60`}
                  onClick={onStart}
                  disabled={starting || hasNoQuestions}
                >
                  {starting ? 'Başladılır…' : 'İmtahana başla'}
                </button>
                <Link href={home.href} className={BTN_SECONDARY}>{home.label}</Link>
              </div>
              {hasNoQuestions && (
                <p className="m-0 text-[15px] font-semibold text-accent-deep">
                  Bu imtahan üçün sual bankı hələ hazırlanır.
                </p>
              )}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
