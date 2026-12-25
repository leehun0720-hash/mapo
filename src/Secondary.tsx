import Link from 'next/link'
import sources from './sources.json'
import { data, official, getTitle } from './model'
import { Row } from './Search'
import { Ext } from './Shell'
import { CommitteeDirectory } from './Members'
import pages from './pages.json'
const publicPages: Record<string, { url: string; blocks: { title: string; lines: string[] }[] }> =
  pages
const emptyBoards: Record<string, string> = {
  '/info/audit-followup': 'bbsActivities',
  '/info/bbs-operations': 'bbsOperations',
  '/info/operations4': 'bbsOperations4',
  '/info/activities1': 'bbsActivities1',
  '/info/activities4': 'bbsActivities4',
  '/info/activities5': 'bbsActivities5',
}
const descriptions: Record<string, string> = {
  '/intro/phone': '의회사무국 대표전화 02-3153-6100　·　팩스 02-3153-6999',
  '/intro/location': '서울특별시 마포구 월드컵로 212 (성산동)　·　우편번호 03937',
  '/intro/org':
    '제10대 의회는 지역구 의원 17명과 비례대표 의원 2명으로 구성되며, 상임위원회는 4개입니다.',
  '/open/petition':
    '청원서에 취지와 이유를 구체적으로 적고, 의원 1인의 서명 또는 날인이 있는 청원소개서를 첨부해 방문 제출합니다.',
  '/news/year': '연간 회기일정은 변경될 수 있습니다. 등록된 계획안과 공식 일정을 확인하세요.',
}
export function Secondary({ path }: { path: string }) {
  const page = publicPages[path]
  const source = path === '/info/budget' ? '/info/samu' : path
  const rows =
    source === '/news/notice'
      ? data.posts.filter((p) => p.meta.startsWith('공지사항'))
      : source === '/activity/press'
        ? data.press
        : data.posts.filter((p) => p.href.startsWith(source + '/'))
  if (emptyBoards[path])
    return (
      <div className="callout">
        <h2>등록된 게시물이 없습니다.</h2>
        <p>
          공개 목록에 자료가 없으며 사유는 기재되어 있지 않습니다. 담당 부서는 의회사무국을 통해
          확인할 수 있습니다.
        </p>
        <div className="actions">
          <a href="tel:0231536100" className="primary">
            의회사무국 02-3153-6100
          </a>
          <Ext href={official + '/news/' + emptyBoards[path] + '.do'}>공식 게시판</Ext>
        </div>
      </div>
    )
  return (
    <>
      {path === '/intro/function' && (
        <div className="actions">
          {['의회의 운영과 권한', '조례 제정 및 개폐', '예산 및 결산', '행정사무감사·조사'].map(
            (name, i) => (
              <Link className="secondary" key={name} href={'/intro/function' + (i + 2)}>
                {name}
              </Link>
            ),
          )}
        </div>
      )}
      {path === '/member/ethics' && (
        <Link className="secondary" href="/member/ethics2">
          자정결의문
        </Link>
      )}
      {path === '/chairman/greeting' && (
        <Link className="secondary" href="/member/8120">
          의장 약력
        </Link>
      )}
      {descriptions[path] && <p>{descriptions[path]}</p>}
      <div className="actions">
        {path === '/intro/phone' && (
          <Link href="/open/help?q=contacts" className="secondary">
            업무별 담당자 찾기
          </Link>
        )}
        {path === '/news/year' && (
          <Link className="secondary" href="/news/agenda">
            의사일정
          </Link>
        )}
        {path === '/intro/location' && (
          <Link href="/intro/office" className="secondary">
            청사안내
          </Link>
        )}
        {path === '/intro/org' && (
          <Link href="/intro/committee" className="secondary">
            위원회
          </Link>
        )}
        <Ext
          className={rows.length ? 'secondary' : 'primary'}
          href={
            path === '/news/year'
              ? official + '/news/bbsYear.do'
              : page?.url || 'https://council.mapo.seoul.kr' + sources[path as keyof typeof sources]
          }
        >
          {getTitle(path)} 전체 보기
        </Ext>
      </div>
      {path === '/intro/committee' && <CommitteeDirectory />}
      {page?.blocks.map((b, i) => (
        <details open={i === 0 || page.blocks.length < 4} className="term prose" key={i}>
          <summary>{b.title}</summary>
          {b.lines.map((line, j) => (
            <p key={j}>{line}</p>
          ))}
        </details>
      ))}
      {rows.map((r, i) => (
        <Row key={i} item={r} />
      ))}
    </>
  )
}
