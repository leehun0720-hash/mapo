'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  Play,
  Pause,
  UsersRound,
  X,
} from 'lucide-react'
import shapes from './dongs.json'
import { areas, district, data } from './model'
import { matchMember, orderMembers } from './logic'

const labels: Record<string, number[]> = {
  상암동: [151, 150],
  성산2동: [295, 181],
  성산1동: [357, 230],
  망원2동: [282, 249],
  연남동: [419, 225],
  망원1동: [283, 297],
  서교동: [407, 283],
  합정동: [343, 344],
  서강동: [438, 345],
  신수동: [488, 363],
  용강동: [531, 397],
  대흥동: [520, 309],
  염리동: [562, 340],
  아현동: [595, 293],
  도화동: [582, 401],
  공덕동: [635, 330],
}
export function DistrictMap({ value, select }: { value: string; select: (d: string) => void }) {
  return (
    <div className="districtMap">
      <svg
        width="690"
        height="467"
        viewBox="0 0 690 467"
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label="마포구 선거구 지도"
      >
        {areas
          .filter((d) => d !== '비례대표')
          .map((area) => {
            return (
              <g
                key={area}
                role="button"
                aria-label={area + ' ' + district(area).join(' ')}
                aria-pressed={value === area}
                tabIndex={0}
                onClick={() => select(area)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    select(area)
                  }
                }}
              >
                {district(area).map((dong) => (
                  <path className="dong" key={dong} d={shapes[dong as keyof typeof shapes]} />
                ))}
                {district(area).map((dong) => (
                  <text key={'label-' + dong} x={labels[dong][0]} y={labels[dong][1]}>
                    {dong}
                  </text>
                ))}
              </g>
            )
          })}
      </svg>
      <details className="credits">
        <summary>지도 출처</summary>
        <p>
          통계청 <a href="https://sgis.kostat.go.kr">SGIS</a>에서 공공누리 제1유형으로 개방한 행정동
          경계를 <a href="https://github.com/vuski/admdongkor">vuski/admdongkor</a>가 가공한
          자료입니다. 2026.10.01 기준 마포구 경계를 단순화했습니다.{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
        </p>
      </details>
    </div>
  )
}

