// Layout rules that have broken before, checked on every page or product so they can't come back:
// - the header's phone number is readable over the For Business photo
// - product benefit cards fill their rows (no gap on the last row) at desktop and tablet width
// - spec tables fit their box, or show the edge shadow that says they scroll
// - phone grid cards keep "Add" on one line
// - small grey text meets 4.5:1 contrast on white
import fs from 'node:fs'
import path from 'node:path'
import { chromium, ROOT, PHONE, DESKTOP, TABLET, open, check, done, revealAll } from './lib.mjs'

const b = await chromium.launch()
const products = fs.readdirSync(path.join(ROOT, 'products')).filter(f => f.endsWith('.html')).map(f => '/products/' + f.replace(/\.html$/, ''))
const desk = await b.newContext(DESKTOP)

// the header over a photo: the white logo until the header turns solid; no phone number (visitors go to the quote
// form or Contact), and the quote button stays on phones
for (const path of ['/business', '/careers']) {
  const p = await open(desk, path)
  const logo = await p.evaluate(() => getComputedStyle(document.querySelector('.nav .brand img')).content)
  check(`${path}: white logo over the photo`, logo.includes('dpy-logo-white'), logo)
  await p.close()
}
{
  const phone = await b.newContext(PHONE)
  const p = await open(phone, '/')
  const r = await p.evaluate(() => { const q = document.querySelector('.nav .btn.qt').getBoundingClientRect(); return { tel: !!document.querySelector('.nav a[href^="tel:"]'), quote: q.width > 0 && q.right <= innerWidth } })
  check('header: no phone number', !r.tel)
  check('phone header: the quote button shows and fits', r.quote, JSON.stringify(r))
  await phone.close()
}

// rows of benefit cards: every row's cards together span the grid's full width
const rowsFull = p => p.evaluate(() => {
  const g = document.querySelector('.feats'); if (!g) return { none: true }
  const gr = g.getBoundingClientRect(), rows = {}
  for (const c of g.children) { const r = c.getBoundingClientRect(); const k = Math.round(r.top); (rows[k] ||= []).push(r) }
  const bad = Object.values(rows).filter(rs => Math.max(...rs.map(r => r.right)) < gr.right - 2 || Math.min(...rs.map(r => r.left)) > gr.left + 2)
  return { cards: g.children.length, rows: Object.keys(rows).length, bad: bad.length }
})
const tab = await b.newContext({ ...TABLET, viewport: { width: 900, height: 1180 } })
for (const url of products) {
  const p = await open(desk, url, { wait: 200 }); await revealAll(p)
  const r = await rowsFull(p)
  if (!r.none) check(`${url}: benefit cards fill their rows (desktop)`, r.bad === 0, r)
  const t = await p.evaluate(() => [...document.querySelectorAll('.tscroll')].map(s => {
    const over = s.scrollWidth > s.clientWidth + 1
    return { over, shadow: /local/.test(getComputedStyle(s).backgroundAttachment) }
  }))
  t.forEach((x, i) => check(`${url}: spec table ${i + 1} fits or shows it scrolls`, !x.over || x.shadow, x))
  await p.close()
  if (!r.none) {
    const q = await open(tab, url, { wait: 200 }); await revealAll(q)
    const r2 = await rowsFull(q)
    check(`${url}: benefit cards fill their rows (tablet)`, r2.bad === 0, r2)
    await q.close()
  }
}

{
  const phone = await b.newContext(PHONE)
  const p = await open(phone, '/water-heaters')
  const r = await p.evaluate(() => [...document.querySelectorAll('.cat-grid .addq')].slice(0, 8).map(e => ({ h: e.offsetHeight, lines: Math.round(e.querySelector('.of').getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight || 16)), text: e.innerText.trim() })))
  const q = await open(phone, '/products/aquapower-s35m-s45m')
  const hid = await q.evaluate(() => { const b = document.querySelector('.qbar'); return { on: b.classList.contains('on'), vis: getComputedStyle(b).visibility } })
  check('product quote bar is fully hidden until its buttons scroll away', !hid.on && hid.vis === 'hidden', hid)
  await q.close()
  check('phone grid: quote buttons on one line', r.length && r.every(x => x.h <= 40 && x.text === 'Add'), r.slice(0, 2))
  await p.close()
}

