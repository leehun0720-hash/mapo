// Run only on a local throwaway server after tests/integration/cms.mjs.
import assert from 'node:assert/strict'
import data from '../../src/council.json' with { type: 'json' }
const { PORT, MAPOE_ADMIN_PASSWORD: password } = process.env
assert.ok(password && /^\d+$/.test(PORT))
const base = 'http://127.0.0.1:' + Number(PORT)
let cookie = '',
  state
async function send(action, values, status = 200) {
  const response = await fetch(base + '/api/admin', {
    method: 'POST',
    redirect: 'error',
    headers: { origin: base, cookie, 'content-type': 'application/json' },
    body: JSON.stringify({ action, revision: state?.revision, ...values }),
  })
  const result = await response.json()
  assert.equal(response.status, status, result.error)
  if (response.headers.has('set-cookie')) cookie = response.headers.get('set-cookie').split(';')[0]
  if (result.entries) state = result
}
await send('login', { password })
assert.ok(
  !state.cloud && !state.updates.length && !state.tasks.length,
  'Use only isolated local storage',
)
await send('task', { op: 'save', title: '내부 업무 테스트', team: '의사팀', due: state.today })
const id = state.tasks[0].id
await send('task', { op: 'toggle', id })
assert.ok(state.tasks[0].done)
await send('task', { op: 'delete', id })
assert.equal(state.tasks.length, 0)
const bill = data.bills.find((b) => b.billNo === '26-133')
const change = {
  mode: 'existing',
  url: bill.url,
  note: '로컬 전용 처리 변경 검사',
  result: '심사 중',
  confirmed: 'yes',
}
await send('announce', { ...change, confirmed: '' }, 400)
await send('announce', change)
await send('announce', change, 409)
const events = await (await fetch(base + '/api/alerts')).json()
assert.deepEqual(Object.keys(events), ['updates'])
assert.equal(events.updates[0].bill.title, bill.title)
assert.equal(events.updates[0].bill.result, change.result)
assert.ok(!JSON.stringify(events).includes('내부 업무 테스트'))
await send('logout', {})
await send('task', { op: 'save' }, 401)
console.log('공동 업무·공개 범위·알림 등록·중복 방지·로그아웃 통과')
