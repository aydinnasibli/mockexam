import HeroActions, { ClosingAction } from './HeroActions';
import ProgramCard, { type HomeProgram } from './ProgramCard';
import { HOME_FAQ } from '@/lib/domain/home-faq';
import { FadeUp, Reveal, StaggerContainer } from '@/components/ui/motion';
import FaqItem from '@/components/ui/FaqItem';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BTN_ON_NAVY, H2, TEXT_LINK } from '@/components/ui/type-styles';
import { PLACEMENT_LEVELS, type PlacementLevel } from '@/lib/domain/placement';

export interface UpcomingProgram {
  type: string;
  label: string;
  note: string;
}

/** The level test the home page advertises, read from its active paper. */
export interface HomeLevelTest {
  language: string;
  path: string;
  /** Skill names in test order, e.g. Qrammatika, Lüğət, Oxu, Dinləmə, Yazı. */
  skills: string[];
  tasks: number;
  minutes: number;
}

interface Props {
  programs: HomeProgram[];
  upcoming: UpcomingProgram[];
  levelTest: HomeLevelTest | null;
}

/** Sample per-skill levels for the level-test drawing, in skill order. */
const SAMPLE_SKILL_LEVELS: PlacementLevel[] = ['B1', 'B1+', 'B1', 'A2', 'B1'];


/*
 * The home page.
 *
 * Section order: hero, the live and upcoming programmes (from the database),
 * the level test, what an exam session is like, what a candidate gets after
 * submitting, FAQ, a closing call to action.
 *
 * The page speaks for every programme, not one: the exam screen and the result
 * panels name no exam. They are drawings of the product with sample figures,
 * not anyone's record: each is one `role="img"` with a label that says so, and
 * every feature they show exists (module timers, one-play listening, saved
 * answers; score, module breakdown, time per question, writing criteria from
 * the task's rubric with feedback, per-question explanations).
 */
