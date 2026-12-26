'use client'
import { Office, Publisher } from './Office'
import { Access } from './Access'
import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'
import {
  LockKeyhole,
  LayoutDashboard,
  BellRing,
  RefreshCw,
  ExternalLink,
  LogOut,
  KeyRound,
  Newspaper,
  PanelsTopLeft,
  Settings2,
  Plus,
  ShieldCheck,
} from 'lucide-react'
import { data } from '../../model'
import { stages, type Dashboard, type Entry, models, fileUrl, statusOf } from '../../content'
type Section = 'overview' | 'alerts' | 'settings' | 'popup' | 'post' | 'pledge' | 'access'
const tabs = [
  { id: 'overview', label: '업무 현황', icon: LayoutDashboard },
  { id: 'alerts', label: '의안 알림', icon: BellRing },
  { id: 'pledge', label: '의원 공약', icon: Newspaper },
  { id: 'settings', label: 'AI · API 설정', icon: KeyRound },
  { id: 'popup', label: '팝업', icon: PanelsTopLeft },
  { id: 'post', label: '게시물', icon: Newspaper },
  { id: 'access', label: '접속 기록', icon: ShieldCheck },
] as const
export function Admin() {
  const [state, set] = useState<Dashboard | null>(null)
  const [busy, pending] = useState(true)
  const [tab, select] = useState<Section>('overview')
  const [msg, say] = useState('')
  const [current, edit] = useState<Entry | null>(null)
  const form = useRef<HTMLFormElement>(null)
  async function request(data?: FormData | Record<string, unknown>, message = '') {
    pending(true)
    say('')
    try {
      const res = await fetch(
        '/api/admin',
        data
          ? data instanceof FormData
            ? { method: 'POST', body: data }
            : {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
              }
          : { cache: 'no-store' },
      )
      const result = await res.json()
      if (!res.ok) {
        if (res.status === 401) {
          set(null)
          edit(null)
          select('overview')
          if (!data) return false
        }
        throw new Error(result.error)
      }
      if (result.answer) {
        say('연결 성공 · ' + result.answer)
        set((prev) => prev && { ...prev, used: prev.used + 1 })
        return true
      }
      if (result.settings) choose(result.settings.provider)
      set(result.entries ? result : null)
      edit(null)
      say(message)
      return true
    } catch (e) {
      say(e instanceof Error ? e.message : '연결 상태를 확인하세요.')
      return false
    } finally {
      pending(false)
    }
  }
  useEffect(() => {
    void request()
  }, [])
  const kind = tab === 'pledge' ? '공약' : tab === 'popup' ? '팝업' : '게시물'
  const [provider, choose] = useState('gateway')
  function start(item: Entry | null) {
    edit(item)
    say('')
    form.current?.reset()
    requestAnimationFrame(() => {
      form.current?.scrollIntoView({ block: 'start' })
      form.current
        ?.querySelector<HTMLInputElement>('input[name=title]')
        ?.focus({ preventScroll: true })
    })
  }
  const message = (
    <p className="feedback" aria-live="polite">
      {busy ? '처리 중입니다…' : msg}
    </p>
  )
  return (
    <main className="manage">
      <div className="adminBar">
        <div className="wrap row">
          <Link href="/">
            <img src="/images/common/council-mark.svg" width="32" height="32" alt="" />
            마포구의회 <small>의회사무국</small>
          </Link>
          {state && (
            <button
              disabled={busy}
              onClick={() =>
                request({ action: 'logout' }).then((ok) => {
                  if (ok) select('overview')
                })
              }
            >
              <LogOut size={17} />
              로그아웃
            </button>
          )}
        </div>
      </div>
      {!state ? (
        <section className="adminBox signIn">
          <LockKeyhole size={32} />
          <h1>관리자 로그인</h1>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              void request({ action: 'login', password: data.get('password') })
            }}
          >
            <label>
              관리자 비밀번호
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                maxLength={256}
                required
              />
            </label>
            <button className="primary" disabled={busy}>
              로그인
            </button>
            {message}
          </form>
          <Link href="/">누리집으로 돌아가기</Link>
        </section>
      ) : (
        <div className="wrap">
          <div className="row adminTitle">
            <h1>통합 업무 대시보드</h1>
            <button className="opLink" disabled={busy} onClick={() => request()}>
              <RefreshCw size={16} />
              새로고침
            </button>
            <Link href="/" target="_blank" rel="noopener">
              누리집 보기 <ExternalLink size={16} />
            </Link>
          </div>
          <nav aria-label="관리 메뉴">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                aria-pressed={tab === id}
                disabled={busy}
                onClick={() => {
                  edit(null)
                  choose(state.settings.provider)
                  select(id)
                  say('')
                }}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </nav>
          <div className="serviceLine">
            <span>{state.cloud ? '비공개 클라우드 저장소' : '로컬 저장소'} · 한국 시간 기준</span>
            <span>
              오늘 AI 호출 {state.used} / {state.settings.limit}회
            </span>
          </div>
          {message}
          {tab === 'overview' ? (
            <Office state={state} busy={busy} run={request} go={select} />
          ) : tab === 'alerts' ? (
            <Publisher key={state.revision} state={state} busy={busy} run={request} />
          ) : tab === 'access' ? (
            <Access state={state} busy={busy} run={request} />
          ) : tab === 'settings' ? (
            <div className="editGrid">
              <form
                key={state.revision}
                className="adminBox"
                onSubmit={(e) => {
                  e.preventDefault()
                  const data = new FormData(e.currentTarget)
                  void request(
                    {
                      action: 'settings',
                      revision: state.revision,
                      enabled: data.has('enabled'),
                      limit: data.get('limit'),
                      provider,
                      model: data.get('model'),
                      apiKey: data.get('api'),
                      clear: data.has('clear'),
                    },
                    'API 설정을 저장했습니다.',
                  )
                }}
              >
                <h2>
                  <Settings2 />
                  AI 안내 설정
                </h2>
                <label className="toggle">
                  <input name="enabled" type="checkbox" defaultChecked={state.settings.enabled} />{' '}
                  AI 답변 사용
                </label>
                <p>사용하지 않으면 수록 자료 검색 결과만 표시합니다.</p>
                <label>
                  API 제공자
                  <select value={provider} onChange={(e) => choose(e.target.value)}>
                    <option value="gateway">Vercel AI Gateway</option>
                    <option value="openai">OpenAI API</option>
                  </select>
                </label>
                <label>
                  모델
                  <select key={provider} name="model" defaultValue={state.settings.model}>
                    {models
                      .filter((m) => provider === 'gateway' || m.startsWith('openai/'))
                      .map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                  </select>
                </label>
                {provider === 'openai' ? (
                  <label>
                    OpenAI API 키
                    <input
                      type="password"
                      name="api"
                      autoComplete="off"
                      placeholder={state.hasKey ? '등록됨 · 변경 시에만 입력' : 'sk-…'}
                      required={!state.hasKey}
                      maxLength={503}
                    />
                  </label>
                ) : (
                  <p>Vercel 배포 환경의 서버 인증을 사용합니다.</p>
                )}
                {state.hasKey && provider === 'gateway' && (
                  <label className="toggle">
                    <input type="checkbox" name="clear" />
                    저장한 OpenAI 키 삭제
                  </label>
                )}
                <label>
                  하루 호출 한도 (1~1,000회)
                  <input
                    type="number"
                    name="limit"
                    min="1"
                    max="1000"
                    defaultValue={state.settings.limit}
                    required
                  />
                </label>
                <button className="primary" disabled={busy}>
                  설정 저장
                </button>
              </form>
              <section className="adminBox">
                <h2>연결 확인</h2>
                <p>
                  저장된 모델에 상암동 의원을 질문합니다. 테스트도 오늘의 호출 횟수에 포함되며
                  제공자 요금이 발생할 수 있습니다.
                </p>
                <strong>{state.settings.model}</strong>
                <p>{state.settings.enabled ? 'AI 답변 사용 중' : '자료 검색만 사용 중'}</p>
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() => request({ action: 'test', revision: state.revision })}
                >
                  저장된 API 테스트
                </button>
                <hr />
                <h3>자료와 개인정보</h3>
                <p>
                  질문과 관련 공개 자료만 AI 제공자에게 보냅니다. 대화는 이 누리집의 서버에 저장하지
                  않습니다. API 키는 암호화한 뒤 저장하며 다시 표시하지 않습니다.
                </p>
              </section>
            </div>
          ) : (
            <div className="editGrid">
              <form
                ref={form}
                className="adminBox"
                key={tab + state.revision + (current?.id || '')}
                onSubmit={(e) => {
                  e.preventDefault()
                  const body = new FormData(e.currentTarget)
                  body.set('action', 'entry')
                  body.set('kind', tab)
                  body.set('revision', state.revision)
                  body.set('id', current?.id || '')
                  const file = body.get('file')
                  if (file instanceof File && file.size > 3 * 1024 * 1024) {
                    say('첨부파일은 3MB까지 가능합니다.')
                    return
                  }
                  void request(body, kind + '을 저장했습니다.').then(() => window.scrollTo(0, 0))
                }}
              >
                <h2>
                  {kind} {current ? '수정' : '등록'}
                </h2>
                <label>
                  {tab === 'pledge' ? '공약명' : '제목'}
                  <input name="title" maxLength={100} defaultValue={current?.title} required />
                </label>
                <label>
                  {tab === 'pledge' ? '추진 내용 및 근거 요약' : '본문'}
                  <textarea
                    name="body"
                    maxLength={3000}
                    rows={6}
                    defaultValue={current?.body}
                    required
                  />
                </label>
                <label>
                  {tab === 'pledge' ? '공약 원문 URL (HTTPS 필수)' : '연결 주소 (선택)'}
                  <input
                    name="link"
                    placeholder="/news/agenda 또는 https://…"
                    maxLength={500}
                    defaultValue={current?.link}
                  />
                </label>
                {tab === 'pledge' && (
                  <>
                    <label>
                      의원
                      <select required name="member" defaultValue={current?.pledge?.member || ''}>
                        <option value="">의원 선택</option>
                        {data.members.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} · {m.district}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      추진 상태
                      <select name="stage" defaultValue={current?.pledge?.stage}>
                        {stages.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      이행 근거 URL
                      <input
                        type="url"
                        name="proof"
                        required
                        defaultValue={current?.pledge?.proof}
                      />
                    </label>
                    <label>
                      자료 확인일
                      <input
                        type="date"
                        required
                        name="checked"
                        max={state.today}
                        defaultValue={current?.pledge?.checked || state.today}
                      />
                    </label>
                  </>
                )}
                <div className="period">
                  <label>
                    공개 시작일
                    <input type="date" name="start" defaultValue={current?.start} />
                  </label>
                  <label>
                    공개 종료일
                    <input type="date" name="end" defaultValue={current?.end} />
                  </label>
                </div>
                <p>비워 두면 날짜 제한이 없습니다. 종료일은 해당 일자까지 포함합니다.</p>
                <label>
                  첨부파일 (선택 · 최대 3MB)
                  <input
                    type="file"
                    name="file"
                    accept={
                      'image/png,image/jpeg,image/webp' + (tab === 'post' ? ',application/pdf' : '')
                    }
                  />
                </label>
                <p>
                  JPG, PNG, WebP{tab === 'post' ? ' 또는 PDF' : ''} 파일 1개를 선택하세요. 이미지는
                  WebP로 저장됩니다.
                </p>
                {current?.file && (
                  <>
                    <a href={fileUrl(current)} target="_blank" rel="noopener">
                      {current.file.name} <ExternalLink size={16} />
                    </a>
                    <label className="toggle">
                      <input name="clear" type="checkbox" />
                      기존 파일 삭제
                    </label>
                  </>
                )}
                <label className="toggle">
                  <input type="checkbox" name="enabled" defaultChecked={current?.enabled} />
                  공개 기간에 누리집에 표시
                </label>
                <p>
                  {tab === 'pledge'
                    ? '공개하면 해당 의원의 공약 대시보드에 반영됩니다.'
                    : tab === 'popup'
                      ? '공개하면 첫 화면에 팝업으로 표시됩니다.'
                      : '공개하면 공지사항과 통합검색, AI 안내에 반영됩니다.'}
                </p>
                <div className="actions">
                  <button disabled={busy} className="primary">
                    {current ? '수정 저장' : '등록'}
                  </button>
                  {current && (
                    <button type="button" className="secondary" onClick={() => start(null)}>
                      취소
                    </button>
                  )}
                </div>
              </form>
              <section className="adminBox">
                <div className="row">
                  <h2>{kind} 목록</h2>
                  <button className="secondary" onClick={() => start(null)}>
                    <Plus size={16} />
                    새로 작성
                  </button>
                </div>
                {!state.entries.some((e) => e.kind === tab) && <p>등록한 {kind}이 없습니다.</p>}
                {state.entries
                  .filter((e) => e.kind === tab)
                  .map((e) => (
                    <article key={e.id}>
                      <small>
                        {statusOf(e, state.today)}　{e.start || '시작일 없음'} ~{' '}
                        {e.end || '종료일 없음'}
                      </small>
                      <h3>
                        {e.pledge && data.members.find((m) => m.id === e.pledge?.member)?.name}{' '}
                        {e.title}
                      </h3>
                      <details>
                        <summary>미리보기</summary>
                        <div className="publication">
                          {e.file?.type.startsWith('image/') && <img src={fileUrl(e)} alt="" />}
                          <p>{e.body}</p>
                        </div>
                      </details>
                      <div className="actions">
                        {tab === 'post' && statusOf(e, state.today) === '공개' && (
                          <a href={'/posts/' + e.id} target="_blank" rel="noopener">
                            게시물 보기
                          </a>
                        )}
                        <button className="secondary" disabled={busy} onClick={() => start(e)}>
                          수정
                        </button>
                        <button
                          className="secondary"
                          disabled={busy}
                          onClick={() => {
                            if (confirm('‘' + e.title + '’ 항목과 첨부파일을 삭제할까요?'))
                              void request(
                                { action: 'delete', id: e.id, revision: state.revision },
                                '삭제했습니다.',
                              )
                          }}
                        >
                          삭제
                        </button>
                      </div>
                    </article>
                  ))}
              </section>
            </div>
          )}
        </div>
      )}
    </main>
  )
}
