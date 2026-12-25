'use client'
import { useEffect, useRef, useState } from 'react'
import { AlertBell } from './Notifications'
import Link from 'next/link'
import { ArrowUpRight, ChevronDown, Menu, Search, X, ArrowUp } from 'lucide-react'
import { menus, official, data } from './model'
import { Channels, SharePage } from './Social'
export function Ext({
  href,
  children,
  className = '',
}: {
  href: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children} <ArrowUpRight aria-hidden size={16} />
      <span className="sr"> (새 창)</span>
    </a>
  )
}
export function Logo() {
  return (
    <Link href="/" className="logo">
      <img alt="" src="/images/common/council-mark.svg" width={44} height={44} />
      <span>
        마포구의회<small>MAPO-GU COUNCIL</small>
      </span>
    </Link>
  )
}
export function SearchBox({ value = '', mini = false }: { value?: string; mini?: boolean }) {
  return (
    <form action="/open/search" role="search" className={'searchbox' + (mini ? ' mini' : '')}>
      <input
        required
        maxLength={100}
        type="search"
        aria-label="통합검색"
        autoComplete="off"
        name="q"
        placeholder={mini ? '통합검색' : '의안, 회의록, 동 이름을 검색하세요'}
        defaultValue={value}
      />
      <button aria-label="검색" type="submit">
        <Search size={mini ? 22 : 29} strokeWidth={2.3} />
      </button>
    </form>
  )
}
export function MenuLinks({ i }: { i: number }) {
  return (
    <div className="menu-links">
      {menus[i].items.map(([n, url]) =>
        url.startsWith('http') ? (
          <Ext key={n} href={url}>
            {n}
          </Ext>
        ) : (
          <Link key={n} href={url}>
            {n}
          </Link>
        ),
      )}
    </div>
  )
}
export function Header({ home }: { home: boolean }) {
  const [open, setOpen] = useState(-1)
  const dialog = useRef<HTMLDialogElement>(null)
  const [showBar, setShow] = useState(false)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    const handleScroll = () => {
      const form = document.querySelector('.heroIn .searchbox')
      setShow(
        !!form && form.getBoundingClientRect().bottom <= (header.current?.offsetHeight ?? 0) + 8,
      )
    }
    const blur = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setOpen(-1)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(-1)
        header.current?.querySelector('details')?.removeAttribute('open')
      }
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    document.addEventListener('pointerdown', blur)
    document.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('resize', handleScroll)
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('pointerdown', blur)
      document.removeEventListener('keydown', esc)
    }
  }, [home])
  const searchVisible = !home || showBar
  return (
    <>
      <a className="skip" href="#content">
        본문 바로가기
      </a>
      <header
        className={'mast ' + (searchVisible ? 'compact' : '')}
        ref={header}
        onMouseLeave={() => setOpen(-1)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(-1)
        }}
      >
        <div className="wrap headrow">
          <Logo />
          <nav aria-label="주요 메뉴">
            {menus.map((m, i) => (
              <div key={m.name} className="navitem" onMouseEnter={() => setOpen(i)}>
                <button
                  aria-expanded={open === i}
                  onClick={(e) => setOpen(open === i && e.detail === 0 ? -1 : i)}
                >
                  {m.name}
                </button>
                {open === i && <MenuLinks i={i} />}
              </div>
            ))}
          </nav>
          <div className="tools" onMouseEnter={() => setOpen(-1)}>
            {searchVisible ? (
              <SearchBox mini />
            ) : (
              <button
                className="findHome"
                aria-label="통합검색으로 이동"
                onClick={() => document.querySelector<HTMLInputElement>('.heroIn input')?.focus()}
              >
                <Search size={24} />
              </button>
            )}
            <AlertBell />
            <SharePage />
            <button
              className="hamburger"
              aria-label="전체메뉴 열기"
              onClick={() => {
                setOpen(-1)
                dialog.current?.showModal()
              }}
            >
              <Menu size={29} />
            </button>
          </div>
        </div>
      </header>
      <dialog
        ref={dialog}
        aria-label="전체메뉴"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a') || e.currentTarget === e.target)
            dialog.current?.close()
        }}
      >
        <div className="dialogin">
          <div className="row">
            <h2>전체메뉴</h2>
            <button aria-label="전체메뉴 닫기" onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </div>
          <SearchBox mini />
          <div className="allmenus">
            {menus.map((m, i) => (
              <details key={m.name}>
                <summary>
                  {m.name}
                  <ChevronDown size={18} />
                </summary>
                <MenuLinks i={i} />
              </details>
            ))}
          </div>
          <div className="langs">
            {[
              ['en', 'English'],
              ['ja', '日本語'],
              ['zh', '中文'],
            ].map(([p, n]) => (
              <Ext key={p} href={'/guide/' + p}>
                {n}
              </Ext>
            ))}
          </div>
        </div>
      </dialog>
    </>
  )
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footlinks">
          <Ext href={official + '/guide/cmsPrivacy.do'}>개인정보처리방침</Ext>
          <Link href="/intro/phone">전화번호안내</Link>
          <Link href="/intro/location">찾아오시는길</Link>
          <Link href="/guide/sitemap">사이트맵</Link>
          <Link href="/youth">청소년의회</Link>
          <Link href="/design" prefetch={false}>
            디자인 선택
          </Link>
          <Link href="/admin" prefetch={false}>
            관리자
          </Link>
          <Ext href={official + '/main.do'}>공식 누리집</Ext>
          <a href="#top" aria-label="맨 위로">
            <ArrowUp size={21} />
          </a>
        </div>
        <div className="footbody">
          <Logo />
          <div>
            <p>
              서울특별시 마포구 월드컵로 212 (성산동)　
              <a href="tel:0231536100">대표전화 02-3153-6100</a>
            </p>
            <p>
              마포구의회 개편 시안 2　·　{data.asOf} 기준 공개 자료　·　신청과 접수는 공식
              누리집에서 진행합니다.
            </p>
          </div>
          <Channels />
        </div>
      </div>
    </footer>
  )
}
