'use client'
import records from './records.json'
import { stages, type Entry } from './content'
import { useBills } from './Notifications'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { Search, ChevronRight, ChevronLeft, X } from 'lucide-react'
import { areas, district, data, standingCommittees } from './model'
import { matchMember, orderMembers } from './logic'
import { Ext } from './Shell'

import { DistrictMap } from './District'
const modes = [
  ['name', '인명별'],
  ['district', '지역구별'],
  ['committee', '위원회별'],
  ['party', '정당별'],
]
type Member = (typeof data.members)[number]
export function MemberCard({ m, committee }: { m: Member; committee?: string }) {
  const role = committee ? (m.role.startsWith(committee + ' ') ? m.role.slice(committee.length + 1) : m.career.includes(committee + ' 부위원장') ? '부위원장' : '위원') : m.role
  return (
    <Link className="membercard" href={'/member/' + m.id}>
      <img
        alt=""
        width={76}
        height={94}
        loading="lazy"
        src={'/images/members/member-' + m.id + '.jpg'}
      />
      <div>
        <h3>
          {m.name} <small>{role}</small>
        </h3>
        <p>
          {m.district} {m.dongs.join(' · ')}
        </p>
        <p>{m.party}</p>
      </div>
      <ChevronRight size={18} />
    </Link>
  )
}
export function Profile({ m, pledges }: { m: Member; pledges: Entry[] }) {
  const [stage, filter] = useState('')
  const rows = pledges.filter((p) => !stage || p.pledge?.stage === stage)
  const bills = useBills().filter(
    (b) => b.proposedAt >= '2026.07.01' && b.proposer.startsWith(m.name + ' '),
  )
  const minutes = records[m.id as keyof typeof records] || []

  return (
    <>
      <section className="profile">
        <img alt={m.name + ' 의원'} src={'/images/members/member-' + m.id + '.jpg'} />
        <div>
          <h2>
            {m.name} {m.role}
          </h2>
          <p>
            {m.party} · {m.district} {m.dongs.join(', ')}
          </p>
          {m.committees.length > 0 && <p>{m.committees.join(' · ')}</p>}
          <div className="actions">
            <Ext
              className="primary"
              href={'https://council.mapo.seoul.kr/member/' + m.id + '/main.do'}
            >
              공식 의원 홈페이지
            </Ext>
            <Link className="secondary" href="/open/help?q=members">
              의원사무실 문의
            </Link>
            <Link className="secondary" href="/member/active">
              전체 의원
            </Link>
          </div>
        </div>
      </section>
      <section className="pledges" id="pledges">
        <h2>공약 대시보드</h2>
        <p>
          {m.district} · {m.name} 의원
        </p>
        <div className="pstats">
          {['', ...stages].map((s) => (
            <button
              key={s}
              disabled={!pledges.length}
              aria-pressed={stage === s}
              onClick={() => filter(s)}
            >
              {s || '등록 공약'}
              <b>
                {pledges.length
                  ? pledges.filter((p) => !s || p.pledge?.stage === s).length + '건'
                  : '—'}
              </b>
            </button>
          ))}
        </div>
        {!pledges.length ? (
          <p>공약 원문과 추진 근거를 확인한 자료가 아직 없습니다. 이행률은 산정하지 않았습니다.</p>
        ) : (
          <>
            <p role="status">
              {stage || '전체'} {rows.length}건 · 등록된 공약 기준
            </p>
            {rows.map((e) => (
              <details className="term" key={e.id}>
                <summary>
                  {e.pledge?.stage} · {e.title}
                </summary>
                <p>{e.body}</p>
                <p>확인일 {e.pledge?.checked}</p>
                <div className="actions">
                  <Ext href={e.link}>공약 원문</Ext>
                  <Ext href={e.pledge!.proof}>추진 근거</Ext>
                </div>
              </details>
            ))}
          </>
        )}
        <details>
          <summary>선거공보 찾는 방법</summary>제9회 전국동시지방선거 →{' '}
          {m.district === '비례대표' ? '기초의원비례대표선거' : '구·시·군의회의원선거'} → 서울특별시
          → 마포구 · {m.district} · {m.party}
        </details>
        <div className="actions">
          <Ext href="https://policy.nec.go.kr/plc/commiment/initUELCommiment.do?menuId=WINNR2">
            선관위 당선인 공약
          </Ext>
          <Link href="/open/request">의회에 의견 보내기</Link>
        </div>
      </section>
      <h2>최근 발언회의록</h2>
      {minutes.map(([t, url]) => (
        <div className="listrow" key={url}>
          <Ext href={url}>{t}</Ext>
        </div>
      ))}
      {bills.length > 0 && (
        <>
          <h2>제10대 발의의안 · 수록분</h2>
          {bills.map((b) => (
            <div className="listrow" key={b.url}>
              <Ext href={b.url}>{b.title}</Ext>
              <span>
                {b.billNo} · {b.result}
              </span>
            </div>
          ))}
        </>
      )}
      <section className="personal">
        <h2>{m.name} 의원의 의정활동</h2>
        <div className="cards">
          {[
            ['인사말', 'greeting'],
            ['발의의안', 'bill'],
            ['발언회의록', 'minutes'],
            ['발언영상', 'vod'],
            ['언론보도', 'bbsPress'],
            ['의정갤러리', 'bbsGallery'],
          ].map(([name, page]) => (
            <Ext
              key={page}
              href={'https://council.mapo.seoul.kr/member/' + m.id + '/' + page + '.do'}
            >
              {name}
            </Ext>
          ))}
        </div>
      </section>
      <section className="bio">
        <h2>소속과 약력</h2>
        <ul>
          {m.career.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </section>
    </>
  )
}
export function Members({
  initial = 'district',
  query = '',
}: {
  initial?: string
  query?: string
}) {
  const [q, setQ] = useState(query)
  const [mode, setMode] = useState(initial)
  const [filter, choose] = useState('')
  const options =
    mode === 'committee'
      ? standingCommittees
      : mode === 'party'
        ? ['더불어민주당', '국민의힘', ...new Set(data.members.map((m) => m.party).filter(p => p !== '더불어민주당' && p !== '국민의힘'))]
        : mode === 'district'
          ? areas
          : []
  const selectedCommittee = mode === 'committee' ? (filter || (standingCommittees.includes(q) ? q : '')) : undefined
  const members = orderMembers(data.members.filter(
      (m) =>
        matchMember(m, q) &&
        (!filter || m.district === filter || m.party === filter || m.committees.includes(filter)),
    ), selectedCommittee)
  function select(f: string) {
    choose(filter === f ? '' : f)
    setQ('')
  }
  const selected =
    filter ||
    (q && members.length && members.every((m) => m.district === members[0].district)
      ? members[0].district
      : '')
  const active = !!(q || filter)
  return (
    <div className="members">
      <div className="tabs">
        {modes.map(([id, n]) => (
          <button
            key={id}
            aria-pressed={mode === id}
            onClick={() => {
              setMode(id)
              choose('')
              setQ('')
            }}
          >
            {n}
          </button>
        ))}
      </div>
      <div className={mode === 'district' ? 'finder byDistrict' : 'finder'}>
        <div className="findbox">
          <label className="findinput">
            <Search size={21} />
            <input
              type="search"
              aria-label="선거구, 동 이름 또는 의원 이름 찾기"
              maxLength={100}
              placeholder="동 이름 또는 의원 이름"
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                choose('')
              }}
            />
          </label>
        </div>
        {mode === 'district' && <DistrictMap value={selected} select={select} />}
        <div className="filters">
          {options.map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => select(f)}>
              {f} {district(f).join(' · ')}
            </button>
          ))}
        </div>
      </div>
      <div className="member-results" id="members-list">
        <div className="row">
          <h3 role="status">
            {filter || q || '전체 의원'} <b>{members.length}명</b>
          </h3>
          {active && (
            <button
              className="clear"
              onClick={() => {
                setQ('')
                choose('')
              }}
            >
              초기화 <X size={15} />
            </button>
          )}
        </div>
        <div className="cards">
          {members.map((m) => (
            <MemberCard key={m.id} m={m} committee={selectedCommittee} />
          ))}
        </div>
        {members.length === 0 && (
          <p className="empty">일치하는 의원이 없습니다. 동 이름이나 의원 이름을 확인해 주세요.</p>
        )}
      </div>
    </div>
  )
}

