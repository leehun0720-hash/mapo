'use client'
import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  BellRing,
  CalendarDays,
  Check,
  ChevronRight,
  Circle,
  ClipboardList,
  FileText,
  History,
  PencilLine,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { data } from '../../model'
import { statusOf, type Dashboard } from '../../content'
import { dateInKorea, indexedBills, isDecided, states, teams, type Task } from '../../alerts'
import { matches } from '../../logic'

type Props = {
  state: Dashboard
  busy: boolean
  run: (payload: Record<string, unknown>, message: string) => Promise<boolean>
}
type Tab = 'pledge' | 'post' | 'popup' | 'alerts'
const titles = { post: '게시물', popup: '팝업', pledge: '공약' }
function dueLabel(due: string, day: string) {
  const n = Math.round((Date.parse(due) - Date.parse(day)) / 86400000)
  return n < 0 ? -n + '일 지남' : n === 0 ? '오늘 마감' : 'D−' + n
}
export function Office({ state: s, busy, run, go }: { go: (tab: Tab) => void } & Props) {
  const [filter, select] = useState('진행 중')
  const [team, setTeam] = useState('')
  const [editing, edit] = useState<Partial<Task> | null>(null)
  const current = s.tasks.filter((t) => !t.done)
  const urgent = current.filter((t) => t.due <= s.today)
  const list = s.tasks
    .filter(
      (t) =>
        (!team || t.team === team) &&
        (filter === '완료' ? t.done : !t.done && (filter !== '기한 임박' || t.due <= s.today)),
    )
    .sort((a, b) => a.due.localeCompare(b.due))
  const published = s.entries.filter((e) => statusOf(e, s.today) === '공개')
  const planned = s.entries.filter((e) => statusOf(e, s.today) === '예약')
  const schedule = s.entries
    .flatMap((e) =>
      statusOf(e, s.today) === '예약'
        ? [{ date: e.start, label: '공개', e }]
        : e.end && statusOf(e, s.today) === '공개'
          ? [{ date: e.end, label: '종료', e }]
          : [],
    )
    .sort((a, b) => a.date.localeCompare(b.date))
  const members = new Set(published.flatMap((e) => (e.pledge ? [e.pledge.member] : [])))
  const action = (body: Record<string, unknown>) =>
    run({ action: 'task', revision: s.revision, ...body }, '업무 목록을 변경했습니다.')
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (
      await action({
        op: 'save',
        id: editing?.id || '',
        ...Object.fromEntries(new FormData(e.currentTarget)),
      })
    ) {
      edit(null)
      setTeam('')
      select(editing?.done ? '완료' : '진행 중')
    }
  }
  return (
    <>
      <section className="opsIntro">
        <div>
          <small>{s.today.replaceAll('-', '.')}　·　의회사무국</small>
          <h2>
            {urgent.length
              ? '오늘까지 확인할 업무가 ' + urgent.length + '건 있습니다.'
              : '오늘까지 남은 업무가 없습니다.'}
          </h2>
          <p>
            진행 중 {current.length}건　·　공개 예약 {planned.length}건　·　최근 의안 알림{' '}
            {s.updates[0] ? dateInKorea(s.updates[0].at) : '없음'}
          </p>
        </div>
        <button
          onClick={() => {
            edit({})
            requestAnimationFrame(() =>
              document.querySelector<HTMLInputElement>('#newTask')?.focus(),
            )
          }}
        >
          <Plus size={18} />
          업무 추가
        </button>
      </section>
      <div className="opsCounts">
        <button
          onClick={() => {
            select('기한 임박')
            setTeam('')
            document.getElementById('work')?.scrollIntoView()
          }}
        >
          <ClipboardList />
          기한 임박
          <b>
            {urgent.length}
            <small>건</small>
          </b>
          <span>오늘 마감·기한 경과</span>
        </button>
        <button onClick={() => go('post')}>
          <FileText />
          공개 콘텐츠
          <b>
            {published.length}
            <small>건</small>
          </b>
          <span>게시물·팝업·공약 합계</span>
        </button>
        <button onClick={() => go('pledge')}>
          <Users />
          공약 공개 의원
          <b>
            {members.size}
            <small> / {data.members.length}명</small>
          </b>
          <span>의원별 공약 관리</span>
        </button>
        <button onClick={() => go('alerts')}>
          <BellRing />
          의안 알림
          <b>
            {s.updates.length}
            <small>건</small>
          </b>
          <span>알림 작성·기록 확인</span>
        </button>
      </div>
      <div className="opsGrid">
        <section className="adminBox" id="work">
          <div className="row">
            <h2>공동 업무</h2>
            <button className="opLink" onClick={() => edit({})}>
              <Plus size={17} />
              업무 추가
            </button>
          </div>
          {editing && (
            <form key={editing.id || 'new'} className="taskForm" onSubmit={save}>
              <label>
                업무명
                <input
                  id="newTask"
                  maxLength={80}
                  defaultValue={editing.title}
                  name="title"
                  required
                  placeholder="예) 본회의 안내문 검토"
                />
              </label>
              <div className="period">
                <label>
                  담당
                  <select name="team" defaultValue={editing.team || team || teams[0]}>
                    {teams.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
                <label>
                  기한
                  <input name="due" type="date" defaultValue={editing.due || s.today} required />
                </label>
              </div>
              <p>내부 공유용입니다. 개인정보나 민원 원문을 입력하지 마세요.</p>
              <div className="actions">
                <button disabled={busy} className="primary">
                  업무 저장
                </button>
                <button className="secondary" type="button" onClick={() => edit(null)}>
                  취소
                </button>
              </div>
            </form>
          )}
          <div className="taskFilters">
            {['진행 중', '기한 임박', '완료'].map((t) => (
              <button key={t} onClick={() => select(t)} aria-pressed={filter === t}>
                {t}
              </button>
            ))}
            <select aria-label="담당별 필터" value={team} onChange={(e) => setTeam(e.target.value)}>
              <option value="">전체 담당</option>
              {teams.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          {!list.length && (
            <div className="opsEmpty">
              <ClipboardList size={28} />
              <p>
                {s.tasks.length
                  ? '조건에 맞는 업무가 없습니다.'
                  : '업무와 담당 부서, 마감일을 등록해 보세요.'}
              </p>
            </div>
          )}
          {list.map((t) => (
            <article className="taskLine" key={t.id}>
              <button
                disabled={busy}
                onClick={() => action({ op: 'toggle', id: t.id })}
                aria-label={t.title + (t.done ? ' 다시 열기' : ' 완료 처리')}
              >
                {t.done ? <Check /> : <Circle size={20} />}
              </button>
              <div>
                <h3>{t.title}</h3>
                <span>
                  {t.team} · {t.due}　<b>{t.done ? '완료' : dueLabel(t.due, s.today)}</b>
                </span>
              </div>
              <button
                aria-label={t.title + ' 수정'}
                onClick={() => {
                  edit(t)
                  document.getElementById('work')?.scrollIntoView()
                }}
              >
                <PencilLine size={17} />
              </button>
              <button
                disabled={busy}
                aria-label={t.title + ' 삭제'}
                onClick={() => {
                  if (confirm('공동 업무에서 이 항목을 삭제할까요?'))
                    void action({ op: 'delete', id: t.id }).then((ok) => {
                      if (ok) edit(null)
                    })
                }}
              >
                <Trash2 size={17} />
              </button>
            </article>
          ))}
        </section>
        <aside>
          <section className="adminBox">
            <h2>
              <CalendarDays size={21} />
              공개 일정
            </h2>
            {!schedule.length && <p>예정된 공개·종료 일정이 없습니다.</p>}
            {schedule.slice(0, 6).map(({ e, date, label }) => (
              <button className="opsSchedule" key={e.id} onClick={() => go(e.kind)}>
                <span>
                  <small>
                    {date}　{titles[e.kind]} {label}
                  </small>
                  {e.title}
                </span>
                <ChevronRight size={18} />
              </button>
            ))}
            <div className="opsActions">
              <button onClick={() => go('post')}>게시물 관리</button>
              <button onClick={() => go('popup')}>팝업 관리</button>
            </div>
          </section>
          <section className="adminBox">
            <h2>
              <History size={21} />
              최근 변경
            </h2>
            {!s.activity.length && <p>첫 변경 사항부터 기록됩니다.</p>}
            {s.activity.slice(0, 5).map((a, i) => (
              <div className="opsLog" key={i}>
                <small>
                  {dateInKorea(a.at).slice(5)}　{a.action}
                </small>
                {a.title}
              </div>
            ))}
          </section>
          <Link className="opLink" href="/open/help?q=contacts" target="_blank">
            업무별 연락처·응대 안내문 <ArrowUpRight size={16} />
          </Link>
        </aside>
      </div>
    </>
  )
}

export function Publisher({ state: s, busy, run }: Props) {
  const [mode, modeSet] = useState('existing')
  const [q, query] = useState('')
  const [url, pick] = useState('')
  const [result, choose] = useState('접수')
  const [preview, review] = useState<Record<string, string> | null>(null)
  const catalog = indexedBills(data.bills, s.updates)
  const current = catalog.find((b) => b.url === url)
  const list = catalog.filter((b) => matches(q, b.billNo, b.title))
  function prepare(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    if (mode === 'existing' && current) {
      fields.billNo = current.billNo
      fields.title = current.title
      fields.url = current.url
    }
    review({ ...fields, mode, result })
  }
  async function publish() {
    if (
      await run(
        { ...preview, action: 'announce', revision: s.revision, confirmed: 'yes' },
        '알림함에 게시했습니다. 기기 푸시 접수 결과는 새로고침해 확인하세요.',
      )
    )
      review(null)
  }
  return (
    <div className="editGrid">
      <section className="adminBox">
        <h2>
          <BellRing size={21} />
          의안 소식 등록
        </h2>
        <p>공식 원문을 확인한 뒤 등록하면 검색 결과와 주민 알림함에 함께 반영됩니다.</p>
        <form onSubmit={prepare} hidden={!!preview}>
          <div className="taskFilters">
            {[
              ['existing', '처리 현황 변경'],
              ['new', '신규 의안'],
            ].map(([id, n]) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === mode}
                onClick={() => {
                  modeSet(id)
                  pick('')
                  choose('접수')
                }}
              >
                {n}
              </button>
            ))}
          </div>
          {mode === 'existing' ? (
            <>
              <label>
                의안 찾기
                <input
                  type="search"
                  placeholder="의안명 또는 의안번호"
                  value={q}
                  onChange={(e) => {
                    query(e.target.value)
                    pick('')
                  }}
                />
              </label>
              <label>
                대상 의안
                <select required value={url} onChange={(e) => pick(e.target.value)}>
                  <option value="">검색 결과 {list.length}건 중 선택</option>
                  {list.map((b) => (
                    <option key={b.url} value={b.url}>
                      {b.billNo} · {b.title} · {b.proposedAt}
                    </option>
                  ))}
                </select>
              </label>
              {current && (
                <p>
                  {current.title} · 현재 {current.result}　
                  <a className="opLink" href={url} target="_blank" rel="noreferrer">
                    원문 확인 ↗
                  </a>
                </p>
              )}
            </>
          ) : (
            <>
              <label>
                의안번호
                <input
                  name="billNo"
                  pattern="[0-9]{1,6}-[0-9]{1,6}"
                  placeholder="26-000"
                  required
                />
              </label>
              <label>
                공식 의안명
                <input name="title" maxLength={200} required />
              </label>
              <label>
                제안일
                <input name="proposed" type="date" max={s.today} required />
              </label>
              <label>
                공식 의안 상세 주소
                <input
                  name="url"
                  type="url"
                  placeholder="https://council.mapo.seoul.kr/kr/assembly/bill.do?…"
                  required
                />
              </label>
            </>
          )}
          <label>
            새 처리 상태
            <select value={result} onChange={(e) => choose(e.target.value)}>
              {states.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          {isDecided(result) && (
            <label>
              처리일
              <input name="decided" type="date" max={s.today} required />
            </label>
          )}
          <label>
            구민 안내문
            <textarea
              name="note"
              required
              maxLength={240}
              rows={4}
              placeholder="주민에게 필요한 변경 사항을 240자 이내로 작성하세요."
            />
          </label>
          <button className="primary" disabled={busy}>
            알림 미리보기
          </button>
        </form>
        {preview && (
          <div className="opsReview">
            <small>게시 전 최종 확인</small>
            <h3>
              {preview.billNo} · {preview.title}
            </h3>
            <b>
              {preview.result} {preview.decided}
            </b>
            <p>{preview.note}</p>
            <a
              className="opLink"
              target="_blank"
              rel="noreferrer"
              href={
                /^https:\/\/council\.mapo\.seoul\.kr\//.test(preview.url)
                  ? preview.url
                  : 'https://council.mapo.seoul.kr/kr/assembly/bill.do'
              }
            >
              공식 자료 대조 ↗
            </a>
            <p>
              내용을 확인하고 게시하면 해당 의안·제목 키워드 구독자에게 알림이 전송됩니다. 전송된
              푸시는 회수할 수 없습니다.
            </p>
            <div className="actions">
              <button className="primary" disabled={busy} onClick={publish}>
                확인 후 게시·발송
              </button>
              <button className="secondary" disabled={busy} onClick={() => review(null)}>
                <X size={16} />
                수정
              </button>
            </div>
          </div>
        )}
      </section>
      <section className="adminBox">
        <h2>게시 기록</h2>
        <p>기기 푸시 접수 건수는 알림 서비스가 요청을 수락한 수입니다.</p>
        {!s.updates.length && <p>게시한 의안 알림이 없습니다.</p>}
        {s.updates.map((e, i) => (
          <article key={e.seq}>
            <small>
              {dateInKorea(e.at)} · {e.bill.billNo}
            </small>
            <h3>{e.bill.title}</h3>
            <p>
              {e.bill.result} · {e.note}
            </p>
            {i === 0 && (
              <b>
                {s.receipt?.seq === e.seq
                  ? '푸시 접수 ' +
                    s.receipt.accepted +
                    ' · 만료 ' +
                    s.receipt.expired +
                    ' · 실패 ' +
                    s.receipt.failed
                  : '푸시 접수 결과 미확인'}
              </b>
            )}
          </article>
        ))}
      </section>
    </div>
  )
}
