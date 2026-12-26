import os
from playwright.sync_api import sync_playwright
# Run against a started local Next.js server, or an explicitly supplied demo URL.
# Requires Python Playwright and Chromium; CHROMIUM_EXECUTABLE is optional.
base=os.environ.get('MAPOE_TEST_URL','http://127.0.0.1:4198').rstrip('/')
widths=[int(x) for x in os.environ.get('MAPOE_TEST_WIDTHS','320,390,768,1024,1440').split(',')]
def hit(loc):
 return loc.evaluate("""el=>{let r=el.getBoundingClientRect(); if(!r.width||!r.height)return false; let x=r.x+r.width/2,y=r.y+r.height/2;if(x<0||y<0||x>=innerWidth||y>=innerHeight)return false;let target=document.elementFromPoint(x,y);return !!target && (el===target||el.contains(target))}""")
def expect_click(loc,label):
 loc.wait_for(state='visible',timeout=5000)
 if not hit(loc): raise AssertionError('blocked: '+label)
 loc.click(timeout=4000)
def reset(page):
 page.goto(base,wait_until='networkidle',timeout=25000)
 page.locator('.themeTrigger').wait_for(state='visible',timeout=5000)
 page.wait_for_timeout(250)
def test(page,width):
 reset(page)
 for name in ['.mast .logo','.askGuide','.hamburger','.shareTrigger','.globalSearch input']:
  assert hit(page.locator(name)), (width, name, 'header blocked')
 expect_click(page.locator('.themeTrigger'),'themeTrigger')
 panel=page.locator('#palette-panel')
 panel.wait_for(state='visible')
 layers=page.evaluate("({utility:getComputedStyle(document.querySelector('.utility')).zIndex,mast:getComputedStyle(document.querySelector('.mast')).zIndex})")
 print('layers',width,layers,'hit',hit(panel.locator('.swatches button').first),flush=True)
 # Verify every palette button and style has the expected value and persistence.
 variants=['navy','blue','yellow','red','green']
 accents=[]
 for idx,color in enumerate(variants):
  sw=panel.locator('.swatches button').nth(idx)
  expect_click(sw,color)
  actual=page.locator('[data-palette]').get_attribute('data-palette')
  assert actual==color,(color,actual)
  assert sw.get_attribute('aria-pressed')=='true'
  accents.append(page.locator('[data-palette]').evaluate("el=>getComputedStyle(el).getPropertyValue('--accent').trim()"))
 assert len(set(accents))==5,accents
 expect_click(panel.get_by_role('button',name='끄기',exact=True),'motion off')
 assert page.locator('[data-animations]').get_attribute('data-animations')=='off'
 expect_click(panel.get_by_role('button',name='테마 설정 닫기'),'close palette')
 page.reload(wait_until='networkidle')
 assert page.locator('[data-palette]').get_attribute('data-palette')=='green'
 assert page.locator('[data-animations]').get_attribute('data-animations')=='off'
 expect_click(page.locator('.themeTrigger'),'theme reopen')
 expect_click(page.locator('#palette-panel .swatches button').first,'reset navy')
 expect_click(page.locator('#palette-panel').get_by_role('button',name='기기 설정'),'reset system')
 page.keyboard.press('Escape');assert page.locator('#palette-panel').count()==0
 print(width,'palette/motion 5 colors, cookies, Escape passed',flush=True)
 # Utility person directory should open above header and links clickable.
 expect_click(page.locator('.utility-people'),'people menu')
 directory=page.locator('.utility-panel.directory'); directory.wait_for(state='visible')
 # top link & search should be hit-testable.
 assert hit(directory.get_by_role('searchbox')), 'directory search blocked'
 expect_click(directory.locator('.who a').first,'first member link')
 page.wait_for_url('**/member/8120',timeout=8000)
 reset(page)
 # Search autocomplete, dont execute paid APIs.
 search=page.get_by_role('searchbox',name='통합검색')
 search.fill('상암동'); page.wait_for_timeout(250)
 direct=page.locator('.globalSearch .direct a')
 if direct.count():
  assert direct.count()>=3
  assert page.locator('.globalSearch .direct').evaluate('el=>el.scrollWidth<=el.clientWidth'), 'autocomplete horizontal clipping'
  for item in direct.all():
   item.scroll_into_view_if_needed()
   assert hit(item), 'autocomplete result blocked: '+item.inner_text()
  direct.first.scroll_into_view_if_needed()
  expect_click(direct.first,'search autocomplete')
  page.wait_for_timeout(200)
  print(width,'search suggestion clicked',page.url,flush=True)
 else:
  raise AssertionError('Search suggestion missing for 상암동')
 reset(page)
 # More utility controls (PC and mobile) check one visible link each without external navigation.
 if page.locator('.utility-committees').is_visible():
  for selector,popup in [('.utility-committees','.utility-panel'),('.utility-language','.language-links')]:
   expect_click(page.locator(selector),selector)
   a=page.locator(popup).locator('a').first
   assert hit(a),'blocked '+selector
   page.keyboard.press('Escape')
 else:
  expect_click(page.locator('.utility-more'),'more')
  assert hit(page.locator('.utility-more-links a').first)
  page.keyboard.press('Escape')
 if page.locator('nav.revisedNav').is_visible():
  for button in page.locator('nav.revisedNav button').all():
   expect_click(button,'main nav '+button.inner_text())
   sub=page.locator('nav.revisedNav .menu-links a').first
   sub.wait_for(state='visible')
   assert hit(sub),'blocked '+button.inner_text()
   page.keyboard.press('Escape')
 # Full menu dialog works on both.
 expect_click(page.get_by_role('button',name='전체메뉴 열기'),'all menu')
 dlg=page.get_by_role('dialog',name='전체메뉴')
 assert dlg.is_visible()
 expect_click(dlg.locator('summary').get_by_text('의원안내',exact=True),'allmenu member class')
 a=dlg.get_by_role('link',name='현역의원 · 인명별')
 expect_click(a,'allmenu member link')
 page.wait_for_url('**/member/active?mode=name',timeout=8000)
 reset(page)
 expect_click(page.get_by_role('button',name='의회 AI 안내 열기'),'AI')
 guide=page.get_by_role('dialog',name='마포구의회 AI 안내')
 assert guide.is_visible() and hit(guide.get_by_role('textbox',name='궁금한 내용'))
 expect_click(guide.get_by_role('button',name='안내 닫기'),'close AI')
 expect_click(page.get_by_role('button',name='페이지 공유'),'share')
 assert page.locator('.shareDialog[open]').is_visible()
 assert page.get_by_role('textbox',name='공유할 주소').input_value()==base+'/'
 expect_click(page.get_by_role('button',name='공유 닫기'),'close share')
 print(width,'utility menus, all menu, AI and header passed',flush=True)

with sync_playwright() as p:
 for w in widths:
  kwargs={'args':['--no-sandbox','--disable-dev-shm-usage']}
  if os.environ.get('CHROMIUM_SINGLE_PROCESS') == '1':
   kwargs['args'].append('--single-process')
  if os.environ.get('CHROMIUM_EXECUTABLE'):
   kwargs['executable_path']=os.environ['CHROMIUM_EXECUTABLE']
  browser=p.chromium.launch(**kwargs)
  try:
   ctx=browser.new_context(viewport={'width':w,'height':844 if w<500 else 950},is_mobile=w<500,has_touch=w<500,reduced_motion='reduce')
   page=ctx.new_page()
   errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   test(page,w)
   assert page.evaluate('document.documentElement.scrollWidth === innerWidth'), 'horizontal overflow'
   assert not errors,errors
  finally:
   browser.close()
