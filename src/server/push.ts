import { generateVAPIDKeys, sendNotification, type PushSubscription } from 'web-push'
import {
  type Update,
  type Watch,
  type Receipt,
  maxRules,
  relevant,
  validEndpoint,
  validRule,
} from '../alerts'
import { loadFile, write, Problem, protect, reveal } from './store'

type Device = { sub: PushSubscription; rules: Watch[]; expires: number }
const deviceFile = 'devices.enc'
const keyFile = 'webpush.enc'
const encrypted = (value: unknown) => Buffer.from(protect(JSON.stringify(value)))
const decode = (data: Buffer) => JSON.parse(reveal(data.toString()))

// Store a single VAPID identity per deployment project, encrypted at rest.
export async function pushKeys() {
  const f = await loadFile(keyFile)
  if (f) return decode(f.data) as ReturnType<typeof generateVAPIDKeys>
  const keys = generateVAPIDKeys()
  try {
    await write(keyFile, encrypted(keys), 'application/octet-stream')
  } catch (e) {
    if (e instanceof Problem && e.status === 409) {
      const concurrent = await loadFile(keyFile)
      if (concurrent) return decode(concurrent.data) as typeof keys
    }
    throw e
  }
  return keys
}
async function devices(forUpdate = false) {
  const f = await loadFile(deviceFile, forUpdate)
  const all: Device[] = f ? decode(f.data) : []
  return { all, etag: f?.etag }
}
async function modify(change: (current: Device[]) => Device[]) {
  for (let retry = 0; ; retry++) {
    const { all, etag } = await devices(true)
    const updated = change(all.filter((d) => d.expires > Date.now()))
    if (updated.length > 500)
      throw new Problem('기기 알림 등록 한도에 도달했습니다. 누리집 알림함을 이용해 주세요.', 503)
    try {
      await write(deviceFile, encrypted(updated), 'application/octet-stream', etag)
      return
    } catch (e) {
      if (!(e instanceof Problem && e.status === 409 && retry < 2)) throw e
    }
  }
}
export async function register(input: Record<string, unknown>) {
  const sub = input.subscription as PushSubscription
  const rules = input.rules as Watch[]
  if (
    !sub ||
    typeof sub.endpoint !== 'string' ||
    !validEndpoint(sub.endpoint) ||
    typeof sub.keys?.auth !== 'string' ||
    !/^[\w-]{22}$/.test(sub.keys.auth) ||
    typeof sub.keys?.p256dh !== 'string' ||
    !/^[\w-]{87}$/.test(sub.keys.p256dh) ||
    !Array.isArray(rules) ||
    rules.length > maxRules ||
    !rules.every(validRule)
  )
    throw new Problem('지원하는 브라우저 또는 알림 설정을 확인해 주세요.')
  const {
    endpoint,
    keys: { auth, p256dh },
  } = sub
  const expires = Date.now() + 90 * 86400_000
  await modify((current) => {
    const match = current.find((d) => d.sub.endpoint === endpoint)
    if (match && (match.sub.keys.auth !== auth || match.sub.keys.p256dh !== p256dh))
      throw new Problem('기기 등록 정보를 확인하세요.', 409)
    const rest = current.filter((d) => d !== match)
    if (rules.length)
      rest.push({
        sub: { endpoint, keys: { auth, p256dh } },
        rules: rules.map(({ type, value, since }) => ({ type, value, since })),
        expires,
      })
    return rest
  })
  return rules.length ? expires : 0
}
export async function notify(event: Update) {
  const { all } = await devices()
  const targets = all.filter((d) => d.expires > Date.now() && relevant([event], d.rules).length)
  const receipt: Receipt = { seq: event.seq, accepted: 0, failed: 0, expired: 0 }
  const dead = new Set<string>()
  if (targets.length) {
    const keys = await pushKeys()
    const payload = JSON.stringify({ seq: event.seq })
    await Promise.all(
      Array.from({ length: 10 }, async () => {
        while (targets.length) {
          const { sub } = targets.pop()!
          if (!validEndpoint(sub.endpoint)) {
            receipt.failed++
            continue
          }
          try {
            await sendNotification(sub, payload, {
              TTL: 86400,
              timeout: 5000,
              vapidDetails: { ...keys, subject: 'https://mapoe-v2.vercel.app' },
            })
            receipt.accepted++
          } catch (e) {
            if ([404, 410].includes((e as { statusCode: number }).statusCode)) {
              dead.add(sub.endpoint)
              receipt.expired++
            } else receipt.failed++
          }
        }
      }),
    )
  }
  if (dead.size || all.some((d) => d.expires <= Date.now()))
    await modify((list) => list.filter((d) => !dead.has(d.sub.endpoint)))
  await write(
    'receipt-' + event.seq + '.json',
    Buffer.from(JSON.stringify(receipt)),
    'application/json',
  )
}
