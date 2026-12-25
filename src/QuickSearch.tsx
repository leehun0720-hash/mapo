'use client'
import { useState } from 'react'
import { findHelp, helpUrl } from './help'
import { useBills } from './Notifications'
import Link from 'next/link'
import { Search, ArrowRight } from 'lucide-react'
import { data, menus } from './model'
import { taskQuery, cleanQuery, matchMember, matches, normalize } from './logic'

const links = menus.flatMap((m) => m.items).filter(([, p]) => p.startsWith('/'))
export function QuickSearch({ initial = '' }: { initial?: string }) {
  const catalog = useBills()
  const [word, set] = useState(initial)
  const [focused, focus] = useState(false)
  const q = taskQuery(cleanQuery(word))
  const results =
    focused && normalize(q)
      ? [
          ...findHelp(word)
            .slice(0, 2)
            .map((t) => ['안내', t.title, helpUrl(t.id)]),
          ...data.members
            .filter((m) => matchMember(m, q))
            .slice(0, 3)
            .map((m) => [
              '의원',
              m.name + ' · ' + m.district + ' ' + m.dongs.join(' · '),
              '/member/' + m.id,
            ]),
          ...links.filter(([name]) => matches(q, name)).map(([name, url]) => ['메뉴', name, url]),
          ...catalog
            .filter((b) => matches(q, b.title, b.billNo))
            .slice(0, 3)
            .map((b) => [
              '의안',
              b.billNo + ' ' + b.title + ' · ' + b.result,
              '/assembly/bill?q=' + encodeURIComponent(b.billNo),
            ]),
          ...data.laws
            .filter((l) => matches(q, ...l.names))
            .map((l) => [
              '입법예고',
              l.names.find((n) => matches(q, n)) || l.names[0],
              '/news/law?q=' + l.no,
            ]),
        ].slice(0, 4)
      : []
  return (
    <div
      className="suggestBox"
      onFocus={() => focus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) focus(false)
      }}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return
        const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('input,a'))
        if (e.key === 'Escape') {
          e.preventDefault()
          items[0].focus()
          focus(false)
        }
        if (results.length && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
          e.preventDefault()
          items[
            (items.indexOf(e.target as HTMLElement) +
              (e.key === 'ArrowDown' ? 1 : items.length - 1)) %
              items.length
          ].focus()
        }
      }}
    >
      <form className="searchbox" action="/open/search" role="search">
        <input
          type="search"
          name="q"
          value={word}
          maxLength={100}
          aria-label="통합검색"
          required
          autoComplete="off"
          placeholder="의안, 동 이름, 방청 방법 검색"
          onChange={(e) => {
            set(e.target.value)
            focus(true)
          }}
          onClick={() => focus(true)}
        />
        <button type="submit" aria-label="검색">
          <Search size={26} />
        </button>
      </form>
      {results.length > 0 && (
        <nav className="direct" aria-label="바로 찾기">
          {results.map(([type, title, href], i) => (
            <Link key={i} href={href}>
              <small>{type}</small>
              <span>{title}</span>
            </Link>
          ))}
          <Link href={'/open/search?q=' + encodeURIComponent(q)}>
            통합검색 결과 보기 <ArrowRight size={17} />
          </Link>
        </nav>
      )}
    </div>
  )
}
