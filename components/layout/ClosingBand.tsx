import type { ReactNode } from 'react';
import { Reveal } from '@/components/ui/motion';

/**
 * The navy band that closes a public page, the same object as the homepage's
 * closing call to action. `action` is the button (BTN_ON_NAVY).
 */
export default function ClosingBand({
  title,
  body,
  action,
}: {
  title: ReactNode;
  body?: ReactNode;
  action: ReactNode;
}) {
  return (
    <section className="bg-primary py-16 text-on-primary lg:py-20">
      <Reveal className="shell flex flex-wrap items-center justify-between gap-8">
        <div className="flex max-w-xl flex-col gap-2">
          <h2 className="m-0 text-balance text-[clamp(1.625rem,2.6vw,2.25rem)] leading-[1.22] font-bold tracking-[-0.015em] text-on-primary">
            {title}
          </h2>
          {body && <p className="m-0 text-lg text-primary-soft">{body}</p>}
        </div>
        {action}
      </Reveal>
    </section>
  );
}
