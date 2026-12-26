// Run last, only on a local throwaway server: it locks sign-in for a few minutes.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const { PORT, MAPOE_ADMIN_PASSWORD: password } = process.env
assert.ok(password && /^\d+$/.test(PORT))
const base = 'http://127.0.0.1:' + Number(PORT)
async function send(body, cookie = '') {
  const response = await fetch(base + '/api/admin', {
    method: 'POST',
    headers: { origin: base, cookie, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const set = response.headers.get('set-cookie')?.split(';')[0]
  return { status: response.status, result: await response.json(), cookie: set }
}
const view = async (cookie) =>
  (await fetch(base + '/api/admin', { headers: { cookie } })).status
const login = () => send({ action: 'login', password })

const first = await login()
const second = await login()
assert.equal(first.status, 200)
assert.ok(!first.result.cloud, 'Use only isolated local storage')
assert.equal(second.result.sessions - first.result.sessions, 1)
await send({ action: 'logout' }, first.cookie)
assert.equal(await view(first.cookie), 401, '로그아웃한 쿠키 재사용 거부')
assert.equal(await view(second.cookie), 200, '다른 기기는 유지')
const third = await login()
assert.equal((await send({ action: 'logoutAll' })).status, 401)
assert.equal((await send({ action: 'logoutAll' }, third.cookie)).status, 200)
assert.equal(await view(second.cookie), 401, '모든 기기 로그아웃')
assert.equal(await view(third.cookie), 401)

const last = await login()
const wrong = []
for (let i = 0; i < 6; i++) wrong.push((await send({ action: 'login', password: 'wrong' })).status)
assert.deepEqual(wrong, [401, 401, 401, 401, 429, 429])
assert.equal((await login()).status, 429, '잠긴 동안에는 올바른 비밀번호도 같은 응답')
assert.equal(await view(last.cookie), 200, '이미 로그인한 직원은 계속 이용')
const { access } = await (
  await fetch(base + '/api/admin', { headers: { cookie: last.cookie } })
).json()
assert.deepEqual(
  access.slice(0, 5).map((e) => e.kind),
  ['lock', 'fail', 'fail', 'fail', 'fail'],
)
const raw = await readFile('.mapoe-data/access.enc', 'utf8')
assert.ok(!/events|local|login/.test(raw), '저장 파일은 암호화')
console.log('로그인 잠금·세션 폐기·접속 기록·암호화 통과')
