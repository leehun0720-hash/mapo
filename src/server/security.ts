import { createHash, createHmac, timingSafeEqual, randomUUID } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { Problem } from './store'
const password = () => process.env.MAPOE_ADMIN_PASSWORD || ''
const cookie = 'mapoe_v2_session'
const lifetime = 6 * 3600
const digest = (s: string) => createHash('sha256').update(s).digest()
export const validPassword = (s: string) =>
  password().length >= 20 && timingSafeEqual(digest(password()), digest(s))
const signature = (s: string) =>
  createHmac('sha256', password())
    .update('mapoe-v2:' + s)
    .digest('base64url')
export function signedIn(req: NextRequest) {
  const parts = (req.cookies.get(cookie)?.value || '').split('.')
  if (parts.length !== 3) return false
  const [exp, id, sig] = parts
  const now = Date.now()
  return !!(
    password().length >= 20 &&
    /^[0-9]{13}$/.test(exp) &&
    /^[0-9a-f-]{36}$/i.test(id) &&
    /^[A-Za-z0-9_-]{43}$/.test(sig) &&
    Number(exp) > now && Number(exp) <= now + lifetime * 1000 &&
    timingSafeEqual(digest(sig), digest(signature(exp + '.' + id)))
  )
}
export function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' },
  })
}
export function session(req: NextRequest, data: unknown, login: boolean) {
  const response = json(data)
  const token = Date.now() + lifetime * 1000 + '.' + randomUUID()
  response.cookies.set(cookie, login ? token + '.' + signature(token) : '', {
    httpOnly: true,
    secure: !!process.env.VERCEL || req.nextUrl.protocol === 'https:',
    sameSite: 'strict',
    path: '/api',
    maxAge: login ? lifetime : 0,
  })
  return response
}
export function sameSite(req: NextRequest) {
  const origin = req.headers.get('origin')
  if (
    !origin ||
    origin !==
      (process.env.VERCEL ? 'https:' : req.nextUrl.protocol) + '//' + req.headers.get('host')
  )
    throw new Problem('같은 사이트에서만 이용할 수 있습니다.', 403)
}
// Bound the actual stream as well as the declared length before parsing any fields.
export async function readInput(req: NextRequest, maxBytes: number, multipart = false) {
  const type = req.headers.get('content-type') || ''
  const mime = type.split(';')[0].trim().toLowerCase()
  if (!req.body || mime !== (multipart ? 'multipart/form-data' : 'application/json'))
    throw new Problem('요청 형식을 확인하세요.')
  const tooLarge = () => new Problem('입력 크기가 너무 큽니다.', 413)
  if (Number(req.headers.get('content-length')) > maxBytes) throw tooLarge()
  let size = 0
  const stream = req.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        size += chunk.byteLength
        if (size > maxBytes) throw tooLarge()
        controller.enqueue(chunk)
      },
    }),
  )
  const input = new Response(stream, { headers: { 'Content-Type': type } })
  try {
    if (multipart) return Object.fromEntries(await input.formData())
    const data = await input.json()
    if (data && typeof data === 'object' && !Array.isArray(data))
      return data as Record<string, unknown>
  } catch {
    if (size > maxBytes) throw tooLarge()
  }
  throw new Problem('입력 내용을 확인하세요.')
}
const counters = new Map<string, { until: number; count: number }>()
export function throttle(req: NextRequest, group: string, max: number, secs: number) {
  const id =
    group +
    ':' +
    (process.env.VERCEL
      ? req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]
      : 'local')
  const now = Date.now()
  if (counters.size >= 3000) {
    for (const [key, r] of counters) if (r.until < now) counters.delete(key)
    if (!counters.has(id) && counters.size >= 3000) throw new Problem('요청이 많습니다. 잠시 후 다시 시도하세요.', 429)
  }
  const entry = counters.get(id)
  if (!entry || entry.until < now) counters.set(id, { until: now + secs * 1000, count: 1 })
  else if (++entry.count > max) throw new Problem('요청이 많습니다. 잠시 후 다시 시도하세요.', 429)
}
export function failure(e: unknown) {
  if (e instanceof Problem) return json({ error: e.message }, e.status)
  console.error('Service failure', e instanceof Error ? e.name : 'Unknown')
  return json({ error: '처리하지 못했습니다. 서버 설정과 저장소 연결을 확인하세요.' }, 503)
}
