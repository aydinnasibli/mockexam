'use client';

import Link from 'next/link';
import { useAuthModal } from '@/components/auth/AuthModal';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, TEXT_LINK } from '@/components/ui/type-styles';

interface Props {
  resultId: string;
  writingPending: boolean;
  examHref: string;
}

/**
 * What a free account adds to this result, and the way in.
 *
 * Both buttons return through `/claim-results`, which moves the attempt into
 * the new (or existing) account and opens its full review.
 */
export default function UnlockPanel({ resultId, writingPending, examHref }: Props) {
  const { openSignUp, openSignIn } = useAuthModal();
  const redirectTo = `/claim-results?result=${encodeURIComponent(resultId)}`;

  const unlocks = [
    'Hər sualın düzgün cavabı və izahı',
    ...(writingPending ? ['Yazı hissəsi üçün süni intellekt balı və rəyi'] : []),
    'Bütün cəhdlərinizin tarixçəsi və analitikası',
    'Nəticənin e-poçtunuza göndərilməsi',
  ];

  return (
    <div className={`${CARD} flex flex-col gap-5 p-6`}>
      <div className="flex flex-col gap-2">
        <h2 className="m-0 text-xl leading-snug font-bold text-ink">Tam nəticəni görmək üçün pulsuz hesab yaradın</h2>
        <p className="m-0 text-[15px] leading-relaxed text-ink-soft">
          Bu cəhd hesabınıza köçürüləcək. Heç nəyi yenidən keçməli olmayacaqsınız.
        </p>
      </div>

      <ul role="list" className="m-0 flex flex-col gap-2.5 p-0">
        {unlocks.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <svg className="mt-0.5 h-5 w-5 shrink-0 text-correct" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            <span className="text-base text-ink">{item}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-2.5">
        <button type="button" onClick={() => openSignUp({ redirectTo })} className={`${BTN_PRIMARY} w-full`}>
          Pulsuz hesab yarat
        </button>
        <button type="button" onClick={() => openSignIn({ redirectTo })} className={`${BTN_SECONDARY} w-full`}>
          Hesabım var, daxil ol
        </button>
      </div>

      <p className="m-0 text-sm leading-relaxed text-ink-soft">
        Nəticəniz bu brauzerdə 30 gün saxlanılır.{' '}
        <Link href={examHref} className={TEXT_LINK}>Sınaq səhifəsinə qayıt</Link>
      </p>
    </div>
  );
}
