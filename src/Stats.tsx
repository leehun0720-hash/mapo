import Link from 'next/link'
import { useAppearance } from './Appearance'
import { ArrowRight, ArrowUpRight, RotateCcw } from 'lucide-react'
import { data, official } from './model'
import { Ext } from './Shell'
export const totals = { received: 51, processed: 49, original: 47, amended: 2 }
const parties = [...new Set(data.members.map((m) => m.party))]
export const committees = [
  '의회운영위원회',
  '행정경제위원회',
  '보건복지위원회',
  '도시환경건설위원회',
]
export function BillNumbers() {
  return (
    <div className="billNumbers">
      {[
        ['접수', totals.received],
        ['처리', totals.processed],
      ].map(([label, n]) => (
        <Link
          key={label}
          href={label === '접수' ? '/assembly/bill?mode=term' : '/assembly/bill-stat'}
        >
          <span>
            <b>제10대 {label} 의안</b>
            <small>공식 통계 · {data.asOf.slice(5)} 기준</small>
          </span>
          <strong>
            {n}
            <small> 건</small>
          </strong>
          <ArrowRight size={17} />
        </Link>
      ))}
    </div>
  )
}
function listUrl(mode: string, query: string) {
  return '/member/active?mode=' + mode + '&q=' + encodeURIComponent(query) + '#members-list'
}

function Replay({ label }: { label: string }) {
  const { animate } = useAppearance()
  if (!animate) return null
  return (
    <button
      type="button"
      className="replayMetric"
      data-replay=""
      title="다시 재생"
      aria-label={label + ' 다시 재생'}
    >
      <RotateCcw size={17} />
    </button>
  )
}

function amount(value: number) {
  return (
    <>
      <span className="sr">{value}건</span>
      <span data-bill-total={value} aria-hidden="true">
        {value + '건'}
      </span>
    </>
  )
}

function BillResults() {
  return (
    <article>
      <h3>
        제10대 의안 처리 결과 <Replay label="의안 처리 결과" />
      </h3>
      <div>
        처리한 의안 <strong>{amount(totals.processed)}</strong>
      </div>
      <div>
        원안대로 통과 <b>{amount(totals.original)}</b>
      </div>
      <div>
        고쳐서 통과 <b>{amount(totals.amended)}</b>
      </div>
      <Ext href={official + '/assembly/billStat.do?sTh=10'}>공식 통계 · {data.asOf}</Ext>
    </article>
  )
}

export function Stats() {
  const { animate, chooseMotion } = useAppearance()
  const total = data.members.length
  const party = parties.map((p) => ({
    name: p,
    count: data.members.filter((m) => m.party === p).length,
  }))
  const reps = data.members.filter((m) => m.district === '비례대표').length
  return (
    <section className="stats" id="stats" aria-labelledby="stats-title">
      <div className="wrap">
        <div className="row">
          <div>
            <h2 id="stats-title">지금 제10대 마포구의회는</h2>
            <p>의원 구성과 의안 처리 현황을 확인하세요.</p>
          </div>
          <div className="statActions">
            {!animate && (
              <button type="button" onClick={() => chooseMotion('on')}>
                애니메이션 켜기
              </button>
            )}
            <Link href="/intro/org">
              의회 구성 안내 <ArrowRight size={17} />
            </Link>
          </div>
        </div>
        <div className="metrics">
          <article>
            <h3>
              정당별 의원 현황 <small>총 {total}명</small> <Replay label="정당별 의원 현황" />
            </h3>
            <div className="sticks">
              {party.map(({ name, count }) => (
                <Link
                  key={name}
                  href={listUrl('party', name)}
                  aria-label={name + ' 의원 ' + count + '명 보기'}
                >
                  {Array.from({ length: count }, (_, i) => (
                    <i key={i} />
                  ))}
                </Link>
              ))}
            </div>
            {party.map(({ name, count }) => (
              <Link key={name} href={listUrl('party', name)}>
                <span>{name}</span>
                {count}명 ({((count / total) * 100).toFixed(1)}%)
              </Link>
            ))}
          </article>
          <article>
            <h3>
              선출유형별 현황 <Replay label="선출유형별 현황" />
            </h3>
            {[
              ['지역구', total - reps],
              ['비례대표', reps],
            ].map(([n, v]) => (
              <Link className="barLink" key={n} href={listUrl('district', String(n))}>
                <div className="row">
                  {n}
                  <strong>{v}명</strong>
                </div>
                <span className="barTrack">
                  <progress aria-label={String(n)} max={total} value={v} />
                </span>
              </Link>
            ))}
            <p>지역구는 가선거구부터 아선거구까지 모두 8곳입니다.</p>
          </article>
          <article>
            <h3>
              상임위원회 구성{' '}
              <Link href="/intro/committee">
                안내 <ArrowUpRight size={16} />
              </Link>
              <Replay label="상임위원회 구성" />
            </h3>
            {committees.map((c) => {
              const n = data.members.filter((m) => m.committees.includes(c)).length
              return (
                <Link className="barLink" key={c} href={listUrl('committee', c)}>
                  <span className="row">
                    {c} <b>{n}명</b>
                  </span>
                  <span className="barTrack">
                    <progress aria-label={c} value={n} max={7} />
                  </span>
                </Link>
              )
            })}
            <p>여러 위원회에 속한 의원은 각 위원회에 포함됩니다.</p>
          </article>
          <BillResults />
        </div>
      </div>
    </section>
  )
}
