import { type NextRequest } from 'next/server'
import {
  type AccessKind,
  type Vault,
  clientKey,
  countFailure,
  deviceLabel,
  emptyVault,
  isLocked,
  lockMinutes,
  prune,
  record,
} from '../access'
import { loadFile, write, Problem, protect, reveal } from './store'

// Shared by every server instance and encrypted at rest because it contains IP addresses.
const file = 'access.enc'
export const clientIp = (req: NextRequest) =>
  process.env.VERCEL
    ? req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '-'
    : 'local'
async function load(forUpdate = false) {
  const f = await loadFile(file, forUpdate)
  if (!f) return { vault: emptyVault(), etag: undefined }
  let vault = emptyVault()
  try {
    vault = { ...vault, ...JSON.parse(reveal(f.data.toString())) }
  } catch (e) {
    // A missing key is a setup error; a replaced key only means everyone signs in again.
    if (e instanceof Problem) throw e
    console.error('Access record unreadable; starting a new one')
  }
  return { vault, etag: f.etag }
}
const busy = () => new Problem('요청이 많습니다. 잠시 후 다시 시도하세요.', 429)
async function change<T>(edit: (v: Vault, now: number) => { vault?: Vault; result: T }) {
  for (let retry = 0; retry < 5; retry++) {
    const { vault, etag } = await load(true)
    const now = Date.now()
    const next = edit(prune(vault, now), now)
    if (!next.vault) return next.result
    try {
      const data = Buffer.from(protect(JSON.stringify(next.vault)))
      await write(file, data, 'application/octet-stream', etag)
      return next.result
    } catch (e) {
      if (!(e instanceof Problem && e.status === 409)) throw e
      await new Promise((done) => setTimeout(done, 40 + Math.random() * 120 * (retry + 1)))
    }
  }
  // Refuse rather than let an attempt through uncounted.
  console.error('Access record could not be saved after retries')
  throw busy()
}
const event = (req: NextRequest, kind: AccessKind, now: number) => ({
  at: new Date(now).toISOString(),
  kind,
  ip: clientIp(req),
  device: deviceLabel(req.headers.get('user-agent') || ''),
})
// A locked client gets the same reply whether or not the password was right.
export async function signIn(
  req: NextRequest,
  valid: boolean,
  ticket: { id: string; expires: number },
) {
  const client = clientKey(clientIp(req))
  const outcome = await change<'ok' | 'fail' | 'lock'>((v, now) => {
    if (isLocked(v, client, now)) return { result: 'lock' }
    if (valid) {
      const { [client]: _, ...attempts } = v.attempts
      const sessions = { ...v.sessions, [ticket.id]: ticket.expires }
      return {
        vault: record({ ...v, attempts, sessions }, event(req, 'login', now)),
        result: 'ok',
      }
    }
    const { vault, locked } = countFailure(v, client, now)
    return {
      vault: record(vault, event(req, locked ? 'lock' : 'fail', now)),
      result: locked ? 'lock' : 'fail',
    }
  })
  if (outcome === 'lock')
    throw new Problem(
      '로그인 실패가 반복되어 잠겼습니다. ' + lockMinutes + '분 후 다시 시도하세요.',
      429,
    )
  if (outcome === 'fail') throw new Problem('비밀번호가 올바르지 않습니다.', 401)
}
export const sessionActive = async (id: string) => (await load()).vault.sessions[id] > Date.now()
export const signOut = (req: NextRequest, id: string) =>
  change((v, now) => {
    if (!v.sessions[id]) return { result: undefined }
    const { [id]: _, ...sessions } = v.sessions
    return { vault: record({ ...v, sessions }, event(req, 'logout', now)), result: undefined }
  })
export const signOutAll = (req: NextRequest) =>
  change((v, now) => ({
    vault: record({ ...v, sessions: {} }, event(req, 'revoke', now)),
    result: undefined,
  }))
export async function accessView() {
  const { vault } = await load()
  const { events, sessions } = prune(vault, Date.now())
  return { access: events, sessions: Object.keys(sessions).length }
}
