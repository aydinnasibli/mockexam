/*
 * The public design (homepage, Stitch): Archivo headings, Source Sans body,
 * 13px semibold labels, white cards with a hairline rule. Every public page
 * composes these, so a heading on /about and on / are the same object.
 */

/** Page title: one per page. */
export const H1 = 'm-0 text-balance text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.1] font-bold tracking-[-0.022em] text-ink';

/** Section heading. */
export const H2 = 'm-0 text-balance text-[clamp(1.625rem,2.6vw,2.25rem)] leading-[1.22] font-bold tracking-[-0.015em] text-ink';

/** Card or list-item heading. */
export const H3 = 'm-0 text-[17px] leading-snug font-semibold text-ink';

/** The paragraph under a page title. */
export const LEDE = 'm-0 max-w-[60ch] text-pretty text-lg leading-[1.55] text-ink-soft';

/** Small label above a value or field. */
export const LABEL = 'text-[13px] font-semibold text-ink-soft';

/** The white card. */
export const CARD = 'rounded-lg border border-rule bg-surface';

/** A section band: hairline under it, vertical rhythm of the homepage. */
export const SECTION = 'border-b border-rule py-16 lg:py-20';

/** Buttons and button-like links of the public design. */
export const BTN_PRIMARY =
  'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-btn bg-primary px-8 text-[15px] font-semibold text-on-primary transition-colors duration-150 hover:bg-primary-hover';
export const BTN_SECONDARY =
  'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-btn border border-ink-mute bg-surface px-8 text-[15px] font-semibold text-ink transition-colors duration-150 hover:bg-surface-2';
/** On the navy closing band. */
export const BTN_ON_NAVY =
  'inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-btn bg-bg px-8 text-[15px] font-semibold text-ink transition-colors duration-150 hover:bg-surface-2';

/** An inline text link in running copy. */
export const TEXT_LINK =
  'font-semibold text-ink underline decoration-ink/30 decoration-1 underline-offset-4 transition-colors duration-150 hover:decoration-ink';

/** Compact buttons for rows and panels: 44px, still a full tap target. */
export const BTN_PRIMARY_SM =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-btn bg-primary px-5 text-[15px] font-semibold text-on-primary transition-colors duration-150 hover:bg-primary-hover';
export const BTN_SECONDARY_SM =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-btn border border-ink-mute bg-surface px-5 text-[15px] font-semibold text-ink transition-colors duration-150 hover:bg-surface-2';
