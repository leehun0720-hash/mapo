'use client'
import { useRef, useEffect, useState } from 'react'
import Link from 'next/link'
import { X, ArrowRight, Paperclip } from 'lucide-react'
import { type Entry, today, fileUrl } from './content'
export function Article({ entry: e }: { entry: Entry }) {
  return (
    <article className="publication">
      <h2>{e.title}</h2>
      {e.file?.type.startsWith('image/') && <img src={fileUrl(e)} alt={e.title} />}
      <p>{e.body}</p>
      <div className="actions">
        {e.link && (
          <a href={e.link} className="primary">
            자세히 보기 <ArrowRight size={17} />
          </a>
        )}
        {e.file && e.kind === 'post' && (
          <a className="secondary" href={fileUrl(e)} download={e.file.name}>
            <Paperclip size={18} />
            {e.file.name}
          </a>
        )}
      </div>
    </article>
  )
}
export function PostRow({ entry: e }: { entry: Entry }) {
  return (
    <Link className="listrow" href={'/posts/' + e.id}>
      <div>
        <h3>{e.title}</h3>
        <p>공지사항 · {new Date(Date.parse(e.updated) + 32400000).toISOString().slice(0, 10)}</p>
      </div>
      <ArrowRight size={17} />
    </Link>
  )
}
export function Popup({ items }: { items: Entry[] }) {
  const modal = useRef<HTMLDialogElement>(null)
  const [queue, set] = useState<Entry[]>([])
  const key = (e: Entry) => 'hide-' + e.id
  useEffect(() => {
    set(
      items.filter((e) => {
        try {
          return localStorage.getItem(key(e)) !== today() + '-' + e.updated
        } catch {
          return true
        }
      }),
    )
  }, [items])
  const current = queue[0]
  useEffect(() => {
    if (current) modal.current?.showModal()
    else modal.current?.close()
  }, [current])
  function next(hide = false) {
    if (hide)
      try {
        localStorage.setItem(key(current), today() + '-' + current.updated)
      } catch {}
    set(queue.slice(1))
  }
  return (
    <dialog
      className="popup"
      ref={modal}
      aria-label="누리집 공지"
      onCancel={(e) => {
        e.preventDefault()
        next()
      }}
    >
      {current && (
        <>
          <div className="row">
            <b>마포구의회 소식</b>
            <button onClick={() => next()} aria-label="팝업 닫기">
              <X />
            </button>
          </div>
          <Article entry={current} />
          <div className="row">
            <button onClick={() => next(true)}>오늘 하루 보지 않기</button>
            <button onClick={() => next()}>{queue.length > 1 ? '다음 공지' : '닫기'}</button>
          </div>
        </>
      )}
    </dialog>
  )
}
