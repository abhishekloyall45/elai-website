import { ImageResponse } from 'next/og';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const alt = 'ELAI — End-to-End Satellite Crop Intelligence Platform';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  const logo = readFileSync(join(process.cwd(), 'public/brand/elai-logo.png'));
  const wordmark = readFileSync(join(process.cwd(), 'public/brand/elai-wordmark.png'));
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`;
  const wordmarkSrc = `data:image/png;base64,${wordmark.toString('base64')}`;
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
          gap: 36,
          background: '#060a08',
          backgroundImage:
            'radial-gradient(ellipse 80% 55% at 50% -5%, rgba(23,163,92,0.35), rgba(6,10,8,0))',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} alt="" style={{ height: 150, width: 'auto' }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={wordmarkSrc} alt="" style={{ height: 96, width: 'auto' }} />
        </div>
        <div
          style={{
            fontSize: 40,
            color: '#9db3a6',
            fontFamily: 'sans-serif',
            letterSpacing: 2,
          }}
        >
          End-to-End Satellite Crop Intelligence
        </div>
      </div>
    ),
    size,
  );
}