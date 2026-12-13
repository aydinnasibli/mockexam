import type { ReactNode } from 'react';
import { FadeUp } from '@/components/ui/motion';
import { CARD, LABEL } from '@/components/ui/type-styles';

/*
 * The kabinet's building blocks, in the public design's vocabulary: a bone
 * header band with a hairline under it, then the page's cards on the
 * surface-2 band, the same rhythm as the homepage's alternating sections.
 */

/** Dashboard page title. Smaller than a public H1: this is a tool, not a pitch. */
export const DASH_H1 =
  'm-0 text-balance text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] font-bold tracking-[-0.02em] text-ink';

/** Heading inside a card's header row. */
export const PANEL_TITLE = 'm-0 text-[17px] leading-snug font-semibold text-ink';

/** A big figure: score, count, days. */
export const FIGURE = 'font-mono text-[28px] leading-[34px] font-semibold tabular-nums text-primary';

/** The header band: an optional small label, the title, a line under it, an action. */
export function DashHeader({
  label,
  title,
  sub,
  action,
  children,
}: {
  label?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-rule">
      <FadeUp className="shell flex flex-col gap-4 py-8 lg:py-10">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div className="flex min-w-0 flex-col gap-2">
            {label && <span className={LABEL}>{label}</span>}
            <h1 className={DASH_H1}>{title}</h1>
            {sub && <p className="m-0 max-w-[65ch] text-base text-ink-soft">{sub}</p>}
          </div>
          {action}
        </div>
        {children}
      </FadeUp>
    </header>
  );
}

/** The band the cards stand on. */
export function DashBody({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className="flex-1 bg-surface-2 py-8 lg:py-10">
      <div className={`shell ${className}`}>{children}</div>
    </div>
  );
}

/** A white card with an optional header row (title on the left, action on the right). */
export function Panel({
  title,
  action,
  children,
  className = '',
  as: Tag = 'section',
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  as?: 'section' | 'div' | 'aside';
}) {
  return (
    <Tag className={`${CARD} min-w-0 overflow-hidden ${className}`}>
      {title && (
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-rule px-5 py-3 sm:px-6">
          <h2 className={PANEL_TITLE}>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </Tag>
  );
}

/** Text link in a panel header ("Hamısı", "Nəticələr"). */
export const PANEL_LINK =
  'inline-flex min-h-11 items-center text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4 transition-colors duration-150 hover:decoration-ink';

/** A score badge, toned by percentage: the homepage's correct/error washes. */
export function ScoreBadge({ score, children }: { score: number; children: ReactNode }) {
  const tone =
    score >= 80 ? 'bg-correct-soft text-correct'
    : score >= 60 ? 'bg-accent-soft text-accent-deep'
    : 'bg-error-soft text-error';
  return (
    <span className={`inline-flex shrink-0 rounded-sm px-2 py-1 font-mono text-[13px] font-semibold tabular-nums ${tone}`}>
      {children}
    </span>
  );
}

/** Empty state inside a panel. */
export function Empty({ title, body, action }: { title: string; body: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 p-6 sm:p-8">
      <p className="m-0 text-xl font-semibold text-ink">{title}</p>
      <p className="m-0 max-w-[48ch] text-base text-ink-soft">{body}</p>
      {action}
    </div>
  );
}
