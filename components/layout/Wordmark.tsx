import { LOGO_PATH, LOGO_VIEWBOX, logoWidth } from '@/lib/shared/brand';

/** The "tc" mark and "Testcentre" lockup the header, footer and kabinet share. */
export default function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2 text-ink">
      <svg viewBox={LOGO_VIEWBOX} width={logoWidth(size)} height={size} fill="currentColor" aria-hidden className="shrink-0">
        <path fillRule="evenodd" d={LOGO_PATH} />
      </svg>
      <span className="font-display text-xl leading-none font-medium tracking-tight">
        Test<span className="font-light text-ink/65">centre</span>
      </span>
    </span>
  );
}
