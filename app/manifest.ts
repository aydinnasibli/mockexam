import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Testcentre — Onlayn sınaq imtahanları',
    short_name: 'Testcentre',
    description:
      'Azərbaycanın onlayn sınaq imtahanı platforması. IELTS, TOEFL, SAT, GRE və ingilis dili səviyyə imtahanlarına real formatda hazırlaşın.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    lang: 'az',
    dir: 'ltr',
    background_color: '#fafaf6',
    theme_color: '#1a1a1a',
    categories: ['education'],
    // `sizes` must state the icon's real pixel dimensions. `any` is reserved for
    // scalable formats (SVG); declaring it on the 32×32 .ico made Chrome reject
    // the entry — "Resource size is not correct" logged on every page load.
    // The maskable icon is a separate file: Android crops adaptive icons to a
    // circle or squircle, so its mark sits inside the middle 80% safe zone.
    // The `any` icons keep a larger mark. All come from lib/shared/brand.ts.
    icons: [
      { src: '/favicon.ico', sizes: '16x16 32x32 48x48', type: 'image/x-icon' },
      { src: '/icon2.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icon', sizes: '32x32', type: 'image/png' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png' },
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon1', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
