// Public office numbers only. Keep the checks and staff-facing guidance in sync.
export const verified = '2026.12.25'
const root = 'https://council.mapo.seoul.kr/kr'
const phone = root + '/intro/cmsPhone.do'
const visit = root + '/open/cmsWatch.do'
const location = root + '/intro/cmsLocation.do'
export const topics = [
  {
    id: 'today',
    group: '방청·방문',
    title: '오늘 회의를 방청하려면',
    tags: [
      '당일방청',
      '오늘방청',
      '방청당일',
      '방청신청',
      '방청방법',
      '회의방청',
      '방청안내',
      '방청',
    ],
    body: '개인은 회의 당일 현장에서 신청합니다. 방문 전 공개 회의인지 확인하고 신분증을 지참하세요. 사무국에서 방청권을 받은 뒤 입장합니다.',
    tel: '6100',
    label: '공식 회의 일정',
    url: root + '/news/bbsAgenda.do',
    source: visit,
  },
  {
    id: 'advance',
    group: '방청·방문',
    title: '내일 회의 또는 단체 방청',
    tags: ['단체방청', '방청단체', '내일방청', '전날방청', '온라인방청', '방청예약', '사전방청'],
    body: '회의 전날 개인은 전화·온라인으로, 단체는 공문·전화·온라인으로 신청합니다. 공개 여부를 먼저 확인하세요. 접수 확인은 공식 게시판이나 사무국에서 할 수 있습니다.',
    tel: '6100',
    label: '공식 방청 신청·확인',
    url: root + '/open/bbsTour.do',
    source: visit,
  },
  {
    id: 'route',
    group: '방청·방문',
    title: '의회 찾아가는 길',
    tags: [
      '오시는길',
      '찾아오는길',
      '찾아가는길',
      '마포구청역',
      '지하철',
      '버스',
      '의회주소',
      '교통편',
      '몇번출구',
      '위치',
    ],
    body: '지하철 6호선 마포구청역 1번 출구에서 약 200m입니다. 구청 앞 정류장은 271·7011번을 이용하세요. 주소는 서울특별시 마포구 월드컵로 212(성산동)입니다.',
    tel: '6100',
    label: '청사·교통 안내',
    url: '/intro/location',
    source: location,
  },
  {
    id: 'parking',
    group: '신고·건의',
    title: '불법 주정차를 신고하려면',
    tags: ['불법주차', '불법주정차', '주차신고', '주정차신고', '안전신문고', '생활불편신고'],
    body: '현장 신고는 안전신문고에서 불법 주정차 항목을 확인하세요. 신고 가능 구역과 사진 촬영 간격은 유형마다 다릅니다. 차량번호와 사진은 신고 창구에만 제출하세요.',
    tel: '',
    label: '안전신문고 열기',
    url: 'https://www.safetyreport.go.kr/',
    source: 'https://www.safetyreport.go.kr/',
  },
  {
    id: 'voice',
    group: '신고·건의',
    title: '의회에 정책을 제안하려면',
    tags: ['건의', '민원', '의회에바란다', '정책제안', '의견보내기', '의견제출'],
    body: '지역 문제와 개선을 원하는 내용을 정리해 공식 게시판에 올려 주세요. 공개 글에 전화번호나 상세 주소를 적지 마세요. 조례안에 대한 의견은 해당 입법예고의 제출처와 기한을 따르세요.',
    tel: '6185',
    label: '의회에 바란다',
    url: '/open/request',
    source: phone,
  },
  {
    id: 'petition',
    group: '신고·건의',
    title: '청원과 진정 준비하기',
    tags: ['진정', '청원', '청원서', '진정서'],
    body: '청원은 취지와 이유, 성명과 주소를 적고 서명날인한 청원서에 지방의원 1인이 서명날인한 소개서를 붙여 방문 제출합니다. 진정의 구비서류와 접수처는 공식 안내를 확인하세요.',
    tel: '6100',
    label: '청원·진정 절차',
    url: '/open/petition',
    source: root + '/open/cmsPetition.do',
  },
  {
    id: 'ordinance',
    group: '의정·자료',
    title: '주민조례청구 문의',
    tags: ['주민조례', '조례청구', '주민발안', '주민직접'],
    body: '주민이 직접 조례의 제정·개정·폐지를 청구하는 절차입니다. 청구 자격과 서명 요건, 제출 서류는 의회사무국에 먼저 확인하세요.',
    tel: '6185',
    label: '주민e직접',
    url: 'https://juminegov.go.kr/',
    source: phone,
  },
  {
    id: 'minutes',
    group: '의정·자료',
    title: '회의록 원문과 담당자',
    tags: ['회의록담당', '회의록전화', '회의록문의', '속기록', '회의록원문'],
    body: '회의 날짜나 회차로 검색하세요. 임시 회의록은 확정 과정에서 바뀔 수 있습니다. 원문 확인이 어려우면 회의 이름과 날짜를 알려 주세요.',
    tel: '6182',
    label: '회의록 찾기',
    url: '/assembly/details',
    source: phone,
  },
  {
    id: 'info',
    group: '의정·자료',
    title: '정보공개 담당자',
    tags: ['정보공개문의', '정보공개청구', '정보공개전화', '정보공개담당', '정보공개연락'],
    body: '업무추진비·계약정보·감사 결과는 공개 목록을 먼저 확인하세요. 찾는 자료가 없다면 자료명과 기간을 정리해 정보공개 담당자에게 문의하세요.',
    tel: '6163',
    label: '공개 자료 찾기',
    url: '/info/guide',
    source: phone,
  },
  {
    id: 'members',
    group: '의정·자료',
    title: '의원사무실 연락처',
    tags: ['의원사무실', '의원연락처', '의원전화', '의원문의'],
    body: '의원 이름을 모르면 동 이름으로 지역구 의원을 확인하세요. 의원사무실 공용 번호로 연락해 해당 의원과의 상담 방법을 문의할 수 있습니다.',
    tel: '6060',
    label: '의원 찾기',
    url: '/member/active',
    source: phone,
  },
  {
    id: 'web',
    group: '의정·자료',
    title: '공식 홈페이지 이용 문의',
    tags: ['홈페이지오류', '홈페이지문의', '홈페이지담당', '홈페이지관리'],
    body: '마포구의회 공식 누리집에서 이용에 문제가 생기면 페이지 이름과 오류가 발생한 시각, 사용 기기를 알려 주세요. 비밀번호나 인증번호는 보내지 마세요.',
    tel: '6173',
    label: '공식 누리집',
    url: root + '/main.do',
    source: phone,
  },
]
export type Topic = (typeof topics)[number]
export const helpUrl = (id: string) => '/open/help?q=' + id
export function findHelp(query: string) {
  const q = query.replace(/[\s·?？.,-]/g, '')
  if (q.length < 2) return []
  if (/^(전화번호|연락처|담당자|담당업무|전화번호안내)$/.test(q)) return topics.filter((t) => t.tel)
  if (/방청/.test(q) && /단체|사전|전날|내일|온라인|예약/.test(q))
    return topics.filter((t) => t.id === 'advance')
  if (/^(회의)?방청(신청|방법|안내|신청방법)?$/.test(q))
    return topics.filter((t) => t.source === visit)
  const ranked = topics
    .map((t) => ({
      t,
      score: Math.max(
        ...t.tags.map((k) => (q.includes(k) ? k.length : 0)),
        t.title.replaceAll(' ', '').includes(q) ? q.length : 0,
      ),
    }))
    .filter((r) => r.score)
    .sort((a, b) => b.score - a.score)
  return ranked.filter(({ score }) => score === ranked[0].score).map((r) => r.t)
}
