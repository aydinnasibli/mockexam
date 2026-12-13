import Link from 'next/link';
import FadeUp from "@/components/ui/FadeUp";
import { StaggerContainer, StaggerItem } from "@/components/ui/StaggerChildren";
import { MONO_LABEL, MONO_SECTION } from '@/components/ui/type-styles';
import ContactForm from './ContactForm';
import CopyEmailButton from './CopyEmailButton';

const EMAIL = 'info@testcentre.az';

/** The promises the form makes, stated once beside it rather than scattered
 *  through the fields as helper text. */
const ASSURANCES = [
  { label: 'Cavab',    value: 'İnsan yazır, bot deyil' },
  { label: 'Müddət',   value: '24 saat, iş günləri' },
  { label: 'Məlumat',  value: 'Üçüncü tərəflə paylaşılmır' },
];

/*
 * A server component: the statement, channels and assurances ship as plain
 * HTML. Only the form (`ContactForm`) and the copy button hydrate.
 */
export default function ContactPage() {
  return (
    <>

        {/* ── Statement ── */}
        <section className="shell pt-14 pb-12 lg:pt-22 lg:pb-16">
          <div className="grid items-end gap-8 lg:grid-cols-[1fr_400px] lg:gap-20">
            <div>
              <div className={`${MONO_SECTION} mb-6 text-ink-mute lg:mb-8`}>Əlaqə</div>
              <h1 className="m-0 text-display font-light leading-[0.94] tracking-[-0.045em] text-ink md:text-7xl lg:text-hero">
                Yazın.<br />
                <span className="text-ink-soft">Oxuyan bir insandır.</span>
              </h1>
            </div>

            <p className="m-0 max-w-140 text-lede leading-[1.65] text-ink-soft lg:pb-3">
              Texniki problem, ödəniş sualı, akademik dəqiqləşdirmə və ya təklif —
              hamısı eyni qutuya düşür. 24 saat ərzində cavab yazırıq.
            </p>
          </div>
        </section>

        {/* ── Channels ── */}
        <section className="shell pb-16 lg:pb-22">
          <StaggerContainer className="grid gap-x-12 sm:grid-cols-3">
            <StaggerItem className="border-t border-ink pt-5 pb-6">
              <div className={`${MONO_LABEL} mb-3.5 text-ink-mute`}>E-poçt</div>
              <a
                href={`mailto:${EMAIL}`}
                className="block text-subhead tracking-[-0.02em] wrap-break-word text-ink underline decoration-ink-faint underline-offset-4 transition-colors duration-150 hover:decoration-ink"
              >
                {EMAIL}
              </a>
              <CopyEmailButton email={EMAIL} />
            </StaggerItem>

            <StaggerItem className="border-t border-rule pt-5 pb-6 sm:border-ink">
              <div className={`${MONO_LABEL} mb-3.5 text-ink-mute`}>Cavab müddəti</div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-display-xs leading-none font-light tracking-[-0.04em] tabular-nums text-ink">
                  24
                </span>
                <span className={`${MONO_SECTION} text-ink-mute`}>saat</span>
              </div>
              <div className="mt-3.5 text-body text-ink-soft">Adətən daha tez</div>
            </StaggerItem>

            <StaggerItem className="border-t border-rule pt-5 pb-6 sm:border-ink">
              <div className={`${MONO_LABEL} mb-3.5 text-ink-mute`}>Ünvan</div>
              <div className="text-subhead tracking-[-0.02em] text-ink">Bakı, Azərbaycan</div>
              <div className="mt-3.5 text-body text-ink-soft">Uzaqdan işləyən komanda</div>
            </StaggerItem>
          </StaggerContainer>
        </section>

        {/* ── The form ── */}
        <section className="border-t border-rule bg-surface-2">
          <div className="shell py-16 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-[340px_1fr] lg:gap-20">

              <aside className="lg:sticky lg:top-28 lg:self-start">
                <div className={`${MONO_SECTION} mb-5 text-ink-mute`}>Forma</div>
                <h2 className="m-0 mb-4 text-3xl font-light leading-[1.05] tracking-[-0.035em] text-ink md:text-display-xs">
                  Bir neçə sətir kifayətdir.
                </h2>
                <p className="m-0 mb-8 max-w-100 text-body leading-[1.65] text-ink-soft">
                  Nə baş verdiyini və hansı imtahanla bağlı olduğunu yazsanız,
                  ilk cavabda həll təklif edə bilərik.
                </p>

                <dl className="m-0">
                  {ASSURANCES.map((item, i) => (
                    <div
                      key={item.label}
                      className={`flex items-baseline justify-between gap-4 py-3.5 ${
                        i === 0 ? "border-t border-ink-faint" : "border-t border-rule-strong"
                      } ${i === ASSURANCES.length - 1 ? "border-b border-rule-strong" : ""}`}
                    >
                      <dt className={`${MONO_LABEL} shrink-0 text-ink-mute`}>{item.label}</dt>
                      <dd className="m-0 text-right text-body text-ink">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </aside>

              <FadeUp y={12} className="min-w-0">
                <div className="rounded-card border border-rule bg-surface px-6 py-8 shadow-sm sm:px-9 sm:py-10 lg:px-11">
                  <ContactForm />
                </div>

                <p className="m-0 mt-6 text-body leading-[1.6] text-ink-soft">
                  Ödəniş və nəticə suallarının çoxu{' '}
                  <Link href="/#suallar" className="text-ink underline underline-offset-2 hover:text-accent-deep">
                    suallar bölməsində
                  </Link>{' '}
                  cavablanıb — orada daha tez tapa bilərsiniz.
                </p>
              </FadeUp>
            </div>
          </div>
        </section>
    </>
  );
}