{
  // the light grey (--dim) and the footer's small print against white
  const p = await open(desk, '/')
  const cr = await p.evaluate(() => {
    const lum = c => c.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
    const ratio = c => (1.05) / (lum(c) + .05)
    const probe = document.createElement('span'); probe.style.color = 'var(--dim)'; document.body.append(probe)
    const dim = getComputedStyle(probe).color; probe.remove()
    return { dim: ratio(dim), base: ratio(getComputedStyle(document.querySelector('.base')).color) }
  })
  check('small grey text: 4.5:1 or more on white', cr.dim >= 4.5 && cr.base >= 4.5, cr)
  await p.close()
}
// the closing banner fits each page, its links lead somewhere real, and the product banner's finder opens
{
  const want = { '/': null, '/water-heaters': 'Ready for a quote?', '/products/rheem': 'Not sure this is the one?', '/compare': 'Ready for a quote?',
    '/business': 'Planning a building?', '/projects': 'Planning a building?', '/service': 'Hot water stopped?', '/about': 'Not sure what you need?',
    '/careers': null, '/contact': null, '/privacy': null }
  for (const [url, title] of Object.entries(want)) {
    const p = await open(desk, url, { wait: 0 })
    const r = await p.evaluate(() => { const c = document.querySelector('.foot-cta'); return c ? { title: c.querySelector('b').textContent, links: [...c.querySelectorAll('a')].map(a => a.getAttribute('href')) } : null })
    check(`${url}: closing banner`, title === null ? r === null : r?.title === title, r)
    for (const h of (r?.links || []).filter(h => !h.startsWith('tel:'))) {
      const res = await fetch(new URL(h, p.url()).href.split('#')[0])
      check(`${url}: banner link ${h} works`, res.status === 200, res.status)
    }
    await p.close()
  }
  const p = await open(desk, '/water-heaters#finder', { wait: 900 })
  check('water-heaters#finder opens the finder', await p.evaluate(() => !!document.querySelector('.qz.on')))
  await p.close()
}

// For Business: the system section lights one part per step, and on phones the diagram slides to it
for (const [name, opts] of [['desktop', DESKTOP], ['phone', PHONE]]) {
  const ctx = await b.newContext(opts)
  const p = await open(ctx, '/business', { wait: 600 })
  const seen = []
  for (const k of ['heat', 'store', 'move', 'return']) {
    // bring this step's heading to the reading line (the diagram's middle on desktop, the space under it on phones)
    for (let i = 0; i < 3; i++) await p.evaluate(k => {
      const h = document.querySelector(`.sys-steps li[data-step="${k}"] h3`).getBoundingClientRect(), v = document.querySelector('.sys-vis').getBoundingClientRect()
      const line = innerWidth > 980 ? v.top + v.height / 2 : (Math.max(v.bottom, 0) + innerHeight) / 2
      scrollBy(0, h.top + h.height / 2 - line)
    }, k).then(() => p.waitForTimeout(250))
    await p.waitForTimeout(900)
    seen.push(await p.evaluate(() => ({ step: document.querySelector('.sys .sch').dataset.step, x: Math.round(document.querySelector('.sys [data-x]').scrollLeft), stuck: Math.round(document.querySelector('.sys-vis').getBoundingClientRect().top) })))
  }
  const steps = seen.map(s => s.step).join(',')
  check(`${name} For Business: each step lights its part`, steps === 'heat,store,move,return', seen)
  if (name === 'phone') check('phone For Business: the diagram slides to each part', seen[3].x > seen[1].x && seen[1].x > seen[0].x, seen.map(s => s.x))
  check(`${name} For Business: the diagram stays in view`, seen.slice(1).every(s => s.stuck >= 0 && s.stuck < 400), seen.map(s => s.stuck))
  // scrolling back up brings the menu bar back: it must not cover the stuck diagram
  await p.mouse.wheel(0, -1); await p.evaluate(() => scrollBy(0, -400)); await p.waitForTimeout(900)
  const cover = await p.evaluate(() => { const n = document.querySelector('.nav'), v = document.querySelector('.sys-vis').getBoundingClientRect(); return { up: n.classList.contains('up'), nav: Math.round(n.getBoundingClientRect().bottom), vis: Math.round(v.top) } })
  check(`${name} For Business: the menu bar never covers the diagram`, cover.up || cover.vis >= cover.nav - 2, cover)
  check(`${name} For Business: no script errors`, !p.errors.length, p.errors)
  await ctx.close()
}

