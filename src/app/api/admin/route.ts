import { editTask, announcement, validDay } from '../../../server/office'
import { notify } from '../../../server/push'
import { accessView, signIn, signOut, signOutAll } from '../../../server/access'
import { after, type NextRequest } from 'next/server'
import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { data } from '../../../model'
import { stages, models, type Entry } from '../../../content'
import {
  write,
  read,
  save,
  dashboard,
  Problem,
  protect,
  remove,
  takeCredit,
} from '../../../server/store'
import {
  session,
  signedIn,
  newTicket,
  ticketId,
  validPassword,
  json,
  failure,
  sameSite,
  readInput,
  throttle,
} from '../../../server/security'
import { complete, retrieve } from '../../../server/ai'

const overview = async (state: Parameters<typeof dashboard>[0]) => ({
  ...(await dashboard(state)),
  ...(await accessView()),
})
export async function GET(req: NextRequest) {
  try {
    if (!(await signedIn(req))) return json({ error: '로그인해 주세요.' }, 401)
    return json(await overview((await read()).state))
  } catch (e) {
    return failure(e)
  }
}
const max = 3 * 1024 * 1024
async function upload(file: File, kind: Entry['kind']) {
  if (file.size > max) throw new Problem('첨부파일은 3MB까지 가능합니다.')
  let bytes: Buffer = Buffer.from(await file.arrayBuffer())
  let type = 'image/webp',
    ext = '.webp'
  if (
    kind === 'post' &&
    file.type === 'application/pdf' &&
    bytes.subarray(0, 5).toString() === '%PDF-' &&
    bytes.subarray(-1024).includes('%%EOF')
  ) {
    type = 'application/pdf'
    ext = '.pdf'
  } else {
    try {
      const image = sharp(bytes, { limitInputPixels: 16000000 })
      if (!['png', 'jpeg', 'webp'].includes((await image.metadata()).format || ''))
        throw new Error()
      bytes = await image
        .rotate()
        .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 86 })
        .toBuffer()
    } catch {
      throw new Problem('JPG, PNG, WebP 이미지(최대 1,600만 화소)와 게시물용 PDF만 지원합니다.')
    }
  }
  if (bytes.length > max) throw new Problem('변환한 파일이 너무 큽니다.')
  const key = randomUUID() + ext
  const name =
    (file.name
      .replace(/\.[^.]*$/, '')
      .replace(/[^가-힣a-zA-Z0-9 _-]/g, '')
      .slice(0, 90) || '첨부파일') + ext
  await write(key, bytes, type)
  return { name, key, type }
}
function safeLink(href: string) {
  if (!href) return true
  try {
    const u = new URL(href, 'https://mapoe-v2.vercel.app')
    return (
      !/[\\\s]/.test(href) &&
      !u.username &&
      !u.password &&
      u.protocol === 'https:' &&
      (href.startsWith('https://') || /^\/(?!\/)/.test(href))
    )
  } catch {
    return false
  }
}
export async function POST(req: NextRequest) {
  try {
    sameSite(req)
    const multipart =
      req.headers.get('content-type')?.split(';')[0].trim().toLowerCase() === 'multipart/form-data'
    if (multipart && !(await signedIn(req))) throw new Problem('로그인해 주세요.', 401)
    const body = await readInput(req, multipart ? max + 32000 : 8192, multipart)
    const field = (name: string) => (typeof body[name] === 'string' ? body[name].trim() : '')
    const action = field('action')
    if (action === 'logout') {
      const id = ticketId(req)
      if (id) await signOut(req, id)
      return session(req, {}, null)
    }
    if (action === 'login') {
      throttle(req, 'auth', 20, 60)
      const ticket = newTicket()
      await signIn(req, validPassword(field('password')), ticket)
      return session(req, await overview((await read()).state), ticket)
    }
    if (!(await signedIn(req))) throw new Problem('로그인 시간이 만료되었습니다.', 401)
    if (action === 'logoutAll') {
      await signOutAll(req)
      return session(req, {}, null)
    }
    const { state, etag } = await read(true)
    const revision = field('revision')
    if (revision !== state.revision)
      throw new Problem('정보가 변경되었습니다. 새로고침 후 다시 시도하세요.', 409)
    const existing = state.entries.find((e) => e.id === field('id'))
    let garbage = '',
      created = ''
    let logTitle = existing?.title || field('title') || '누리집'
    let logAction = '설정 변경'
    if (action === 'task') {
      logTitle = state.tasks.find((t) => t.id === field('id'))?.title || field('title')
      state.tasks = editTask(state.tasks, field)
      logAction =
        field('op') === 'delete'
          ? '업무 삭제'
          : field('op') === 'toggle'
            ? '진행 상태 변경'
            : '업무 저장'
    } else if (action === 'announce') {
      throttle(req, 'announce', 15, 300)
      const event = announcement(state.updates, field)
      state.updates.unshift(event)
      logTitle = event.bill.billNo + ' · ' + event.bill.result
      logAction = '의안 알림 게시'
    } else if (action === 'settings') {
      const provider = field('provider'),
        model = field('model'),
        limit = Number(body.limit)
      if (
        !['gateway', 'openai'].includes(provider) ||
        !models.includes(model) ||
        (provider === 'openai' && !model.startsWith('openai/')) ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 1000
      )
        throw new Problem('모델과 일일 한도를 확인하세요.')
      const api = field('apiKey')
      if (body.clear) state.secret = ''
      else if (api) {
        if (!/^sk-[a-zA-Z0-9_-]{16,500}$/.test(api))
          throw new Problem('OpenAI API 키 형식이 올바르지 않습니다.')
        state.secret = protect(api)
      }
      if (provider === 'openai' && !state.secret) throw new Problem('OpenAI API 키를 등록하세요.')
      state.settings = {
        provider: provider === 'gateway' ? 'gateway' : 'openai',
        model,
        enabled: body.enabled === true,
        limit,
      }
    } else if (action === 'test') {
      throttle(req, 'test', 5, 60)
      if (!(await takeCredit(state.settings.limit)))
        throw new Problem('오늘 호출 한도에 도달했습니다.')
      const question = '상암동 의원은 누구인가요?'
      const answer = await complete(state.settings, state.secret, question, retrieve(question, []))
      return json({ answer })
    } else if (action === 'delete' && existing) {
      logAction = '콘텐츠 삭제'
      state.entries = state.entries.filter((e) => e !== existing)
      garbage = existing.file?.key || ''
    } else if (action === 'entry' && multipart) {
      logAction = '콘텐츠 저장'
      const { file } = body
      const title = field('title'),
        text = field('body'),
        kind = field('kind'),
        start = field('start'),
        end = field('end'),
        link = field('link')
      if (
        (kind !== 'post' && kind !== 'popup' && kind !== 'pledge') ||
        !title ||
        title.length > 100 ||
        !text ||
        text.length > 3000 ||
        (!!start && !validDay(start)) ||
        (!!end && !validDay(end)) ||
        (end && end < start) ||
        link.length > 500 ||
        !safeLink(link)
      )
        throw new Problem('제목, 본문, 공개 기간 및 링크를 확인하세요.')
      const pledge =
        kind === 'pledge'
          ? {
              member: field('member'),
              stage: field('stage'),
              checked: field('checked'),
              proof: field('proof'),
            }
          : undefined
      if (
        pledge &&
        (!data.members.some((m) => m.id === pledge.member) ||
          !stages.includes(pledge.stage) ||
          !pledge.checked ||
          !validDay(pledge.checked) ||
          pledge.checked > new Date(Date.now() + 32400000).toISOString().slice(0, 10) ||
          !link.startsWith('https://') ||
          !pledge.proof.startsWith('https://') ||
          pledge.proof.length > 500 ||
          !safeLink(pledge.proof))
      )
        throw new Problem('의원, 공약 원문, 이행 근거와 확인일을 확인하세요.')
      if (field('id') && (!existing || existing.kind !== kind))
        throw new Problem('저장할 항목을 확인하세요.')
      if (!existing && state.entries.length >= 200)
        throw new Problem('200개까지 저장할 수 있습니다. 오래된 자료를 정리하세요.')
      let attachment = field('clear') ? null : existing?.file || null
      if (file instanceof File && file.size) {
        attachment = await upload(file, kind)
        created = attachment.key
      }
      if (existing?.file && existing.file.key !== attachment?.key) garbage = existing.file.key
      state.entries = [
        {
          id: existing?.id || randomUUID(),
          kind,
          pledge,
          title,
          body: text,
          start,
          end,
          link,
          enabled: field('enabled') === 'on',
          file: attachment,
          updated: new Date().toISOString(),
        },
        ...state.entries.filter((e) => e !== existing),
      ]
    } else throw new Problem('지원하지 않는 작업입니다.')
    try {
      state.activity = [
        { action: logAction, title: logTitle.slice(0, 100), at: new Date().toISOString() },
        ...state.activity,
      ].slice(0, 50)
      await save(state, etag, revision)
    } catch (e) {
      if (created && e instanceof Problem && e.status === 409) await remove(created)
      throw e
    }
    if (action === 'announce')
      after(async () => {
        try {
          await notify(state.updates[0])
        } catch {
          console.error('Push dispatch unavailable')
        }
      })
    if (garbage) await remove(garbage).catch(() => console.warn('Cleanup pending'))
    return json(await overview(state))
  } catch (e) {
    return failure(e)
  }
}
