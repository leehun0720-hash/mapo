// Pure sign-in rules, kept free of server imports so they can be unit tested.
export type AccessKind = 'login' | 'logout' | 'revoke' | 'fail' | 'lock'
export type AccessEvent = { at: string; kind: AccessKind; ip: string; device: string }
export type Vault = {
  events: AccessEvent[]
  attempts: Record<string, { count: number; until: number }>
  sessions: Record<string, number>
}
export const maxFailures = 5
export const lockMinutes = 10
const lockTime = lockMinutes * 60_000
const maxSessions = 20
const maxClients = 500
const perGroup = 100
export const accessLabels: Record<AccessKind, string> = {
  login: '로그인',
  logout: '로그아웃',
  revoke: '모든 기기 로그아웃',
  fail: '로그인 실패',
  lock: '로그인 잠금',
}
export const emptyVault = (): Vault => ({ events: [], attempts: {}, sessions: {} })

// One IPv6 subscriber usually holds a whole /64, so count that network as one client.
export function clientKey(ip: string) {
  if (!ip.includes(':') || ip.includes('.')) return ip
  const [head, tail] = ip.toLowerCase().split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  const full =
    tail === undefined
      ? left
      : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right]
  return full.slice(0, 4).map((part) => part.replace(/^0+(?=.)/, '')).join(':') + '::/64'
}
export function deviceLabel(agent: string) {
  const system = /iPhone|iPad/.test(agent)
    ? 'iOS'
    : /Android/.test(agent)
      ? 'Android'
      : /Windows/.test(agent)
        ? 'Windows'
        : /Mac OS X/.test(agent)
          ? 'macOS'
          : /Linux/.test(agent)
            ? 'Linux'
            : '기타 기기'
  const browser = /Edg\//.test(agent)
    ? 'Edge'
    : /Whale\//.test(agent)
      ? 'Whale'
      : /SamsungBrowser\//.test(agent)
        ? 'Samsung Internet'
        : /Firefox\/|FxiOS\//.test(agent)
          ? 'Firefox'
          : /Chrome\/|CriOS\//.test(agent)
            ? 'Chrome'
            : /Safari\//.test(agent)
              ? 'Safari'
              : '기타 브라우저'
  return system + ' · ' + browser
}
export function prune(v: Vault, now: number): Vault {
  const live = Object.entries(v.attempts)
    .filter(([, a]) => a.until > now)
    .sort(([, a], [, b]) => b.until - a.until)
    .slice(0, maxClients)
  const sessions = Object.entries(v.sessions)
    .filter(([, until]) => until > now)
    .sort(([, a], [, b]) => b - a)
    .slice(0, maxSessions)
  return {
    events: v.events,
    attempts: Object.fromEntries(live),
    sessions: Object.fromEntries(sessions),
  }
}
// Cap failures and staff activity separately so a burst of failures cannot push out real sign-ins.
export function record(v: Vault, event: AccessEvent): Vault {
  const failed = (e: AccessEvent) => e.kind === 'fail' || e.kind === 'lock'
  let staff = 0,
    denied = 0
  return {
    ...v,
    events: [event, ...v.events].filter((e) =>
      failed(e) ? ++denied <= perGroup : ++staff <= perGroup,
    ),
  }
}
export const isLocked = (v: Vault, client: string, now: number) => {
  const a = v.attempts[client]
  return !!a && a.until > now && a.count >= maxFailures
}
export function countFailure(v: Vault, client: string, now: number) {
  const old = v.attempts[client]
  const count = (old && old.until > now ? old.count : 0) + 1
  const locked = count >= maxFailures
  return {
    vault: { ...v, attempts: { ...v.attempts, [client]: { count, until: now + lockTime } } },
    locked,
  }
}
