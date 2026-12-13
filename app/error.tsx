'use client';

import { useEffect } from 'react';
import { usePostHog } from '@posthog/react';
import Link from 'next/link';
import { BTN_PRIMARY_SM, BTN_SECONDARY_SM } from '@/components/ui/type-styles';

interface Props {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * The application-wide error boundary, on the same tokens as every other
 * surface. It had been left on the pre-token palette (`bg-[#f0f2f5]`,
 * `red-100`, `font-headline`, `editorial-gradient`) long after the rest of the
 * product moved.
 */
export default function GlobalError({ error, reset }: Props) {
  const posthog = usePostHog();
  useEffect(() => {
    posthog.captureException(error);
  }, [error, posthog]);

  return (
    <main className="flex min-h-dvh items-center bg-bg">
      <div className="hero-enter shell flex flex-col items-start gap-4 py-20">
        <span className="font-mono text-[15px] font-semibold text-error">Xəta</span>
        <h1 className="m-0 text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.1] font-bold tracking-[-0.022em] text-ink">Xəta baş verdi</h1>
        <p className="m-0 max-w-[60ch] text-lg text-ink-soft">
          Gözlənilməz bir problem yarandı. Zəhmət olmasa yenidən cəhd edin.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button type="button" onClick={reset} className={BTN_PRIMARY_SM}>Yenidən cəhd et</button>
          <Link href="/" className={BTN_SECONDARY_SM}>Ana səhifə</Link>
        </div>
      </div>
    </main>
  );
}
