import { ImageResponse } from 'next/og';
import { BRAND_BONE, LOGO_PATH, LOGO_VIEWBOX, logoWidth } from '@/lib/shared/brand';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/**
 * Full-bleed on purpose: iOS rounds the corners itself, and paints any
 * transparent corner black.
 */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#1a1a1a',
        }}
      >
        <svg viewBox={LOGO_VIEWBOX} width={logoWidth(110)} height={110}>
          <path fillRule="evenodd" d={LOGO_PATH} fill={BRAND_BONE} />
        </svg>
      </div>
    ),
    { ...size }
  );
}
