import { Admin } from './Admin'
export const dynamic = 'force-dynamic'
export const metadata = {
  title: '통합 업무 대시보드 | 마포구의회 시안 2',
  robots: { index: false, follow: false },
}
export default function Page() {
  return <Admin />
}
