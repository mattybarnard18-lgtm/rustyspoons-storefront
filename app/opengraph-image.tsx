import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const alt = 'RR1 RustySpoons Remastered – Rust Console Edition store';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), 'public', 'Fiery Rusted RR Crown Emblem.png'));
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          padding: '0 80px',
          background: 'radial-gradient(circle at 78% 40%, #3a1a0e 0%, #140b08 45%, #0a0a0c 80%)',
          color: '#f4f4f5',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            {['PlayStation', 'Xbox', 'Rust Console Edition'].map((label) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  padding: '8px 18px',
                  borderRadius: 999,
                  border: '1px solid #2a2a32',
                  color: '#a6a6b0',
                  fontSize: 22,
                }}
              >
                {label}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: 40, fontSize: 92, fontWeight: 800, lineHeight: 0.95, letterSpacing: -2 }}>
            <span>RUSTYSPOONS</span>
            <span style={{ color: '#ff6a3d' }}>REMASTERED</span>
          </div>
          <div style={{ display: 'flex', marginTop: 32, fontSize: 30, color: '#a6a6b0' }}>
            Kits, ranks &amp; prize spins for the RR1 server
          </div>
          <div style={{ display: 'flex', marginTop: 40, fontSize: 26, color: '#ff6a3d', fontWeight: 700 }}>
            rustyspoons-store.uk
          </div>
        </div>
        <img src={logoSrc} width={380} height={380} alt="" style={{ borderRadius: 48 }} />
      </div>
    ),
    size
  );
}