// DPY asked for no savings calculator and no computed savings (November 2026): none on the homepage or For Business,
// and the How it works tank is an Everhot held at its 60°C factory setting
{
  const ctx = await b.newContext({ ...DESKTOP, reducedMotion: 'reduce' })
  for (const path of ['/', '/business']) {
    const p = await open(ctx, path, { wait: 600 })
    const v = await p.evaluate(() => ({ calc: !!document.querySelector('#savings, .sav, .save'), peso: /₱\s?\d/.test(document.body.innerText), word: /calculator/i.test(document.body.innerText) }))
    check(`${path}: no savings calculator and no peso savings figures`, !v.calc && !v.peso && !v.word, v)
  }
  const p = await open(ctx, '/', { wait: 600 })
  const t = await p.evaluate(() => ({ cap: document.querySelector('.model-cap')?.textContent, set: document.querySelector('.inst')?.textContent.replace(/\s+/g, ' ') }))
  check('How it works: an Everhot tank at its 60°C factory setting', /Everhot/.test(t.cap) && /Factory setting\s*60°C/i.test(t.set), t)
  await ctx.close()
}

// phone numbers can be copied: dragging across one with a mouse selects it instead of dragging the link
{
  const p = await open(desk, '/contact', { wait: 600 })
  const a = p.locator('.qp-call .nums a').first(); await a.scrollIntoViewIfNeeded(); await p.waitForTimeout(400)
  const bb = await a.boundingBox()
  await p.mouse.move(bb.x + 1, bb.y + bb.height / 2); await p.mouse.down()
  for (let i = 1; i <= 12; i++) await p.mouse.move(bb.x + (bb.width - 1) * i / 12, bb.y + bb.height / 2)
  await p.mouse.up()
  const sel = await p.evaluate(() => getSelection().toString())
  check('a phone number drag-selects for copying', sel === '0933 867 2954', sel)
  await p.close()
}

// logo walls fill their rows: Projects (every filter) and the homepage clients (all sizes). Rows are read from the
// layout (offsetTop), not the screen: the Projects logos sit in the first screen and may still be fading up into place
for (const [name, opts] of [['desktop', DESKTOP], ['tablet', TABLET], ['phone', PHONE]]) {
  const ctx = await b.newContext(opts)
  const p = await open(ctx, '/projects', { wait: 500 })
  const rowsOf = sel => p.evaluate(sel => { const r = {}; [...document.querySelectorAll(sel)].filter(l => !l.hidden && l.offsetWidth).forEach(l => { const t = l.offsetTop; r[t] = (r[t] || 0) + 1 }); return Object.values(r) }, sel)
  const all = await rowsOf('.lg li')
  check(`${name} Projects: all 32 logos in full rows`, all.every(n => n === all[0]), all)
  const q = await open(ctx, '/', { wait: 500 })
  const home = await q.evaluate(() => { const r = {}; [...document.querySelectorAll('.cl-grid > *')].forEach(l => { const t = Math.round(l.getBoundingClientRect().top); r[t] = (r[t] || 0) + 1 }); return Object.values(r) })
  check(`${name} homepage: client logos in full rows`, home.every(n => n === home[0]), home)
  await ctx.close()
}

// every product page: an animated how-it-works diagram, and a Specs section (a table, or how to get the sheet)
for (const url of products) {
  const p = await open(desk, url, { wait: 0 })
  const r = await p.evaluate(() => ({
    diagram: !!document.querySelector('.how-vis svg .mk'), steps: document.querySelectorAll('.hw-steps li').length, use: document.querySelectorAll('.use-steps li').length,
    about: document.querySelectorAll('#about .ab-body p').length, specs: !!document.querySelector('#specs'), table: !!document.querySelector('#specs table'), ask: !!document.querySelector('#specs .spec-none a[href*="contact"]'),
  }))
  check(`${url}: description, how-it-works diagram, steps and specs`, r.about >= 2 && r.diagram && r.steps === 4 && r.use === 4 && r.specs && (r.table || r.ask), r)
  await p.close()
}

