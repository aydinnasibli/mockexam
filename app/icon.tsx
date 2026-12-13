import { ImageResponse } from 'next/og';
import { BRAND_BONE, LOGO_PATH, LOGO_VIEWBOX, logoWidth } from '@/lib/shared/brand';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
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
          borderRadius: 6,
        }}
      >
        <svg viewBox={LOGO_VIEWBOX} width={logoWidth(22)} height={22}>
          <path fillRule="evenodd" d={LOGO_PATH} fill={BRAND_BONE} />
        </svg>
      </div>
    ),
    { ...size }
  );
}
