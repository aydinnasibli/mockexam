'use client';

import { useEffect } from 'react';
import { usePostHog } from '@posthog/react';
import Link from 'next/link';
import { BTN_PRIMARY_SM, BTN_SECONDARY_SM } from '@/components/ui/type-styles';

interface Props {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: Props) {
  const posthog = usePostHog();
  useEffect(() => {
    posthog.captureException(error);
  }, [error, posthog]);

  return (
    <div className="flex flex-1 flex-col bg-surface-2 py-12 lg:py-16">
      <div className="shell">
        <div className="flex max-w-xl flex-col items-start gap-3 rounded-lg border border-rule bg-surface p-6 sm:p-8">
          <span className="text-[13px] font-semibold text-error">Xəta</span>
          <h2 className="m-0 text-2xl font-bold text-ink">Xəta baş verdi</h2>
          <p className="m-0 text-base text-ink-soft">Səhifə yüklənərkən problem yarandı.</p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button type="button" onClick={reset} className={BTN_PRIMARY_SM}>Yenidən cəhd et</button>
            <Link href="/dashboard" className={BTN_SECONDARY_SM}>Panelə qayıt</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