export default function HomeContent({ programs, upcoming, levelTest }: Props) {
  return (
    <>
      {/* ── HERO ── */}
      <section className="border-b border-rule">
        <div className="shell grid items-center gap-12 py-16 lg:grid-cols-12 lg:gap-8 lg:py-20">
          <FadeUp className="flex flex-col gap-6 lg:col-span-7">
            <h1 className="m-0 text-balance text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.1] font-bold tracking-[-0.022em] text-ink">
              Azərbaycanın onlayn sınaq imtahanı platforması
            </h1>
            <p className="m-0 max-w-[60ch] text-pretty text-lg leading-[1.55] text-ink-soft">
              Sınaqları real imtahan formatında və vaxt limiti ilə işləyin, nəticənizi dərhal görün.
              {levelTest && <> Səviyyənizi bilmirsinizsə, səviyyə testindən başlayın.</>}
              {' '}Bütün sınaqlar tam pulsuzdur.
            </p>
            <HeroActions />
          </FadeUp>

          <FadeUp delay={0.1} className="flex justify-center lg:col-span-5 lg:justify-end">
            <svg className="h-auto w-full max-w-120" viewBox="0 0 480 400" fill="none" role="img" aria-label="Masa üstündə imtahan ekranı açıq noutbuk, qulaqlıq, saniyəölçən, karandaş və səviyyə pillələri təsviri">
              <rect x="1" y="1" width="478" height="398" rx="14" fill="#F3F1EA" stroke="#E8E5DC" strokeWidth="1.5" />
              <path d="M1 300 H479 V385 a14 14 0 0 1 -14 14 H15 a14 14 0 0 1 -14 -14 Z" fill="#EAE7DE" /><line x1="1" y1="300" x2="479" y2="300" stroke="#1A1A1A" strokeWidth="2" />
              <rect x="28" y="40" width="96" height="92" rx="4" fill="#fff" stroke="#1A1A1A" strokeWidth="1.5" />
              <path d="M44 102 L65 102 L65 90 L86 90 L86 79 L107 79 L107 68" stroke="#12354E" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" fill="none" /><circle cx="44" cy="102" r="4" fill="#fff" stroke="#12354E" strokeWidth="2.5" /><circle cx="65" cy="90" r="4" fill="#fff" stroke="#12354E" strokeWidth="2.5" /><circle cx="86" cy="79" r="4" fill="#fff" stroke="#12354E" strokeWidth="2.5" /><circle cx="107" cy="68" r="5" fill="#C84B24" />
              <rect x="40" y="116" width="40" height="4" rx="2" fill="#E8E5DC" />
              <rect x="120" y="92" width="270" height="178" rx="10" fill="#1A1A1A" /><rect x="130" y="102" width="250" height="158" rx="3" fill="#fff" />
              <path d="M130 105 a3 3 0 0 1 3 -3 H377 a3 3 0 0 1 3 3 V126 H130 Z" fill="#12354E" /><rect x="140" y="111" width="54" height="6" rx="2" fill="#E7F2FF" /><rect x="200" y="111" width="28" height="6" rx="2" fill="#E7F2FF" opacity="0.55" />
              <rect x="334" y="107" width="38" height="14" rx="3" fill="#fff" /><text x="338" y="118" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600" fill="#AA360F">11:42</text>
              <rect x="140" y="136" width="92" height="4" rx="2" fill="#E8E5DC" />
              <rect x="140" y="147" width="84" height="4" rx="2" fill="#E8E5DC" />
              <rect x="140" y="158" width="96" height="4" rx="2" fill="#E8E5DC" />
              <rect x="140" y="169" width="72" height="4" rx="2" fill="#E8E5DC" />
              <rect x="140" y="180" width="90" height="4" rx="2" fill="#E8E5DC" />
              <rect x="140" y="191" width="64" height="4" rx="2" fill="#E8E5DC" />
              <rect x="140" y="202" width="80" height="4" rx="2" fill="#E8E5DC" />
              <line x1="244" y1="134" x2="244" y2="226" stroke="#E8E5DC" strokeWidth="1.5" /><rect x="254" y="136" width="110" height="5" rx="2" fill="#1A1A1A" /><rect x="254" y="146" width="70" height="5" rx="2" fill="#1A1A1A" />
              <rect x="254" y="160" width="116" height="16" rx="3" fill="#FAFAF6" stroke="#E8E5DC" strokeWidth="1.2" /><circle cx="263" cy="168" r="3.5" fill="#fff" stroke="#1A1A1A" strokeWidth="1.2" /><rect x="272" y="166" width="70" height="4" rx="2" fill="#E8E5DC" />
              <rect x="254" y="182" width="116" height="16" rx="3" fill="#E7F2FF" stroke="#001F34" strokeWidth="2" /><circle cx="263" cy="190" r="3.5" fill="#001F34" stroke="#001F34" strokeWidth="1.2" /><rect x="272" y="188" width="58" height="4" rx="2" fill="#001F34" />
              <rect x="254" y="204" width="116" height="16" rx="3" fill="#FAFAF6" stroke="#E8E5DC" strokeWidth="1.2" /><circle cx="263" cy="212" r="3.5" fill="#fff" stroke="#1A1A1A" strokeWidth="1.2" /><rect x="272" y="210" width="80" height="4" rx="2" fill="#E8E5DC" />
              <rect x="140" y="240" width="230" height="5" rx="2.5" fill="#EAE7DE" /><rect x="140" y="240" width="108" height="5" rx="2.5" fill="#C84B24" />
              <path d="M112 270 H398 L418 300 H92 Z" fill="#FAFAF6" stroke="#1A1A1A" strokeWidth="2" strokeLinejoin="round" /><rect x="228" y="276" width="54" height="5" rx="2.5" fill="#E0DDD4" />
              <path d="M26 292 C26 214 82 214 82 292" stroke="#12354E" strokeWidth="8" strokeLinecap="round" fill="none" />
              <rect x="16" y="262" width="20" height="38" rx="6" fill="#C84B24" stroke="#1A1A1A" strokeWidth="2" /><rect x="72" y="262" width="20" height="38" rx="6" fill="#C84B24" stroke="#1A1A1A" strokeWidth="2" />
              <rect x="436" y="233" width="24" height="8" rx="2" fill="#1A1A1A" /><rect x="445" y="240" width="6" height="6" fill="#1A1A1A" />
              <circle cx="448" cy="270" r="25" fill="#fff" stroke="#1A1A1A" strokeWidth="2" /><circle cx="448" cy="270" r="16" fill="#FAFAF6" stroke="#E8E5DC" strokeWidth="1.5" />
              <path d="M448 270V259" stroke="#C84B24" strokeWidth="3" strokeLinecap="round" /><path d="M448 270L458 275" stroke="#12354E" strokeWidth="3" strokeLinecap="round" /><circle cx="448" cy="270" r="3.5" fill="#1A1A1A" />
              <g transform="rotate(-8 250 342)"><rect x="160" y="336" width="150" height="12" fill="#C84B24" stroke="#1A1A1A" strokeWidth="1.5" /><rect x="148" y="336" width="12" height="12" fill="#E7F2FF" stroke="#1A1A1A" strokeWidth="1.5" /><path d="M310 336 L330 342 L310 348 Z" fill="#F1D7B0" stroke="#1A1A1A" strokeWidth="1.5" strokeLinejoin="round" /><path d="M324 340.2 L330 342 L324 343.8 Z" fill="#1A1A1A" /></g>
            </svg>
          </FadeUp>
        </div>
      </section>

      {/* ── EXAMS: live cards from the database, then the upcoming list ── */}
      <section id="sinaqlar" className="scroll-mt-20 border-b border-rule py-16 lg:py-20">
        <div className="shell flex flex-col gap-8">
          <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 className={H2}>Hazırkı və gələcək sınaqlar</h2>
              <p className="m-0 text-base text-ink-soft">
                İndi açıq olan imtahanlardan birini seçib dərhal başlaya bilərsiniz. Yeni imtahanlar hazır olduqca bu siyahıya əlavə olunur.
              </p>
            </div>
            <Link href="/exams" className={`${TEXT_LINK} inline-flex min-h-11 shrink-0 items-center gap-2`}>
              Bütün sınaqlar <ArrowRight size={16} aria-hidden />
            </Link>
          </Reveal>

          {programs.length > 0 && (
            <StaggerContainer className="grid items-stretch gap-6 lg:grid-cols-2">
              {programs.map((program) => (
                <ProgramCard key={program.type} program={program} />
              ))}
            </StaggerContainer>
          )}

          {upcoming.length > 0 && (
            <Reveal className="overflow-hidden rounded-lg border border-rule bg-surface-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-6 py-4">
                <h3 className="m-0 text-xl font-semibold text-ink">Növbəti imtahanlar</h3>
                <span className="text-sm text-ink-soft">Zamanla yeni imtahanlar əlavə olunacaq</span>
              </div>
              <ul role="list" className="divide-y divide-rule">
                {upcoming.map((p) => (
                  <li key={p.type} className="grid items-center gap-x-4 gap-y-1 px-6 py-4 sm:grid-cols-12">
                    <span className="text-[17px] font-semibold text-ink sm:col-span-4">{p.label}</span>
                    <span className="text-sm text-ink-soft sm:col-span-6">{p.note}</span>
                    <span className="sm:col-span-2 sm:text-right">
                      <span className="inline-flex rounded-sm bg-surface-3 px-2 py-1 text-[13px] font-semibold text-ink-soft">Tezliklə</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>
      </section>

      {/* ── LEVEL TEST: for a candidate who does not know where to start ── */}
      {levelTest && (
        <section className="border-b border-rule py-16 lg:py-20">
          <Reveal className="shell">
            <div className="grid items-center gap-10 rounded-xl bg-primary p-6 text-on-primary sm:p-10 lg:grid-cols-12 lg:gap-8 lg:p-14">
              <div className="flex flex-col gap-5 lg:col-span-7">
                <span className="w-fit rounded-sm bg-on-primary/10 px-2 py-1 text-[13px] font-semibold">
                  Səviyyə testi · {levelTest.language}
                </span>
                <h2 className={`${H2} text-on-primary`}>
                  Hansı səviyyədən başlayacağınızı bilmirsinizsə, əvvəlcə səviyyə testini verin
                </h2>
                <p className="m-0 max-w-[58ch] text-pretty text-[17px] leading-[1.55] text-primary-soft">
                  Bir test {levelTest.skills.length} bacarığı yoxlayır: {levelTest.skills.map((s) => s.toLocaleLowerCase('az')).join(', ').replace(/, ([^,]*)$/, ' və $1')}. Nəticədə hər bacarıq üzrə və ümumi təxmini səviyyənizi görürsünüz, sonra uyğun sınaqla hazırlığa başlayırsınız.
                </p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                  <Link href={levelTest.path} className={BTN_ON_NAVY}>
                    Səviyyə testinə başla <ArrowRight size={16} aria-hidden />
                  </Link>
                  <span className="font-mono text-sm text-primary-soft tabular-nums">
                    {levelTest.tasks} tapşırıq · {levelTest.minutes} dəq · pulsuz
                  </span>
                </div>
              </div>

              <div
                role="img"
                aria-label={`Səviyyə testinin nümunə nəticəsi: ${levelTest.skills.length} bacarıq üzrə təxmini səviyyə, ümumi təxmini səviyyə B1`}
                className="flex flex-col gap-5 rounded-lg bg-bg p-6 text-ink lg:col-span-5"
              >
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-rule pb-4">
                  <div>
                    <span className="text-[13px] font-semibold text-ink-soft">Ümumi təxmini səviyyə</span>
                    <div className="font-mono text-[32px] leading-[1.1] font-semibold text-primary">B1</div>
                  </div>
                  <span className="text-[13px] text-ink-soft">Nümunə nəticə</span>
                </div>
                <div className="flex flex-col gap-2.5">
                  {levelTest.skills.map((name, i) => {
                    const level = SAMPLE_SKILL_LEVELS[i] ?? 'B1';
                    const reached = PLACEMENT_LEVELS.indexOf(level);
                    return (
                      <div key={name} className="grid grid-cols-[6.5rem_minmax(0,1fr)_3rem] items-center gap-3 text-[15px]">
                        <span className="truncate">{name}</span>
                        <span className="grid grid-cols-6 gap-[3px]">
                          {PLACEMENT_LEVELS.map((l, j) => (
                            <span
                              key={l}
                              className={`h-2.5 rounded-[2px] ${j === reached ? 'bg-accent' : j < reached ? 'bg-primary-hover' : 'bg-surface-3'}`}
                            />
                          ))}
                        </span>
                        <span className="text-right font-mono font-semibold">{level}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="hidden grid-cols-[6.5rem_minmax(0,1fr)_3rem] gap-3 font-mono text-xs text-ink-soft sm:grid">
                  <span />
                  <span className="grid grid-cols-6 gap-[3px] text-center">
                    {PLACEMENT_LEVELS.map((l) => <span key={l}>{l}</span>)}
                  </span>
                  <span />
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* ── HOW A SESSION WORKS ── */}
      <section className="border-b border-rule bg-surface-2 py-16 lg:py-20">
        <div className="shell grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <Reveal className="flex flex-col gap-6 lg:col-span-5">
            <h2 className={`${H2} text-balance`}>İmtahan mühiti necə işləyir</h2>
            <ul role="list" className="flex flex-col gap-6">
              {[
                { title: 'Hər bölmənin öz taymeri var', body: 'Vaxt bitdikdə sistem avtomatik olaraq növbəti bölməyə keçir.', icon: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 1.5" /><path d="M9 3h6" /></> },
                { title: 'Dinləmə audiosu bir dəfə səslənir', body: 'Audio yazı real imtahanda olduğu kimi təkrar oxunmur və geri çəkilmir.', icon: <><path d="M4 13a8 8 0 0 1 16 0" /><rect x="2" y="13" width="4" height="6" rx="1" /><rect x="18" y="13" width="4" height="6" rx="1" /></> },
                { title: 'İnternet kəsilsə cavablar itmir', body: 'Hər cavab dərhal yadda saxlanılır. Bağlantı bərpa olunduqda qaldığınız yerdən davam edirsiniz.', icon: <><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></> },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-4 border-t border-rule pt-4">
                  <svg className="mt-1 h-6 w-6 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    {item.icon}
                  </svg>
                  <div>
                    <h3 className="m-0 text-[17px] font-semibold text-ink">{item.title}</h3>
                    <p className="m-0 mt-1 text-base text-ink-soft">{item.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="lg:col-span-7">
          <div
            role="img"
            aria-label="İmtahan ekranının nümunəsi: oxu bölməsi, sual 7, taymer 11:42, B variantı seçilib"
            className="overflow-hidden rounded-md border border-ink-mute bg-surface"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 bg-primary-hover px-6 py-4 text-primary-soft">
              <div className="flex items-center gap-4">
                <span className="text-[15px] font-semibold text-on-primary">Bölmə 2 · Oxu</span>
                <span className="font-mono text-[13px] tabular-nums">Sual 7 / 15</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="hidden text-sm sm:inline">Cavablar yadda saxlanılır</span>
                <span className="rounded-sm bg-surface px-2 py-1 font-mono text-[15px] font-semibold text-accent-deep tabular-nums">11:42</span>
              </div>
            </div>
            <div className="grid gap-6 p-6 sm:grid-cols-2">
              <div className="flex flex-col gap-2 border-rule sm:border-r sm:pr-6">
                <div className="text-[17px] font-semibold text-ink">A Community Garden</div>
                <p className="m-0 text-sm leading-relaxed text-ink-soft">
                  Last spring, residents of Elm Street turned an empty car park into a vegetable garden. Every family looks after one bed, and on Saturdays they meet to share tools, seeds and whatever is ready to pick. The council has now asked them to help start two more gardens nearby.
                </p>
              </div>
              <div className="flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <p className="m-0 text-base font-semibold text-ink">7. What has the council asked the residents to do?</p>
                  <div className="flex flex-col gap-1">
                    {[
                      { k: 'A', t: 'Close the car park on Saturdays.', on: false },
                      { k: 'B', t: 'Help set up two new gardens.', on: true },
                      { k: 'C', t: 'Sell vegetables to local shops.', on: false },
                    ].map((o) => (
                      <div
                        key={o.k}
                        className={`flex min-h-11 items-center gap-2 rounded-sm px-4 py-1 text-sm text-ink ${
                          o.on ? 'border-2 border-primary bg-primary-soft' : 'border border-rule bg-bg'
                        }`}
                      >
                        <span className={`font-mono text-[13px] font-semibold ${o.on ? 'text-primary' : ''}`}>{o.k}</span>
                        <span>{o.t}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-rule pt-2">
                  <span className="font-mono text-[13px] text-ink-soft tabular-nums">7 / 15 cavablandı</span>
                  <span className="inline-flex min-h-11 items-center rounded-btn border border-rule bg-surface-3 px-4 text-[13px] font-semibold text-ink">Növbəti sual</span>
                </div>
              </div>
            </div>
          </div>
          </Reveal>
        </div>
      </section>

      {/* ── AFTER SUBMITTING ── */}
      <section className="border-b border-rule py-16 lg:py-20">
        <div className="shell flex flex-col gap-8">
          <Reveal className="flex max-w-2xl flex-col gap-2">
            <h2 className={H2}>Bitirdikdən sonra nə əldə edirsiniz</h2>
            <p className="m-0 text-base text-ink-soft">
              Təslim etdiyiniz anda balınız imtahanın öz şkalası ilə hesablanır. Hər cəhd hesabınızda qalır və zamanla irəliləyişinizi izləyə bilirsiniz.
            </p>
          </Reveal>

          <StaggerContainer className="grid items-start gap-6 lg:grid-cols-2">
            <div
              role="img"
              aria-label="Nəticə səhifəsinin nümunəsi: ümumi nəticə 78%, bölmələr üzrə bal və sual başına orta vaxt, üç cəhddə 62%, 70% və 78%"
              className="flex min-w-0 flex-col gap-6 rounded-lg border border-rule bg-surface p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-4">
                <div>
                  <span className="text-[13px] font-semibold text-ink-soft">Ümumi nəticə</span>
                  <div className="mt-1 font-mono text-[28px] leading-[34px] font-semibold text-primary tabular-nums">78%</div>
                </div>
                <span className="font-mono text-[13px] text-ink-soft tabular-nums">Cəhd #3 · 41 dəq</span>
              </div>
              <div className="overflow-x-auto">
                <div className="grid min-w-90 grid-cols-[1fr_auto_auto] gap-x-6 text-base">
                  <span className="border-b border-rule py-2 text-[13px] font-semibold text-ink-soft">Bölmə</span>
                  <span className="border-b border-rule py-2 text-[13px] font-semibold text-ink-soft">Bal</span>
                  <span className="border-b border-rule py-2 text-right text-[13px] font-semibold text-ink-soft">Orta vaxt / sual</span>
                  {[
                    ['Qrammatika (13/15)', '87%', '48 san'],
                    ['Oxu (11/15)', '73%', '1 dəq 12 san'],
                    ['Dinləmə (11/15)', '73%', '52 san'],
                  ].map(([name, band, time], i, rows) => (
                    <div key={name} className="contents">
                      <span className={`py-2 text-ink ${i < rows.length - 1 ? 'border-b border-rule' : ''}`}>{name}</span>
                      <span className={`py-2 font-mono text-[15px] font-semibold text-ink tabular-nums ${i < rows.length - 1 ? 'border-b border-rule' : ''}`}>{band}</span>
                      <span className={`py-2 text-right font-mono text-[13px] text-ink-soft tabular-nums ${i < rows.length - 1 ? 'border-b border-rule' : ''}`}>{time}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t border-rule pt-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-ink">Nəticələrin zamanla dəyişimi</span>
                  <span className="font-mono text-[13px] text-ink-soft">62% → 70% → 78%</span>
                </div>
                <svg className="h-27.5 w-full" viewBox="0 0 460 110" fill="none" aria-hidden>
                  <line x1="36" y1="20" x2="440" y2="20" stroke="#E8E5DC" />
                  <line x1="36" y1="55" x2="440" y2="55" stroke="#E8E5DC" />
                  <line x1="36" y1="90" x2="440" y2="90" stroke="#E8E5DC" />
                  <g fontFamily="var(--font-mono)" fontSize="11" fill="#5A5A5A">
                    <text x="2" y="24">80%</text><text x="2" y="59">70%</text><text x="2" y="94">60%</text>
                    <text x="52" y="106">Cəhd 1</text><text x="224" y="106">Cəhd 2</text>
                  </g>
                  <text x="400" y="106" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600" fill="#1A1A1A">Cəhd 3</text>
                  <polyline points="64,83 240,55 416,27" stroke="#12354E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="64" cy="83" r="5" fill="#FFFFFF" stroke="#12354E" strokeWidth="2.5" />
                  <circle cx="240" cy="55" r="5" fill="#FFFFFF" stroke="#12354E" strokeWidth="2.5" />
                  <circle cx="416" cy="27" r="6" fill="#C84B24" />
                </svg>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-6">
              <div
                role="img"
                aria-label="Yazı tapşırığının qiymətləndirilməsi nümunəsi: meyarlar üzrə bal və qısa rəy"
                className="flex flex-col gap-4 rounded-lg border border-rule bg-surface p-6"
              >
                <div className="text-xl font-semibold text-ink">Yazı tapşırığının qiymətləndirilməsi</div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ['Tapşırığın yerinə yetirilməsi', '7.0', 'Bütün suallara cavab verilib, fikirlər nümunələrlə izah olunub.'],
                    ['Ardıcıllıq və əlaqə', '6.5', 'Abzaslar məntiqli düzülüb, keçid sözləri bir az təkrarlanır.'],
                    ['Söz ehtiyatı', '6.5', 'Mövzuya uyğun sözlər düzgün işlənib.'],
                    ['Qrammatik dəqiqlik', '6.0', 'Mürəkkəb cümlələrdə iki artikl xətası var.'],
                  ].map(([name, band, note]) => (
                    <div key={name} className="rounded-sm border border-rule p-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[13px] font-semibold text-ink">{name}</span>
                        <span className="font-mono text-[15px] font-semibold text-primary tabular-nums">{band}</span>
                      </div>
                      <p className="m-0 mt-1 text-sm text-ink-soft">{note}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div
                role="img"
                aria-label="Cavab izahının nümunəsi: sizin cavabınız A, düzgün cavab C, izahat ilə"
                className="flex flex-col gap-4 rounded-lg border border-rule bg-surface p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[17px] font-semibold text-ink">Sual 12 · Cavab izahı</div>
                  <span className="font-mono text-[13px] text-ink-soft tabular-nums">Sərf olunan vaxt: 38 san</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-sm bg-error-soft p-4 text-error">
                    <span className="block text-[13px] font-semibold">Sizin cavabınız</span>
                    <span className="text-base font-semibold">A. has gone</span>
                  </div>
                  <div className="rounded-sm bg-correct-soft p-4 text-correct">
                    <span className="block text-[13px] font-semibold">Düzgün cavab</span>
                    <span className="text-base font-semibold">C. went</span>
                  </div>
                </div>
                <p className="m-0 max-w-[65ch] text-sm text-ink-soft">
                  Cümlədə keçmişdə bitmiş konkret vaxt (“last summer”) göstərildiyi üçün Present Perfect deyil, Past Simple işlənir.
                </p>
              </div>
            </div>
          </StaggerContainer>
        </div>
      </section>

      {/* ── FAQ: the same array page.tsx marks up as FAQPage ── */}
      <section id="suallar" className="scroll-mt-20 border-b border-rule py-16 lg:py-20">
        <div className="shell grid items-start gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-4"><h2 className={H2}>Tez-tez verilən suallar</h2></Reveal>
          <Reveal className="border-t border-rule lg:col-span-8">
            {HOME_FAQ.map((item, i) => (
              <FaqItem
                key={item.q}
                defaultOpen={i === 0}
                summaryClassName="min-h-14 py-4"
                question={<span className="text-[17px] font-semibold text-ink">{item.q}</span>}
              >
                <p className="m-0 max-w-[65ch] pr-8 pb-4 text-base text-ink-soft">{item.a}</p>
              </FaqItem>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ── CLOSING CTA ── */}
      <section className="bg-primary py-16 text-on-primary lg:py-20">
        <Reveal className="shell flex flex-wrap items-center justify-between gap-8">
          <div className="flex max-w-xl flex-col gap-2">
            <h2 className="m-0 text-balance text-[clamp(1.625rem,2.6vw,2.25rem)] leading-[1.22] font-bold tracking-[-0.015em] text-on-primary">
              İlk sınağınıza indi başlayın
            </h2>
            <p className="m-0 text-lg text-primary-soft">
              Pulsuz hesab yaradın və real imtahan şəraitində öz səviyyənizi yoxlayın.
            </p>
          </div>
          <ClosingAction />
        </Reveal>
      </section>
    </>
  );
}
