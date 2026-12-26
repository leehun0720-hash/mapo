import type { Dashboard } from '../../content'
import { dateInKorea } from '../../alerts'
import { accessLabels, lockMinutes, maxFailures } from '../../access'

export function Access({
  state: s,
  busy,
  run,
}: {
  state: Dashboard
  busy: boolean
  run: (payload: Record<string, unknown>, message: string) => Promise<boolean>
}) {
  return (
    <div className="editGrid">
      <section className="adminBox">
        <h2>로그인 관리</h2>
        <p>
          현재 로그인된 기기 <b>{s.sessions}</b>대
        </p>
        <p>
          비밀번호를 {maxFailures}회 틀리면 해당 접속 주소의 로그인이 {lockMinutes}분간 잠깁니다. 같은
          사무실 인터넷을 쓰는 직원도 함께 잠길 수 있습니다.
        </p>
        <button
          className="secondary"
          disabled={busy}
          onClick={() => {
            if (confirm('이 기기를 포함한 모든 기기에서 로그아웃할까요?'))
              void run({ action: 'logoutAll' }, '모든 기기에서 로그아웃했습니다.')
          }}
        >
          모든 기기 로그아웃
        </button>
        <p>모르는 접속이 보이면 먼저 모든 기기에서 로그아웃하고 관리자 비밀번호를 바꾸세요.</p>
      </section>
      <section className="adminBox">
        <h2>접속 기록</h2>
        <p>
          로그인·로그아웃과 실패 기록을 각각 최근 100건까지 보관합니다. 공용 비밀번호를 사용하므로
          직원 이름은 표시되지 않습니다.
        </p>
        {!s.access.length && <p>아직 접속 기록이 없습니다.</p>}
        {s.access.map((e, i) => (
          <article key={e.at + i}>
            <small>{dateInKorea(e.at)}</small>
            <h3>{accessLabels[e.kind]}</h3>
            <p>
              {e.ip} · {e.device}
            </p>
          </article>
        ))}
      </section>
    </div>
  )
}
