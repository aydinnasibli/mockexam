import HeroActions, { ClosingAction } from './HeroActions';
import ProgramCard, { type HomeProgram } from './ProgramCard';
import { HOME_FAQ } from '@/lib/domain/home-faq';
import { FadeUp, Reveal, StaggerContainer } from '@/components/ui/motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { H2, TEXT_LINK } from '@/components/ui/type-styles';

export interface UpcomingProgram {
  type: string;
  label: string;
  note: string;
}

interface Props {
  programs: HomeProgram[];
  upcoming: UpcomingProgram[];
}


/*
 * The home page.
 *
 * Section order: hero, the live and upcoming programmes (from the database),
 * what an exam session is like, what a candidate gets after submitting, FAQ,
 * a closing call to action.
 *
 * The exam screen and the result panels are drawings of the product with
 * sample figures, not anyone's record: each is one `role="img"` with a label
 * that says so, and every feature they show exists (module timers, one-play
 * listening, saved answers; score, module breakdown, time per question, the
 * four Writing criteria with feedback, per-question explanations).
 */
export default function HomeContent({ programs, upcoming }: Props) {
  const liveLabels = programs.map((p) => p.label);

  return (
    <>
      {/* ── HERO ── */}
      <section className="border-b border-rule">
        <div className="shell grid items-center gap-12 py-16 lg:grid-cols-12 lg:gap-8 lg:py-20">
          <FadeUp className="flex flex-col gap-6 lg:col-span-7">
            <h1 className="m-0 text-balance text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.1] font-bold tracking-[-0.022em] text-ink">
              Beynəlxalq imtahanlara real formatda hazırlaşın
            </h1>
            <p className="m-0 max-w-[60ch] text-pretty text-lg leading-[1.55] text-ink-soft">
              {liveLabels.length > 0 && <>{liveLabels.join(', ')} və digər imtahanlar üçün sınaqları real vaxt limiti ilə işləyin. </>}
              Bütün sınaqlar pulsuzdur, qeydiyyat üçün kart məlumatı tələb olunmur.
            </p>
            <HeroActions />
          </FadeUp>

          <FadeUp delay={0.1} className="flex justify-center lg:col-span-5 lg:justify-end">
            <svg className="h-auto w-full max-w-115" viewBox="0 0 460 360" fill="none" role="img" aria-label="İmtahan vərəqi, qulaqlıq, saniyəölçən və səviyyə pillələri təsviri">
              <rect x="20" y="20" width="420" height="320" rx="12" fill="#F3F1EA" stroke="#E8E5DC" strokeWidth="1.5" />
              <rect x="136" y="48" width="196" height="244" rx="8" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="2" />
              <rect x="156" y="72" width="84" height="10" rx="2" fill="#12354E" />
              <rect x="156" y="96" width="152" height="6" rx="2" fill="#E8E5DC" />
              <rect x="156" y="110" width="128" height="6" rx="2" fill="#E8E5DC" />
              <circle cx="164" cy="146" r="8" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="2" />
              <rect x="182" y="142" width="110" height="8" rx="2" fill="#E8E5DC" />
              <circle cx="164" cy="176" r="8" fill="#2F5C3E" />
              <path d="M160 176l3 3 5-6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="182" y="172" width="120" height="8" rx="2" fill="#1A1A1A" />
              <circle cx="164" cy="206" r="8" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="2" />
              <rect x="182" y="202" width="96" height="8" rx="2" fill="#E8E5DC" />
              <path d="M52 292 H122 V252 H192 V212 H262" stroke="#12354E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="52" cy="292" r="6" fill="#FFFFFF" stroke="#12354E" strokeWidth="3" />
              <circle cx="122" cy="252" r="6" fill="#FFFFFF" stroke="#12354E" strokeWidth="3" />
              <circle cx="192" cy="212" r="6" fill="#FFFFFF" stroke="#12354E" strokeWidth="3" />
              <circle cx="262" cy="212" r="7" fill="#C84B24" />
              <g fontFamily="var(--font-mono)" fontSize="12" fontWeight="600">
                <text x="44" y="314" fill="#1A1A1A">A1</text>
                <text x="114" y="274" fill="#1A1A1A">A2</text>
                <rect x="180" y="222" width="24" height="16" rx="3" fill="#F3F1EA" /><text x="184" y="234" fill="#1A1A1A">B1</text>
                <rect x="242" y="184" width="34" height="16" rx="3" fill="#F3F1EA" /><text x="246" y="196" fill="#AA360F">0–9</text>
              </g>
              <rect x="348" y="42" width="24" height="8" rx="2" fill="#1A1A1A" />
              <rect x="357" y="50" width="6" height="8" fill="#1A1A1A" />
              <circle cx="360" cy="100" r="44" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="2" />
              <circle cx="360" cy="100" r="34" fill="#FAFAF6" stroke="#E8E5DC" strokeWidth="1.5" />
              <path d="M360 100V78" stroke="#C84B24" strokeWidth="3" strokeLinecap="round" />
              <path d="M360 100L376 108" stroke="#12354E" strokeWidth="3" strokeLinecap="round" />
              <circle cx="360" cy="100" r="4" fill="#1A1A1A" />
              <path d="M312 246 C312 210 388 210 388 246" stroke="#12354E" strokeWidth="8" strokeLinecap="round" />
              <rect x="300" y="242" width="20" height="40" rx="6" fill="#C84B24" stroke="#1A1A1A" strokeWidth="2" />
              <rect x="380" y="242" width="20" height="40" rx="6" fill="#C84B24" stroke="#1A1A1A" strokeWidth="2" />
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

      {/* ── HOW A SESSION WORKS ── */}
      <section className="border-b border-rule bg-surface-2 py-16 lg:py-20">
        <div className="shell grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <Reveal className="flex flex-col gap-6 lg:col-span-5">
            <h2 className={`${H2} text-balance`}>İmtahan mühiti necə işləyir</h2>
            <ul role="list" className="flex flex-col gap-6">
              {[
                { title: 'Hər bölmənin öz taymeri var', body: 'Vaxt bitdikdə sistem avtomatik olaraq növbəti bölməyə keçir.', icon: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 1.5" /><path d="M9 3h6" /></> },
                { title: 'Listening bir dəfə səslənir', body: 'Audio yazı real imtahanda olduğu kimi təkrar oxunmur və geri çəkilmir.', icon: <><path d="M4 13a8 8 0 0 1 16 0" /><rect x="2" y="13" width="4" height="6" rx="1" /><rect x="18" y="13" width="4" height="6" rx="1" /></> },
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
            aria-label="İmtahan ekranının nümunəsi: IELTS Academic Reading, sual 14, taymer 42:18, B variantı seçilib"
            className="overflow-hidden rounded-md border border-ink-mute bg-surface"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 bg-primary-hover px-6 py-4 text-primary-soft">
              <div className="flex items-center gap-4">
                <span className="text-[15px] font-semibold text-on-primary">IELTS Academic · Reading</span>
                <span className="font-mono text-[13px] tabular-nums">Sual 14 / 40</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="hidden text-sm sm:inline">Cavablar yadda saxlanılır</span>
                <span className="rounded-sm bg-surface px-2 py-1 font-mono text-[15px] font-semibold text-accent-deep tabular-nums">42:18</span>
              </div>
            </div>
            <div className="grid gap-6 p-6 sm:grid-cols-2">
              <div className="flex flex-col gap-2 border-rule sm:border-r sm:pr-6">
                <div className="text-[17px] font-semibold text-ink">Passage 2: Urban Heat Islands</div>
                <p className="m-0 text-sm leading-relaxed text-ink-soft">
                  Dense asphalt surfaces absorb solar radiation throughout the afternoon and release it slowly after sunset. Field measurements across twelve districts showed that streets lined with mature deciduous trees stayed up to 3.4 degrees cooler at midnight than adjacent treeless avenues.
                </p>
              </div>
              <div className="flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <p className="m-0 text-base font-semibold text-ink">14. What did the measurements across twelve districts indicate?</p>
                  <div className="flex flex-col gap-1">
                    {[
                      { k: 'A', t: 'Asphalt absorbs heat only in the morning.', on: false },
                      { k: 'B', t: 'Tree-lined streets were cooler at night.', on: true },
                      { k: 'C', t: 'All twelve districts had identical temperatures.', on: false },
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
                  <span className="font-mono text-[13px] text-ink-soft tabular-nums">14 / 40 cavablandı</span>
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
              Təslim etdiyiniz anda rəsmi çevirmə cədvəlləri əsasında balınız hesablanır. Hər cəhd hesabınızda qalır və zamanla irəliləyişinizi izləyə bilirsiniz.
            </p>
          </Reveal>

          <StaggerContainer className="grid items-start gap-6 lg:grid-cols-2">
            <div
              role="img"
              aria-label="Nəticə səhifəsinin nümunəsi: IELTS Academic ümumi bal 7.5, bölmələr üzrə bal və sual başına orta vaxt, üç cəhddə 6.0, 6.5 və 7.5"
              className="flex min-w-0 flex-col gap-6 rounded-lg border border-rule bg-surface p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-4">
                <div>
                  <span className="text-[13px] font-semibold text-ink-soft">Ümumi nəticə (IELTS Academic)</span>
                  <div className="mt-1 font-mono text-[28px] leading-[34px] font-semibold text-primary tabular-nums">7.5</div>
                </div>
                <span className="font-mono text-[13px] text-ink-soft tabular-nums">Cəhd #3 · 142 dəq</span>
              </div>
              <div className="overflow-x-auto">
                <div className="grid min-w-90 grid-cols-[1fr_auto_auto] gap-x-6 text-base">
                  <span className="border-b border-rule py-2 text-[13px] font-semibold text-ink-soft">Bölmə</span>
                  <span className="border-b border-rule py-2 text-[13px] font-semibold text-ink-soft">Bal</span>
                  <span className="border-b border-rule py-2 text-right text-[13px] font-semibold text-ink-soft">Orta vaxt / sual</span>
                  {[
                    ['Listening (35/40)', '8.0', '42 san'],
                    ['Reading (33/40)', '7.5', '1 dəq 24 san'],
                    ['Writing (2 tapşırıq)', '7.0', '28 dəq / tapşırıq'],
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
                  <span className="font-mono text-[13px] text-ink-soft">6.0 → 6.5 → 7.5</span>
                </div>
                <svg className="h-27.5 w-full" viewBox="0 0 460 110" fill="none" aria-hidden>
                  <line x1="36" y1="20" x2="440" y2="20" stroke="#E8E5DC" />
                  <line x1="36" y1="55" x2="440" y2="55" stroke="#E8E5DC" />
                  <line x1="36" y1="90" x2="440" y2="90" stroke="#E8E5DC" />
                  <g fontFamily="var(--font-mono)" fontSize="11" fill="#5A5A5A">
                    <text x="4" y="24">8.0</text><text x="4" y="59">7.0</text><text x="4" y="94">6.0</text>
                    <text x="52" y="106">Cəhd 1</text><text x="224" y="106">Cəhd 2</text>
                  </g>
                  <text x="400" y="106" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600" fill="#1A1A1A">Cəhd 3</text>
                  <polyline points="64,86 240,70 416,36" stroke="#12354E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="64" cy="86" r="5" fill="#FFFFFF" stroke="#12354E" strokeWidth="2.5" />
                  <circle cx="240" cy="70" r="5" fill="#FFFFFF" stroke="#12354E" strokeWidth="2.5" />
                  <circle cx="416" cy="36" r="6" fill="#C84B24" />
                </svg>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-6">
              <div
                role="img"
                aria-label="IELTS Writing qiymətləndirməsinin nümunəsi: dörd meyar üzrə bal və qısa rəy"
                className="flex flex-col gap-4 rounded-lg border border-rule bg-surface p-6"
              >
                <div className="text-xl font-semibold text-ink">IELTS Writing qiymətləndirməsi (4 meyar)</div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ['Task Response', '7.5', 'Hər iki tərəf aydın arqumentlərlə izah olunub.'],
                    ['Coherence & Cohesion', '7.0', 'Abzaslar məntiqli ardıcıllıqla bağlanıb.'],
                    ['Lexical Resource', '7.0', 'Mövzuya uyğun söz ehtiyatı düzgün işlənib.'],
                    ['Grammatical Range & Accuracy', '6.5', 'Mürəkkəb cümlələrdə iki xırda artikl xətası var.'],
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
                aria-label="Cavab izahının nümunəsi: sizin cavabınız B, düzgün cavab C, izahat ilə"
                className="flex flex-col gap-4 rounded-lg border border-rule bg-surface p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[17px] font-semibold text-ink">Sual 19 · Cavab izahı</div>
                  <span className="font-mono text-[13px] text-ink-soft tabular-nums">Sərf olunan vaxt: 54 san</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-sm bg-error-soft p-4 text-error">
                    <span className="block text-[13px] font-semibold">Sizin cavabınız</span>
                    <span className="text-base font-semibold">B. Not Given</span>
                  </div>
                  <div className="rounded-sm bg-correct-soft p-4 text-correct">
                    <span className="block text-[13px] font-semibold">Düzgün cavab</span>
                    <span className="text-base font-semibold">C. False</span>
                  </div>
                </div>
                <p className="m-0 max-w-[65ch] text-sm text-ink-soft">
                  Mətnin üçüncü abzasında layihənin yalnız dövlət büdcəsindən maliyyələşdiyi açıq yazıldığı üçün özəl fondların iştirakı haqqında fikir mətnlə ziddiyyət təşkil edir.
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
              <details key={item.q} className="group border-b border-rule" open={i === 0}>
                <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-4">
                  <span className="text-[17px] font-semibold text-ink">{item.q}</span>
                  <svg className="h-5 w-5 shrink-0 text-ink transition-transform duration-150 group-open:rotate-180" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 7.5l5 5 5-5" />
                  </svg>
                </summary>
                <p className="m-0 max-w-[65ch] pr-8 pb-4 text-base text-ink-soft">{item.a}</p>
              </details>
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
