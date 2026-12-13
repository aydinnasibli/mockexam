/**
 * Motion primitives. All of the movement is CSS (globals.css, "Motion"); the
 * only script is REVEAL_BOOT (lib/shared/reveal.ts), which marks a block
 * `data-shown` the first time it scrolls into view, so each reveal plays once.
 *
 * Nothing starts hidden in the HTML: blocks are hidden only once that script
 * has run, so crawlers, visitors without JavaScript and visitors who ask for
 * reduced motion get every block as it is. The script adds data-shown before
 * hydration, hence suppressHydrationWarning on the animated elements.
 *
 * Use exactly one of these per block. Never put Reveal around content that
 * already uses FadeUp or Stagger*, or it animates twice.
 *
 * There is no page transition: navigation cuts, and the new page's own
 * reveals are its entrance.
 */
import type { CSSProperties, ReactNode } from 'react';

type BlockTag = 'section' | 'article' | 'aside' | 'div' | 'header' | 'footer';

/**
 * FadeUp: the above-the-fold entrance, a fade and a 12px rise staggered by
 * `delay` seconds. Plays from the first paint (`.hero-enter`), so the LCP
 * heading never waits for JavaScript. Below the fold, use Reveal.
 */
export function FadeUp({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={className ? `hero-enter ${className}` : 'hero-enter'}
      style={delay ? { animationDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}

/**
 * Reveal: a whole block that rises 12px once as it scrolls into view. Use it
 * for blocks with no reveals of their own.
 */
export function Reveal({
  as: Component = 'div',
  children,
  className,
  id,
}: {
  as?: BlockTag;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <Component id={id} data-animate="rise" className={className} suppressHydrationWarning>
      {children}
    </Component>
  );
}

/**
 * StaggerContainer: its direct children rise one after another once it
 * scrolls into view, the first after `delay`, the rest `stagger` seconds
 * apart. Pass the layout classes as `className`. `as="ul"`/`"ol"` renders a
 * real list (pair with `<StaggerItem as="li">`); the role is stated because
 * Safari drops list semantics once preflight strips the list style.
 */
export function StaggerContainer({
  children,
  className,
  delay = 0.05,
  stagger = 0.06,
  as: Component = 'div',
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: 'div' | 'ul' | 'ol';
}) {
  const timing = { '--stagger-delay': `${delay}s`, '--stagger': `${stagger}s` } as CSSProperties;
  return (
    <Component
      data-animate="stagger"
      role={Component === 'div' ? undefined : 'list'}
      className={className}
      style={timing}
      suppressHydrationWarning
    >
      {children}
    </Component>
  );
}

/** StaggerItem: a direct child of StaggerContainer; takes its layout classes. */
export function StaggerItem({
  children,
  className,
  as: Component = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'li';
}) {
  return <Component className={className}>{children}</Component>;
}

/**
 * FillBar: a chart bar that fills from its left edge once it scrolls into
 * view. `percent` is its width within the track; colour it with `className`.
 */
export function FillBar({
  percent,
  className = 'bg-ink',
  delay = 0,
}: {
  percent: number;
  className?: string;
  delay?: number;
}) {
  return (
    <div
      data-animate="fill"
      suppressHydrationWarning
      className={`h-full ${className}`}
      style={{ width: `${percent}%`, ...(delay ? { animationDelay: `${delay}s` } : {}) }}
    />
  );
}
