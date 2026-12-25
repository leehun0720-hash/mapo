import './v2.css'
import { headers } from 'next/headers'
import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { paletteFrom, motionFrom } from '../themes'
import { Preferences } from '../Appearance'
import 'pretendard/dist/web/variable/pretendardvariable.css'
import './style.css'
import './interactive.css'
import './manage.css'
import './design.css'
import './appearance.css'
import './motion.css'
import './office.css'
import './revision.css'
import { base, siteName, summary } from '../site'

export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: siteName,
  description: summary['/'],
  robots: { index: false, follow: false },
  icons: { icon: '/images/common/ico_council.png' },
}
export default async function Layout({ children }: { children: React.ReactNode }) {
  const prefs = await cookies()
  return (
    <html lang={(await headers()).get('x-mapoe-lang') || 'ko'}>
      <body>
        <Preferences
          initialColor={paletteFrom(prefs.get('mapoe_palette')?.value)}
          initialMotion={motionFrom(prefs.get('mapoe_motion')?.value)}
        >
          {children}
        </Preferences>
      </body>
    </html>
  )
}
