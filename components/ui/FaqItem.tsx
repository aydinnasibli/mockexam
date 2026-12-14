'use client';

import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { cx } from './cx';

const DURATION = 260;
const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

interface Props {
  question: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  summaryClassName?: string;
}

/**
 * One FAQ row. Stays a native <details>, so the answer is in the HTML for
 * search engines and works without JavaScript; with it, opening and closing
 * animate the height instead of snapping.
 */
export default function FaqItem({ question, children, defaultOpen = false, summaryClassName }: Props) {
  const ref = useRef<HTMLDetailsElement>(null);
  const anim = useRef<Animation | null>(null);
  const [expanded, setExpanded] = useState(defaultOpen);

  function onClick(e: MouseEvent<HTMLElement>) {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setExpanded(!el.open);
      return; // let the browser toggle it
    }
    e.preventDefault();

    const summary = el.querySelector('summary')!;
    const from = el.getBoundingClientRect().height;
    const opening = !expanded;
    anim.current?.cancel();

    el.style.overflow = 'hidden';
    if (opening) el.open = true;
    const to = opening ? el.scrollHeight : summary.getBoundingClientRect().height;
    setExpanded(opening);

    const a = el.animate({ height: [`${from}px`, `${to}px`] }, { duration: DURATION, easing: EASING });
    anim.current = a;
    a.onfinish = () => {
      if (!opening) el.open = false;
      el.style.overflow = '';
      anim.current = null;
    };
    a.oncancel = () => {
      el.style.overflow = '';
    };
  }

  return (
    <details
      ref={ref}
      className="border-b border-rule"
      open={defaultOpen}
      // Keeps the chevron right when the browser opens it itself (find-in-page).
      onToggle={(e) => { if (!anim.current) setExpanded(e.currentTarget.open); }}
    >
      <summary onClick={onClick} className={cx('flex cursor-pointer list-none items-center justify-between gap-4', summaryClassName)}>
        {question}
        <svg
          className={cx('h-5 w-5 shrink-0 text-ink transition-transform duration-[260ms] ease-out', expanded && 'rotate-180')}
          viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden
        >
          <path d="M5 7.5l5 5 5-5" />
        </svg>
      </summary>
      {children}
    </details>
  );
}
