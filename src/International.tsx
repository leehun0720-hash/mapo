import { internationalMenus as menus } from './model'
export const languages = {
  en: [
    'Mapo-gu Council',
    'Home',
    'All menus',
    'Search',
    'Explore your local council',
    'Find your councillor, read meeting records or arrange a visit.',
    'Links to detailed records and services open in Korean.',
    'Contact',
    'Privacy',
    'Design preview',
    'About|Members|Legislation|News|Participate|Disclosure',
    'Chairperson|History|Committees|Responsibilities|Secretariat|Directions|Find a councillor|Former chairs|Former members|Code of ethics|Study groups|Bills|Bill statistics|Minutes|Questions and speeches|Meeting videos|Bill alerts|Notices|Session notices|Draft ordinances|Schedule|Press|Gallery|Newsletter|Videos|Resident guide|Send feedback|Attend a meeting|Petitions|Glossary|Local laws|Resources|Information requests|Council operations|Member activities|Administration',
    'For public meetings, apply online the day before or in person on the day. Bring identification.',
    '212 World Cup-ro, Mapo-gu, Seoul',
  ],
  ja: [
    '麻浦区議会',
    'ホーム',
    '全メニュー',
    '検索',
    '暮らしに身近な区議会',
    '地域の議員や会議録を調べたり、傍聴方法を確認したりできます。',
    '各項目の詳細と申請先は韓国語で表示されます。',
    'お問い合わせ',
    'プライバシーポリシー',
    '試作版',
    '議会案内|議員情報|議案・会議録|お知らせ|区民参加|情報公開',
    '議長室|沿革|議会構成・委員会|議会の役割|議会事務局|アクセス|議員を探す|歴代議長団|歴代議員|議員倫理綱領|議員研究団体|議案検索|議案統計|会議録検索|区政質問・5分間自由発言|会議映像|議案通知|お知らせ|招集公告|立法予告|会議日程|報道|活動写真|広報誌|広報動画|区民ガイド|議会へのご意見|傍聴案内・申込|請願・陳情|用語集|自治法規|資料室|情報公開案内|議会運営|議員活動|議会事務',
    '公開会議の一般傍聴は前日までにオンラインで、当日は窓口でお申し込みください。身分証明書をお持ちください。',
    'ソウル特別市 麻浦区 ワールドカップ路212',
  ],
  zh: [
    '麻浦区议会',
    '首页',
    '全部菜单',
    '搜索',
    '了解身边的区议会',
    '查询选区议员、查阅会议记录或了解旁听方式。',
    '详细资料和申请页面以韩语显示。',
    '联系我们',
    '隐私政策',
    '预览版',
    '议会介绍|议员信息|议案与会议记录|议会动态|居民参与|信息公开',
    '议长室|历史沿革|议会组成与委员会|议会职能|议会事务局|交通指南|查找议员|历届议长团|历届议员|议员道德准则|议员研究团体|议案查询|议案统计|会议记录查询|区政提问与五分钟自由发言|会议视频|议案提醒|通知|召集公告|立法预告|会议日程|媒体报道|活动相册|议会简报|宣传视频|居民指南|意见建议|旁听申请|请愿与陈情|术语词典|自治法规|资料室|信息公开指南|议会运营|议员活动|议会事务',
    '普通旁听者可在公开会议前一天在线申请，也可于会议当天现场申请。请携带身份证件。',
    '首尔特别市麻浦区世界杯路212号',
  ],
}
export function International({ lang }: { lang: keyof typeof languages }) {
  const [
    title,
    home,
    all,
    search,
    intro,
    lead,
    note,
    contact,
    privacy,
    preview,
    categories,
    items,
    visit,
    address,
  ] = languages[lang]
  const labels = items.split('|')
  const groups = menus.map((m, i) => ({
    title: categories.split('|')[i],
    items: m.items.map(([, url]) => ({ url, label: labels.shift() })),
  }))
  const list = (
    <div className="intlGrid">
      {groups.map((g, i) => (
        <section key={g.title} id={'g' + i}>
          <h3>{g.title}</h3>
          {g.items.map((x) => (
            <a href={x.url} key={x.url}>
              {x.label}
            </a>
          ))}
        </section>
      ))}
    </div>
  )
  return (
    <div className="intl" lang={lang}>
      <header className="wrap">
        <div>
          <a href={'/guide/' + lang}>
            <img width="40" height="40" src="/images/common/ico_council.png" alt="" /> {title}
          </a>
          <nav>
            <a href="/">한국어</a>
            {Object.keys(languages).map((key, i) => (
              <a key={key} href={'/guide/' + key} aria-current={key === lang ? 'page' : undefined}>
                {['English', '日本語', '中文'][i]}
              </a>
            ))}
          </nav>
        </div>
        <nav>
          {groups.map((g, i) => (
            <a key={i} href={'#g' + i}>
              {g.title}
            </a>
          ))}
          <a href="#links">{all} ☰</a><a href="/guide/sitemap">전체 메뉴 (한국어)</a>
        </nav>
      </header>
      <main>
        <div className="intlHero">
          <div className="wrap">
            <a href={'/guide/' + lang}>{home}</a>　/　{title}
            <h1>{intro}</h1>
            <p>{lead}</p>
            <form action="/open/search">
              <input
                aria-label={search}
                name="q"
                required
                maxLength={100}
                placeholder={search + ' (KO)'}
              />
              <button>{search}</button>
            </form>
          </div>
        </div>
        <div className="wrap">
          <p>{note}</p>
          <div className="intlCards">
            {[groups[1].items[0], groups[2].items[2], groups[3].items[3], groups[4].items[2]].map(
              (x) => (
                <a href={x.url} key={x.url}>
                  {x.label} ↗
                </a>
              ),
            )}
          </div>
          <h2>{groups[4].items[2].label}</h2>
          <p>{visit}</p>
          <h2>{contact}</h2>
          <p>
            {address} · <a href="tel:+82231536100">+82 2-3153-6100</a>
          </p>
        </div>
      </main>
      <footer id="links">
        <div className="wrap">
          <h2>{all}</h2>
          <p>{note}</p>
          {list}
          <p>
            {title} · {preview} 2　
            <a href="https://council.mapo.seoul.kr/kr/guide/cmsPrivacy.do">{privacy} (KO)</a>
          </p>
        </div>
      </footer>
    </div>
  )
}
