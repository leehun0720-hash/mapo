import type council from './council.json'

export type Bill = (typeof council.bills)[number]
export type Update = {
  seq: number
  bill: Bill
  at: string
  note: string
}
export type Watch = { type: 'bill' | 'word'; value: string; since: number }
export type Task = { id: string; title: string; team: string; due: string; done: boolean }
export type Activity = { at: string; action: string; title: string }
export type Receipt = { seq: number; accepted: number; expired: number; failed: number }
export const teams = ['의정팀', '의사팀', '의정홍보팀', '정책지원', '위원회', '공통']
export const states = [
  '접수',
  '심사 중',
  '미처리(보류)',
  '원안',
  '수정',
  '부결',
  '철회',
  '폐기',
  '보고완료',
]
export const isDecided = (result: string) => states.indexOf(result) >= 3
export const alertPath = '/assembly/alerts'
export const maxRules = 30
export const billKey = (bill: Bill) => new URL(bill.url).searchParams.get('key')!
export function validRule(r: Watch) {
  return (
    !!r &&
    Number.isSafeInteger(r.since) &&
    r.since >= 0 &&
    typeof r.value === 'string' &&
    (r.type === 'bill'
      ? /^(?:[a-f0-9]{64}|[a-f0-9]{80})$/.test(r.value)
      : r.type === 'word' &&
        /^[가-힣a-zA-Z0-9·\- ]{2,24}$/.test(r.value) &&
        r.value.replace(/\s/g, '').length >= 2 &&
        !/\d{6}/.test(r.value))
  )
}
export function indexedBills(base: Bill[], events: Update[]) {
  const rows = new Map<string, Bill>()
  for (const b of [...events.map((e) => e.bill), ...base]) {
    const key = billKey(b)
    if (!rows.has(key)) rows.set(key, b)
  }
  return Array.from(rows.values())
}
export const cleanWord = (keyword: string) => keyword.toLowerCase().replace(/\s/g, '')
export function follows(w: Watch, b: Bill) {
  return w.type === 'bill'
    ? w.value === billKey(b)
    : cleanWord(b.title).includes(cleanWord(w.value))
}
export function relevant(events: Update[], rules: Watch[]) {
  return events.filter((e) => rules.some((r) => e.seq > r.since && follows(r, e.bill)))
}
export function dateInKorea(iso: string) {
  return new Date(Date.parse(iso) + 9 * 3600_000).toISOString().slice(0, 16).replace('T', ' ')
}
export function validSource(url: string) {
  return /^https:\/\/council\.mapo\.seoul\.kr\/kr\/assembly\/bill\.do\?reform=view&key=(?:[a-f0-9]{64}|[a-f0-9]{80})$/.test(
    url,
  )
}
export function validEndpoint(url: string) {
  // No user-controlled origin, credentials, port, query or redirection target.
  return /^https:\/\/(?:fcm\.googleapis\.com\/fcm\/send|updates\.push\.services\.mozilla\.com\/wpush\/v[12]|web\.push\.apple\.com)\/[a-zA-Z0-9_:\-=.]{12,1800}$/.test(
    url,
  )
}
