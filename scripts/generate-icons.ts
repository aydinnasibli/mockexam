/*
 * Regenerates every static logo and icon file from `lib/shared/brand.ts`.
 * Run after changing the mark:  npx tsx scripts/generate-icons.ts
 *
 * Writes:
 *   app/favicon.ico            16, 32 and 48 px in one file (Windows, old browsers)
 *   app/icon2.svg              scalable favicon (Chrome, Firefox, Edge)
 *   public/logo.svg            ink mark for <Image> on light surfaces
 *   public/icons/icon-192.png  manifest, Android home screen
 *   public/icons/maskable-512.png  manifest, Android adaptive icon (safe zone)
 *   public/email/logo-mark.png bone mark for the email header, 3x
 *
 * The 32px PNG, the 512px PNG and the apple-touch-icon are rendered by
 * `app/icon.tsx`, `app/icon1.tsx` and `app/apple-icon.tsx` from the same path.
 */
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { BRAND_BONE, BRAND_INK, markSvg, tileSvg } from '../lib/shared/brand';

/** Rasterise at high density, then downsample to exactly `size` px. */
const png = (svg: string, size: number) =>
  sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** Pack PNG images into one .ico (PNG-in-ICO, supported since Windows Vista). */
function ico(images: Array<{ size: number; data: Buffer }>): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const dir = Buffer.alloc(16 * images.length);
  let offset = 6 + dir.length;
  images.forEach(({ size, data }, i) => {
    const o = i * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, o);
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1);
    dir.writeUInt8(0, o + 2);
    dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(data.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += data.length;
  });
  return Buffer.concat([header, dir, ...images.map(i => i.data)]);
}

async function main() {
  // Small favicons draw the mark larger so the t and c stay apart at 16px.
  const icoImages = await Promise.all(
    ([[16, 0.74], [32, 0.68], [48, 0.64]] as const).map(async ([size, scale]) => ({
      size,
      data: await png(tileSvg(size, { radius: size * 0.22, scale }), size),
    })),
  );
  writeFileSync('app/favicon.ico', ico(icoImages));

  writeFileSync('app/icon2.svg', tileSvg(64, { radius: 14, scale: 0.64 }) + '\n');
  writeFileSync('public/logo.svg', markSvg(BRAND_INK) + '\n');
  writeFileSync('public/icons/icon-192.png', await png(tileSvg(192, { radius: 42 }), 192));
  writeFileSync('public/icons/maskable-512.png', await png(tileSvg(512, { scale: 0.46 }), 512));

  // Email header slot is 26×29 CSS px; 3x for retina.
  const mark = sharp(Buffer.from(markSvg(BRAND_BONE)), { density: 600 }).resize(78, 87, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
  writeFileSync('public/email/logo-mark.png', await mark.png({ compressionLevel: 9 }).toBuffer());
}

main();
