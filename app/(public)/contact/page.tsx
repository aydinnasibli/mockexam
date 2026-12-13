import Link from 'next/link';
import { FadeUp, Reveal } from '@/components/ui/motion';
import { CARD, H1, H2, LABEL, LEDE, SECTION, TEXT_LINK } from '@/components/ui/type-styles';
import ContactForm from './ContactForm';
import CopyEmailButton from './CopyEmailButton';

const EMAIL = 'info@testcentre.az';

/** The promises the form makes, stated once beside it. */
const ASSURANCES = [
  { label: 'Cavab', value: 'İnsan yazır, bot deyil' },
  { label: 'Müddət', value: '24 saat, iş günləri' },
  { label: 'Məlumat', value: 'Üçüncü tərəflə paylaşılmır' },
];

/*
 * A server component: the statement, channels and assurances ship as plain
 * HTML. Only the form (`ContactForm`) and the copy button hydrate.
 */
export default function ContactPage() {
  return (
    <>
      {/* ── HERO ── */}
      <section className="border-b border-rule">
        <FadeUp className="shell flex flex-col gap-6 py-16 lg:py-20">
          <span className={LABEL}>Əlaqə</span>
          <h1 className={H1}>Yazın. Oxuyan bir insandır.</h1>
          <p className={LEDE}>
            Texniki problem, akademik dəqiqləşdirmə və ya təklif: hamısı eyni
            qutuya düşür. 24 saat ərzində cavab yazırıq.
          </p>
        </FadeUp>
      </section>

      {/* ── CHANNELS + FORM ── */}
      <section className={`${SECTION} bg-surface-2`}>
        <div className="shell grid items-start gap-8 lg:grid-cols-12">
          <Reveal as="aside" className="flex flex-col gap-6 lg:col-span-4">
            <div className={`${CARD} flex flex-col gap-2 p-6`}>
              <span className={LABEL}>E-poçt</span>
              <a
                href={`mailto:${EMAIL}`}
                className="text-xl font-semibold wrap-break-word text-ink underline decoration-ink/30 underline-offset-4 transition-colors duration-150 hover:decoration-ink"
              >
                {EMAIL}
              </a>
              <CopyEmailButton email={EMAIL} />
            </div>

            <dl className={`${CARD} m-0 divide-y divide-rule`}>
              {ASSURANCES.map((item) => (
                <div key={item.label} className="flex items-baseline justify-between gap-4 px-6 py-4">
                  <dt className={`${LABEL} shrink-0`}>{item.label}</dt>
                  <dd className="m-0 text-right text-base text-ink">{item.value}</dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-4 px-6 py-4">
                <dt className={LABEL}>Ünvan</dt>
                <dd className="m-0 text-right text-base text-ink">Bakı, Azərbaycan</dd>
              </div>
            </dl>
          </Reveal>

          <Reveal className="min-w-0 lg:col-span-8">
            <div className={`${CARD} p-6 sm:p-8`}>
              <h2 className={`${H2} mb-2`}>Bir neçə sətir kifayətdir</h2>
              <p className="m-0 mb-8 max-w-[60ch] text-base text-ink-soft">
                Nə baş verdiyini və hansı imtahanla bağlı olduğunu yazsanız,
                ilk cavabda həll təklif edə bilərik.
              </p>
              <ContactForm />
            </div>

            <p className="m-0 mt-6 text-base text-ink-soft">
              Çox verilən sualların cavabı{' '}
              <Link href="/#suallar" className={TEXT_LINK}>suallar bölməsindədir</Link>.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
