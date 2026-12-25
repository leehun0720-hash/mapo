import { test } from 'node:test'
import assert from 'node:assert/strict'
import { schedule, matchMember, aliases, normalize, matches } from '../src/logic.ts'
import data from '../src/council.json' with { type: 'json' }

test('주차 의안의 제목, 번호, 처리일과 결과', () => {
  const bill = data.bills.find((b) => matches('주차', b.title))
  assert.equal(bill.title, '서울특별시 마포구 청사부설주차장 관리 조례 일부개정조례안')
  assert.deepEqual([bill.billNo, bill.decidedAt, bill.result], ['26-93', '2026.09.22', '원안'])
})
test('상암동 검색과 아선거구 선택 결과가 일치하고 비례대표는 별도로 노출', () => {
  const a = data.members.filter((m) => matchMember(m, '상암동'))
  assert.equal(a.length, 3)
  assert.deepEqual(
    a,
    data.members.filter((m) => m.district === '아선거구'),
  )
  assert.equal(data.members.filter((m) => m.district === '비례대표').length, 2)
})
test('오늘, 다음 회의, 미정의 순서로 의사일정 결정', () => {
  const sample = [
    { date: '2026.12.04', time: '11:00' },
    { date: '2026.12.04', time: '09:00' },
  ]
  assert.equal(schedule(sample, '2026.12.04').status, '오늘 회의')
  assert.equal(schedule(sample, '2026.12.04').next.time, '09:00')
  assert.equal(schedule(sample, '2026.12.03').status, '다음 회의')
  assert.equal(schedule(sample, '2026.12.05').status, '일정 미정')
  assert.equal(schedule([], '2026.12.01').next, undefined)
})
test('묶음 입법예고의 조례명 검색과 기한', () => {
  const law = data.laws.find((l) => matches('다자녀가정', ...l.names))
  assert.equal(law.no, 417)
  assert.equal(law.deadline, '2026.11.24')
  assert.equal(data.laws.find((l) => l.no === 418).deadline, '2026.12.02')
  assert.ok(data.laws.every((l) => l.deadline && l.names.length))
})
test('검색 표현은 실제 기능으로 연결', () => {
  for (const [term, url] of [
    ['의안정보', '/assembly/bill'],
    ['의원 찾기', '/member/active'],
    ['회의록 검색', '/assembly/details'],
  ]) {
    assert.equal(aliases[normalize(term)], url)
  }
})
test('주차 의안 34건과 제10대 의안 51건의 원문 키가 보존된다', () => {
  assert.equal(data.bills.filter((b) => matches('주차', b.title)).length, 34)
  assert.equal(data.bills.filter((b) => b.billNo.startsWith('26-')).length, 51)
  assert.equal(new Set(data.bills.map((b) => b.url)).size, 84)
  assert.ok(data.bills.every((b) => new URL(b.url).searchParams.has('key')))
})
test('의원·게시물·회의록에 공개 원문이 연결된다', () => {
  assert.equal(new Set(data.members.map((m) => m.id)).size, 19)
  assert.ok([...data.posts, ...data.press].every((r) => (r.url || r.href).startsWith('https://')))
  assert.ok(
    data.meetings.every((r) => data.minutes.some((m) => m.url === r.url && m.date === r.date)),
  )
  assert.equal(data.meetings.length, 33)
})
test('검색어에서 이모지 경계를 보존하고 잘못된 입력을 처리한다', async () => {
  const { cleanQuery } = await import('../src/logic.ts')
  assert.doesNotThrow(() => encodeURIComponent(cleanQuery('동'.repeat(99) + '🚙가')))
  assert.equal(cleanQuery(['상암동', '주차']), '')
  assert.equal(cleanQuery('주차\udc00'), '주차')
})

test('선출유형별 차트에서 해당 의원만 찾는다', () => {
  assert.equal(data.members.filter((m) => matchMember(m, '지역구')).length, 17)
  assert.equal(data.members.filter((m) => matchMember(m, '비례대표')).length, 2)
})


test('의원 표시 순서: 의장, 민주당, 국민의힘 / 상임위 위원장 우선', async () => {
  const { orderMembers } = await import('../src/logic.ts')
  const roster = orderMembers(data.members)
  assert.equal(roster.length, 19)
  assert.equal(roster[0].role, '의장')
  assert.equal(new Set(roster.map(m => m.id)).size, 19)
  const parties = roster.slice(1).map(m => m.party)
  assert.ok(parties.lastIndexOf('더불어민주당') < parties.indexOf('국민의힘'))
  for (const c of ['의회운영위원회','행정경제위원회','보건복지위원회','도시환경건설위원회']) {
    const members = orderMembers(data.members.filter(m => m.committees.includes(c)), c)
    assert.equal(members[0].role, c + ' 위원장')
    const p = members.slice(1).map(m => m.party)
    assert.ok(p.lastIndexOf('더불어민주당') < p.indexOf('국민의힘') || !p.includes('국민의힘'))
  }
})
