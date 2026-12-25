import { DesignPreview } from '../../Design'
import { theme } from '../../themes'
import { published } from '../../server/store'
export const metadata = { title: '마포구의회 디자인 선택', robots: { index: false, follow: false } }
export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ style?: string }>
}) {
  const selected = theme((await searchParams).style)
  const posts = (await published()).filter((e) => e.kind === 'post')
  return <DesignPreview initial={selected} posts={posts} />
}
