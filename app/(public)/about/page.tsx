import type { Metadata } from 'next';
import Link from "next/link";
import ClosingBand from '@/components/layout/ClosingBand';
import { FadeUp, Reveal, StaggerContainer } from '@/components/ui/motion';
import { ORGANIZATION_REF, jsonLd, pageMetadata, webPageSchema } from "@/lib/shared/seo";
import { BTN_ON_NAVY, CARD, H1, H2, H3, LABEL, LEDE, SECTION, TEXT_LINK } from '@/components/ui/type-styles';

const DESCRIPTION =
  'Testcentre — Azərbaycanın onlayn sınaq imtahanı platforması. Real imtahan formatı, ölçülə bilən tərəqqi və hər sualın arxasındakı izahat.';

export const metadata: Metadata = pageMetadata({
  title: 'Haqqımızda',
  description: DESCRIPTION,
  path: '/about',
});

/*
 * `AboutPage` whose main entity is the organisation node. Google's guidance is
 * to describe the organisation on the home page or on the page about it; the
 * node itself is emitted site-wide by the root layout, and this is what marks
 * THIS page as the one that describes it.
 */
const aboutSchema = webPageSchema({
  type: 'AboutPage',
  path: '/about',
  name: 'Haqqımızda',
  description: DESCRIPTION,
  mainEntity: ORGANIZATION_REF,
});

/** The statement ledger: what the platform refuses, and what it commits to. */
const REFUSE = [
  { title: "Oyunlaşdırma", line: "Ulduz, seriya, gündəlik bildiriş yoxdur. Ölçü baldır." },
  { title: "Ödəniş divarı", line: "Bütün sınaqlar pulsuzdur. Hesab yalnız tam nəticə üçün lazımdır." },
  { title: "“Qarantili 100 bal”", line: "Nəticəni tələbə yazır — biz ölçü və izahat veririk." },
];

const COMMIT = [
  { title: "Rəsmi format", line: "Vaxt limiti, modul quruluşu və keçid qaydaları imtahandakı kimi." },
  { title: "Ölçülən nəticə", line: "Hər cəhd 11 ölçü üzrə hesabatla bitir." },
  { title: "İnsan cavabı", line: "Yazdığınız sualı 24 saat ərzində insan oxuyur və cavablayır." },
];

/* The hero card's figures: the commitments, each asserted again below. */
const HERO_FIGURES = [
  { value: "24s", label: "İnsan cavabı" },
  { value: "30",  label: "Gün, tam silinmə" },
  { value: "0",   label: "Reklam izləməsi" },
];

const POLICIES = [
  { label: "Məlumat",            value: "Üçüncü tərəflə paylaşılmır" },
  { label: "Hesab silinməsi",    value: "30 gün ərzində tam məhv" },
  { label: "Dəstək",             value: "İnsan, 24 saat" },
  { label: "Qiymət",             value: "Pulsuz, yalnız qeydiyyat" },
  { label: "Reklam izləməsi",    value: "Yoxdur" },
  { label: "Format dəyişikliyi", value: "30 gündə uyğunlaşma" },
];

const CROSS = <path d="M6 6l12 12M18 6L6 18" />;
const CHECK = <path d="M5 12.5l4.5 4.5L19 7.5" />;

