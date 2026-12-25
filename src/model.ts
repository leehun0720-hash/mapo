import data from './council.json'
import { schedule } from './logic'
export { data }
export const deployed = 'https://mapo-council-b.vercel.app'
export const official = 'https://council.mapo.seoul.kr/kr'
export const calendar = schedule(data.meetings, data.asOf)
export const areas = Array.from(new Set(data.members.map((m) => m.district))).sort((a, b) =>
  a === '비례대표' ? 1 : b === '비례대표' ? -1 : a.localeCompare(b, 'ko'),
)
export const district = (d: string) => data.members.find((m) => m.district === d)?.dongs || []
export const videoLinks: Record<string, string> = {
  본회의: official + '/cast/vod.do',
  구정질문: official + '/cast/vodQna.do',
  '5분자유발언': official + '/cast/vodFive.do',
}
export const gallery = [
  '2026년 보육인의 밤',
  '바르게살기운동 마포구협의회 유공회원 표창 및 평가보고대회',
  '2026 마포구새마을지도자대회',
]
export const menus: { name: string; items: [string, string][] }[] = [
  {
    name: '의회소개',
    items: [
      ['의장실', '/chairman/greeting'],
      ['의회연혁', '/intro/history'],
      ['의회구성·위원회', '/intro/org'],
      ['의회기능', '/intro/function'],
      ['의회사무국', '/intro/phone'],
      ['청사안내·오시는길', '/intro/location'],
    ],
  },
  {
    name: '의원',
    items: [
      ['의원 찾기', '/member/active'],
      ['역대 의장단', '/member/chairman-list'],
      ['역대 의원', '/member/past'],
      ['의원윤리강령', '/member/ethics'],
      ['의원연구단체', '/activity/research'],
    ],
  },
  {
    name: '의안·회의록',
    items: [
      ['의안 검색', '/assembly/bill'],
      ['의안 개요·통계', '/assembly/bill-stat'],
      ['회의록 검색', '/assembly/details'],
      ['구정질문·5분자유발언', '/assembly/qna'],
      ['영상회의록', '/cast/vod'],
      ['관심 의안 알림', '/assembly/alerts'],
    ],
  },
  {
    name: '의회소식',
    items: [
      ['공지사항', '/news/notice'],
      ['집회공고', '/news/assembly'],
      ['입법예고', '/news/law'],
      ['의사일정', '/news/agenda'],
      ['의회보도', '/activity/press'],
      ['의정갤러리', '/activity/gallery'],
      ['의정소식지', '/activity/magazine'],
      ['홍보동영상', '/news/pr-vod'],
    ],
  },
  {
    name: '참여마당',
    items: [
      ['구민 이용 안내', '/open/help'],
      ['의회에 바란다', '/open/request'],
      ['방청 안내·신청', '/open/tour'],
      ['청원·진정 안내', '/open/petition'],
      ['의회용어사전', '/open/term'],
      ['자치법규', 'https://www.law.go.kr/ordinSc.do?query=%EB%A7%88%ED%8F%AC%EA%B5%AC'],
      ['자료실', '/open/dataroom'],
    ],
  },
  {
    name: '정보공개',
    items: [
      ['정보공개안내', '/info/guide'],
      ['의회운영', '/info/operations'],
      ['의원활동', '/info/activities'],
      ['의회사무', '/info/samu'],
    ],
  },
]
export const disclosures = [
  ['계약정보', 'contact', 'bbsContact', '의회운영'],
  ['업무추진비', 'cost', 'bbsCost', '의회운영'],
  ['결재문서', 'permission', 'cmsPermission', '의회사무'],
  ['공무국외출장', 'foreign', 'bbsForeign', '의회운영'],
  ['행정사무감사', 'inspection', 'bbsInpection', '의원활동'],
].map(([name, slug, source, group]) => ({
  name,
  slug,
  group,
  path: '/info/' + slug,
  from: '/news/' + slug,
  source: official + '/news/' + source + '.do',
}))
export const infoGroups: Record<string, [string, string][]> = {
  의회운영: [
    ['의회회기', '/news/agenda'],
    ['의정비심의위원회', '/info/bbs-operations'],
    ['의원겸직현황', '/info/operations1'],
    ['의원정책연구현황', '/activity/research'],
    ['행사개최현황', '/info/operations4'],
  ],
  의원활동: [
    ['회의록', '/assembly/details'],
    ['행정사무감사 조치결과', '/info/audit-followup'],
    ['행정사무조사', '/info/activities1'],
    ['구정질문', '/assembly/qna'],
    ['의안 처리현황', '/assembly/bill'],
    ['안건 검토·심사보고서', official + '/assembly/session.do'],
    ['의원별 회의 출석률', '/info/activities2'],
    ['교섭단체 운영현황', '/info/activities4'],
    ['정책지원관 운영현황', '/info/activities5'],
  ],
  의회사무: [
    ['의원 입법지원', '/news/law'],
    ['예결산 분석지원', '/info/budget'],
    ['의회 민원', '/open/request'],
    ['의회 발간물', '/activity/magazine'],
  ],
}
export const titles: Record<string, string> = Object.fromEntries([
  ...menus.flatMap((x) => x.items.map(([n, p]) => [p, n])),
  ...disclosures.map((d) => [d.path, d.name]),
  ['/news/year', '연간 회기일정'],
  ['/open/search', '통합검색'],
  ['/youth', '마포구의회 청소년의회'],
  ['/assembly/five', '5분자유발언'],
  ['/cast/vod-five', '5분자유발언 영상'],
  ['/cast/vod-qna', '구정질문 영상'],
  ['/info/audit-followup', '행정사무감사 조치결과'],
  ['/info/budget', '예결산 분석지원'],
  ['/info/bbs-operations', '의정비심의위원회'],
  ['/guide/sitemap', '전체메뉴'],
])
export const getTitle = (p: string) =>
  titles[p] || data.menu.find((i) => i.href === p)?.title || '마포구의회'
export const videos = data.minutes
  .filter((r) => r.title.endsWith('본회의') && data.videoDates.includes(r.date))
  .slice(0, 3)
export const newsTabs = ['공지사항', '입법예고', '집회공고', '의회보도']
export const newsPaths = ['/news/notice', '/news/law', '/news/assembly', '/activity/press']
export function newsRows(index: number) {
  if (index === 1)
    return data.laws.map((l) => ({
      title: l.names[0] + (l.names.length > 1 ? ' 외 ' + (l.names.length - 1) + '건' : ''),
      date: l.date,
      url: l.url,
    }))
  const rows =
    index === 3 ? data.press : data.posts.filter((r) => r.meta.startsWith(newsTabs[index]))
  return rows.map((r) => ({
    title: r.title,
    date: r.meta.split(' · ').at(-1)!,
    url: articleUrl(r),
  }))
}

export function articleUrl(row: { href: string; url?: string }) {
  return row.url || row.href
}
