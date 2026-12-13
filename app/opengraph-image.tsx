import { ImageResponse } from 'next/og';
import { BRAND_BONE, LOGO_PATH, LOGO_VIEWBOX, logoWidth } from '@/lib/shared/brand';

export const alt = 'Testcentre — Azərbaycanın onlayn sınaq imtahanı platforması';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#1a1a1a',
          gap: 32,
        }}
      >
        <svg viewBox={LOGO_VIEWBOX} width={logoWidth(96)} height={96}>
          <path fillRule="evenodd" d={LOGO_PATH} fill={BRAND_BONE} />
        </svg>
        <div
          style={{
            display: 'flex',
            fontSize: 64,
            fontWeight: 600,
            color: '#fafaf6',
            letterSpacing: '-0.03em',
          }}
        >
          Testcentre
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 24,
            color: '#a0a09a',
            maxWidth: 700,
            textAlign: 'center',
          }}
        >
          Azərbaycanın onlayn sınaq imtahanı platforması
        </div>
      </div>
    ),
    { ...size }
  );
}
