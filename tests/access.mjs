import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  clientKey,
  countFailure,
  deviceLabel,
  emptyVault,
  isLocked,
  lockMinutes,
  maxFailures,
  prune,
  record,
} from '../src/access.ts'

const now = Date.UTC(2026, 11, 26)
const event = (kind, n = 0) => ({ at: new Date(now + n).toISOString(), kind, ip: 'x', device: '' })

test('같은 접속 주소의 로그인 실패가 한도에 이르면 잠기고 시간이 지나면 풀린다', () => {
  let v = emptyVault()
  for (let i = 1; i <= maxFailures; i++) {
    assert.ok(!isLocked(v, 'a', now))
    const next = countFailure(v, 'a', now)
    assert.equal(next.locked, i === maxFailures)
    v = next.vault
  }
  assert.ok(isLocked(v, 'a', now))
  assert.ok(!isLocked(v, 'b', now))
  const later = now + lockMinutes * 60_000 + 1
  assert.ok(!isLocked(v, 'a', later))
  assert.deepEqual(prune(v, later).attempts, {})
  assert.equal(countFailure(v, 'a', later).vault.attempts.a.count, 1)
})
test('실패 기록이 많아도 정상 로그인 기록은 밀려나지 않는다', () => {
  let v = record(emptyVault(), event('login'))
  for (let i = 0; i < 300; i++) v = record(v, event('fail', i))
  assert.equal(v.events.filter((e) => e.kind === 'fail').length, 100)
  assert.equal(v.events.filter((e) => e.kind === 'login').length, 1)
})
test('만료된 세션과 오래된 접속 정보를 정리한다', () => {
  const v = { ...emptyVault(), sessions: { old: now - 1, live: now + 1000 } }
  assert.deepEqual(Object.keys(prune(v, now).sessions), ['live'])
})
test('IPv6는 같은 회선을 하나로 묶고 IPv4는 그대로 구분한다', () => {
  assert.equal(clientKey('2001:db8:1:2:3:4:5:6'), clientKey('2001:0DB8:1:2::9'))
  assert.notEqual(clientKey('2001:db8:1:2::1'), clientKey('2001:db8:1:3::1'))
  assert.equal(clientKey('203.0.113.7'), '203.0.113.7')
  assert.equal(clientKey('::ffff:203.0.113.7'), '::ffff:203.0.113.7')
})
test('기기 이름은 원문 대신 짧은 분류만 남긴다', () => {
  assert.equal(
    deviceLabel('Mozilla/5.0 (Windows NT 10.0) Chrome/140.0 Safari/537.36 Edg/140.0'),
    'Windows · Edge',
  )
  assert.equal(deviceLabel('<script>'), '기타 기기 · 기타 브라우저')
})
