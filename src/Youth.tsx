'use client'
import { useState } from 'react'
import { Landmark, BookOpenText, GraduationCap, BookMarked, Compass, Check } from 'lucide-react'
import { Photos } from './Photos'
import { Ext } from './Shell'
const youth = 'https://council.mapo.seoul.kr/ch/'
const topics = [
  {
    name: '의회소개',
    icon: Landmark,
    title: '구의회는 어떤 곳일까요?',
    body: '주민이 선거로 뽑은 구의원들이 함께 모여 우리 동네의 규칙인 조례를 만들고, 마포구가 예산을 알맞게 쓰는지 살피는 곳이에요.',
    links: [
      ['환영인사', 'cmsGreeting'],
      ['의회구성', 'cmsOrg'],
      ['의회연혁', 'cmsHistory'],
    ],
  },
  {
    name: '숙제도우미',
    icon: BookOpenText,
    title: '우리 동네의 규칙은 어떻게 정할까요?',
    body: '먼저 의원이나 구청장이 조례안을 내요. 관련 위원회에서 검토한 다음 본회의에서 토론하고 표결해요. 결정된 조례안은 구청장에게 보내요.',
    links: [
      ['회의원칙', 'cmsRole'],
      ['의회의 필요성', 'cmsNeeds'],
      ['의회에서 하는 일', 'cmsCouncil'],
      ['회의진행과정', 'cmsOperate'],
      ['지방의회의 발전', 'cmsLocal'],
      ['의회의 생성', 'cmsCreate'],
    ],
  },
  {
    name: '의회체험활동',
    icon: GraduationCap,
    title: '의원이 되어 회의를 열어 봐요',
    body: '마포구 초등학교 5·6학년과 중·고등학생이 참여할 수 있어요. 마포구의회에서 모집 기간을 학교에 안내하고 신청을 받아 참여 학교를 정해요.',
    links: [
      ['신청안내', 'cmsRequest'],
      ['견학갤러리', 'bbsGallery'],
      ['견학영상', 'bbsChildVod'],
    ],
  },
  {
    name: '의회용어사전',
    icon: BookMarked,
    title: '개의와 산회는 무슨 뜻일까요?',
    body: '개의는 그날의 회의를 시작하는 것이고, 산회는 그날의 안건을 처리하고 회의를 끝내는 것이에요.',
    links: [['용어사전 전체 보기', 'cmsDictionary']],
  },
  {
    name: '도움누리집',
    icon: Compass,
    title: '의회와 민주주의에 대해 더 알아봐요',
    body: '다른 의회와 공공기관의 학습 자료를 공식 청소년의회에서 찾아볼 수 있어요.',
    links: [['도움누리집 모음', 'cmsSite']],
  },
]
const pictures = [
  '2023년 제1기 마포구 어린이·청소년의회 수료식',
  '2023년 제1회 마포구의회 청소년 모의의회',
  '2019년 마포구 아동정책참여위원회 어린이 모의의회',
  '어린이 모의 의회(신석초등학교)',
].map((title, i) => ({
  src: '/images/gallery/youth-' + (i + 1) + '.jpg',
  title,
  source: youth + 'main.do',
}))
export default function Youth() {
  const [active, set] = useState(0)
  const [choice, answer] = useState('')
  const topic = topics[active]
  return (
    <div className="youth">
      <div className="youthHero">
        <div>
          <GraduationCap size={37} />
          <h2>
            우리 동네의 내일을
            <br />
            함께 정해 볼까요?
          </h2>
          <Ext href={youth + 'main.do'}>공식 청소년의회</Ext>
        </div>
        <img src={pictures[1].src} alt={pictures[1].title} />
      </div>
      <div className="topics">
        {topics.map(({ icon: Icon, name }, i) => (
          <button key={name} aria-pressed={active === i} onClick={() => set(i)}>
            <span>
              <Icon />
            </span>
            {name}
          </button>
        ))}
      </div>
      <section className="callout" aria-live="polite">
        <h2>{topic.title}</h2>
        <p>{topic.body}</p>
        <div className="actions">
          {topic.links.map(([label, p]) => (
            <Ext key={p} className="secondary" href={youth + 'pages/' + p + '.do'}>
              {label}
            </Ext>
          ))}
        </div>
      </section>
      <section className="quiz">
        <h2>의회 퀴즈</h2>
        <p>마포구의회에서 만드는 우리 동네의 규칙을 무엇이라고 할까요?</p>
        <div className="filters">
          {['예산', '조례', '회의록'].map((t) => (
            <button key={t} aria-pressed={choice === t} onClick={() => answer(t)}>
              {t}
            </button>
          ))}
        </div>
        <p role="status">
          {choice === '조례' ? (
            <>
              <Check /> 맞았어요! 조례는 지역 주민의 생활에 필요한 규칙이에요.
            </>
          ) : choice === '예산' ? (
            '예산은 돈을 어떻게 쓸지 정한 계획이에요. 다시 골라 보세요.'
          ) : choice === '회의록' ? (
            '회의록은 회의 내용을 적은 기록이에요. 다시 골라 보세요.'
          ) : (
            ''
          )}
        </p>
      </section>
      <div className="row">
        <h2>견학 갤러리</h2>
        <Ext className="more" href={youth + 'pages/bbsGallery.do'}>
          전체 보기
        </Ext>
      </div>
      <Photos photos={pictures} />
    </div>
  )
}
