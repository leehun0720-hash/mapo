'use client'

import { createContext, useContext, useEffect, useRef, useState, type RefObject } from 'react'
import { trackPage } from './scroll'
import { Check, X } from 'lucide-react'
import { palettes, motionModes, type Palette, type MotionMode } from './themes'

type Settings = {
  palette: Palette
  motion: MotionMode
  animate: boolean
  choosePalette: (value: Palette) => void
  chooseMotion: (value: MotionMode) => void
}
const Appearance = createContext<Settings | null>(null)

function save(key: string, value: string) {
  document.cookie =
    key +
    '=' +
    value +
    '; Path=/; SameSite=Lax; Max-Age=31536000' +
    (location.protocol === 'https:' ? '; Secure' : '')
}

export function Preferences({
  initialColor,
  initialMotion,
  children,
}: {
  initialColor: Palette
  initialMotion: MotionMode
  children: React.ReactNode
}) {
  const [palette, setPalette] = useState(initialColor)
  const [motion, setMotion] = useState(initialMotion)
  const root = useRef<HTMLDivElement>(null)
  const [systemMotion, allow] = useState<boolean | null>(null)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => allow(!media.matches)
    update()
    if (!media.addEventListener) {
      media.addListener(update)
      return () => media.removeListener(update)
    }
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const animate = motion === 'on' || (motion === 'system' && systemMotion === true)
  const pending = motion === 'system' && systemMotion === null
  useEffect(() => {
    if (animate && root.current) return trackPage(root.current)
  }, [animate])
  function choosePalette(value: Palette) {
    setPalette(value)
    save('mapoe_palette', value)
  }
  function chooseMotion(value: MotionMode) {
    setMotion(value)
    save('mapoe_motion', value)
  }
  return (
    <Appearance.Provider value={{ palette, motion, animate, choosePalette, chooseMotion }}>
      <div
        ref={root}
        data-palette={palette}
        data-animations={pending ? 'pending' : animate ? 'on' : 'off'}
      >
        {children}
      </div>
    </Appearance.Provider>
  )
}

export function useAppearance() {
  const settings = useContext(Appearance)
  if (!settings) throw new Error('Missing site appearance preferences')
  return settings
}

export function PalettePanel({ close }: { close: () => void }) {
  const { palette, motion, animate, choosePalette, chooseMotion } = useAppearance()
  return (
    <div className="utility-panel palettePanel" id="palette-panel">
      <div className="row">
        <h2 id="palette-title">색상 테마</h2>
        <button aria-label="테마 설정 닫기" onClick={close}>
          <X size={19} />
        </button>
      </div>
      <div className="swatches" role="group" aria-labelledby="palette-title">
        {palettes.map(([key, label]) => (
          <button key={key} aria-pressed={palette === key} onClick={() => choosePalette(key)}>
            <span data-swatch={key}>{palette === key && <Check size={18} strokeWidth={3} />}</span>
            {label}
          </button>
        ))}
      </div>
      <h3 id="motion-title">애니메이션</h3>
      <div className="motionOptions" role="group" aria-labelledby="motion-title">
        {motionModes.map(([key, label]) => (
          <button key={key} aria-pressed={motion === key} onClick={() => chooseMotion(key)}>
            {label}
          </button>
        ))}
      </div>
      <p role="status">
        {motion === 'system' && !animate
          ? '기기에서 동작 줄이기를 사용 중입니다.'
          : '이 기기에 선택한 설정이 저장됩니다.'}
      </p>
    </div>
  )
}

// Visibility only gates slideshow timers. Scroll animation never depends on this API.
export function useVisible(ref: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    if (typeof IntersectionObserver !== 'function') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref])
  return visible
}