export function MemberRibbon() {
  const rail = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState({start:true,end:false})
  function sync() {
    const el=rail.current
    if(el) setPosition({start:el.scrollLeft <= 2,end:el.scrollLeft + el.clientWidth >= el.scrollWidth - 2})
  }
  function move(direction:number) {
    const el=rail.current
    if(el) el.scrollBy({left: direction * Math.max(112,el.clientWidth - 112),behavior:'auto'})
    sync()
  }
  return (
    <section className="wrap memberRibbon" aria-labelledby="home-members-title">
      <div className="row"><div><p className="ribbonKicker">제10대 마포구의회</p><h2 id="home-members-title">의원 홈페이지 안내</h2></div>
        <div className="ribbonActions">
          <button type="button" aria-label="이전 의원 사진" aria-controls="home-member-rail" disabled={position.start} onClick={()=>move(-1)}><ChevronLeft size={19}/></button>
          <button type="button" aria-label="다음 의원 사진" aria-controls="home-member-rail" disabled={position.end} onClick={()=>move(1)}><ChevronRight size={19}/></button>
          <Link className="more" href="/member/active?mode=name">전체 19명 <ChevronRight size={16} /></Link>
        </div></div>
      <p className="ribbonHint">의원 사진을 선택하면 약력, 의정활동과 공식 의원 홈페이지를 확인할 수 있습니다.</p>
      <div ref={rail} onScroll={sync} id="home-member-rail" className="memberRail" tabIndex={0} aria-label="의장 및 현역의원 19명">
        {orderMembers(data.members).map(m => (
          <Link className="faceTile" key={m.id} href={'/member/' + m.id}>
            <img src={'/images/members/member-' + m.id + '.jpg'} width={78} height={93} alt={m.name + ' 의원'} />
            <strong>{m.name}</strong><small>{m.role === '의장' ? '의장 · ' : ''}{m.district}</small>
            <small>{m.party}</small>
          </Link>
        ))}
      </div>
    </section>
  )
}
export function CommitteeDirectory() {
  return <section className="committeeDirectory">
    <h2>제10대 상임위원회 구성</h2>
    <p className="muted">위원장, 더불어민주당, 국민의힘 순으로 표시합니다. 동일 정당 내에서는 가나다순입니다.</p>
    {standingCommittees.map(c => <section key={c} className="committeeGroup"><div className="row"><h3>{c}</h3>
      <Link className="more" href={'/member/active?mode=committee&q=' + encodeURIComponent(c)}>위원회 의원 검색 <ChevronRight size={16} /></Link></div>
      <div className="cards">{orderMembers(data.members.filter(m => m.committees.includes(c)),c).map(m => <MemberCard key={m.id} m={m} committee={c}/>)}</div>
    </section>)}
    <Ext href="https://council.mapo.seoul.kr/kr/member/active3.do">공식 위원회별 의원 안내</Ext>
  </section>
}
