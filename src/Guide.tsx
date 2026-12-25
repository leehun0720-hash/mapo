'use client'
import { MessageCircleMore, ArrowRight, X } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import type { Answer } from './content'
type Turn = { q: string; result?: Answer; error?: string }
export function Guide() {
  const [turns, set] = useState<Turn[]>([])
  const [q, ask] = useState('')
  const modal = useRef<HTMLDialogElement>(null),
    box = useRef<HTMLTextAreaElement>(null),
    log = useRef<HTMLDivElement>(null)
  const controller = useRef<AbortController | null>(null)
  const busy = !!turns.length && !turns.at(-1)?.result && !turns.at(-1)?.error
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [turns])
  useEffect(() => () => controller.current?.abort(), [])
  async function send(raw: string) {
    const text = raw.trim()
    if (busy || !text || text.length > 300) return
    const history = turns.slice(-14)
    const ctrl = new AbortController()
    controller.current = ctrl
    ask('')
    set([...history, { q: text }])
    box.current?.focus()
    try {
      const r = await fetch('/api/guide', {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text }),
      })
      const result = await r.json()
      if (!ctrl.signal.aborted)
        set([...history, r.ok ? { q: text, result } : { q: text, error: result.error }])
    } catch {
      if (!ctrl.signal.aborted)
        set([...history, { q: text, error: '연결이 원활하지 않습니다. 다시 시도해 주세요.' }])
    }
  }
  return (
    <>
      <button
        className="askGuide"
        onClick={() => {
          modal.current?.showModal()
          box.current?.focus()
        }}
        aria-label="의회 AI 안내 열기"
      >
        <MessageCircleMore />
        의회 AI 안내
      </button>
      <dialog className="guide" aria-labelledby="guideTitle" ref={modal}>
        <div className="chat">
          <div className="chatTop">
            <img alt="" src="/images/common/council-mark.svg" width="34" height="34" />
            <div>
              <h2 id="guideTitle">마포구의회 AI 안내</h2>
              <small>홈페이지 자료 기반 질의응답</small>
            </div>
            <button
              onClick={() => {
                controller.current?.abort()
                set([])
                ask('')
                box.current?.focus()
              }}
            >
              새 대화
            </button>
            <button aria-label="안내 닫기" onClick={() => modal.current?.close()}>
              <X />
            </button>
          </div>
          <div className="noticeAI">AI 답변은 틀릴 수 있습니다. 개인정보를 입력하지 마세요.</div>
          <div className="chatLog" ref={log} role="log" aria-live="polite">
            {!turns.length && (
              <>
                <h3>무엇이 궁금하신가요?</h3>
                <p>
                  질문과 관련 자료가 AI 서비스로 전송될 수 있습니다. 답변과 함께 근거 페이지를
                  확인하세요.
                </p>
                {[
                  '우리 동네 의원은 누구인가요?',
                  '주차 관련 조례 처리 결과는?',
                  '방청 신청은 어떻게 하나요?',
                ].map((t) => (
                  <button className="question" key={t} onClick={() => send(t)}>
                    {t}
                    <ArrowRight size={17} />
                  </button>
                ))}
              </>
            )}
            {turns.map(({ q, result, error }, i) => (
              <div key={i}>
                <div className="outgoing">{q}</div>
                <div className="incoming">
                  {result?.answer || error || '자료를 확인하고 있습니다…'}
                </div>
                {result && (
                  <>
                    <small>
                      {result.ai ? 'AI 답변' : '자료 검색 결과'}
                      {result.sources.length > 0 ? ' · 근거 페이지' : ''}
                    </small>
                    {result.sources.map(({ title, url, date }, j) => (
                      <a
                        key={j}
                        className="question"
                        href={url}
                        onClick={() => modal.current?.close()}
                      >
                        {title} <small>{date}</small>
                        <ArrowRight size={17} />
                      </a>
                    ))}
                  </>
                )}
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void send(q)
            }}
          >
            <textarea
              aria-label="궁금한 내용"
              maxLength={300}
              rows={2}
              placeholder="궁금한 내용을 입력하세요"
              ref={box}
              value={q}
              onChange={(e) => ask(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === 'Enter' &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing &&
                  e.keyCode !== 229
                ) {
                  e.preventDefault()
                  void send(q)
                }
              }}
            />
            <button className="primary" disabled={busy || !q.trim()}>
              전송
            </button>
            <small>Enter 전송 · Shift+Enter 줄바꿈</small>
            <small>{q.length} / 300</small>
          </form>
        </div>
      </dialog>
    </>
  )
}
