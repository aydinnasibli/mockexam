'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * A thin line under the top edge that appears only when a navigation is slow.
 *
 * Navigation itself has no transition: the page cuts, and the new page's own
 * reveals are its entrance. Most navigations land well under 400ms, and
 * feedback that fast is noise, so the line is only switched on once a click
 * has been waiting that long (a cold database, a slow connection). Then it
 * creeps toward the right until the new page arrives and simply goes away.
 *
 * It listens for clicks in the capture phase rather than wrapping `Link`, so
 * it covers every link in the app. No React state: it toggles one attribute
 * on <html>.
 */
const DELAY_MS = 400;
const ATTR = 'data-nav-slow';

let timer: ReturnType<typeof setTimeout> | undefined;

function stop() {
  clearTimeout(timer);
  timer = undefined;
  document.documentElement.removeAttribute(ATTR);
  const live = document.getElementById('nav-progress-live');
  if (live) live.textContent = '';
}

function start() {
  stop();
  timer = setTimeout(() => {
    document.documentElement.setAttribute(ATTR, '');
    const live = document.getElementById('nav-progress-live');
    if (live) live.textContent = 'Yüklənir…';
  }, DELAY_MS);
}

export default function NavProgress() {
  const pathname = usePathname();

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as HTMLElement | null)?.closest?.('a');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      start();
    }

    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', start);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', start);
      stop();
    };
  }, []);

  // The pathname changing is the navigation landing.
  useEffect(() => {
    stop();
  }, [pathname]);

  return (
    <>
      <div className="nav-progress" aria-hidden />
      {/* Announced only while a navigation is genuinely slow. */}
      <span id="nav-progress-live" role="status" aria-live="polite" className="sr-only" />
    </>
  );
}
