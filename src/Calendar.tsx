'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'
import { calendar, data, official } from './model'
import { Ext } from './Shell'

const months = [
  ...new Set([...data.meetings.map((m) => m.date.slice(0, 7)), data.asOf.slice(0, 7)]),
].sort()
const pad = (n: number) => String(n).padStart(2, '0')
export function MeetingCalendar({ tour = false }: { tour?: boolean }) {
  const [date, pick] = useState(calendar.next?.date || data.asOf)
  const month = date.slice(0, 7)
  const index = months.indexOf(month)
  const [year, mon] = month.split('.').map(Number)
  const start = new Date(year, mon - 1, 1).getDay()
  const length = new Date(year, mon, 0).getDate()
  const chosen = data.meetings.filter((m) => m.date === date)
  const jump = (delta: number) => {
    const target = months[index + delta]
    pick(data.meetings.find((m) => m.date.startsWith(target))?.date || target + '.01')
  }
  return (
    <section className="calendar" aria-label="회의 날짜 선택">
      <div className="month">
        <div className="monthNav">
          <button aria-label="이전 달" disabled={!index} onClick={() => jump(-1)}>
            <ChevronLeft />
          </button>
          <h3>
            {year}년 {mon}월
          </h3>
          <button
            aria-label="다음 달"
            disabled={index === months.length - 1}
            onClick={() => jump(1)}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="days">
          {Array.from('일월화수목금토').map((d) => (
            <span key={d}>{d}</span>
          ))}
          {Array.from({ length: start }, (_, i) => (
            <i key={'blank' + i} />
          ))}
          {Array.from({ length }, (_, i) => {
            const key = month + '.' + pad(i + 1)
            const count = data.meetings.filter((m) => m.date === key).length
            return (
              <button
                aria-pressed={date === key}
                aria-label={key + ' 회의 ' + count + '건'}
                data-count={count}
                key={key}
                onClick={() => pick(key)}
              >
                {i + 1}
              </button>
            )
          })}
        </div>
      </div>
      <div className="chosen" aria-live="polite">
        <h3>
          <CalendarDays size={20} /> {date}
        </h3>
        {chosen.length === 0 ? (
          <p>이 날짜에 수록된 회의가 없습니다.</p>
        ) : (
          chosen.map((m, i) => (
            <div key={i}>
              <p>
                {m.time}　{m.title}
              </p>
              {m.date < data.asOf ? (
                <small>종료된 회의입니다. {m.url && <Ext href={m.url}>회의록 보기</Ext>}</small>
              ) : tour ? (
                <Ext href={official + '/open/bbsTour.do'}>공개 여부 확인 후 방청 신청</Ext>
              ) : (
                <Link href="/open/tour">방청 안내·신청</Link>
              )}
            </div>
          ))
        )}
        <Link href="/news/year">
          연간 회기일정 <ChevronRight size={16} />
        </Link>
      </div>
    </section>
  )
}