const ordered = orderMembers(data.members)
export function Neighborhood() {
  const [filter, setFilter] = useState('지역구별')
  const [area, setArea] = useState('가선거구')
  const [word, setWord] = useState('')
  const [index, show] = useState(0)
  const list = orderMembers(ordered.filter((m) =>
    word.trim() ? matchMember(m, word) : filter === '인명별' || m.district === area,
  ), filter === '위원회별' ? word : undefined)
  const m = list[index]
  const region = m?.district || ''
  const [auto, cycle] = useState(false)
  const regions = areas.filter((a) => a !== '비례대표')
  const move = (n: number) =>
    regions[(Math.max(regions.indexOf(region), 0) + n + regions.length) % regions.length]
  useEffect(() => {
    if (!auto) return
    const t = setTimeout(() => {
      setWord('')
      setFilter('지역구별')
      setArea(move(1))
      show(0)
    }, 5200)
    return () => clearTimeout(t)
  }, [auto, region])
  function select(d: string) {
    cycle(false)
    setWord('')
    setArea(d)
    show(0)
    setFilter('지역구별')
  }
  function update(s: string) {
    cycle(false)
    setWord(s)
    show(0)
  }
  return (
    <section id="districts" className="neighborhood" aria-labelledby="areaTitle">
      <div className="wrap neighborhoodIn">
        <div className="districtPanel">
          <h2 id="areaTitle">
            마포구의회 <strong>의원</strong>
          </h2>
          <p>지도에서 동을 선택하면 지역구 의원을 확인할 수 있습니다.</p>
          <div className="regionSwitch">
            <button
              className="secondary"
              aria-pressed={region !== '비례대표' && filter === '지역구별'}
              onClick={() => select('가선거구')}
            >
              지역구별 검색
            </button>
            <button
              className="secondary proportional"
              aria-pressed={region === '비례대표'}
              onClick={() => select('비례대표')}
            >
              <UsersRound size={17} /> 비례대표 검색
            </button>
          </div>
          <DistrictMap value={region} select={select} />
          <div className="mapControls pager">
            <a className="toMember" href="#local-members">
              {region || '선거구 선택'} {list.length}명 <ChevronRight size={16} />
            </a>
            <button aria-label="이전 선거구" onClick={() => select(move(-1))}>
              <ChevronLeft size={19} />
            </button>
            <button
              aria-label={auto ? '선거구 순환 일시정지' : '선거구 자동 순환'}
              onClick={() => cycle(!auto)}
            >
              {auto ? <Pause size={17} /> : <Play size={17} />}
            </button>
            <button aria-label="다음 선거구" onClick={() => select(move(1))}>
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
        <div className="areaSearch">
          <div className="row">
            <h2>의원 검색</h2>
            <Link className="more" href="/member/active">
              전체 의원 <ArrowRight size={16} />
            </Link>
          </div>
          <div className="finderModes">
            {['인명별', '위원회별', '정당별'].map((t) => (
              <button
                key={t}
                aria-pressed={filter === t}
                onClick={() => {
                  setFilter(t)
                  update(t === '위원회별' ? '의회운영위원회' : t === '정당별' ? '더불어민주당' : '')
                  if (t === '인명별') document.getElementById('resident-search')?.focus()
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <label className="findinput">
            <Search size={20} />
            <input
              type="search"
              id="resident-search"
              aria-label="동 이름 또는 의원 이름 찾기"
              maxLength={80}
              placeholder="동 이름 또는 의원 이름"
              value={word}
              onChange={(e) => update(e.target.value)}
            />
            {word && (
              <button type="button" aria-label="초기화" onClick={() => update('')}>
                <X size={18} />
              </button>
            )}
          </label>
          <div className="committeeList">
            <h3>{filter === '정당별' ? '정당' : '상임위원회'}</h3>
            {(filter === '정당별'
              ? ['더불어민주당', '국민의힘']
              : ['의회운영위원회', '행정경제위원회', '보건복지위원회', '도시환경건설위원회']
            ).map((n) => (
              <button
                key={n}
                aria-pressed={word === n}
                onClick={() => {
                  setFilter(filter === '정당별' ? filter : '위원회별')
                  update(n)
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <label className="districtSelect">
            선거구 선택
            <select value={region} onChange={(e) => select(e.target.value)}>
              {areas.map((a) => (
                <option value={a} key={a}>
                  {a} {district(a).join(' · ')}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div
          id="local-members"
          className="areaResults"
          onFocus={() => cycle(false)}
          onPointerDown={() => cycle(false)}
        >
          <div className="row">
            <h3 aria-live="polite">
              {m ? (
                <>
                  <MapPin size={20} />
                  {region}
                  <span>{m.dongs.join(' · ')}</span>
                </>
              ) : (
                '검색 결과가 없습니다'
              )}
            </h3>
            {list.length > 1 && (
              <div className="pager">
                <button
                  aria-label="이전 의원"
                  onClick={() => show((index + list.length - 1) % list.length)}
                >
                  <ChevronLeft size={19} />
                </button>
                <span>
                  {index + 1} / {list.length}
                </span>
                <button aria-label="다음 의원" onClick={() => show((index + 1) % list.length)}>
                  <ChevronRight size={19} />
                </button>
              </div>
            )}
          </div>
          {m ? (
            <>
              <div className="featuredMember" key={m.id}>
                <img
                  src={'/images/members/member-' + m.id + '.jpg'}
                  alt={m.name + ' 의원'}
                  loading="lazy"
                />
                <div>
                  <h3 aria-live="polite">
                    {m.name} <small>{m.role}</small>
                  </h3>
                  <p>
                    <b>소속 정당</b> {m.party}
                  </p>
                  <p>
                    <b>선거구</b> {m.district}
                  </p>
                  {m.committees.length > 0 && (
                    <p>
                      <b>위원회</b> {m.committees.join(' · ')}
                    </p>
                  )}
                </div>
                <div className="jumpLinks">
                  <Link className="secondary" href={'/member/' + m.id + '#pledges'}>
                    공약 현황
                  </Link>
                  <Link className="primary" href={'/member/' + m.id}>
                    의원 홈페이지
                  </Link>
                </div>
              </div>
              <div className="portraits" aria-label="의원 선택">
                {list.map((person, k) => (
                  <button key={person.id} aria-pressed={index === k} onClick={() => show(k)}>
                    <img
                      alt=""
                      src={'/images/members/member-' + person.id + '.jpg'}
                      loading="lazy"
                    />
                    {person.name}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p>동 이름 또는 의원 이름을 다시 입력하거나 지도에서 선거구를 선택하세요.</p>
          )}
        </div>
      </div>
    </section>
  )
}
