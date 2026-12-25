'use client'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import Link from 'next/link'
import {
  Bell,
  BellRing,
  Check,
  CheckCheck,
  ArrowRight,
  RefreshCw,
  X,
  Plus,
  Smartphone,
  ArrowUpRight,
} from 'lucide-react'
import {
  type Bill,
  type Update,
  type Watch,
  indexedBills,
  billKey,
  alertPath,
  cleanWord,
  validRule,
  relevant,
  follows,
  maxRules,
  dateInKorea,
} from './alerts'
import { data } from './model'

type DeviceState = { rules: Watch[]; read: number[]; pushUntil: number }
const initial: DeviceState = { rules: [], read: [], pushUntil: 0 }
const storageKey = 'mapoe.v2.interests'
const scope = '/assembly/'
function stored() {
  const saved: DeviceState = JSON.parse(localStorage.getItem(storageKey) || 'null')
  if (!saved || !Array.isArray(saved.rules) || !Array.isArray(saved.read)) return initial
  return {
    rules: saved.rules.filter(validRule).slice(0, maxRules),
    read: saved.read.filter(Number.isSafeInteger),
    pushUntil: Number(saved.pushUntil) || 0,
  }
}
async function register(rules: Watch[], enable = false) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window))
    throw Error('이 브라우저에서는 기기 알림을 지원하지 않습니다. 누리집 알림함을 이용해 주세요.')
  if (enable) {
    if ((await Notification.requestPermission()) !== 'granted')
      throw Error('기기 알림 권한이 없습니다. 브라우저의 사이트 설정을 확인해 주세요.')
    await navigator.serviceWorker.register('/mapoe-push.js', { scope, updateViaCache: 'none' })
  }
  const worker = enable
    ? await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('기기 연결이 지연됩니다. 다시 시도하세요.')), 12000),
        ),
      ])
    : await navigator.serviceWorker.getRegistration(scope)
  if (!worker) return 0
  let subscription = await worker.pushManager.getSubscription()
  if (!subscription && enable) {
    const res = await fetch('/api/subscriptions', { cache: 'no-store' })
    if (!res.ok) throw Error('기기 알림 설정을 불러오지 못했습니다.')
    const { publicKey } = await res.json()
    const base64 = publicKey.replace(/-/g, '+').replace(/_/g, '/')
    subscription = await worker.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: Uint8Array.from(atob(base64), (x) => x.charCodeAt(0)),
    })
  }
  if (!subscription) return 0
  const response = await fetch('/api/subscriptions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subscription, rules }),
  })
  const result = await response.json()
  if (!response.ok) throw Error(result.error || '기기 알림 변경에 실패했습니다.')
  if (!rules.length) await subscription.unsubscribe().catch(() => false)
  return result.expires as number
}
function useDevice(seed?: Update[] | null) {
  const [device, setDevice] = useState(initial)
  const [updates, load] = useState<Update[]>(seed || [])
  const [loading, pending] = useState(false)
  const [offline, fail] = useState(seed === null)
  const [message, say] = useState('')
  const [busy, work] = useState(false)
  const [ready, init] = useState(false)
  const [supported, support] = useState(false)
  const [last, time] = useState('')
  const [push, pushing] = useState(false)
  const catalog = useMemo(() => indexedBills(data.bills, updates), [updates])
  const inbox = relevant(updates, device.rules)
  const unread = inbox.filter((e) => !device.read.includes(e.seq))
  const refresh = useCallback(async () => {
    pending(true)
    try {
      const res = await fetch('/api/alerts', { cache: 'no-store' })
      if (!res.ok) throw Error()
      const next = await res.json()
      load((old) => ((old[0]?.seq || 0) > (next.updates[0]?.seq || 0) ? old : next.updates))
      fail(false)
      time(new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }))
    } catch {
      fail(true)
    } finally {
      pending(false)
    }
  }, [])
  useEffect(() => {
    function sync() {
      try {
        const v = stored()
        setDevice(v)
        pushing(v.pushUntil > Date.now())
      } catch {
        say('브라우저 저장소를 사용할 수 없습니다. 저장 권한을 확인하세요.')
      }
    }
    sync()
    init(true)
    support('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  const active = device.rules.length > 0
  useEffect(() => {
    if (!ready) return
    if (!active && seed !== null) return
    const update = () => {
      if (!document.hidden) void refresh()
    }
    update()
    window.addEventListener('pageshow', update)
    document.addEventListener('visibilitychange', update)
    const timer = setInterval(update, 120000)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('pageshow', update)
    }
  }, [active, ready, refresh, seed])
  function write(next: DeviceState) {
    localStorage.setItem(storageKey, JSON.stringify(next))
    setDevice(next)
    pushing(next.pushUntil > Date.now())
  }
  async function commit(rules: Watch[], success: string, changePush?: boolean) {
    if (busy) return
    if (rules.length > maxRules) {
      say('관심 의안과 키워드는 합계 30개까지 등록할 수 있습니다.')
      return
    }
    work(true)
    say('')
    try {
      let until = device.pushUntil
      if (changePush === true) {
        localStorage.setItem(storageKey, JSON.stringify(device))
        until = await register(rules, true)
      } else if (changePush === false || push)
        until = await register(changePush === false ? [] : rules)
      write({
        rules,
        pushUntil: until,
        read: relevant(updates, rules)
          .filter((e) => device.read.includes(e.seq))
          .map((e) => e.seq),
      })
      say(success)
      return true
    } catch (e) {
      say(
        e instanceof Error && !(e instanceof DOMException) && /[가-힣]/.test(e.message)
          ? e.message
          : '저장하지 못했습니다. 네트워크, 알림 권한과 브라우저 설정을 확인하세요.',
      )
    } finally {
      work(false)
    }
  }
  function toggle(type: Watch['type'], value: string) {
    const current = device.rules.find(
      (r) => r.type === type && cleanWord(r.value) === cleanWord(value),
    )
    if (current)
      return commit(
        device.rules.filter((r) => r !== current),
        '관심 등록을 해제했습니다.' +
          (push && device.rules.length === 1 ? ' 기기 알림도 해제됐습니다.' : ''),
      )
    const rule = { type, value, since: updates[0]?.seq || 0 }
    if (!validRule(rule)) {
      say('한글·영문·숫자 등 2~24자로 입력하세요. 개인정보는 입력하지 마세요.')
      return
    }
    if (offline) {
      say('최신 정보를 확인한 뒤 다시 등록해 주세요.')
      return
    }
    return commit(
      [...device.rules, rule],
      '관심 등록을 완료했습니다. 다음 소식부터 알림함에 표시됩니다.',
    )
  }
  function mark(seqs: number[]) {
    try {
      write({ ...device, read: Array.from(new Set([...device.read, ...seqs])) })
      say('읽음 처리했습니다.')
    } catch {
      say('읽음 상태를 저장할 수 없습니다.')
    }
  }
  return {
    device,
    catalog,
    inbox,
    unread,
    toggle,
    mark,
    commit,
    busy,
    ready,
    supported,
    offline,
    message,
    say,
    loading,
    refresh,
    last,
    push,
  }
}
const Ctx = createContext<ReturnType<typeof useDevice> | null>(null)
export function NotificationProvider({
  children,
  seed,
}: {
  children: ReactNode
  seed?: Update[] | null
}) {
  const store = useDevice(seed)
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}
export const useBills = () => useContext(Ctx)?.catalog || data.bills
export function AlertBell() {
  const count = useContext(Ctx)?.unread.length || 0
  return (
    <Link
      href={alertPath}
      className="alertBell"
      aria-label={'관심 의안 알림함, 읽지 않은 알림 ' + count + '건'}
      title="관심 의안 알림"
    >
      <Bell size={21} />
      {count > 0 && <span>{count > 99 ? '99+' : count}</span>}
    </Link>
  )
}
export function WatchButton({ bill }: { bill: Bill }) {
  const store = useContext(Ctx)
  if (!store) return null
  const key = billKey(bill)
  const active = store.device.rules.some((w) => w.type === 'bill' && w.value === key)
  return (
    <button
      type="button"
      className="watchButton"
      disabled={!store.ready || store.busy}
      aria-pressed={active}
      aria-label={bill.billNo + ' ' + bill.title + ' 관심 알림'}
      onClick={() => store.toggle('bill', key)}
    >
      {active ? <BellRing size={16} /> : <Bell size={16} />}
      {active ? '알림 받는 중' : '관심 알림'}
    </button>
  )
}
export function AlertStatus() {
  const store = useContext(Ctx)
  if (!store) return null
  return (
    <>
      {store.message && (
        <div className="watchToast" role="status">
          <Link href={alertPath}>{store.message}　알림함 →</Link>
          <button onClick={() => store.say('')} aria-label="알림 닫기">
            <X size={18} />
          </button>
        </div>
      )}
      {store.offline && (
        <p role="status">
          최신 변경 내역을 불러오지 못해 수록 자료만 표시합니다.{' '}
          <button onClick={store.refresh}>다시 시도</button>
        </p>
      )}
    </>
  )
}
export function Inbox() {
  const store = useContext(Ctx)!
  const {
    catalog,
    inbox,
    unread,
    mark,
    device,
    toggle,
    busy,
    commit,
    ready,
    offline,
    message,
    last,
    push,
    loading,
    supported,
  } = store
  const [keyword, type] = useState('')
  const [only, filter] = useState(false)
  const [consent, agree] = useState(false)
  const rules = device.rules
  const words = rules.filter((w) => w.type === 'word')
  const bills = rules.filter((w) => w.type === 'bill')
  const rows = only ? unread : inbox
  const unique = catalog.filter((b) => rules.some((r) => follows(r, b)))
  const [limit, more] = useState(5)
  return (
    <>
      <section className="inboxIntro">
        <div>
          <small>이 브라우저에서 구독 중</small>
          <h2>
            새 알림 <strong>{unread.length}건</strong>
          </h2>
          <p>담당자가 게시한 신규 의안과 처리 변경 소식을 확인하세요.</p>
        </div>
        <div className="watchJumps">
          {rules.length > 0 && (
            <a href="#my-notices">
              <Bell size={17} />내 알림 보기
            </a>
          )}
          <Link href="/assembly/bill">
            <Plus size={18} />
            관심 의안 찾기
          </Link>
        </div>
      </section>
      <div className="watchStatus" role="status">
        {offline ? '최신 알림을 불러오지 못했습니다. 다시 시도해 주세요.' : message}
      </div>
      <div className="inboxGrid">
        <section className="interestBox">
          <h2>
            관심 키워드 <small>{words.length}개</small>
          </h2>
          <p>의안 제목에 포함된 단어를 하나씩 등록하세요. 개인정보는 입력하지 마세요.</p>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              const word = keyword.trim()
              if (words.some((w) => cleanWord(w.value) === cleanWord(word))) {
                store.say('이미 등록한 키워드입니다.')
                return
              }
              if (await toggle('word', word)) type('')
            }}
          >
            <input
              aria-label="관심 키워드"
              placeholder="예) 주차"
              required
              maxLength={24}
              value={keyword}
              onChange={(e) => type(e.target.value)}
            />
            <button disabled={busy || !ready} className="primary">
              등록
            </button>
          </form>
          <div className="wordList">
            {words.map((w) => (
              <button
                disabled={busy}
                key={w.value}
                onClick={() => toggle('word', w.value)}
                aria-label={w.value + ' 해제'}
              >
                {w.value}
                <X size={15} />
              </button>
            ))}
          </div>
          <h2>
            알림 받는 의안 <small>{bills.length}건</small>
          </h2>
          {!bills.length && <p>의안 검색 결과에서 종 모양의 ‘관심 알림’을 누르세요.</p>}
          {bills.map((w) => {
            const b = catalog.find((b) => billKey(b) === w.value)
            return (
              <div className="savedBill" key={w.value}>
                {b ? (
                  <a href={b.url} target="_blank" rel="noreferrer">
                    {b.billNo} · {b.title} ↗
                  </a>
                ) : (
                  <span>수록 자료 확인 중</span>
                )}
                <button
                  disabled={busy}
                  onClick={() => toggle('bill', w.value)}
                  aria-label={(b?.billNo || '의안') + ' 알림 해제'}
                >
                  <X size={18} />
                </button>
              </div>
            )
          })}
          <hr />
          <h2>
            <Smartphone size={20} />
            기기 푸시
          </h2>
          <p>
            기본 알림함과 읽음 상태는 이 브라우저에 저장됩니다. 공용 기기에서는 이용 후 해제하세요.
          </p>
          {push ? (
            <>
              <p>
                기기 알림 사용 중 ·{' '}
                {dateInKorea(new Date(device.pushUntil).toISOString()).slice(0, 10)}까지
              </p>
              <button
                className="secondary"
                disabled={busy}
                onClick={() => commit(rules, '기기 푸시를 해제했습니다.', false)}
              >
                기기 알림 끄기
              </button>
            </>
          ) : (
            <>
              <p>
                {supported
                  ? '브라우저를 닫아도 기기에서 새 소식을 받을 수 있습니다.'
                  : '기기 푸시는 지원 브라우저에서만 사용할 수 있습니다. iPhone은 Safari에서 홈 화면에 추가한 뒤 실행하세요.'}
              </p>
              {supported && (
                <>
                  <label className="pushConsent">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => agree(e.target.checked)}
                    />
                    푸시 발송용 기기 구독 정보와 관심 항목을 서버에 암호화해 저장하는 데 동의합니다.
                    마지막 설정 후 90일간 유효하며 해제 시 삭제됩니다.
                  </label>
                  <button
                    className="secondary"
                    disabled={!consent || !rules.length || busy}
                    onClick={() => commit(rules, '이 기기에서 새 소식을 받습니다.', true)}
                  >
                    기기 알림 켜기
                  </button>
                </>
              )}
            </>
          )}
          {rules.length > 0 && (
            <button
              className="clearWatch"
              disabled={busy}
              onClick={() => {
                if (confirm('모든 관심 항목과 읽음 기록, 기기 푸시를 해제할까요?'))
                  void commit([], '모든 관심 항목을 해제했습니다.')
              }}
            >
              관심 등록 전체 해제
            </button>
          )}
        </section>
        <div>
          <section id="my-notices" className="interestBox">
            <div className="row">
              <h2>내 알림함</h2>
              <button className="watchRefresh" disabled={loading} onClick={store.refresh}>
                <RefreshCw size={15} />
                새로고침
              </button>
            </div>
            <div className="taskFilters">
              <button aria-pressed={!only} onClick={() => filter(false)}>
                전체 {inbox.length}
              </button>
              <button aria-pressed={only} onClick={() => filter(true)}>
                안 읽음 {unread.length}
              </button>
              <button
                className="readAll"
                disabled={!unread.length}
                onClick={() => mark(unread.map((e) => e.seq))}
              >
                <CheckCheck size={16} />
                모두 읽음
              </button>
            </div>
            {rows.map((e) => (
              <article className="noticeLine" key={e.seq}>
                <small>
                  {dateInKorea(e.at)} · {e.bill.billNo}
                </small>
                <h3>{e.bill.title}</h3>
                <b>
                  {e.bill.result} {e.bill.decidedAt}
                </b>
                <p>{e.note}</p>
                <div className="row">
                  <a href={e.bill.url} rel="noreferrer" target="_blank">
                    공식 원문 <ArrowUpRight size={15} />
                  </a>
                  {device.read.includes(e.seq) ? (
                    <small>읽음</small>
                  ) : (
                    <button onClick={() => mark([e.seq])}>
                      <Check size={15} />
                      읽음 처리
                    </button>
                  )}
                </div>
              </article>
            ))}
            {!rows.length && (
              <div className="opsEmpty">
                <Bell size={28} />
                <h3>
                  {!rules.length
                    ? '관심 항목을 등록해 보세요'
                    : only
                      ? '모두 읽었습니다'
                      : '아직 새 알림이 없습니다'}
                </h3>
                <p>관심 등록 이후 담당자가 게시한 소식부터 표시됩니다.</p>
              </div>
            )}
            {last && <small>마지막 확인 {last}</small>}
          </section>
          <section className="interestBox">
            <div className="row">
              <h2>
                관심 항목 관련 의안 <small>{unique.length}건</small>
              </h2>
            </div>
            <p>등록한 의안과 키워드가 일치하는 기존 자료도 여기서 확인할 수 있습니다.</p>
            {unique.slice(0, limit).map((b) => (
              <article className="noticeLine" key={b.url}>
                <small>
                  {b.billNo} · {b.result === '-' ? '결과 미기재' : b.result} {b.decidedAt}
                </small>
                <h3>
                  <a href={b.url} target="_blank" rel="noreferrer">
                    {b.title} ↗
                  </a>
                </h3>
                <WatchButton bill={b} />
              </article>
            ))}
            {unique.length > limit && (
              <button className="secondary" onClick={() => more(limit + 10)}>
                더 보기
              </button>
            )}
            {!unique.length && (
              <Link className="opLink" href="/assembly/bill">
                의안 검색 열기 <ArrowRight size={16} />
              </Link>
            )}
          </section>
        </div>
      </div>
    </>
  )
}
