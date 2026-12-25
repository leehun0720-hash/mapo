'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  MapPinned,
  Phone,
  ArrowRight,
  Copy,
  Printer,
  Check,
  ChevronRight,
  Signpost,
  MessagesSquare,
  Landmark,
  BookOpenText,
  MapPin,
} from 'lucide-react'
import { data, orderedMembers } from './model'
import { Ext } from './Shell'
import { findHelp, topics, helpUrl, verified, type Topic } from './help'

const dongs = Array.from(new Set(data.members.flatMap((m) => m.dongs))).sort((a, b) =>
  a.localeCompare(b, 'ko'),
)
const storageKey = 'mapoe.v2.dong'
const featured = [
  ['today', '방청 준비', Landmark],
  ['route', '오시는 길', Signpost],
  ['voice', '신고·건의', MessagesSquare],
  ['contacts', '담당자 찾기', Phone],
] as const
export function Resident() {
  const [dong, set] = useState('')
  const [saved, remember] = useState(false)
  const [error, warn] = useState(false)
  useEffect(() => {
    try {
      const value = localStorage.getItem(storageKey)
      if (value && dongs.includes(value)) {
        set(value)
        remember(true)
      }
    } catch {
      warn(true)
    }
  }, [])
  const list = orderedMembers.filter((m) => m.dongs.includes(dong))
  function change(value: string, save: boolean) {
    set(value)
    try {
      if (value && save) localStorage.setItem(storageKey, value)
      else localStorage.removeItem(storageKey)
      remember(!!value && save)
    } catch {
      warn(true)
      remember(false)
    }
  }
  return (
    <section className="wrap resident" aria-label="구민 맞춤 안내">
      <div className="localFind">
        <div className="localHead">
          <h2>
            <MapPinned size={23} />
            우리 동네 의원
          </h2>
          <select
            aria-label="우리 동 선택"
            value={dong}
            onChange={(e) => change(e.target.value, saved)}
          >
            <option value="">동 선택</option>
            {dongs.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        <div aria-live="polite">
          {!dong ? (
            <p>동을 선택하면 지역구 의원과 공약을 볼 수 있어요.</p>
          ) : (
            <div className="localPeople">
              {list.map((m) => (
                <Link href={'/member/' + m.id} key={m.id}>
                  <img
                    width="36"
                    height="36"
                    alt=""
                    src={'/images/members/member-' + m.id + '.jpg'}
                  />
                  {m.name}
                  <ChevronRight size={14} />
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="localFoot">
          {error ? (
            <small>기기에 동을 저장할 수 없습니다.</small>
          ) : (
            <label>
              <input
                type="checkbox"
                checked={saved}
                disabled={!dong}
                onChange={(e) => change(dong, e.target.checked)}
              />{' '}
              이 기기에 동 기억
            </label>
          )}
          {dong ? (
            <button onClick={() => change('', false)}>초기화</button>
          ) : (
            <a href="#districts">
              지도에서 찾기 <ArrowRight size={15} />
            </a>
          )}
        </div>
      </div>
      <div className="desk">
        <div className="localHead">
          <h2>구민 이용 안내</h2>
          <Link href="/open/help">
            전체 안내 <ArrowRight size={16} />
          </Link>
        </div>
        <div className="deskLinks">
          {featured.map(([id, title, Icon]) => (
            <Link key={id} href={helpUrl(id)}>
              <Icon size={22} />
              {title}
              <ChevronRight size={16} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
export function HelpHit({ topic: t }: { topic: Topic }) {
  return (
    <article className="helpHit">
      <h3>
        <Link href={helpUrl(t.id)}>
          {t.title} <ArrowRight size={16} />
        </Link>
      </h3>
      <p>{t.body}</p>
      <Contacts t={t} />
    </article>
  )
}
function Contacts({ t }: { t: Topic }) {
  return (
    <div className="actions">
      {t.url.startsWith('/') ? (
        <Link className="primary" href={t.url}>
          {t.label}
          <ArrowRight size={16} />
        </Link>
      ) : (
        <Ext className="primary" href={t.url}>
          {t.label}
        </Ext>
      )}
      {t.tel && (
        <a className="secondary" href={'tel:023153' + t.tel}>
          <Phone size={17} />
          02-3153-{t.tel}
        </a>
      )}
    </div>
  )
}
const icons = [Landmark, MessagesSquare, BookOpenText]
const groups = Array.from(new Set(topics.map((t) => t.group)))
function Directory({ contacts }: { contacts: boolean }) {
  const [query, setQuery] = useState('')
  const q = query.trim().replace(/[\s-]/g, '')
  const hits = findHelp(q)
  const list = topics.filter(
    (t) =>
      (!contacts || t.tel) &&
      (!q ||
        hits.includes(t) ||
        [t.title, t.body, t.group, ...t.tags, t.tel ? '023153' + t.tel : ''].some((x) =>
          x.replaceAll(' ', '').includes(q),
        )),
  )
  return (
    <div className="directoryWrap">
      <div className="directoryBar">
        <Link href="/open/help" aria-current={!contacts ? 'page' : undefined}>
          전체 안내
        </Link>
        <Link href={helpUrl('contacts')} aria-current={contacts ? 'page' : undefined}>
          담당자 찾기
        </Link>
        <input
          type="search"
          aria-label="안내 주제 또는 전화번호"
          placeholder="업무 또는 전화번호 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={60}
        />
      </div>
      <p role="status">
        {list.length
          ? list.length + '개 업무 안내'
          : '일치하는 안내가 없습니다. 검색어를 줄여 보세요.'}
        　대표전화 <a href="tel:0231536100">02-3153-6100</a>
      </p>
      <div className="directoryColumns">
        {groups.map((group, i) => {
          const Icon = icons[i]
          const rows = list.filter((t) => t.group === group)
          return (
            rows.length > 0 && (
              <section key={group}>
                <h2>
                  <Icon size={21} />
                  {group}
                </h2>
                {rows.map((t) => (
                  <div key={t.id}>
                    <Link href={helpUrl(t.id)}>
                      {t.title}
                      <ChevronRight size={16} />
                    </Link>
                    {t.tel && (
                      <a href={'tel:023153' + t.tel}>
                        <Phone size={15} />
                        {t.tel === '6100' ? '대표 ' : ''}02-3153-{t.tel}
                      </a>
                    )}
                  </div>
                ))}
              </section>
            )
          )
        })}
      </div>
      <Ext href="https://council.mapo.seoul.kr/kr/intro/cmsPhone.do">
        공식 업무분장 및 전화번호 확인
      </Ext>
    </div>
  )
}
export function Help({ id }: { id: string }) {
  const topic = topics.find((x) => x.id === id)
  return topic ? <Detail t={topic} /> : <Directory contacts={id === 'contacts'} />
}
function Detail({ t }: { t: Topic }) {
  const [copied, show] = useState('')
  async function copy() {
    const message = [
      t.title,
      t.body,
      t.tel ? '문의 02-3153-' + t.tel : '',
      t.label + ' ' + new URL(t.url, location.origin).href,
      '상세 안내 ' + location.origin + helpUrl(t.id),
      '자료 확인 ' + verified + ' · 마포구의회 개편 시안',
    ]
      .filter(Boolean)
      .join('\n')
    try {
      await navigator.clipboard.writeText(message)
      show('복사 완료')
    } catch {
      show(message)
    }
  }
  return (
    <>
      <div className="directoryBar">
        <Link href="/open/help">전체 안내</Link>
        <Link href={helpUrl('contacts')}>담당자 찾기</Link>
      </div>
      <div className="helpLayout">
        <nav aria-label="이용 안내 주제">
          {groups.map((g, i) => {
            const Icon = icons[i]
            return (
              <section key={g}>
                <h2>
                  <Icon size={19} />
                  {g}
                </h2>
                {topics
                  .filter((x) => x.group === g)
                  .map((x) => (
                    <Link
                      href={helpUrl(x.id)}
                      key={x.id}
                      aria-current={t === x ? 'page' : undefined}
                    >
                      {x.title}
                      <ChevronRight size={15} />
                    </Link>
                  ))}
              </section>
            )
          })}
        </nav>
        <article className="helpDetail">
          <div className="mobileTopic">
            <label>
              안내 주제
              <select value={t.id} onChange={(e) => location.assign(helpUrl(e.target.value))}>
                {groups.map((g) => (
                  <optgroup key={g} label={g}>
                    {topics
                      .filter((x) => x.group === g)
                      .map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.title}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
          </div>
          <div className="helpPaper">
            <div className="helpTop">
              <b>{t.group}</b>
              <div>
                <button onClick={copy}>
                  {copied === '복사 완료' ? <Check size={17} /> : <Copy size={17} />}{' '}
                  {copied === '복사 완료' ? copied : '안내문 복사'}
                </button>
                <button onClick={() => window.print()}>
                  <Printer size={17} />
                  인쇄
                </button>
              </div>
            </div>
            <h2>{t.title}</h2>
            <p>{t.body}</p>
            <Contacts t={t} />
            <div role="status">
              {copied === '복사 완료' ? (
                <span className="sr">안내문을 복사했습니다.</span>
              ) : (
                copied && (
                  <textarea
                    readOnly
                    aria-label="안내문을 직접 복사하세요"
                    value={copied}
                    onFocus={(e) => e.target.select()}
                  />
                )
              )}
            </div>
            {t.source !== t.url && (
              <div className="helpMeta">
                <Ext href={t.source}>공식 근거 확인</Ext> · {verified} 확인
              </div>
            )}
          </div>
          {t.group === '방청·방문' && (
            <div className="helpVisit">
              <h3>
                <MapPin size={20} />
                방문 전 확인하세요
              </h3>
              <p>비공개 회의는 방청할 수 없습니다. 회의일과 공개 여부를 확인한 뒤 방문해 주세요.</p>
              <Link href="/intro/location">
                서울특별시 마포구 월드컵로 212 <ArrowRight size={16} />
              </Link>
            </div>
          )}
          <div className="helpRelated">
            <h3>함께 보면 좋은 안내</h3>
            {topics
              .filter((x) => x !== t && x.group === t.group)
              .map((x) => (
                <Link key={x.id} href={helpUrl(x.id)}>
                  {x.title}
                  <ChevronRight size={17} />
                </Link>
              ))}
          </div>
          <p className="helpMeta">
            담당 업무가 불분명하면 <a href="tel:0231536100">의회사무국 02-3153-6100</a>으로
            문의하세요.
          </p>
        </article>
      </div>
    </>
  )
}
