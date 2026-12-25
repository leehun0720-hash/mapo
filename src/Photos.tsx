'use client'
import { useRef, useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, Snowflake, X } from 'lucide-react'
import { useAppearance, useVisible } from './Appearance'
import { Ext } from './Shell'
import { data, gallery, official } from './model'

type Photo = { title: string; src: string; source: string; landscape?: boolean }
const banners: Photo[] = [
  {
    title: '마포구의회 청사',
    src: '/images/main/council.webp',
    source: official + '/main.do',
    landscape: true,
  },
  {
    title: '제288회 제2차 본회의',
    src: '/images/main/plenary.webp',
    source:
      official +
      '/activity/bbsGallery.do?reform=view&key=ba7400532e25151bfe5896a7b8b2dc9bcd6c37cf446c6f31d08ae6e43cb0c1ea48db1bc8a48d5e08',
  },
  { title: '눈 내린 마포구의회', src: '/images/main/winter.webp', source: official + '/main.do' },
]
const events: Photo[] = gallery.map((title, i) => ({
  title,
  src: '/images/gallery/gallery-' + (i + 1) + '.jpg',
  source: data.galleryUrls[i],
}))
export function Photos({
  hero = false,
  photos = hero ? banners : events,
}: {
  hero?: boolean
  photos?: Photo[]
}) {
  const [i, pick] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const current = photos[i]
  const start = useRef([0, 0])
  const [expanded, show] = useState(false)
  const { animate } = useAppearance()
  const showcase = useRef<HTMLElement>(null)
  const visible = useVisible(showcase)
  const [paused, pause] = useState(false)
  const [snow, setSnow] = useState(true)
  const [hovered, hover] = useState(false)
  const playing = hero && animate && !paused
  useEffect(() => {
    if (!playing || expanded || !visible || hovered) return
    const timer = window.setInterval(() => {
      if (!document.hidden && !document.querySelector('.heroIn:focus-within, dialog[open]')) {
        pick((n) => (n + 1) % photos.length)
      }
    }, 6500)
    return () => window.clearInterval(timer)
  }, [playing, expanded, visible, hovered, photos.length])
  function shift(by: number) {
    pause(true)
    pick((n) => (n + photos.length + by) % photos.length)
  }
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0]
      start.current = [t.clientX, t.clientY]
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const t = e.changedTouches[0],
        dx = t.clientX - start.current[0]
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - start.current[1]) * 1.6)
        shift(dx > 0 ? -1 : 1)
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        shift(e.key === 'ArrowRight' ? 1 : -1)
      }
    },
  }
  function enlarge(at: number) {
    pick(at)
    show(true)
    dialog.current?.showModal()
  }
  const image = (
    <img
      key={current.src}
      className={current.landscape ? 'landscape' : ''}
      src={current.src}
      alt={current.title}
      fetchPriority={hero ? 'high' : 'auto'}
      draggable={false}
    />
  )
  const controls = (
    <div className="slideButtons">
      <button aria-label="이전 사진" onClick={() => shift(-1)}>
        <ChevronLeft size={21} />
      </button>
      <span aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
        <b>{i + 1}</b> / {photos.length}
        <span className="sr"> {current.title}</span>
      </span>
      <button aria-label="다음 사진" onClick={() => shift(1)}>
        <ChevronRight size={21} />
      </button>
      {hero && animate && !expanded && (
        <>
          <button
            className="photoPlayback"
            aria-label={paused ? '사진 자동 재생' : '사진 일시정지'}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <button
            className="snowSwitch"
            aria-pressed={snow}
            aria-label="눈 내림 효과"
            title={snow ? '눈 효과 끄기' : '눈 효과 켜기'}
            onClick={() => setSnow((value) => !value)}
          >
            <Snowflake size={19} />
          </button>
        </>
      )}
    </div>
  )
  return (
    <>
      {hero ? (
        <section
          className="showcase"
          ref={showcase}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') hover(true)
          }}
          onPointerLeave={() => hover(false)}
          onFocus={(e) => {
            if (e.target.matches(':focus-visible:not(.photoPlayback)')) pause(true)
          }}
          aria-roledescription="슬라이드"
          aria-label="마포구의회 사진"
          {...swipe}
        >
          <button
            className="fullphoto"
            aria-label={current.title + ' 확대 보기'}
            onClick={() => enlarge(i)}
          >
            {photos.map((photo, index) => (
              <img
                key={photo.src}
                className={photo.landscape ? 'landscape' : ''}
                aria-hidden={index !== i}
                src={photo.src}
                alt={index === i ? photo.title : ''}
                fetchPriority={index === i ? 'high' : 'low'}
                draggable={false}
              />
            ))}
            {animate && snow && visible && !expanded && (
              <i className="snowfall" aria-hidden="true">
                <i />
                <i />
                <i />
              </i>
            )}
            <span>
              <Maximize2 size={19} />
            </span>
          </button>
          <div className="photoCaption">
            <span>{current.title}</span>
            {controls}
          </div>
        </section>
      ) : (
        <div className="gallery">
          {photos.map((p, k) => (
            <button key={p.src} aria-label={p.title + ' 확대 보기'} onClick={() => enlarge(k)}>
              <span className="picture">
                <img src={p.src} loading="lazy" alt="" />
                <Maximize2 size={18} />
              </span>
              <span>{p.title}</span>
            </button>
          ))}
        </div>
      )}
      <dialog
        className="viewer"
        ref={dialog}
        aria-label="사진 확대 보기"
        onClose={() => show(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
        {...swipe}
      >
        {expanded && (
          <div>
            <div className="row">
              <h2>{current.title}</h2>
              <button onClick={() => dialog.current?.close()} aria-label="사진 닫기">
                <X />
              </button>
            </div>
            {image}
            <div className="row">
              <Ext href={current.source}>공식 출처</Ext>
              {controls}
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
