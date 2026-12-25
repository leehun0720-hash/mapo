'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, CalendarDays, CalendarRange } from 'lucide-react'
import { calendar, data } from './model'
import { Ext } from './Shell'

const day = (stamp: string, delta = 0) => {
  const [year, month, date] = stamp.split('.').map(Number)
  const d = new Date(Date.UTC(year, month - 1, date + delta))
  return {
    key: d.toISOString().slice(0, 10).replaceAll('-', '.'),
    week: '일월화수목금토'[d.getUTCDay()],
  }
}
export default function Agenda() {
  const [date, set] = useState(data.asOf)
  const rows = data.meetings
    .filter((m) => m.date === date)
    .sort((a, b) => a.time.localeCompare(b.time))
  const today = date === data.asOf
  const recent = calendar.recent[0]
  return (
    <section className="dayStrip" aria-label="의사일정">
      <div className="wrap dayInner">
        <h2>
          <Link href="/news/agenda">
            {today &&
            date === new Date(Date.now() + 32400000).toISOString().slice(0, 10).replaceAll('-', '.')
              ? '오늘의 의사일정'
              : '의사일정'}
          </Link>
        </h2>
        <div className="browseDay">
          <button aria-label="이전 날짜" onClick={() => set(day(date, -1).key)}>
            <ChevronLeft />
          </button>
          <label>
            <time key={date} dateTime={date.replaceAll('.', '-')}>
              <small>{date.slice(0, 4)}</small>
              {date.slice(5)}({day(date).week})
            </time>
            <input
              type="date"
              aria-label="회의 날짜 선택"
              value={date.replaceAll('.', '-')}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker?.()
                } catch {}
              }}
              onChange={(e) => {
                const v = e.target.value
                if (/^\d{4}-\d{2}-\d{2}$/.test(v)) set(v.replaceAll('-', '.'))
              }}
            />
          </label>
          <button aria-label="다음 날짜" onClick={() => set(day(date, 1).key)}>
            <ChevronRight />
          </button>
        </div>
        <div className="dayData" aria-live="polite">
          {rows.length ? (
            rows.map((r) => (
              <Ext key={r.url} href={r.url}>
                {r.time}　{r.title}
              </Ext>
            ))
          ) : (
            <span>
              {today
                ? calendar.next
                  ? calendar.status + '　' + calendar.next.title
                  : '수록 자료에 다음 회의 일정이 없습니다.'
                : '이 날짜에 수록된 회의가 없습니다.'}
            </span>
          )}
          {today && recent && (
            <button onClick={() => set(recent.date)}>
              최근 회의 {recent.date.slice(5)} <ChevronRight size={15} />
            </button>
          )}
          {!today && (
            <button onClick={() => set(data.asOf)}>
              기준일로 돌아가기 <ChevronRight size={15} />
            </button>
          )}
        </div>
        <div className="dayLinks">
          <Link href="/news/agenda">
            <CalendarDays size={18} />
            전체 일정
          </Link>
          <Link href="/news/year">
            <CalendarRange size={18} />
            연간 회기일정
          </Link>
        </div>
      </div>
    </section>
  )
}

export function Week() {
  const [stamp, pick] = useState(calendar.recent[0]?.date || data.asOf)
  const dates = Array.from({ length: 7 }, (_, i) =>
    day(stamp, i - '일월화수목금토'.indexOf(day(stamp).week)),
  )
  const meetings = data.meetings
    .filter((m) => m.date === stamp)
    .sort((a, b) => a.time.localeCompare(b.time))
  return (
    <section className="weekly">
      <div className="row">
        <h2>의사일정</h2>
        <Link href="/news/agenda">
          전체 일정 <ChevronRight size={16} />
        </Link>
      </div>
      <p>제288회 제2차 정례회 · {data.asOf} 확인 기준</p>
      <div className="row">
        <div className="weekNav">
          <button aria-label="이전 주" onClick={() => pick(day(stamp, -7).key)}>
            <ChevronLeft />
          </button>
          <b>{stamp.slice(0, 7)}</b>
          <button aria-label="다음 주" onClick={() => pick(day(stamp, 7).key)}>
            <ChevronRight />
          </button>
        </div>
        <small>● 회의 일정 있음</small>
      </div>
      <div className="weekdays">
        {dates.map((d) => (
          <button
            key={d.key}
            aria-pressed={stamp === d.key}
            aria-label={
              d.key +
              ' ' +
              d.week +
              '요일 ' +
              data.meetings.filter((m) => m.date === d.key).length +
              '건'
            }
            onClick={() => pick(d.key)}
          >
            {d.week}
            <b>{parseInt(d.key.slice(-2), 10)}</b>
            {data.meetings.some((m) => m.date === d.key) && <i />}
          </button>
        ))}
      </div>
      <div className="weekList" aria-live="polite">
        <div key={stamp} className="meetingContent">
          <div className="row">
            <b>
              {stamp} ({day(stamp).week}) 의사일정
            </b>
            <span>{meetings.length}건</span>
          </div>
          {meetings.map((m) => (
            <div key={m.url} className="row">
              <span>
                {m.time}　{m.title}
              </span>
              <Ext href={m.url}>{m.draft ? '임시 ' : ''}회의록 보기</Ext>
            </div>
          ))}
          {!meetings.length && <p>이 날짜에 수록된 회의가 없습니다.</p>}
        </div>
      </div>
    </section>
  )
}
