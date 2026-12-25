import sources from './sources.json'

export const base = 'https://mapoe-v2.vercel.app'
export const siteName = '마포구의회 개편 시안'
export const publicPages = new Set(
  Object.keys(sources).filter(
    (p) =>
      !p.includes('?') &&
      ![
        '/guide/privacy',
        '/open/search',
        '/assembly/session',
        '/assembly/committee',
        '/assembly/year',
        '/info/bbs-operations',
        '/info/operations4',
        '/info/audit-followup',
        '/info/activities1',
        '/info/activities4',
        '/info/activities5',
      ].includes(p),
  ),
)
for (const p of ['/youth', '/info/operations', '/info/activities', '/info/samu']) publicPages.add(p)
export const summary: Record<string, string> = {
  '/': '마포구의회 공개 자료를 활용한 개편 시안입니다. 의안 처리 결과와 회의록, 동별 의원을 찾아보고 공식 누리집에서 최신 일정과 신청 방법을 확인하세요.',
  '/youth':
    '어린이와 청소년이 마포구의회의 역할, 조례와 회의 절차를 배우고 의회 체험활동과 견학 사진을 확인할 수 있습니다.',
  '/assembly/bill':
    '제10대 마포구의회 의안과 역대 주차 관련 의안을 검색하고 의안번호, 소관위원회, 처리일과 결과를 확인하세요.',
  '/assembly/details':
    '회의 이름이나 회차, 날짜로 수록된 회의록을 찾고 공식 회의록 원문과 상세 검색을 이용하세요.',
  '/member/active':
    '마포구 행정동과 선거구, 의원 이름, 위원회, 정당으로 구의원을 찾고 비례대표와 의원별 누리집을 확인하세요.',
  '/open/tour':
    '공식 방청 접수 전 회의일과 공개 여부를 확인하고 전일 온라인 신청과 당일 방문 방법을 살펴보세요.',
  '/news/law':
    '마포구의회 입법예고의 조례명과 의견 제출 기한을 확인하고 공고문 및 첨부파일을 열람하세요.',
  '/news/agenda':
    '마포구의회 회의 날짜별로 회의록을 확인하고 연간 회기일정, 회기별 계획과 방청 안내로 이동하세요.',
  '/info/guide':
    '마포구의회 계약정보와 업무추진비, 결재문서, 공무국외출장, 행정사무감사 자료를 찾아보세요.',
}
