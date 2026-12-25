import { Help } from '../../Resident'
import { International, languages } from '../../International'
import { cookies } from 'next/headers'
import { theme } from '../../themes'
import Link from 'next/link'
import type { Metadata } from 'next'
import { base, siteName, publicPages, summary } from '../../site'
import { cleanQuery } from '../../logic'
import { notFound } from 'next/navigation'
import { ArrowRight, CalendarDays, ChevronRight, FileText, Video } from 'lucide-react'
import {
  data,
  menus,
  calendar,
  official,
  disclosures,
  disclosureGroups,
  getTitle,
  titles,
  infoGroups,
  videoLinks,
} from '../../model'
import { Header, Footer, Ext, MenuLinks } from '../../Shell'
import { Members, Profile } from '../../Members'
import Home, { Videos, Gallery } from '../../Home'
import { Results, Collection, Row } from '../../Search'
import { MeetingCalendar } from '../../Calendar'
import { Utilities } from '../../Utilities'
import { PostRow, Popup } from '../../Publication'
import { dateInKorea } from '../../alerts'
import { Inbox, NotificationProvider } from '../../Notifications'
import { publicData } from '../../server/store'
import type { Entry } from '../../content'
import Youth from '../../Youth'
import { Secondary } from '../../Secondary'

type Props = {
  params: Promise<{ slug?: string[] }>
  searchParams: Promise<{ q?: string; mode?: string }>
}
function locale(p: string) {
  return p === '/guide/ja' ? 'ja' : p === '/guide/en' ? 'en' : p === '/guide/zh' ? 'zh' : null
}
const pathOf = (slug?: string[]) => '/' + (slug || []).join('/')
function pageTitle(path: string) {
  const m = data.members.find((m) => path === '/member/' + m.id)
  return m ? m.name + ' 의원 홈페이지' : getTitle(path)
}
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const p = pathOf((await params).slug)
  const lang = locale(p)
  if (lang)
    return { title: languages[lang][0], description: languages[lang][5], robots: { index: false } }
  const member = data.members.find((m) => p === '/member/' + m.id)
  const known = publicPages.has(p) || !!member
  const title =
    p === '/' ? siteName + ' | 열정으로 열일하는 열린의회입니다' : pageTitle(p) + ' | ' + siteName
  const description = member
    ? [member.name, member.district, ...member.dongs].join(' ') +
      ' 의원의 소속과 약력, 공식 의원 누리집을 확인하세요.'
    : (summary[p] ??
      '마포구의회 공개 자료를 활용한 ' +
        pageTitle(p) +
        ' 페이지입니다. 최신 정보는 공식 누리집에서 확인하세요.')
  const url = known ? base + p : undefined
  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    robots: { index: false, follow: false },
    openGraph: {
      type: 'website',
      title,
      description,
      siteName,
      locale: 'ko_KR',
      url,
      images: [{ url: '/images/main/council.webp', alt: '마포구의회 청사' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/images/main/council.webp'],
    },
  }
}
function Participation({ tour }: { tour: boolean }) {
  return (
    <section className="participate">
      {tour ? (
        <>
          <div className="steps">
            <span>01　회의 확인</span>
            <ChevronRight />
            <span>02　공식 신청</span>
            <ChevronRight />
            <span>03　접수 확인</span>
          </div>
          <div className="callout">
            <h2>
              {calendar.next
                ? calendar.next.date + ' ' + calendar.next.title
                : '수록 자료에 다음 회의 일정이 없습니다.'}
            </h2>
            <p>
              공개 회의에 한해 방청할 수 있습니다. 회의가 확정되면 일시와 공개 여부를 먼저 확인해
              주세요.
            </p>
            <div className="actions">
              <Link href="/news/year" className="secondary">
                연간 회기일정
              </Link>
              <Link href="/news/agenda" className="secondary">
                의사일정
              </Link>
            </div>
          </div>
          <div className="actions">
            <Link href="/open/help?q=today" className="secondary">
              당일 방문 준비
            </Link>
            <Link href="/open/help?q=advance" className="secondary">
              전날·단체 신청 방법
            </Link>
          </div>
          <MeetingCalendar tour />
          <Ext href={official + '/open/cmsWatch.do'}>방청 규정과 신분증 안내</Ext>
          <h2>신청 방법</h2>
          <p>
            일반 방청은 회의 전날 전화 또는 온라인으로, 당일에는 직접 방문해 신청합니다. 단체는 전날
            공문·전화·온라인으로 신청합니다. 방문 시 신분증을 지참해 주세요.
          </p>
          <p>
            비공개 회의는 방청할 수 없습니다. 공식 누리집에서 신청해 주세요. 접수 결과는 공식
            게시판이나 의회사무국을 통해 확인해 주세요.
          </p>
        </>
      ) : (
        <>
          <h2>의견과 건의 사항을 보내 주세요.</h2>
          <p>
            의견은 마포구의회 공식 누리집에서 접수합니다. 공개 게시글에는 개인정보를 적지 마세요.
          </p>
        </>
      )}
      <div className="actions">
        <Ext
          className="primary"
          href={official + (tour ? '/open/bbsTour.do' : '/open/bbsRequest.do')}
        >
          {tour ? '공식 방청 신청·접수 확인' : '공식 누리집에서 의견 보내기'}
        </Ext>
        <a href="tel:0231536100" className="secondary">
          전화 문의 02-3153-6100
        </a>
      </div>
    </section>
  )
}
function Disclosure({ path }: { path: string }) {
  const entry = disclosures.find((d) => d.path === path)
  if (entry) {
    const rows = data.posts.filter((p) => p.href.startsWith(entry.from + '/'))
    return (
      <>
        <div className="actions">
          <Link className="secondary" href="/info/guide">
            정보공개 전체
          </Link>
          <Ext className="primary" href={entry.source}>
            {entry.name} 공식 자료
          </Ext>
        </div>
        {entry.slug === 'permission' && (
          <div className="callout">
            <p>결재문서는 정보공개포털에서 검색할 수 있습니다.</p>
            <Ext href="https://www.open.go.kr">정보공개포털</Ext>
          </div>
        )}
        {rows.map((p) => (
          <Row key={p.href} item={p} />
        ))}
      </>
    )
  }
  const group = disclosureGroups.find(([, p]) => p === path)?.[0]
  return (
    <>
      {Object.entries(infoGroups)
        .filter(([name]) => group === '정보공개안내' || group === name)
        .map(([name, links]) => (
          <section key={name} className="info">
            <h2>{name}</h2>
            <div className="cards">
              {disclosures
                .filter((d) => d.group === name)
                .map((d) => (
                  <Link href={d.path} key={d.slug}>
                    {d.name} <ChevronRight size={17} />
                  </Link>
                ))}
              {links.map(([n, url]) =>
                url.startsWith('http') ? (
                  <Ext key={n} href={url}>
                    {n}
                  </Ext>
                ) : (
                  <Link key={n} href={url}>
                    {n}
                    <ChevronRight size={17} />
                  </Link>
                ),
              )}
            </div>
          </section>
        ))}
    </>
  )
}
function PageBody({
  pledges,
  p,
  q,
  mode,
  posts,
}: {
  pledges: Entry[]
  posts: Entry[]
  p: string
  q: string
  mode: string
}) {
  if (p === '/assembly/alerts') return <Inbox />
  if (p === '/open/help') return <Help key={q} id={q} />
  if (p === '/youth') return <Youth />
  if (p === '/open/search') return <Results posts={posts} key={q} q={q} />
  if (['/assembly/bill', '/assembly/details', '/news/law', '/open/term'].includes(p))
    return (
      <Collection
        key={p + q + mode}
        path={p}
        termOnly={p === '/assembly/bill' && mode === 'term'}
        initial={q}
      />
    )
  if (p === '/member/active') return <Members key={mode + q} initial={mode} query={q} />
  const m = data.members.find((m) => p === '/member/' + m.id)
  if (m)
    return <Profile key={m.id} m={m} pledges={pledges.filter((e) => e.pledge?.member === m.id)} />
  if (p === '/open/tour' || p === '/open/request')
    return <Participation tour={p === '/open/tour'} />
  if (disclosureGroups.some(([, url]) => p === url) || disclosures.some((d) => p === d.path))
    return <Disclosure path={p} />
  if (p === '/news/agenda')
    return (
      <>
        <div className="callout">
          <h2>
            {calendar.next
              ? calendar.status + ' ' + calendar.next.date + ' ' + calendar.next.title
              : '수록 자료에 다음 회의 일정이 없습니다.'}
          </h2>
          <div className="actions">
            <Link className="primary" href="/news/year">
              <CalendarDays size={19} />
              연간 회기일정
            </Link>
            <Link className="secondary" href="/open/tour">
              방청 안내·신청
            </Link>
            <Link className="secondary" href="/news/session">
              회기별 일정계획
            </Link>
            <Ext href={official + '/news/bbsAgenda.do'}>공식 일정 확인</Ext>
          </div>
        </div>
        <MeetingCalendar />
        <h2>회의록으로 확인된 회의</h2>
        {calendar.recent.map((m, i) => (
          <div key={i} className="listrow">
            <div>
              <p>
                {m.date}　{m.time}
              </p>
              <h3>{m.title}</h3>
            </div>
            {m.url && <Ext href={m.url}>회의록</Ext>}
          </div>
        ))}
      </>
    )
  if (p === '/assembly/bill-stat')
    return (
      <>
        <div className="callout">
          <h2>제10대 마포구의회</h2>
          <p>접수 51건　·　처리 49건　·　원안 가결 47건　·　수정 가결 2건</p>
          <p>
            공식 통계와 개별 목록의 분류에 차이가 있습니다. 목록에서는 원안 46건, 수정 2건, 보고완료
            1건으로 표시됩니다.
          </p>
        </div>
        <div className="actions">
          <Link className="primary" href="/assembly/bill">
            의안 검색
          </Link>
          <Ext href={official + '/assembly/cmsBill.do'}>의안 개요</Ext>
          <Ext href={official + '/assembly/billStat.do?sTh=10'}>의안 통계 원문</Ext>
        </div>
      </>
    )
  if (p === '/assembly/qna' || p === '/assembly/five')
    return (
      <>
        <div className="actions">
          <Link className={p.endsWith('qna') ? 'primary' : 'secondary'} href="/assembly/qna">
            구정질문
          </Link>
          <Link className={p.endsWith('five') ? 'primary' : 'secondary'} href="/assembly/five">
            5분자유발언
          </Link>
        </div>
        {data.speeches
          .filter((r) => r.type === (p.endsWith('qna') ? '구정질문' : '5분자유발언'))
          .map((r) => (
            <div className="listrow" key={r.url}>
              <div>
                <h3>{r.title}</h3>
                <p>{r.date}</p>
              </div>
              <div className="actions">
                <Ext href={r.url}>
                  <FileText size={17} />
                  발언 원문
                </Ext>
                <Ext href={videoLinks[r.type]}>
                  <Video size={17} />
                  영상 목록
                </Ext>
              </div>
            </div>
          ))}
      </>
    )
  if (['/cast/vod', '/cast/vod-five', '/cast/vod-qna'].includes(p))
    return (
      <>
        <div className="actions">
          {Object.entries(videoLinks).map(([n, u]) => (
            <Ext key={n} className="secondary" href={u}>
              {n} 영상 목록
            </Ext>
          ))}
        </div>
        <h2>최근 본회의 기록</h2>
        <p className="muted">
          공식 본회의 영상 목록에 수록된 회의입니다. 영상은 공식 누리집에서 회차와 날짜를 선택해
          시청하세요.
        </p>
        <Videos />
        <Link href="/assembly/qna" className="destination">
          구정질문·5분자유발언 원문과 영상 <ArrowRight size={18} />
        </Link>
      </>
    )
  if (p === '/activity/gallery')
    return (
      <>
        <Gallery />
        <div className="actions">
          <Ext href={official + '/activity/bbsGallery.do'}>의정갤러리 전체 보기</Ext>
        </div>
      </>
    )
  if (p === '/guide/sitemap')
    return (
      <div className="sitegrid">
        {menus.map((m, i) => (
          <section key={m.name}>
            <h2>{m.name}</h2>
            <MenuLinks i={i} />
          </section>
        ))}
      </div>
    )
  if (!titles[p] && !data.menu.some((i) => i.href === p)) notFound()
  return (
    <>
      {p === '/news/notice' && posts.map((e) => <PostRow key={e.id} entry={e} />)}
      <Secondary path={p} />
    </>
  )
}
export default async function Page({ params, searchParams }: Props) {
  const p = pathOf((await params).slug)
  const lang = locale(p)
  if (lang) return <International lang={lang} />
  if (
    p !== '/' &&
    !titles[p] &&
    !data.menu.some((i) => i.href === p) &&
    !data.members.some((m) => p === '/member/' + m.id)
  )
    notFound()
  const { q, mode } = await searchParams
  const design = theme((await cookies()).get('mapoe_view')?.value)
  const { entries, updates } =
    p.startsWith('/member/') ||
    ['/', '/open/search', '/news/notice', '/assembly/bill', '/assembly/alerts'].includes(p)
      ? await publicData()
      : { entries: [], updates: undefined }
  const posts = entries.filter((e) => e.kind === 'post')
  return (
    <NotificationProvider seed={updates}>
      <div id="top" data-design={design}>
        <Utilities youth={p === '/youth'} />
        <Header home={p === '/'} query={p === '/open/search' ? cleanQuery(q) : ''} />
        <main id="content" tabIndex={-1}>
          {p === '/' ? (
            <>
              <Home posts={posts} design={design} />
              <Popup items={entries.filter((e) => e.kind === 'popup')} />
            </>
          ) : (
            <div className="wrap inner">
              <div className="breadcrumb">
                <Link href="/">홈</Link>
                <ChevronRight size={15} />
                {pageTitle(p)}
              </div>
              <div className="inner-title">
                <h1>{pageTitle(p)}</h1>
                <span>
                  {p === '/assembly/alerts'
                    ? '관심 의안 · 키워드 관리'
                    : '수록 자료 기준　' +
                      (p === '/open/help'
                        ? '2026.12.25'
                        : (p === '/assembly/bill' || p === '/open/search') && updates?.length
                          ? dateInKorea(updates[0].at).slice(0, 10).replaceAll('-', '.')
                          : data.asOf)}
                </span>
              </div>
              <PageBody
                pledges={entries.filter((e) => e.kind === 'pledge')}
                posts={posts}
                p={p}
                q={cleanQuery(q)}
                mode={
                  typeof mode === 'string' &&
                  ['name', 'party', 'committee', 'district', 'term'].includes(mode)
                    ? mode
                    : p === '/member/active'
                      ? 'district'
                      : 'name'
                }
              />
            </div>
          )}
        </main>
        <Footer />
      </div>
    </NotificationProvider>
  )
}
