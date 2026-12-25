export const normalize = (s: string) =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\s·ㆍ.,()/]/g, '')
export function matches(query: string, ...values: string[]) {
  const text = normalize(values.join(' '))
  return query
    .trim()
    .split(/\s+/)
    .every((token) => text.includes(normalize(token)))
}
type Meeting = { date: string; time: string; title: string; url: string }
export function schedule(rows: Meeting[], asOf: string) {
  const ordered = rows.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const next = ordered.find((row) => row.date >= asOf)
  return {
    next,
    status: next?.date === asOf ? '오늘 회의' : next ? '다음 회의' : '일정 미정',
    recent: ordered.filter((row) => row.date < asOf).reverse(),
  }
}
export function matchMember(
  row: { name: string; district: string; dongs: string[]; party: string; committees: string[] },
  q: string,
) {
  if (normalize(q) === '지역구') return row.district !== '비례대표'
  return matches(q, row.name, row.district, ...row.dongs, row.party, ...row.committees)
}
export const aliases: Record<string, string> = {
  회의록검색: '/assembly/details',
  회의록: '/assembly/details',
  최근회의록: '/assembly/details',
  의안정보: '/assembly/bill',
  의안검색: '/assembly/bill',
  의안처리현황: '/assembly/bill',
  의원찾기: '/member/active',
  현역의원: '/member/active',
  우리동네의원: '/member/active',
  방청: '/open/tour',
  방청신청: '/open/tour',
  방청안내: '/open/tour',
  회의일정: '/news/agenda',
  의사일정: '/news/agenda',
  영상회의록: '/cast/vod',
  인터넷방송: '/cast/vod',
  입법예고: '/news/law',
  정보공개: '/info/guide',
  의회에바란다: '/open/request',
}

// Avoid slicing a surrogate pair when passing a Korean search term to an external URL.
export function cleanQuery(raw: unknown) {
  if (typeof raw !== 'string') return ''
  return Array.from(raw.trim())
    .slice(0, 100)
    .join('')
    .replace(/[\uD800-\uDFFF]/gu, '')
}

export function taskQuery(input: string) {
  const s = normalize(input).replace(/[?？]+$/, '')
  if (/^주차(관련)?(조례|의안)(처리)?(결과|현황|어떻게됐나요)?$/.test(s)) return '주차'
  if (/^(회의)?방청(신청)?(방법|어떻게하나요)$/.test(s)) return '방청'
  return s.match(/^([가-힣0-9]+동)(담당)?(구)?의원(은|이)?(누구(인가요|예요)?)?$/)?.[1] || input
}

type CouncilMember = { name: string; role: string; party: string; committees: string[] }
/** Institutional chair first, then the requested directory order; equal treatment of each member. */
export function orderMembers<T extends CouncilMember>(members: readonly T[], committee?: string): T[] {
  const priority = (m: T) => committee ? Number(m.role !== committee + ' 위원장') : Number(m.role !== '의장')
  const partyRank = (m: T) => m.party === '더불어민주당' ? 0 : m.party === '국민의힘' ? 1 : 2
  return [...members].sort((a, b) => priority(a) - priority(b) || partyRank(a) - partyRank(b) || a.name.localeCompare(b.name, 'ko'))
}
