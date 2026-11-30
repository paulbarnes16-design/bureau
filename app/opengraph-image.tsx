import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

export const alt = 'bureau — Compound Interest Calculator'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  const [wide, normal, icon] = await Promise.all([
    readFile(join(process.cwd(), 'fonts/og/PPMonumentWide-Bold.woff')),
    readFile(join(process.cwd(), 'fonts/og/PPMonumentNormal-Regular.woff')),
    readFile(join(process.cwd(), 'public/apple-touch-icon.png')),
  ])
  const iconSrc = `data:image/png;base64,${icon.toString('base64')}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 80,
          background: '#F7F6F5',
          color: '#000000',
          fontFamily: 'Monument Normal',
        }}
      >
        <img src={iconSrc} width={140} height={140} style={{ borderRadius: 32 }} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontFamily: 'Monument Wide', fontSize: 120, lineHeight: 1 }}>bureau</div>
          <div style={{ fontFamily: 'Monument Wide', fontSize: 48, marginTop: 32 }}>Compound Interest Calculator</div>
          <div style={{ fontSize: 34, color: '#000000', marginTop: 16 }}>
            See exactly how your savings and investments grow over time.
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Monument Wide', data: wide, weight: 700, style: 'normal' },
        { name: 'Monument Normal', data: normal, weight: 400, style: 'normal' },
      ],
    },
  )
}
