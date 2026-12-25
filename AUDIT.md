# 마포구의회 공식 누리집과 mapoe 기능 대조

2026년 12월 23일 공개 화면 기준. **일부 기능만 일치합니다.** 편리하게 검색하고 공식 자료로 이동하는 시안입니다. 공식 자료 전체, 실시간 연동, 인증과 민원 처리, 영상 재생까지 자체 제공하는 운영 시스템과는 차이가 있습니다.

## 조사 범위

- [공식 홈페이지](https://council.mapo.seoul.kr/kr/main.do) 전체메뉴의 1·2·3차 항목은 각각 9·44·45개입니다. 홈에서 확인한 고유 한국어 페이지 70곳의 응답과 제목을 대조했습니다. 같은 주소를 쓰는 메뉴는 한 번만 집계했습니다. 개편본은 6개 대분류와 34개 하위 항목을 사용합니다.
- [공식 주차 검색](https://council.mapo.seoul.kr/kr/open/search.do?mode=process&keyword=%EC%A3%BC%EC%B0%A8)은 총 1,962건입니다. 의안 34건, 게시판 344건, 회의록 1,584건입니다. 수치는 조사 당시 기준입니다.
- 공식 의원 누리집 19곳, 주차 의안 원문 34건, 입법예고 원문 10건, 갤러리 3건, 회의록·발언·공지 각각 1건도 열어 확인했습니다. 개인 정보 입력, 신청, 관리 권한이 필요한 내부 처리는 시험하지 않았습니다.

## 기능별 결론

| 기능 | 확인 결과 | 남은 차이 |
|---|---|---|
| 통합검색 | [주차 검색](https://mapoe.vercel.app/open/search?q=%EC%A3%BC%EC%B0%A8)에서 공식 의안 34건을 모두 검색하고 개별 원문을 엽니다. | 게시물과 회의록 전체 본문 색인은 공식 검색에서 제공합니다. |
| 의안 | 26-93 원안, 2026.09.22 처리, 구청장 발의, 행정경제위원회 소관을 확인했습니다. 제10대 접수 51건, 처리 49건은 공식 통계와 같습니다. | 제1~9대 전체 의안, 기간과 대수별 상세 검색은 공식 누리집을 이용합니다. |
| 의원 | [상암동](https://mapoe.vercel.app/member/active?mode=district&q=%EC%83%81%EC%95%94%EB%8F%99)은 최은하·백남환·최영섭 3명입니다. 지도와 검색이 같은 명단을 표시합니다. 비례대표 2명을 포함한 19명의 공식 누리집을 연결했습니다. | 지도를 선거구 선택용으로 단순화했습니다. |
| 입법예고 | 409~418번의 조례명, 제출 기한과 첨부파일 원문을 제공합니다. 묶음 공고의 개별 제목도 검색됩니다. | 전체 과거 공고와 접수는 공식 사이트에서 제공합니다. |
| 의사일정과 방청 | 제288회 회의록과 일치하는 회의 33건을 달력에 표시합니다. 공식 회의록에서 확인되지 않은 기존 일정 5건을 개최 완료로 표시하지 않습니다. | 새 회의는 자동으로 추가되지 않습니다. 공개 여부, 전일 신청, 당일 일반 방문, 접수 확인은 공식 사이트 및 의회사무국에서 처리합니다. |
| 회의록과 영상 | 회의록 63건을 수록했습니다. 영상 목록과 회의 일자가 일치하는 본회의를 우선 표시합니다. 발언은 글과 영상 목록으로 연결합니다. | 전체 회차·회의·연도별 검색, 개별 영상 선택과 재생은 공식 서비스에서 진행합니다. |
| 정보공개 | 기존 계약·업무추진비·결재·국외출장·감사 주소 5개를 새 경로로 연결했습니다. | ‘의원활동’의 실제 도착 페이지는 행정사무감사조치결과이며 빈 목록입니다. 2019~2026년 행정사무감사 결과보고서 8건과 구분했습니다. |
| 참여·외부 서비스 | 방청과 의견 제출은 공식 접수처로 연결합니다. 청소년의회 링크를 추가했습니다. | ELIS가 점검 환경에서 503을 반환해 국가법령정보센터의 마포구 자치법규 검색으로 변경했습니다. 다국어 안내는 기존 시안의 경로입니다. |

## 관리자와 AI 안내 추가 후 점검

- 2026년 12월 23일 기준 운영 Vercel의 관리자 로그인, 비공개 글과 이미지 저장, 수정 및 삭제를 확인했습니다. 비공개 첨부파일에 대해 비로그인 요청은 404, 인증된 관리자 요청은 200을 반환했습니다. 시험 항목은 삭제했습니다.
- Vercel AI Gateway API로 상암동 의원 세 명과 방청 신청 방법을 확인했습니다. 주차 관련 의안 전체 집계는 34건 중 원안 30건, 수정 3건, 결과 미기재 1건입니다. 예시와 전체 통계가 일치하는지 검증하고 검증에 실패하면 자료 검색 결과를 보여 줍니다.
- 로컬 운영 빌드에서 관리자 로그인과 로그아웃, 예약·비공개 파일 차단, 동시 수정 거부, 게시 전후 검색·질의 반영, 사진 변환 및 팝업의 하루 숨김을 확인했습니다. 관리자 글은 개편 시안에만 게시됩니다.
- 모바일 390px와 데스크톱 1430px 폭에서 검색과 지도, 의원 필터, 사진 전환, 주간 일정, 채팅, 청소년의회 퀴즈를 조작했습니다. 주요 화면에서 axe의 WCAG A 및 AA 규칙을 자동 점검했습니다. 보조기기를 이용한 실사용 인증은 포함하지 않습니다.
- 내부 화면과 검색 조합 104개, 이미지 29개가 정상 응답했습니다. 색인 대상 77개의 제목, 대표 URL, 설명 및 사이트맵을 점검했습니다. API와 관리자 화면은 색인 대상에서 제외했습니다. 의존성 검사에서 알려진 취약점은 0건이었습니다.
- 운영 AI 테스트는 기본 모델 한 종류로 진행했습니다. 직접 입력하는 OpenAI 키와 다른 선택 모델은 유료 사용자 키로 시험하지 않았습니다. 실시간 의정 데이터 공급과 공식 행정 업무 시스템은 연결되지 않았습니다.

## 최초 개편본 검사 기록

- 타입 검사와 프로덕션 빌드, 기능 테스트 8개 통과. 내부 페이지와 검색 조합 91개, 이미지 24개 정상 응답. 320·360·390·768·1024·1280·1440px에서 홈을 확인하고 320·390·1024px에서 주요 상세 화면 6종의 가로 넘침을 검사했습니다. 390px에서 주차 의안 26-93의 처리일과 결과가 첫 화면에 나타납니다.
- 검색 최적화는 서로 다른 제목과 대표 주소를 가진 76개 페이지, 설명, 공유 메타데이터, 사이트맵 및 robots.txt를 확인했습니다. 검색 결과와 필터 URL은 색인에서 제외합니다. 실제 검색엔진의 등록과 노출 순위는 별도입니다.
- npm audit에서 알려진 취약점 0건. 소스의 주요 비밀키 형식과 새 창 링크, CSP 요청별 nonce, 외부 프레임 차단, 콘텐츠 형식 추측 방지, HTTPS 정책, 권한 및 참조자 정책을 확인했습니다. 실기기·보조공학기기 정밀 점검, 인증·서버 내부 검증, 침투시험은 범위에 포함하지 않았습니다.

## 정보공개 이전 경로

| 항목 | 기존 B | 개편 경로 |
|---|---|---|
| 계약정보 | /news/contact | /info/contact |
| 업무추진비 | /news/cost | /info/cost |
| 결재문서 | /news/permission | /info/permission |
| 공무국외출장 | /news/foreign | /info/foreign |
| 행정사무감사 | /news/inspection | /info/inspection |

## 공식 경로 70곳과 개편본의 이동 경로

주소 대응은 접근 경로를 나타냅니다. 외부에서 처리하는 기능과 실제 수록 범위는 위의 기능별 결론을 따릅니다.

| 공식 페이지 | 개편본에서 접근하는 위치 |
|---|---|
| [마포구의회](https://council.mapo.seoul.kr/kr/main.do) | [/](https://mapoe.vercel.app/) |
| [사이트맵](https://council.mapo.seoul.kr/kr/guide/sitemap.do) | [/guide/sitemap](https://mapoe.vercel.app/guide/sitemap) |
| [인사말](https://council.mapo.seoul.kr/kr/chairman/cmsGreeting.do) | [/chairman/greeting](https://mapoe.vercel.app/chairman/greeting) |
| [약력](https://council.mapo.seoul.kr/kr/chairman/profile.do) | [/chairman/profile](https://mapoe.vercel.app/chairman/profile) |
| [의회연혁](https://council.mapo.seoul.kr/kr/intro/cmsHistory.do) | [/intro/history](https://mapoe.vercel.app/intro/history) |
| [의회구성](https://council.mapo.seoul.kr/kr/intro/cmsOrg.do) | [/intro/org](https://mapoe.vercel.app/intro/org) |
| [위원회](https://council.mapo.seoul.kr/kr/intro/cmsCommittee.do) | [/intro/committee](https://mapoe.vercel.app/intro/committee) |
| [의회의 역할과 지위](https://council.mapo.seoul.kr/kr/intro/cmsFunction.do) | [/intro/function](https://mapoe.vercel.app/intro/function) |
| [의회의 운영과 권한](https://council.mapo.seoul.kr/kr/intro/cmsFunction2.do) | [/intro/function2](https://mapoe.vercel.app/intro/function2) |
| [조례 제정 및 개폐](https://council.mapo.seoul.kr/kr/intro/cmsFunction3.do) | [/intro/function3](https://mapoe.vercel.app/intro/function3) |
| [예산 및 결산](https://council.mapo.seoul.kr/kr/intro/cmsFunction4.do) | [/intro/function4](https://mapoe.vercel.app/intro/function4) |
| [행정사무감사·조사](https://council.mapo.seoul.kr/kr/intro/cmsFunction5.do) | [/intro/function5](https://mapoe.vercel.app/intro/function5) |
| [의회사무국](https://council.mapo.seoul.kr/kr/intro/cmsPhone.do) | [/intro/phone](https://mapoe.vercel.app/intro/phone) |
| [청사안내](https://council.mapo.seoul.kr/kr/intro/cmsOffice.do) | [/intro/office](https://mapoe.vercel.app/intro/office) |
| [찾아오시는길](https://council.mapo.seoul.kr/kr/intro/cmsLocation.do) | [/intro/location](https://mapoe.vercel.app/intro/location) |
| [인명별](https://council.mapo.seoul.kr/kr/member/active.do) | [/member/active](https://mapoe.vercel.app/member/active) |
| [위원회별](https://council.mapo.seoul.kr/kr/member/active3.do) | [/member/active?mode=committee](https://mapoe.vercel.app/member/active?mode=committee) |
| [지역구별](https://council.mapo.seoul.kr/kr/member/active2.do) | [/member/active?mode=district](https://mapoe.vercel.app/member/active?mode=district) |
| [정당별](https://council.mapo.seoul.kr/kr/member/active4.do) | [/member/active?mode=party](https://mapoe.vercel.app/member/active?mode=party) |
| [역대의장단](https://council.mapo.seoul.kr/kr/member/cmsChairmanlist.do) | [/member/chairman-list](https://mapoe.vercel.app/member/chairman-list) |
| [역대의원 검색](https://council.mapo.seoul.kr/kr/member/memberlist.do) | [/member/past](https://mapoe.vercel.app/member/past) |
| [의원윤리강령](https://council.mapo.seoul.kr/kr/member/cmsEthics.do) | [/member/ethics](https://mapoe.vercel.app/member/ethics) |
| [자정결의문](https://council.mapo.seoul.kr/kr/member/cmsEthics2.do) | [/member/ethics2](https://mapoe.vercel.app/member/ethics2) |
| [의정갤러리](https://council.mapo.seoul.kr/kr/activity/bbsGallery.do) | [/activity/gallery](https://mapoe.vercel.app/activity/gallery) |
| [의회보도](https://council.mapo.seoul.kr/kr/activity/bbsPress.do) | [/activity/press](https://mapoe.vercel.app/activity/press) |
| [의정소식지](https://council.mapo.seoul.kr/kr/activity/bbsMagazine.do) | [/activity/magazine](https://mapoe.vercel.app/activity/magazine) |
| [홍보동영상](https://council.mapo.seoul.kr/kr/news/bbsPrVod.do) | [/news/pr-vod](https://mapoe.vercel.app/news/pr-vod) |
| [의원연구단체](https://council.mapo.seoul.kr/kr/activity/bbsResearch.do) | [/activity/research](https://mapoe.vercel.app/activity/research) |
| [공지사항](https://council.mapo.seoul.kr/kr/news/bbsNotice.do) | [/news/notice](https://mapoe.vercel.app/news/notice) |
| [집회공고](https://council.mapo.seoul.kr/kr/news/bbsAssembly.do) | [/news/assembly](https://mapoe.vercel.app/news/assembly) |
| [입법예고](https://council.mapo.seoul.kr/kr/news/bbsLaw.do) | [/news/law](https://mapoe.vercel.app/news/law) |
| [의사일정](https://council.mapo.seoul.kr/kr/news/bbsAgenda.do) | [/news/agenda](https://mapoe.vercel.app/news/agenda) |
| [연간회기일정](https://council.mapo.seoul.kr/kr/news/bbsYear.do) | [/news/year](https://mapoe.vercel.app/news/year) |
| [회기별일정계획](https://council.mapo.seoul.kr/kr/news/bbsSession.do) | [/news/session](https://mapoe.vercel.app/news/session) |
| [계약정보공개](https://council.mapo.seoul.kr/kr/news/bbsContact.do) | [/info/contact](https://mapoe.vercel.app/info/contact) |
| [업무추진비공개](https://council.mapo.seoul.kr/kr/news/bbsCost.do) | [/info/cost](https://mapoe.vercel.app/info/cost) |
| [결재문서 공개](https://council.mapo.seoul.kr/kr/news/cmsPermission.do) | [/info/permission](https://mapoe.vercel.app/info/permission) |
| [공무국외출장](https://council.mapo.seoul.kr/kr/news/bbsForeign.do) | [/info/foreign](https://mapoe.vercel.app/info/foreign) |
| [행정사무감사](https://council.mapo.seoul.kr/kr/news/bbsInpection.do) | [/info/inspection](https://mapoe.vercel.app/info/inspection) |
| [본회의](https://council.mapo.seoul.kr/kr/cast/vod.do) | [/cast/vod](https://mapoe.vercel.app/cast/vod) |
| [구정질문](https://council.mapo.seoul.kr/kr/cast/vodQna.do) | [/cast/vod-qna](https://mapoe.vercel.app/cast/vod-qna) |
| [5분자유발언](https://council.mapo.seoul.kr/kr/cast/vodFive.do) | [/cast/vod-five](https://mapoe.vercel.app/cast/vod-five) |
| [최근회의록](https://council.mapo.seoul.kr/kr/assembly/late.do) | [/assembly/details](https://mapoe.vercel.app/assembly/details) |
| [회차별검색](https://council.mapo.seoul.kr/kr/assembly/session.do) | [/assembly/details](https://mapoe.vercel.app/assembly/details) |
| [회의별검색](https://council.mapo.seoul.kr/kr/assembly/committee.do) | [/assembly/details](https://mapoe.vercel.app/assembly/details) |
| [연도별검색](https://council.mapo.seoul.kr/kr/assembly/year.do) | [/assembly/details](https://mapoe.vercel.app/assembly/details) |
| [상세검색](https://council.mapo.seoul.kr/kr/assembly/details.do) | [/assembly/details](https://mapoe.vercel.app/assembly/details) |
| [구정질문](https://council.mapo.seoul.kr/kr/assembly/qna.do) | [/assembly/qna](https://mapoe.vercel.app/assembly/qna) |
| [5분자유발언](https://council.mapo.seoul.kr/kr/assembly/five.do) | [/assembly/five](https://mapoe.vercel.app/assembly/five) |
| [의안개요](https://council.mapo.seoul.kr/kr/assembly/cmsBill.do) | [/assembly/bill-info](https://mapoe.vercel.app/assembly/bill-info) |
| [의안검색](https://council.mapo.seoul.kr/kr/assembly/bill.do) | [/assembly/bill](https://mapoe.vercel.app/assembly/bill) |
| [의안통계](https://council.mapo.seoul.kr/kr/assembly/billStat.do) | [/assembly/bill-stat](https://mapoe.vercel.app/assembly/bill-stat) |
| [의회에 바란다](https://council.mapo.seoul.kr/kr/open/bbsRequest.do) | [/open/request](https://mapoe.vercel.app/open/request) |
| [방청안내](https://council.mapo.seoul.kr/kr/open/cmsWatch.do) | [/open/tour](https://mapoe.vercel.app/open/tour) |
| [방청신청](https://council.mapo.seoul.kr/kr/open/bbsTour.do) | [/open/tour](https://mapoe.vercel.app/open/tour) |
| [청원/진정안내](https://council.mapo.seoul.kr/kr/open/cmsPetition.do) | [/open/petition](https://mapoe.vercel.app/open/petition) |
| [의회용어사전](https://council.mapo.seoul.kr/kr/open/term.do) | [/open/term](https://mapoe.vercel.app/open/term) |
| [자료실](https://council.mapo.seoul.kr/kr/open/bbsDataroom.do) | [/open/dataroom](https://mapoe.vercel.app/open/dataroom) |
| [통합검색](https://council.mapo.seoul.kr/kr/open/search.do) | [/open/search](https://mapoe.vercel.app/open/search) |
| [정보공개안내](https://council.mapo.seoul.kr/kr/news/cmsOperations8.do) | [/info/guide](https://mapoe.vercel.app/info/guide) |
| [의정비심의위원회](https://council.mapo.seoul.kr/kr/news/bbsOperations.do) | [/info/bbs-operations](https://mapoe.vercel.app/info/bbs-operations) |
| [의원겸직현황](https://council.mapo.seoul.kr/kr/news/bbsOperations1.do) | [/info/operations1](https://mapoe.vercel.app/info/operations1) |
| [행사개최현황](https://council.mapo.seoul.kr/kr/news/bbsOperations4.do) | [/info/operations4](https://mapoe.vercel.app/info/operations4) |
| [행정사무감사조치결과](https://council.mapo.seoul.kr/kr/news/bbsActivities.do) | [/info/audit-followup](https://mapoe.vercel.app/info/audit-followup) |
| [행정사무조사](https://council.mapo.seoul.kr/kr/news/bbsActivities1.do) | [/info/activities1](https://mapoe.vercel.app/info/activities1) |
| [의원별회의출석률현황](https://council.mapo.seoul.kr/kr/news/bbsActivities2.do) | [/info/activities2](https://mapoe.vercel.app/info/activities2) |
| [교섭단체운영현황](https://council.mapo.seoul.kr/kr/news/bbsActivities4.do) | [/info/activities4](https://mapoe.vercel.app/info/activities4) |
| [정책지원관운영현황](https://council.mapo.seoul.kr/kr/news/bbsActivities5.do) | [/info/activities5](https://mapoe.vercel.app/info/activities5) |
| [예결산분석지원현황](https://council.mapo.seoul.kr/kr/news/bbsSamu.do) | [/info/budget](https://mapoe.vercel.app/info/budget) |
| [개인정보처리방침](https://council.mapo.seoul.kr/kr/guide/cmsPrivacy.do) | 하단 공식 개인정보처리방침 링크 |

## 선택형 디자인 후속 검사

2026년 12월 23일에 세 가지 시안을 320, 360, 375, 390, 768, 820, 981, 1024, 1280, 1440px 브라우저 폭으로 확인했습니다. 각 시안에서 사진 넘기기, 검색 제안, 공유 주소 복사, 선택한 디자인 유지, 의안 26-93 표시를 검사하고 ‘기존 화면’ 복귀를 확인했습니다. 390px와 1440px 시안은 axe 자동 검사를 진행했습니다. 실물 휴대폰의 공유 앱 실행이나 외부 SNS 게시는 시험하지 않았습니다.

## 최종 기본 디자인과 동작 검사

A안의 흰색과 네이비을 사용하고 C안의 사진·일정 배치를 적용했습니다. 기본 화면에서 청사 사진 위에 검색창이 표시되며 모바일에서는 사진 아래로 일정이 이어집니다. B안과 파노라마 화면을 선택한 뒤 기본 화면으로 돌아오는 동작도 확인했습니다.

로컬 프로덕션 빌드에서 Chromium으로 320, 390, 768, 981, 1024, 1280, 1440px 너비를 확인했습니다. 390px와 1440px에서 사진 전환, 날짜 선택, 상암동 지도와 의원 전환을 시험했습니다. 두 너비에서 axe 자동 검사에 위반 항목이 보고되지 않았습니다. 기기 설정에서 동작 줄이기를 켠 상황을 모의해 사진이 즉시 바뀌고 진행 중인 애니메이션이 없는지 확인했습니다. 이 결과는 실기기 시험이나 웹 접근성 인증을 대신하지 않습니다.

## 통계, 원본 사진, 배너모음

2026년 12월 23일 기준 공식 홈페이지의 기관 배너 9개를 대조했습니다. 7개 기관의 HTTPS 목적지에서 응답을 확인했고 국회는 포털 메인 주소로 연결합니다. 주민e직접과 마포구청은 이 환경에서 연결 오류가 발생해 공식 홈페이지가 안내하는 도메인의 HTTPS 주소를 유지했습니다.

프로덕션 빌드에서 정당별 막대 19개와 선출 유형·상임위원회 막대 6개, 의안 표기 49건(원안 47건, 수정 2건)을 확인했습니다. 카드별 진입, 재진입, 동작 줄이기 전환, 사진 필터 제거, 배너 재생·정지·수동 이동을 점검했습니다. Chromium에서 320, 390, 600, 768, 861, 981, 1024, 1280, 1440px 너비로 확인했고 390·1440px에서 axe 자동 검사를 실행했습니다.

## 네이비 색상 적용

기본 강조색은 `#183968`, 선택한 선거구와 주요 버튼은 `#112A50`, 통계 배경은 `#0C1B34`로 구성했습니다. A·B·C의 선택값은 유지하고 B의 표시 이름을 다크로 바꿨습니다. 사진과 기관 배너는 기존 원본 파일을 사용합니다. 기본 화면은 320~1440px의 7개 너비에서 확인했고 세 시안은 390px와 1440px에서 자동 접근성 검사를 실행했습니다. 의안 검색, 청소년의회, 의원 페이지와 관리자 로그인 화면의 색상 적용도 확인했습니다.

## 테마와 모바일 동작 점검

- 세 가지 홈 화면 구성과 의원 찾기를 Chromium에서 320~1440px 사이 12개 너비로 확인했습니다. 네 화면 모두 문서 전체에 가로 스크롤이 생기지 않았습니다.
- 각 화면에서 네이비·블루·옐로·레드·그린을 선택하고 테마 메뉴를 연 상태로 390px와 1280px에서 axe 자동 검사를 수행했습니다. 레드 테마의 통계 링크와 다크 화면의 메뉴 대비를 수정한 뒤 40가지 조합에서 보고된 위반 항목은 없었습니다.
- Chromium과 WebKit의 390px 터치 환경에서 사진 자동 전환, 설정 저장, 동작 줄이기와 직접 켜기·끄기, 지도 표시와 상암동 의원 3명 선택, 통계 재진입, 공식 통계와 영상 목록 화살표 동작을 확인했습니다. 검색 중 새로 표시된 화살표, 전체메뉴, 경로와 방청 절차도 Chromium에서 확인했습니다. 실제 스마트폰에서의 시험은 포함하지 않았습니다.

## 앱 내 브라우저를 고려한 스크롤 동작 및 보안 재점검

- 기존 배포본의 모바일 크기 화면에서는 진입 후 약 3초가 지나면 화살표가 정지했습니다. Chromium에서 IntersectionObserver를 사용할 수 없게 설정한 경우 화면 밖에서 통계 재생이 끝나고 화살표 효과도 나타나지 않는 현상을 재현했습니다. 특정 카카오톡 기기의 원인으로 확정할 수는 없습니다.
- Chromium과 WebKit의 터치 환경에서 같은 API가 없는 조건으로 확인했습니다. 스크롤할 때의 막대 크기와 처리 건수 변화, 49건(원안 47건·수정 2건) 도달, 수동 다시 재생, 3초 후에도 지속되는 화살표 움직임, 동작 줄이기와 직접 켜기, 상암동 의원 3명 표시를 확인했습니다. 실제 카카오톡 앱에서의 실기기 시험은 포함하지 않았습니다.
- 새 통계 차트에서 정당, 지역구, 비례대표, 의회운영위원회를 눌러 의원 명단으로 이동하고 각각 10·17·2·7명이 표시되는지 확인했습니다. Chromium에서 스크롤을 마친 뒤 1.1초간 자바스크립트의 추가 프레임 요청은 관찰되지 않았습니다. 화살표는 CSS로 움직입니다.
- 타입 검사와 15개 단위 테스트가 통과했습니다. 별도 로컬 서버에서 관리자 인증, 게시물·팝업, 이미지 변환, 공개 범위, 로그아웃, AI 자료 검색을 점검했습니다. npm audit 보고서에 알려진 취약점은 0건이었습니다. 브라우저의 같은 출처 연결 제한, 외부 프레임 차단, 입력 크기 제한을 적용했습니다. 이 점검은 독립적인 보안 감사나 실기기 인증을 포함하지 않습니다.
