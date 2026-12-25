import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../src/council.json' with { type: 'json' }
import {
  billKey,
  indexedBills,
  validRule,
  relevant,
  validSource,
  validEndpoint,
  dateInKorea,
} from '../src/alerts.ts'

test('84개 의안 원문 키는 고유하며 의안번호가 같아도 다른 알림이 섞이지 않는다', () => {
  const rows = data.bills
  assert.equal(new Set(rows.map(billKey)).size, rows.length)
  assert.ok(rows.every((b) => validSource(b.url)))
  const [a, b] = rows.filter((b) => b.billNo === '26-74')
  const watch = { type: 'bill', value: billKey(b), since: 0 }
  assert.ok(validRule(watch))
  assert.deepEqual(
    relevant(
      [
        { seq: 2, bill: b },
        { seq: 1, bill: a },
      ],
      [watch],
    ).map((e) => e.seq),
    [2],
  )
})
test('구독 전 소식 제외, 중복 제거, 최신 변경 반영 및 신규 의안 추가', () => {
  const bill = data.bills.find((b) => b.billNo === '26-93')
  const rules = [
    { type: 'word', value: '주 차', since: 1 },
    { type: 'bill', value: billKey(bill), since: 1 },
  ]
  const events = [
    { seq: 3, bill: { ...bill, result: '수정' } },
    { seq: 2, bill },
    { seq: 1, bill },
  ]
  assert.deepEqual(
    relevant(events, rules).map((e) => e.seq),
    [3, 2],
  )
  assert.deepEqual(relevant(events, []), [])
  assert.deepEqual(indexedBills([bill], events), [events[0].bill])
  assert.equal(indexedBills([], events).length, 1)
  assert.equal(dateInKorea('2026-12-25T15:01:00.000Z'), '2026-12-26 00:01')
})
test('알림 설정과 전달처는 지원 범위 안에서만 허용한다', () => {
  for (const value of ['', '가', 'a@b.com', '123456', '123456789', '가'.repeat(25)])
    assert.ok(!validRule({ type: 'word', value, since: 0 }))
  assert.equal(validEndpoint('https://fcm.googleapis.com/fcm/send/sampletoken12345'), true)
  assert.equal(validEndpoint('https://web.push.apple.com/sampletoken12345'), true)
  assert.equal(
    validEndpoint('https://updates.push.services.mozilla.com/wpush/v2/sample-token-123'),
    true,
  )
  assert.equal(validEndpoint('https://example.org/push'), false)
  assert.equal(validSource('https://example.org'), false)
})
