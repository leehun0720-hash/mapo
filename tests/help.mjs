import { test } from 'node:test'
import assert from 'node:assert/strict'
import { findHelp, topics } from '../src/help.ts'
test('주민 표현으로 정확한 창구에 연결', () => {
  for (const [phrase, id] of Object.entries({
    '당일 방청': 'today',
    '단체 방청 신청': 'advance',
    '불법주차 신고': 'parking',
    '회의록 담당자': 'minutes',
    '주민조례청구 문의': 'ordinance',
    '마포구청역 몇 번 출구': 'route',
    '정보공개 전화번호': 'info',
    청원서: 'petition',
  }))
    assert.equal(findHelp(phrase)[0]?.id, id, phrase)
  for (const q of ['주차 조례 처리 결과', '상암동 의원', '', '26-93'])
    assert.equal(findHelp(q).length, 0)
})
test('안내 경로와 전화 형식', () => {
  assert.equal(new Set(topics.map((t) => t.id)).size, topics.length)
  for (const t of topics) {
    assert.match(t.url, /^(https:\/\/|\/[a-z])/)
    assert.match(t.source, /^https:\/\//)
    assert.match(t.tel, /^(6\d{3})?$/)
  }
})
