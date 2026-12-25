'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  ChevronDown,
  GraduationCap,
  Landmark,
  Radio,
  Search,
  Users,
} from 'lucide-react'
import { data, official } from './model'
import { Channels } from './Social'
import { PalettePanel } from './Appearance'
import { matchMember } from './logic'

const committees = ['의회운영위원회', '행정경제위원회', '보건복지위원회', '도시환경건설위원회']
const names = data.members.slice().sort((a, b) => a.name.localeCompare(b.name, 'ko'))
const external = { target: '_blank', rel: 'noopener noreferrer' }
export function Utilities({ youth }: { youth: boolean }) {
  const [open, set] = useState('')
  const [query, search] = useState('')
  const root = useRef<HTMLElement>(null)
  const list = names.filter((m) => matchMember(m, query))
  useEffect(() => {
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) set('')
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [])
  function toggle(key: string, label: string) {
    return (
      <button
        className={'utility-' + key}
        aria-expanded={open === key}
        onClick={() => {
          set(open === key ? '' : key)
          search('')
        }}
      >
        {key === 'people' && <Users size={16} />} {label} <ChevronDown size={15} />
      </button>
    )
  }
  return (
    <nav
      className="utility"
      aria-label="의회 바로가기"
      ref={root}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) set('')
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          root.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus()
          set('')
        }
      }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a')) set('')
      }}
    >
      <div className="wrap utilityIn">
        <Link className="utility-main" href="/" aria-current={!youth ? 'page' : undefined}>
          <Landmark size={16} />
          마포구의회 <small>시안 2</small>
        </Link>
        {toggle('people', '의원 홈페이지')}
        {open === 'people' && (
          <div className="utility-panel directory">
            <div className="row">
              <h2>의원 홈페이지</h2>
              <Link href="/member/active?mode=district">
                의원 지도 <ArrowUpRight size={16} />
              </Link>
            </div>
            <label className="findinput">
              <Search size={19} />
              <input
                type="search"
                aria-label="의원 홈페이지 검색"
                value={query}
                maxLength={60}
                onChange={(e) => search(e.target.value)}
                placeholder="의원 이름이나 동 이름을 입력하세요"
              />
            </label>
            <div className="who">
              {list.map((m) => (
                <Link href={'/member/' + m.id} key={m.id}>
                  <img
                    loading="lazy"
                    width="38"
                    height="48"
                    src={'/images/members/member-' + m.id + '.jpg'}
                    alt=""
                  />
                  <span>
                    {m.name}
                    <small>{m.district}</small>
                  </span>
                </Link>
              ))}
            </div>
            {!list.length && <p role="status">일치하는 의원이 없습니다.</p>}
          </div>
        )}
        {toggle('committees', '상임위원회')}
        {open === 'committees' && (
          <div className="utility-panel committee-links">
            {committees.map((c) => (
              <Link key={c} href={'/member/active?mode=committee&q=' + encodeURIComponent(c)}>
                {c}
              </Link>
            ))}
            <Link href="/intro/committee">위원회별 소관 업무</Link>
          </div>
        )}
        <Link className="utility-broadcast" href="/cast/vod">
          <Radio size={17} />
          인터넷방송
        </Link>
        <Link className="utility-youth" href="/youth" aria-current={youth ? 'page' : undefined}>
          <GraduationCap size={18} />
          청소년의회
        </Link>
        <Channels />
        {toggle('language', 'Language')}
        {open === 'language' && (
          <div className="utility-panel language-links">
            {[
              ['en', 'English'],
              ['ja', '日本語'],
              ['zh', '中文'],
            ].map(([p, n]) => (
              <a key={p} href={'/guide/' + p} {...external}>
                {n}
                <ArrowUpRight size={16} />
              </a>
            ))}
          </div>
        )}
        <a className="utility-office" href="https://www.mapo.go.kr" {...external}>
          마포구청 <ArrowUpRight size={15} />
        </a>
        {toggle('more', '더보기')}
        {open === 'more' && (
          <div className="utility-panel utility-more-links">
            <Channels />
            <Link href="/intro/committee">상임위원회</Link>
            <Link href="/cast/vod">인터넷방송</Link>
            <a href="https://www.mapo.go.kr" {...external}>
              마포구청 <ArrowUpRight size={15} />
            </a>
            <a href={official + '/main.do'} {...external}>
              공식 누리집 <ArrowUpRight size={15} />
            </a>
            {[
              ['en', 'English'],
              ['ja', '日本語'],
              ['zh', '中文'],
            ].map(([p, n]) => (
              <a key={p} href={'/guide/' + p} {...external}>
                {n} <ArrowUpRight size={15} />
              </a>
            ))}
          </div>
        )}
        <button
          className="themeTrigger"
          aria-expanded={open === 'theme'}
          aria-controls={open === 'theme' ? 'palette-panel' : undefined}
          onClick={() => set(open === 'theme' ? '' : 'theme')}
        >
          <span aria-hidden="true" />
          테마
        </button>
        {open === 'theme' && (
          <PalettePanel
            close={() => {
              set('')
              root.current?.querySelector<HTMLButtonElement>('.themeTrigger')?.focus()
            }}
          />
        )}
      </div>
    </nav>
  )
}
