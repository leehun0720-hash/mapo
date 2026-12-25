// Run against an isolated local server with an empty .mapoe-data directory.
import { strict as assert } from 'node:assert'
import { readFile } from 'node:fs/promises'
const { MAPOE_ADMIN_PASSWORD: password, PORT = '3120' } = process.env
if (!password) {
  console.log('관리자 통합 검사는 로컬 테스트 서버의 환경 변수를 지정한 경우에만 실행합니다.')
} else {
  const base = 'http://127.0.0.1:' + Number(PORT)
  let cookie = '',
    state
  async function post(action, body = {}, status = 200, path = '/api/admin') {
    const data =
      body instanceof FormData
        ? body
        : JSON.stringify({ action, revision: state?.revision, ...body })
    const r = await fetch(base + path, {
      method: 'POST',
      headers: {
        Origin: base,
        Cookie: cookie,
        ...(typeof data === 'string' ? { 'Content-Type': 'application/json' } : {}),
      },
      body: data,
    })
    const result = await r.json()
    assert.equal(r.status, status, result.error)
    if (r.headers.get('set-cookie')) cookie = r.headers.get('set-cookie').split(';')[0]
    if (result.entries) state = result
    return result
  }
  const get = async (path) => fetch(base + path)
  assert.equal((await get('/api/admin')).status, 401)
  await post('login', { password })
  assert.ok(
    !state.cloud && !state.entries.length && state.revision === '0',
    '테스트는 격리된 빈 로컬 환경에서만 실행하세요.',
  )
  const first = state.settings
  await post('settings', { ...first, enabled: false })
  await post('settings', { ...first, revision: '0' }, 409)
  const guide = (question) => post('', { question }, 200, '/api/guide')
  const ref = await guide('주차 관련 조례 처리 결과는?')
  assert.match(ref.answer, /26-93/)
  assert.match(ref.answer, /원안 30건, 수정 3건, 처리결과 미기재 1건/)
  assert.match((await guide('상암동')).answer, /최은하/)
  assert.match((await guide('방청 신청 안내')).answer, /전날/)
  const title = '푸른공원개장안내'
  async function entry(kind, enabled, extra = {}, file = null) {
    const form = new FormData()
    for (const [k, v] of Object.entries({
      action: 'entry',
      revision: state.revision,
      title,
      kind,
      body: '녹지 보행로를 개방합니다.',
      ...extra,
    }))
      form.set(k, v)
    if (enabled) form.set('enabled', 'on')
    if (file) form.set('file', new Blob([file], { type: 'image/jpeg' }), '사진.jpg')
    await post('', form)
    return state.entries[0].id
  }
  const id = await entry('post', false, {}, await readFile('public/images/gallery/youth-1.jpg'))
  const path = '/api/files/' + id
  assert.equal((await get(path)).status, 404)
  assert.equal((await get('/posts/' + id)).status, 404)
  assert.doesNotMatch((await guide(title)).answer, /보행로/)
  await entry('post', true, { id, start: '2099-02-02' })
  assert.equal((await get(path)).status, 404)
  await entry('post', true, { id })
  assert.equal((await get(path)).headers.get('Content-Type'), 'image/webp')
  for (const route of [
    '/',
    '/news/notice',
    '/open/search?q=' + encodeURIComponent(title),
    '/posts/' + id,
  ])
    assert.ok((await (await get(route)).text()).includes(title), route)
  assert.match((await guide(title)).answer, /보행로/)
  const pop = await entry('popup', true, { title: '행사 안내' })
  assert.match(await (await get('/')).text(), /행사 안내/)
  await post('delete', { id: pop })
  await post('delete', { id })
  assert.equal((await get(path)).status, 404)
  await post('settings', first)
  await post('logout')
  assert.equal((await get('/api/admin')).status, 401)
  console.log('관리자 로그인·공개 범위·동시 수정·이미지·검색·AI 자료·팝업·삭제·로그아웃 통과')
}
