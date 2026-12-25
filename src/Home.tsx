'use client'
import { Resident } from './Resident'
import Link from 'next/link'
import { useState } from 'react'
import {
  ArrowRight,
  ScrollText,
  BookOpenText,
  MonitorPlay,
  MapPin,
  Megaphone,
  Armchair,
  MessagesSquare,
  Play,
  Plus,
  Video,
  ExternalLink,
} from 'lucide-react'
import type { Entry } from './content'
import type { Theme } from './themes'
import { Photos } from './Photos'
import { Banners } from './Banners'
import { Neighborhood } from './District'
import { Stats, BillNumbers } from './Stats'
import Agenda, { Week } from './Agenda'
import { MemberRibbon } from './Members'
import { data, newsRows, newsPaths, newsTabs, videos, videoLinks } from './model'

import { Ext } from './Shell'
const services = [
  { name: '영상회의록', description: '본회의 · 질문 영상', url: '/cast/vod', icon: MonitorPlay },
  {
    name: '회의록 검색',
    description: '최근 회의록과 원문',
    url: '/assembly/details',
    icon: BookOpenText,
  },
  { name: '의안정보', description: '접수 · 처리 현황', url: '/assembly/bill', icon: ScrollText },
  { name: '입법예고', description: '조례 제·개정안', url: '/news/law', icon: Megaphone },
  {
    name: '의회에 바란다',
    description: '의견 접수 안내',
    url: '/open/request',
    icon: MessagesSquare,
  },
  { name: '방청안내', description: '회의 방청 방법', url: '/open/tour', icon: Armchair },
]
function News({ posts }: { posts: Entry[] }) {
  const [tab, choose] = useState(0)
  return (
    <section className="news">
      <div className="row">
        <h2>의회소식</h2>
        <Link className="more" href={newsPaths[tab]} aria-label={newsTabs[tab] + ' 더보기'}>
          더보기 <Plus size={17} />
        </Link>
      </div>
      <div className="news-tabs">
        {newsTabs.map((n, i) => (
          <button key={n} aria-pressed={tab === i} onClick={() => choose(i)}>
            {n}
          </button>
        ))}
      </div>
      <div className="news-items">
        {(tab === 0
          ? [
              ...posts.map((e) => ({
                title: e.title,
                date: new Date(Date.parse(e.updated) + 32400000).toISOString().slice(0, 10),
                url: '/posts/' + e.id,
              })),
              ...newsRows(tab),
            ]
          : newsRows(tab)
        )
          .slice(0, 4)
          .map((row, i) =>
            row.url.startsWith('/posts/') ? (
              <Link key={row.url} href={row.url}>
                <span>{row.title}</span>
                <time>{row.date}</time>
              </Link>
            ) : tab === 1 ? (
              <Link key={row.url} href={'/news/law?q=' + data.laws[i].no}>
                <span>{row.title}</span>
                <time>
                  {data.laws[i].deadline || row.date}
                  {data.laws[i].deadline ? ' 마감' : ''}
                </time>
              </Link>
            ) : (
              <a key={row.url} href={row.url} target="_blank" rel="noreferrer">
                <span>{row.title}</span>
                <time>{row.date}</time>
                <ExternalLink size={14} aria-label="새 창" />
              </a>
            ),
          )}
      </div>
    </section>
  )
}
export function Videos() {
  return (
    <div className="video-cards">
      {videos.map((v, i) => (
        <div key={v.url}>
          <a
            className={'film f' + i}
            href={videoLinks.본회의}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Video size={22} />
            <b>{v.title.split(' ')[0]}</b>
            <span>{v.title.split(' ').slice(1).join(' ')}</span>
            <span className="sr">영상 목록 열기 (새 창)</span>
          </a>
          <div className="videoline">
            <time>{v.date}</time>
            <Ext href={v.url}>회의록</Ext>
            <Ext href={videoLinks.본회의}>
              <Play size={15} />
              영상 목록
            </Ext>
          </div>
        </div>
      ))}
    </div>
  )
}
export function Gallery() {
  return <Photos />
}
export default function Home({ posts, design }: { posts: Entry[]; design: Theme }) {
  return (
    <>
      <MemberRibbon />
      <div className="feature">
        {design === 'a' && (
          <h1>
            열정으로 열일하는 <strong>열린의회입니다</strong>
          </h1>
        )}
        <div className="heroStage">
          <div className="photoHero">
            <Photos hero />
            <div className="featureCopy">
              {design !== 'a' && (
                <h1>
                  <span>열정으로 열일하는</span>
                  <strong>열린의회입니다</strong>
                </h1>
              )}
              <div className="heroIn">
                <div className="keywords">
                  <a className="mapShortcut" href="#districts">
                    <MapPin size={16} />
                    의원 지도
                  </a>
                  {['주차', '상암동 의원', '방청', '입법예고'].map((q) => (
                    <Link key={q} href={'/open/search?q=' + q}>
                      #{q}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {design === 'a' && <Agenda />}
        </div>
      </div>
      <Resident />
      <nav className="wrap services" aria-label="주요 업무 바로가기">
        {services.map(({ name, url, icon: Icon, description }) => (
          <Link key={url} href={url}>
            <span>
              <Icon size={23} strokeWidth={1.65} />
            </span>
            <div>
              {name}
              <small>{description}</small>
            </div>
          </Link>
        ))}
      </nav>
      {design !== 'a' && <Agenda />}
      <div className="wrap counts">
        <BillNumbers />
      </div>
      <Neighborhood />
      <div className="wrap dashboard">
        <section className="chair">
          <h2>열린의장실</h2>
          <p>
            어제보다 나은 오늘, 모두가 행복한 마포의 내일을 위해 언제나 여러분의 목소리에
            귀기울이겠습니다.
          </p>
          <small>제10대 마포구의회 의장</small>
          <b>최은하</b>
          <div className="actions">
            <Link className="primary" href="/chairman/greeting">
              의장 인사말
            </Link>
            <Link className="secondary" href="/member/8120">
              의원 홈페이지
            </Link>
          </div>
          <img alt="최은하 의장" loading="lazy" src="/images/main/img_chairperson.png" />
        </section>
        <Week />
      </div>
      <Stats />
      <section className="recent">
        <div className="wrap">
          <div className="row">
            <h2>최근 본회의</h2>
            <Link href="/cast/vod" className="more">
              영상회의록 <ArrowRight size={18} />
            </Link>
          </div>
          <p className="muted">
            공식 영상 목록에 등록된 회의입니다. 회의록 원문과 영상 목록을 확인하세요.
          </p>
          <Videos />
        </div>
      </section>
      <div className="wrap lower">
        <News posts={posts} />
        <section>
          <div className="row">
            <h2>의정갤러리</h2>
            <Link href="/activity/gallery" className="more">
              더보기 <Plus size={17} />
            </Link>
          </div>
          <Gallery />
          <div className="actions galleryActions"><Ext href="https://council.mapo.seoul.kr/kr/activity/bbsGallery.do">의회 사진 전체</Ext><Link className="secondary" href="/member/active?mode=name">의원 홈페이지 안내 <ArrowRight size={16} /></Link></div>
        </section>
      </div>
      <Banners />
    </>
  )
}