function Mark({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <svg className={`mt-0.5 h-5 w-5 shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(aboutSchema) }} />

      {/* ── HERO: the statement, and the three commitments as figures ── */}
      <section className="border-b border-rule">
        <div className="shell grid items-center gap-12 py-16 lg:grid-cols-12 lg:gap-8 lg:py-20">
          <FadeUp className="flex flex-col gap-6 lg:col-span-7">
            <span className={LABEL}>Haqqımızda</span>
            <h1 className={H1}>Rəsmi formatda sınaq platforması</h1>
            <p className={LEDE}>
              Hər sınaq rəsmi qaydalarla keçir: eyni vaxt limiti, eyni quruluş,
              eyni interfeys. İmtahan günü heç nə yeni görünməsin deyə.
            </p>
          </FadeUp>

          <FadeUp delay={0.1} className="lg:col-span-5">
            <dl className={`${CARD} m-0 divide-y divide-rule`}>
              {HERO_FIGURES.map((figure) => (
                <div key={figure.label} className="flex items-baseline justify-between gap-4 px-6 py-5">
                  <dt className="text-base text-ink-soft">{figure.label}</dt>
                  <dd className="m-0 font-mono text-[28px] leading-none font-semibold text-primary tabular-nums">{figure.value}</dd>
                </div>
              ))}
            </dl>
          </FadeUp>
        </div>
      </section>

      {/* ── WHY ── */}
      <section className={`${SECTION} bg-surface-2`}>
        <div className="shell grid items-start gap-10 lg:grid-cols-12 lg:gap-8">
          <Reveal className="flex flex-col gap-5 lg:col-span-6">
            <h2 className={H2}>Niyə belə qurulub</h2>
            <p className="m-0 max-w-[60ch] text-lg leading-[1.55] text-ink">
              Hazırlıqda ən çox itirilən şey vaxt deyil, istiqamətdir. Tələbə
              yüzlərlə sual həll edir, amma onu geridə saxlayanın hansı bacarıq
              olduğunu bilmir.
            </p>
            <p className="m-0 max-w-[60ch] text-base leading-[1.65] text-ink-soft">
              Ona görə ardıcıllığı tərsinə çevirdik: əvvəlcə ölçü, sonra məşq.
              Hər sınaq rəsmi formatda keçir, hər səhv 11 ölçüdən birinə yazılır,
              hər hesabat isə növbəti məşqin istiqamətini göstərir.
            </p>
          </Reveal>

          <Reveal as="aside" className="lg:col-span-5 lg:col-start-8">
            <figure className={`${CARD} m-0 border-l-4 border-l-accent p-6 sm:p-8`}>
              <blockquote className="m-0">
                <p className="m-0 text-balance text-[clamp(1.25rem,2vw,1.625rem)] leading-[1.35] font-semibold tracking-[-0.01em] text-ink">
                  “Sınaq imtahandan asan olanda, imtahan sınaqdan çətin olur.”
                </p>
              </blockquote>
              <figcaption className={`${LABEL} mt-4 block`}>Prinsipimiz</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* ── STANCE: what we refuse, what we commit to ── */}
      <section className={SECTION}>
        <div className="shell flex flex-col gap-8">
          <Reveal className="flex max-w-2xl flex-col gap-2">
            <h2 className={H2}>Nə etmirik, nə edirik</h2>
          </Reveal>

          <StaggerContainer className="grid items-stretch gap-6 lg:grid-cols-2">
            {[
              { title: 'Etmirik', items: REFUSE, mark: CROSS, tone: 'text-error' },
              { title: 'Edirik', items: COMMIT, mark: CHECK, tone: 'text-correct' },
            ].map((col) => (
              <div key={col.title} className={`${CARD} flex flex-col`}>
                <h3 className={`${H3} border-b border-rule px-6 py-4 text-xl`}>{col.title}</h3>
                <ul role="list" className="m-0 flex flex-col divide-y divide-rule p-0">
                  {col.items.map((item) => (
                    <li key={item.title} className="flex items-start gap-4 px-6 py-5">
                      <Mark className={col.tone}>{col.mark}</Mark>
                      <div className="min-w-0">
                        <div className={H3}>{item.title}</div>
                        <p className="m-0 mt-1 text-base text-ink-soft">{item.line}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ── POLICIES ── */}
      <section className={`${SECTION} bg-surface-2`}>
        <div className="shell grid items-start gap-8 lg:grid-cols-12">
          <Reveal className="flex flex-col gap-3 lg:col-span-4">
            <h2 className={H2}>Qaydalar</h2>
            <p className="m-0 text-base text-ink-soft">
              Şərtlərin tam mətni{' '}
              <Link href="/legal/terms" className={TEXT_LINK}>hüquqi bölmədədir</Link>.
            </p>
          </Reveal>

          <Reveal className="lg:col-span-8">
            <dl className={`${CARD} m-0 divide-y divide-rule`}>
              {POLICIES.map((policy) => (
                <div key={policy.label} className="grid gap-1 px-6 py-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
                  <dt className={LABEL}>{policy.label}</dt>
                  <dd className="m-0 text-base font-semibold text-ink">{policy.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <ClosingBand
        title="Sınaqlara keçin"
        body={<>Sualınız qalıbsa, <Link href="/contact" className="font-semibold text-on-primary underline decoration-on-primary/40 underline-offset-4 hover:decoration-on-primary">bizə yazın</Link>. Cavabı insan yazacaq.</>}
        action={<Link href="/exams" className={BTN_ON_NAVY}>Sınaqlara baxın</Link>}
      />
    </>
  );
}
