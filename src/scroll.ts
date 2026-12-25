// All geometry is read together once per scroll frame, before any styles change.
const arrows =
  'svg:is([class*="lucide-arrow-"], [class*="lucide-chevron-"], .lucide-external-link, .lucide-maximize-2, .lucide-rotate-ccw, .lucide-log-out)'
const sections = [
  '.services a',
  '.dayStrip',
  '.billNumbers a',
  '.districtPanel > h2',
  '.regionSwitch',
  '.districtMap',
  '.areaResults',
  '.areaSearch',
  '.chair',
  '.weekly',
  '.stats .wrap > .row',
  '.metrics article',
  '.recent .row',
  '.recent .muted',
  '.video-cards > div',
  '.news > .row',
  '.news-tabs',
  '.news-items a',
  '.lower section > .row',
  '.gallery button',
  '.bannerInner',
  '.footlinks',
  '.footbody',
  '.inner-title',
  '.cards > a',
  '.profile',
  '.bio',
  '.term',
  '.callout',
  '.calendar',
  '.quiz',
  '.topics',
  '.youthHero',
  '.result',
  '.listrow',
  '.destination',
  '.publication',
  '.results-heading',
  '.inner > .actions',
  '.participate > h2',
  '.inner > h2',
].join(',')

export function fractionShown(top: number, height: number, start: number, end: number) {
  const visible = Math.min(top + height, end) - Math.max(top, start)
  const distance = Math.min(height * 0.9, (end - start) * 0.46)
  return visible <= 0 || distance <= 0 ? 0 : Math.min(1, visible / distance)
}

export function billCounts(progress: number, total: number, amended: number) {
  const count = Math.round(total * progress)
  const changes = Math.round((count * amended) / (total || 1))
  return [count, count - changes, changes]
}

function createItem(el: HTMLElement) {
  const chart = el.matches('.metrics article')
  const amounts = chart ? Array.from(el.querySelectorAll<HTMLElement>('[data-bill-total]')) : []
  if (chart) {
    el.querySelectorAll<HTMLElement>('.sticks i').forEach((bar, i) => {
      bar.style.setProperty('--beat', String(i / 32))
    })
  }
  const totals = amounts.map((n) => Number(n.dataset.billTotal))
  const paint = (progress: number) => {
    el.toggleAttribute('data-revealing', progress < 1)
    if (progress === 1) el.style.removeProperty('--entry')
    else el.style.setProperty('--entry', progress.toFixed(3))
    if (amounts.length) {
      const numbers = billCounts(progress, totals[0], totals[2])
      amounts.forEach((node, i) => {
        const value = numbers[i] + '건'
        if (node.firstChild && node.firstChild.nodeValue !== value)
          node.firstChild.nodeValue = value
      })
    }
  }
  return { el, chart, paint, progress: 0, target: 0, visible: false }
}

export function trackPage(root: HTMLElement) {
  let items = new Map<HTMLElement, ReturnType<typeof createItem>>()
  let header: HTMLElement | null = null
  let icons: SVGElement[] = []
  let frame = 0
  let previous = 0
  let settle = 0
  let dirty = true
  let rescan = true
  const viewport = window.visualViewport

  function measure() {
    if (rescan) {
      header = root.querySelector('.mast')
      icons = Array.from(root.querySelectorAll<SVGElement>(arrows))
      const nodes = root.querySelectorAll<HTMLElement>(sections)
      items = new Map(Array.from(nodes, (el) => [el, items.get(el) ?? createItem(el)]))
      rescan = false
    }
    const top = viewport?.offsetTop ?? 0
    const bottom = top + (viewport?.height || window.innerHeight)
    const start = Math.max(top, header?.getBoundingClientRect().bottom ?? 0)
    const length = document.documentElement.scrollHeight - window.innerHeight
    const scroll = length > 0 ? Math.min(1, Math.max(0, window.scrollY / length)) : 0
    for (const item of items.values()) {
      const rect = item.el.getBoundingClientRect()
      const part = fractionShown(rect.top, rect.height, start, bottom)
      item.visible = part > 0
      // Never count down while someone is reading. Re-arm after a full exit.
      item.target = part ? Math.max(item.target, part) : 0
    }
    const active = icons.map((icon) => {
      const rect = icon.getBoundingClientRect()
      return rect.height > 0 && rect.bottom > top && rect.top < bottom
    })
    icons.forEach((icon, i) => icon.classList.toggle('arrowCue', active[i]))
    header?.style.setProperty('--reading', scroll.toFixed(4))
    dirty = false
  }
  function draw(now: number) {
    frame = 0
    if (document.hidden) return
    if (dirty) measure()
    const step = previous ? Math.min(120, now - previous) : 16
    let pending = false
    for (const item of items.values()) {
      if (!item.visible) {
        if (item.progress) item.paint(1)
        item.progress = 0
        continue
      }
      if (item.progress >= item.target) continue
      item.progress = Math.min(item.target, item.progress + step / (item.chart ? 1300 : 390))
      item.paint(item.progress)
      if (item.progress < item.target) pending = true
    }
    previous = pending ? now : 0
    if (pending) frame = requestAnimationFrame(draw)
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw)
  }
  function update() {
    dirty = true
    schedule()
    window.clearTimeout(settle)
    settle = window.setTimeout(() => {
      // Complete partial values when a finger stops or a WebView skips scroll frames.
      for (const item of items.values()) if (item.visible) item.target = 1
      schedule()
    }, 180)
  }
  function replay(event: Event) {
    if (!(event.target instanceof Element)) return
    const card = event.target.closest('[data-replay]')?.closest('article')
    const item = card && items.get(card)
    if (!item) return
    item.progress = 0
    item.target = 1
    update()
  }
  function resume() {
    if (document.hidden) {
      cancelAnimationFrame(frame)
      frame = previous = 0
      window.clearTimeout(settle)
      return
    }
    for (const item of items.values()) item.progress = item.target = 0
    update()
  }

  // Ignore text-only counter updates. Refresh the list on route and filter changes.
  const mutations = new MutationObserver((records) => {
    if (
      records.some(
        (r) => r.addedNodes[0] instanceof Element || r.removedNodes[0] instanceof Element,
      )
    ) {
      rescan = true
      update()
    }
  })
  mutations.observe(root, { childList: true, subtree: true })
  const size = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null
  size?.observe(root)
  root.addEventListener('toggle', update, true)
  root.addEventListener('scroll', update, true)
  root.addEventListener('click', replay)
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  window.addEventListener('touchend', update, { passive: true })
  viewport?.addEventListener('resize', update)
  viewport?.addEventListener('scroll', update)
  window.addEventListener('pageshow', resume)
  document.addEventListener('visibilitychange', resume)
  update()
  return () => {
    mutations.disconnect()
    size?.disconnect()
    root.removeEventListener('toggle', update, true)
    root.removeEventListener('scroll', update, true)
    root.removeEventListener('click', replay)
    window.removeEventListener('scroll', update)
    window.removeEventListener('resize', update)
    window.removeEventListener('touchend', update)
    viewport?.removeEventListener('resize', update)
    viewport?.removeEventListener('scroll', update)
    window.removeEventListener('pageshow', resume)
    document.removeEventListener('visibilitychange', resume)
    cancelAnimationFrame(frame)
    window.clearTimeout(settle)
    icons.forEach((icon) => icon.classList.remove('arrowCue'))
    header?.style.removeProperty('--reading')
    for (const item of items.values()) item.paint(1)
  }
}
