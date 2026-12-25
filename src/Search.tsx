'use client'
import { useState } from 'react'
import { HelpHit } from './Resident'
import { findHelp } from './help'
import { AlertStatus, WatchButton, useBills } from './Notifications'
import Link from 'next/link'
import { ArrowRight, Search, FileText, Video } from 'lucide-react'
import { taskQuery, aliases, normalize, matchMember, matches, cleanQuery } from './logic'
import { data, orderedMembers, official, menus, videoLinks, articleUrl, disclosures, videos } from './model'
import { Ext } from './Shell'
import type { Entry } from './content'
import { PostRow } from './Publication'
import { MemberCard } from './Members'

type Bill = (typeof data.bills)[number]
export function BillCard({ bill: b }: { bill: Bill }) {
  return (
    <article className="result bill">
      <div className="meta">
        <b>의안번호 {b.billNo}</b>
        <span>
          처리결과 <strong>{b.result === '-' ? '미기재' : b.result}</strong>
        </span>
      </div>
      <h3>{b.title}</h3>
      <div className="facts">
        <span>
          처리일 <b>{b.decidedAt || '미기재'}</b>
        </span>
        {b.proposer && <span>발의자 {b.proposer}</span>}
        {b.committee && <span>{b.committee}</span>}
      </div>
      <div className="billActions">
        <Ext href={b.url}>의안 원문</Ext>
        <WatchButton bill={b} />
      </div>
    </article>
  )
}
export function LawCard({ law: l, q = '' }: { law: (typeof data.laws)[number]; q?: string }) {
  const list = l.names.filter((n) => matches(q, n))
  const first = list[0] || l.names[0]
  return (
    <article className="result">
      <div className="meta">
        <b>입법예고 {l.no}번</b>
        <span>
          의견 제출 기한 <strong>{l.deadline || '공고문 확인'}</strong>
        </span>
      </div>
      <h3>{first}</h3>
      {l.names.length > 1 && (
        <details>
          <summary>함께 공고한 조례 {l.names.length - 1}건</summary>
          <ul>
            {l.names
              .filter((n) => n !== first)
              .map((n) => (
                <li key={n}>{n}</li>
              ))}
          </ul>
        </details>
      )}
      <p>등록일 {l.date}</p>
      <Ext href={l.url}>공고문과 첨부파일</Ext>
    </article>
  )
}
function Minute({ r }: { r: (typeof data.minutes)[number] }) {
  return (
    <div className="listrow">
      <div>
        <h3>
          {'draft' in r && r.draft ? '[임시] ' : ''}
          {r.title}
        </h3>
        <p>{r.date}</p>
      </div>
      <Ext href={r.url}>
        <FileText size={16} />
        회의록 원문
      </Ext>
    </div>
  )
}
type Item = { title: string; href: string; meta: string; url?: string }
export function Row({ item }: { item: Item }) {
  return (
    <div className="listrow">
      <div>
        <h3>{item.title}</h3>
        <p>{item.meta}</p>
      </div>
      <Ext href={articleUrl(item)}>상세 보기</Ext>
    </div>
  )
}
export function Empty({ query }: { query: string }) {
  return (
    <div className="empty">
      <h3>{query ? '‘' + query + '’ 검색 결과가 없습니다.' : '수록된 자료가 없습니다.'}</h3>
      <p>검색어를 줄이거나 공식 누리집의 전체 자료를 확인하세요.</p>
      <Ext
        className="secondary"
        href={
          official + '/open/search.do?mode=process&keyword=' + encodeURIComponent(cleanQuery(query))
        }
      >
        공식 누리집 전체 검색
      </Ext>
    </div>
  )
}
export function Results({ q: raw, posts: extra }: { q: string; posts: Entry[] }) {
  const [tab, setTab] = useState('전체')
  const q = taskQuery(raw)
  const hit = Object.hasOwn(aliases, normalize(q)) ? aliases[normalize(q)] : undefined
  const links = [
    ['청소년의회', '/youth'],
    ...menus.flatMap((m) => m.items),
    ...disclosures.map((d) => [d.name, d.path]),
  ]
  const menuItems = links
    .filter(([title, p], i) => links.findIndex(([t, url]) => t === title && p === url) === i)
    .filter(([title, p]) => p === hit || matches(q, title))
    .sort((a, b) => Number(b[1] === hit) - Number(a[1] === hit))
  const bills = useBills().filter((b) =>
    matches(q, b.title, b.billNo, b.proposer, b.committee, b.result),
  )
  const members = orderedMembers.filter((m) => matchMember(m, q))
  const laws = data.laws.filter((l) => matches(q, '입법예고', String(l.no), ...l.names))
  const minutes = data.minutes.filter((m) => matches(q, '회의록', m.title, m.date))
  const posts = [...data.posts, ...data.press].filter((p) => matches(q, p.title, p.meta))
  const speeches = data.speeches.filter((r) => matches(q, r.type, r.title, r.date))
  const terms = data.terms.filter((t) => matches(q, t.title, t.text))
  const films = videos.filter((v) => matches(q, '영상회의록', v.title, v.date))
  const groups = [
    { name: '구민 안내', items: findHelp(raw).map((t) => <HelpHit key={t.id} topic={t} />) },

    {
      name: '메뉴',
      items: menuItems.map(([t, p]) =>
        p.startsWith('http') ? (
          <Ext key={t + p} href={p}>
            {t}
          </Ext>
        ) : (
          <Link className="destination" href={p} key={t + p}>
            {t}
            <ArrowRight size={18} />
          </Link>
        ),
      ),
    },
    { name: '의안', items: bills.map((b) => <BillCard key={b.url} bill={b} />) },
    { name: '의원', items: members.map((m) => <MemberCard key={m.id} m={m} />) },
    { name: '회의록', items: minutes.map((m) => <Minute key={m.url} r={m} />) },
    {
      name: '영상',
      items: films.map((v) => (
        <div className="listrow" key={v.title}>
          <div>
            <h3>{v.title}</h3>
            <p>{v.date}</p>
          </div>
          <Ext href={videoLinks.본회의}>
            <Video size={16} />
            공식 영상 목록
          </Ext>
        </div>
      )),
    },
    {
      name: '발언',
      items: speeches.map((r) => (
        <div key={r.url} className="listrow">
          <div>
            <h3>
              {r.type} · {r.title}
            </h3>
            <p>{r.date}</p>
          </div>
          <div className="actions">
            <Ext href={r.url}>발언 원문</Ext>
            <Ext href={videoLinks[r.type]}>영상 목록</Ext>
          </div>
        </div>
      )),
    },
    { name: '입법예고', items: laws.map((l) => <LawCard key={l.no} law={l} q={q} />) },
    {
      name: '소식·자료',
      items: [
        ...extra
          .filter((e) => matches(q, e.title, e.body, '공지사항'))
          .map((e) => <PostRow key={e.id} entry={e} />),
        ...posts.map((p, i) => <Row key={i} item={p} />),
      ],
    },
    {
      name: '용어',
      items: terms.map((t) => (
        <details className="term" key={t.title}>
          <summary>{t.title}</summary>
          <p>{t.text}</p>
        </details>
      )),
    },
  ]
    .filter((g) => g.items.length)
    .sort((a, b) =>
      raw !== q && members.length ? Number(b.name === '의원') - Number(a.name === '의원') : 0,
    )
  const total = groups.reduce((n, g) => n + g.items.length, 0)
  return (
    <>
      <AlertStatus />
      {raw !== q && (
        <p>
          ‘{raw}’에서 ‘{q}’ 핵심어로 찾았습니다.
        </p>
      )}
      {!q ? (
        <div className="suggest">
          <b>추천 검색어</b>
          {['주차', '상암동', '예산', '입법예고'].map((k) => (
            <Link href={'/open/search?q=' + k} key={k}>
              #{k}
            </Link>
          ))}
        </div>
      ) : (
        <>
          <div className="row results-heading">
            <h2>
              ‘{q}’ 수록 자료 검색 결과 <b>{total}건</b>
            </h2>
            {total > 0 && (
              <Ext
                href={
                  official +
                  '/open/search.do?mode=process&keyword=' +
                  encodeURIComponent(cleanQuery(q))
                }
              >
                공식 누리집 전체 검색
              </Ext>
            )}
          </div>
          {!total ? (
            <Empty query={q} />
          ) : (
            <>
              {groups.length > 1 && (
                <div className="filters">
                  {['전체', ...groups.map((g) => g.name)].map((n) => (
                    <button key={n} aria-pressed={tab === n} onClick={() => setTab(n)}>
                      {n}
                    </button>
                  ))}
                </div>
              )}
              {groups
                .filter((g) => tab === '전체' || tab === g.name)
                .map((g) => (
                  <section className="resultgroup" key={g.name}>
                    <h2>
                      {g.name} <b>{g.items.length}</b>
                    </h2>
                    <div className={g.name === '의원' ? 'cards' : ''}>{g.items}</div>
                  </section>
                ))}
            </>
          )}
        </>
      )}
    </>
  )
}
export function Collection({
  path,
  initial,
  termOnly = false,
}: {
  path: string
  initial: string
  termOnly?: boolean
}) {
  const [q, setQ] = useState(initial)
  const [visible, show] = useState(10)
  const [filter, setFilter] = useState('')
  const bill = path === '/assembly/bill',
    law = path === '/news/law',
    term = path === '/open/term'
  const catalog = useBills()
  const filters = bill
    ? [...new Set(catalog.map((b) => b.result))]
    : law || term
      ? []
      : [...new Set(data.minutes.map((m) => m.title.split(' ').at(-1)!))]
  const label = bill
    ? '의안명, 의안번호, 발의자'
    : law
      ? '조례명 또는 공고 번호'
      : term
        ? '의회 용어'
        : '회의 이름, 회차 또는 날짜'
  const items = bill
    ? catalog
        .filter(
          (b) =>
            (!termOnly || b.billNo.startsWith('26-')) &&
            (!filter || b.result === filter) &&
            matches(q, b.title, b.billNo, b.proposer, b.committee),
        )
        .map((b) => <BillCard key={b.url} bill={b} />)
    : law
      ? data.laws
          .filter((l) => matches(q, String(l.no), ...l.names))
          .map((l) => <LawCard key={l.no} law={l} q={q} />)
      : term
        ? data.terms
            .filter((t) => matches(q, t.title, t.text))
            .map((t) => (
              <details className="term" key={t.title}>
                <summary>{t.title}</summary>
                <p>{t.text}</p>
              </details>
            ))
        : data.minutes
            .filter(
              (m) =>
                (!filter || m.title.split(' ').at(-1) === filter) && matches(q, m.title, m.date),
            )
            .map((m) => <Minute key={m.url} r={m} />)
  return (
    <>
      {path === '/assembly/details' && (
        <details className="term">
          <summary>공식 회의록 전체 검색</summary>
          <div className="actions">
            {[
              ['최근 회의록', 'late'],
              ['회차별 검색', 'session'],
              ['회의별 검색', 'committee'],
              ['연도별 검색', 'year'],
              ['상세 검색', 'details'],
            ].map(([title, slug]) => (
              <Ext className="secondary" key={slug} href={official + '/assembly/' + slug + '.do'}>
                {title}
              </Ext>
            ))}
          </div>
        </details>
      )}
      {bill && (
        <>
          <AlertStatus />
          <Link className="billInvite" href="/assembly/alerts">
            <span>관심 의안·키워드 알림</span>
            <b>
              알림함 열기 <ArrowRight size={17} />
            </b>
          </Link>
        </>
      )}
      {termOnly && (
        <div className="row">
          <b>제10대 접수 의안</b>
          <Link className="secondary" href="/assembly/bill">
            수록 의안 전체
          </Link>
        </div>
      )}
      <div className="collection">
        <label className="findinput">
          <Search size={21} />
          <input
            type="search"
            aria-label={label}
            placeholder={label}
            value={q}
            maxLength={100}
            onChange={(e) => {
              setQ(e.target.value)
              show(10)
            }}
          />
        </label>
        {filters.length > 0 && (
          <select
            value={filter}
            aria-label={bill ? '처리결과' : '회의 구분'}
            onChange={(e) => {
              setFilter(e.target.value)
              show(10)
            }}
          >
            <option value="">{bill ? '모든 처리결과' : '모든 회의'}</option>
            {filters.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        )}
        <button
          className="secondary"
          onClick={() => {
            setQ('')
            setFilter('')
            show(10)
          }}
        >
          초기화
        </button>
      </div>
      <div className="row results-heading">
        <h3 role="status">
          수록 자료 <b>{items.length}건</b>
        </h3>
        <Ext
          href={
            official +
            (bill
              ? '/assembly/bill.do?subject=' + encodeURIComponent(cleanQuery(q))
              : law
                ? '/news/bbsLaw.do'
                : term
                  ? '/open/term.do'
                  : '/assembly/late.do')
          }
        >
          공식 누리집 전체 자료
        </Ext>
      </div>
      {items.length ? items.slice(0, visible) : <Empty query={q} />}
      {visible < items.length && (
        <button className="secondary showMore" onClick={() => show((x) => x + 10)}>
          더 보기 ({visible}/{items.length})
        </button>
      )}
    </>
  )
}