// the blog: every article listed (featured + grid), and each article complete, with working contents links
{
  const posts = fs.readdirSync(path.join(ROOT, 'blog')).filter(f => f.endsWith('.html')).map(f => '/blog/' + f.replace(/\.html$/, ''))
  // follow the numbered pages (Older) from /blog: every article appears exactly once, 6 to a page plus the featured one
  const listed = [], seen = []
  for (let url = '/blog'; url;) {
    const p = await open(desk, url, { wait: 0 }); seen.push(url)
    const r = await p.evaluate(() => ({ cards: [...document.querySelectorAll('.bl-grid .bc h3 a, .bl-feat .bc h2 a')].map(a => new URL(a.href).pathname), next: document.querySelector('.bl-pages a[rel=next]')?.getAttribute('href') || null, grid: document.querySelectorAll('.bl-grid .bc').length }))
    listed.push(...r.cards)
    check(`${url}: at most 6 articles in the grid`, r.grid <= 6 && r.grid > 0, r.grid)
    url = r.next ? new URL(r.next, 'http://x' + url).pathname : null
    await p.close()
  }
  check('blog pages list every article exactly once', listed.length === posts.length && posts.every(u => listed.filter(x => x === u).length === 1), { pages: seen, listed: listed.length, posts: posts.length })
  // each topic page lists only its topic
  for (const t of fs.readdirSync(path.join(ROOT, 'blog/topic')).filter(f => f.endsWith('.html')).map(f => '/blog/topic/' + f.replace(/\.html$/, ''))) {
    const p = await open(desk, t, { wait: 0 })
    const r = await p.evaluate(() => ({ cats: [...new Set([...document.querySelectorAll('.bl-grid .bc')].map(c => c.dataset.cat))], current: document.querySelector('.tabs [aria-current=page]')?.getAttribute('href') }))
    check(`${t}: only its own topic, and its chip marked`, r.cats.length === 1 && t.endsWith(r.cats[0]) && r.current?.endsWith(r.cats[0]), r)
    await p.close()
  }
  for (const url of posts) {
    const q = await open(desk, url, { wait: 0 })
    const r = await q.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent.trim(), date: !!document.querySelector('.ar-meta b'), cover: !!document.querySelector('.ar-cover img'),
      note: !!document.querySelector('.ar-note'), paras: document.querySelectorAll('.ar-body p').length,
      toc: [...document.querySelectorAll('.ar-toc a')].map(a => a.getAttribute('href')).filter(h => !document.querySelector(h)),
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].some(s => s.textContent.includes('"BlogPosting"')),
    }))
    check(`${url}: a complete article`, r.h1 && r.date && r.cover && r.note && r.paras >= 3 && !r.toc.length && r.ld, r)
    await q.close()
  }
}

// text size floors on every page: reading text (a sentence, normal weight) 12.5px and up; nothing under 11px (10.5px on phones)
{
  const { sitemapPaths } = await import('./lib.mjs')
  for (const [name, opts, floor] of [['desktop', DESKTOP, 11], ['phone', PHONE, 10.5]]) {
    const ctx = await b.newContext(opts)
    for (const url of sitemapPaths()) {
      const p = await open(ctx, url, { wait: 0 })
      const small = await p.evaluate(fl => {
        const out = []
        for (const el of document.querySelectorAll('body *')) {
          if (!el.offsetWidth || el.closest('#askWin, .sheet, .ctray, .maplibregl-ctrl, svg, [aria-hidden="true"]')) continue
          const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim()
          if (own.length < 2) continue
          const s = getComputedStyle(el), fs = parseFloat(s.fontSize)
          const reading = own.length >= 25 && +s.fontWeight < 600
          if (fs < fl || (reading && fs < 12.5)) out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} ${fs}px "${own.slice(0, 24)}"`)
        }
        return [...new Set(out)]
      }, floor)
      check(`${name} ${url}: text sizes`, !small.length, small.slice(0, 4))
      await p.close()
    }
    await ctx.close()
  }
}
await done(b)
