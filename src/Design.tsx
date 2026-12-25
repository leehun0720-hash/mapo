'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Check, ChevronDown, Palette, RotateCcw } from 'lucide-react'
import Home from './Home'
import { Header, Footer } from './Shell'
import { Guide } from './Guide'
import { Utilities } from './Utilities'
import type { Entry } from './content'
import { type Theme, themes } from './themes'

export function DesignPreview({ initial, posts }: { initial: Theme; posts: Entry[] }) {
  const [collapsed, hide] = useState(false)
  function save(style: Theme | '') {
    document.cookie =
      'mapoe_view=' +
      style +
      '; Path=/; SameSite=Lax; Max-Age=' +
      (style ? 31536000 : 0) +
      (location.protocol === 'https:' ? '; Secure' : '')
    window.location.assign('/')
  }
  return (
    <div id="top" data-design={initial} className="compare">
      <Utilities youth={false} />
      <Header home />
      <main id="content" tabIndex={-1}>
        <Home posts={posts} design={initial} />
      </main>
      <Footer />
      <Guide />
      {collapsed ? (
        <button type="button" className="showOptions" onClick={() => hide(false)}>
          <Palette size={18} />
          시안 선택
        </button>
      ) : (
        <nav className="options" aria-label="디자인 시안 선택">
          <div className="optionsTop">
            <strong>디자인 선택</strong>
            <button onClick={() => save('')}>
              <RotateCcw size={14} />
              기본 디자인으로
            </button>
            <button onClick={() => hide(true)} aria-label="선택창 접기">
              <ChevronDown size={18} />
            </button>
          </div>
          <div className="optionsBottom">
            {themes.map(([id, label]) => (
              <Link
                key={id}
                href={'/design?style=' + id}
                aria-current={initial === id ? 'page' : undefined}
              >
                <i aria-hidden="true" data-color={id} />
                {id.toUpperCase()}
                <span>{label}</span>
              </Link>
            ))}
            <button onClick={() => save(initial)}>
              <Check size={16} />이 기기에 적용
            </button>
          </div>
        </nav>
      )}
    </div>
  )
}
