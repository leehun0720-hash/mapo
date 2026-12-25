import { cookies } from 'next/headers'
import { theme } from '../../../themes'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Header, Footer } from '../../../Shell'
import { Utilities } from '../../../Utilities'
import { Guide } from '../../../Guide'
import { Article } from '../../../Publication'
import { published } from '../../../server/store'
import { cache } from 'react'
export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ id: string }> }
const item = cache(async (id: string) =>
  (await published()).find((e) => e.kind === 'post' && e.id === id),
)
export async function generateMetadata({ params }: Props) {
  const e = await item((await params).id)
  if (!e) return {}
  return {
    title: e.title + ' | 마포구의회 시안',
    description: e.body.slice(0, 145),
    openGraph: {
      title: e.title,
      description: e.body.slice(0, 145),
      url: '/posts/' + e.id,
      type: 'article',
      images: ['/images/main/council.webp'],
    },
    robots: { index: true, follow: true },
    alternates: { canonical: '/posts/' + e.id },
  }
}
export default async function Post({ params }: Props) {
  const e = await item((await params).id)
  if (!e) notFound()
  return (
    <div id="top" data-design={theme((await cookies()).get('mapoe_view')?.value)}>
      <Utilities youth={false} />
      <Header home={false} />
      <main id="content" className="wrap inner">
        <div className="inner-title">
          <h1>공지사항</h1>
          <span>{new Date(Date.parse(e.updated) + 32400000).toISOString().slice(0, 10)}</span>
        </div>
        <Article entry={e} />
        <Link className="secondary" href="/news/notice">
          목록 보기
        </Link>
      </main>
      <Footer />
      <Guide />
    </div>
  )
}
