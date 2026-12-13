/*
 * The Testcentre mark: a heavy t laid over a heavy c, the area they share
 * knocked out. One path, drawn with the even-odd rule, so the overlap cuts
 * itself out with no mask or clip path: that keeps it renderable everywhere
 * the mark goes (inline SVG, `next/og` icons, favicons, email PNGs).
 *
 * Every icon and logo file is generated from these constants:
 * `scripts/generate-icons.ts` writes the static ones, and the `app/*icon*.tsx`
 * and opengraph routes import them directly.
 */
export const LOGO_PATH =
  'M43.12 42.71A19 19 0 1 1 43.12 17.29L34.95 24.65A8 8 0 1 0 34.95 35.35Z' +
  'M7 0H16V14H27V23H16V49H7V23H0V14H7Z';

export const LOGO_WIDTH = 44;
export const LOGO_HEIGHT = 49;
export const LOGO_VIEWBOX = `0 0 ${LOGO_WIDTH} ${LOGO_HEIGHT}`;

export const BRAND_INK = '#1a1a1a';
export const BRAND_BONE = '#fafaf6';

/** Width for a mark drawn `height` tall, keeping its proportions. */
export function logoWidth(height: number): number {
  return Math.round((height * LOGO_WIDTH) / LOGO_HEIGHT * 100) / 100;
}

/**
 * The mark on an ink square, as standalone SVG markup.
 *
 * `scale` is the mark's height as a share of the tile: small favicons need a
 * bigger mark to stay legible, and a maskable icon needs a smaller one so the
 * mark survives Android's circular crop (safe zone: the middle 80%).
 */
export function tileSvg(size: number, opts: { radius?: number; scale?: number } = {}): string {
  const { radius = 0, scale = 0.62 } = opts;
  const h = size * scale;
  const w = (h * LOGO_WIDTH) / LOGO_HEIGHT;
  const x = (size - w) / 2;
  const y = (size - h) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    `<rect width="${size}" height="${size}" rx="${radius}" fill="${BRAND_INK}"/>` +
    `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${LOGO_VIEWBOX}">` +
    `<path fill-rule="evenodd" fill="${BRAND_BONE}" d="${LOGO_PATH}"/></svg></svg>`;
}

/** The bare mark in one colour, as standalone SVG markup. */
export function markSvg(fill: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO_VIEWBOX}" width="${LOGO_WIDTH}" height="${LOGO_HEIGHT}">` +
    `<path fill-rule="evenodd" fill="${fill}" d="${LOGO_PATH}"/></svg>`;
}
