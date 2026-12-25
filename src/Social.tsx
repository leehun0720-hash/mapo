'use client'
import { useState, useRef } from 'react'
import { Share2, Copy, Check, X, ArrowUpRight, Smartphone } from 'lucide-react'

const channels = [
  ['인스타그램', 'https://www.instagram.com/mapogu_council'],
  ['페이스북', 'https://www.facebook.com/MAPOGU.COUNCIL/'],
  ['네이버 블로그', 'https://blog.naver.com/mapo_council'],
] as const
function Mark({ i }: { i: number }) {
  if (i === 2)
    return (
      <b aria-hidden="true" className="blogMark">
        blog
      </b>
    )
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="21" height="21" fill="currentColor">
      {i === 0 ? (
        <>
          <g fill="none" stroke="currentColor" strokeWidth="2.1">
            <rect x="2.7" y="2.7" width="18.6" height="18.6" rx="5.4" />
            <circle cx="12" cy="12" r="4.4" />
          </g>
          <circle cx="17.9" cy="6.3" r="1.3" />
        </>
      ) : (
        <path d="M12 1a11 11 0 0 0-1.7 21.86v-7.72H7.5V12h2.8V9.6c0-2.74 1.63-4.26 4.13-4.26 1.2 0 2.45.22 2.45.22v2.7H15.5c-1.35 0-1.78.84-1.78 1.7V12h3.04l-.49 3.14h-2.55v7.72A11 11 0 0 0 12 1Z" />
      )}
    </svg>
  )
}
export function Channels({ labels = false }: { labels?: boolean }) {
  return (
    <div className="channels" role="group" aria-label="마포구의회 공식 SNS">
      {channels.map(([name, url], i) => (
        <a
          key={name}
          aria-label={'마포구의회 ' + name + ' (새 창)'}
          title={name + ' (새 창)'}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Mark i={i} />
          {labels && <span>{name}</span>}
        </a>
      ))}
    </div>
  )
}
export function SharePage() {
  const dialog = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const [url, setURL] = useState(''),
    [title, setTitle] = useState('')
  const [message, say] = useState('')
  const [native, showNative] = useState(false)
  function open() {
    const clean = new URL(location.origin + location.pathname)
    const params = new URLSearchParams(location.search)
    for (const name of ['q', 'mode', 'style'])
      if (params.has(name)) clean.searchParams.set(name, params.get(name)!.slice(0, 100))
    setURL(clean.href)
    setTitle(document.title)
    showNative(typeof navigator.share === 'function')
    say('')
    dialog.current?.showModal()
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      say('링크를 복사했습니다.')
    } catch {
      field.current?.focus()
      field.current?.select()
      say('선택한 주소를 복사해 주세요.')
    }
  }
  return (
    <>
      <button className="shareTrigger" aria-label="페이지 공유" title="페이지 공유" onClick={open}>
        <Share2 size={21} strokeWidth={1.85} />
      </button>
      <dialog className="shareDialog" aria-labelledby="share-heading" ref={dialog}>
        <div className="row">
          <h2 id="share-heading">페이지 공유</h2>
          <button onClick={() => dialog.current?.close()} aria-label="공유 닫기">
            <X size={22} />
          </button>
        </div>
        <p>{title}</p>
        {native && (
          <button
            className="primary deviceShare"
            onClick={async () => {
              try {
                await navigator.share({ url, title })
                dialog.current?.close()
              } catch (e) {
                if (!(e instanceof Error && e.name === 'AbortError'))
                  say('공유할 앱을 열 수 없습니다. 링크를 복사해 주세요.')
              }
            }}
          >
            <Smartphone size={20} />
            기기의 앱으로 공유
          </button>
        )}
        <div className="copyLine">
          <input
            aria-label="공유할 주소"
            readOnly
            ref={field}
            value={url}
            onFocus={(e) => e.currentTarget.select()}
          />
          <button className="secondary" onClick={copy}>
            {message.startsWith('링크를') ? <Check size={17} /> : <Copy size={17} />}링크 복사
          </button>
        </div>
        <div role="status">{message}</div>
        <div className="shareLinks">
          {[
            [
              '네이버 블로그',
              'https://share.naver.com/web/shareView?url=' +
                encodeURIComponent(url) +
                '&title=' +
                encodeURIComponent(title),
            ],
            ['페이스북', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url)],
            [
              'X',
              'https://twitter.com/intent/tweet?url=' +
                encodeURIComponent(url) +
                '&text=' +
                encodeURIComponent(title),
            ],
          ].map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer">
              {label}
              <ArrowUpRight size={16} />
              <span className="sr">새 창</span>
            </a>
          ))}
        </div>
        <h3>마포구의회 공식 SNS</h3>
        <Channels labels />
      </dialog>
    </>
  )
}
