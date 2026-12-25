'use client'
import { useEffect, useRef, useState } from 'react'
import { useAppearance, useVisible } from './Appearance'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'

const banners = [
  ['서울특별시', 'seoul.jpg', 'https://www.seoul.go.kr/'],
  ['행정안전부', 'mois.jpg', 'https://www.mois.go.kr/'],
  ['국회·지방의회 의정포털', 'clik.jpg', 'https://clik.nanet.go.kr/'],
  ['주민e직접', 'resident.jpg', 'https://juminegov.go.kr/'],
  ['대한민국 국회', 'assembly.jpg', 'https://www.assembly.go.kr/portal/main/main.do'],
  ['마포구청', 'mapo.png', 'https://www.mapo.go.kr/'],
  ['법제처', 'moleg.jpg', 'https://www.moleg.go.kr/'],
  ['서울특별시의회', 'smc.jpg', 'https://www.smc.seoul.kr/'],
  ['중앙선거관리위원회', 'nec.jpg', 'https://www.nec.go.kr/'],
]

function move(list: HTMLDivElement | null, direction: number) {
  if (!list || list.children.length < 2 || !list.clientWidth) return
  const step =
    list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left
  const end = list.scrollWidth - list.clientWidth
  const next = (Math.round(list.scrollLeft / step) + direction) * step
  list.scrollTo({ left: next > end + 1 ? 0 : next < 0 ? end : next })
}

export function Banners() {
  const { animate } = useAppearance()
  const rail = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const visible = useVisible(rail)
  const [hover, setHover] = useState(false)

  useEffect(() => setPlaying(animate), [animate])
  useEffect(() => {
    if (!playing || hover || !visible) return
    const timer = window.setInterval(() => {
      if (!document.hidden) move(rail.current, 1)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [playing, hover, visible])

  function step(direction: number) {
    setPlaying(false)
    move(rail.current, direction)
  }

  return (
    <section id="banners" aria-labelledby="banner-heading" className="bannerStrip">
      <div className="wrap bannerInner">
        <div className="bannerHeading">
          <h2 id="banner-heading">배너모음</h2>
          <div className="bannerControls">
            <button aria-label="이전 배너" onClick={() => step(-1)}>
              <ChevronLeft size={19} />
            </button>
            <button
              aria-label={playing ? '배너 일시정지' : '배너 자동 재생'}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? (
                <Pause size={15} fill="currentColor" />
              ) : (
                <Play size={15} fill="currentColor" />
              )}
            </button>
            <button aria-label="다음 배너" onClick={() => step(1)}>
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
        <div
          ref={rail}
          className="bannerRail"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setPlaying(false)}
          onPointerDown={() => setPlaying(false)}
        >
          {banners.map(([name, file, href]) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer">
              <img
                src={'/images/banners/' + file}
                alt={name}
                width={118}
                height={43}
                loading="lazy"
              />
              <span className="sr"> (새 창)</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
