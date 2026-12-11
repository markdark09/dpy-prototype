// A static copy of the Laravel site (the final design) for the prototype address, so DPY's link shows today's site.
// Run with the Laravel site up (Sail, http://localhost:24080):  node tools/snapshot.mjs
// It writes site/ (served by wrangler.jsonc): every public page at its clean address (about.html serves /about),
// the spec sheets, the branded 404, sitemap and robots, the files under Laravel's public/assets, and a search index.
// Forms still post to /api/send, which this Worker handles (worker/send.js accepts the same request).
import { mkdir, writeFile, rm, cp, readFile, readdir, rename } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'site')
const SRC = process.env.SNAPSHOT_FROM || 'http://localhost:24080'
const LIVE = 'https://prototype.dpy-mi.workers.dev'
const LARAVEL_PUBLIC = process.env.LARAVEL_PUBLIC || join(ROOT, '..', 'dpy-website', 'public')
// never copied: the admin, previews of drafts, the form endpoint and Laravel's own folders
const SKIP = /^\/(admin|preview|api|storage|livewire|filament|up|_boost)(\/|$)/

const live = s => s.split(SRC).join(LIVE)
// a page at /about is saved as about.html (Cloudflare serves it at /about); a file keeps its own name
const fileFor = path => path === '/' ? 'index.html' : /\.[a-z0-9]+$/i.test(path) ? path.slice(1) : path.slice(1) + '.html'
async function save(rel, body) { const f = join(OUT, rel); await mkdir(dirname(f), { recursive: true }); await writeFile(f, body) }
async function get(path) {
  const r = await fetch(SRC + path, { redirect: 'manual' })
  return r
}

await rm(OUT, { recursive: true, force: true })
await mkdir(OUT, { recursive: true })

// 1. the pages: the sitemap's, then every internal link they lead to
const sitemap = await (await get('/sitemap.xml')).text()
const queue = ['/', '/search', '/compare', '/privacy', ...[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname)]
const seen = new Set(), pages = new Map(), uploads = new Set()
while (queue.length) {
  const path = decodeURI(queue.shift()).replace(/\/+$/, '') || '/'
  if (seen.has(path) || SKIP.test(path) || path.startsWith('/assets/')) continue
  seen.add(path)
  const r = await get(path)
  if (r.status >= 300 && r.status < 400) { const to = r.headers.get('location'); if (to) queue.push(new URL(to, SRC).pathname); continue }
  if (r.status !== 200) { console.warn(`skipped ${path}: ${r.status}`); continue }
  const type = r.headers.get('content-type') || ''
  if (!type.includes('text/html')) { await save(fileFor(path), Buffer.from(await r.arrayBuffer())); continue }
  const html = await r.text()
  pages.set(path, html)
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) queue.push(m[1])
  for (const m of html.matchAll(/(?:src|href)="(\/storage\/[^"?]+)"|(\/storage\/[^\s",)]+)\s+\d+w/g)) uploads.add(m[1] || m[2])
}

// 2. the search page: no server here, so it filters a copy of every product and article card in the browser
const cards = []
for (const [path, html] of pages) {
  if (path === '/water-heaters') for (const m of html.matchAll(/<article class="pc"[\s\S]*?<\/article>/g)) cards.push({ t: 'p', html: m[0] })
  if (path === '/blog' || path.startsWith('/blog/page/')) for (const m of html.matchAll(/<article class="bc[^"]*"[\s\S]*?<\/article>/g)) cards.push({ t: 'a', html: m[0].replace('class="bc big"', 'class="bc"').replace(/<h2>/g, '<h3>').replace(/<\/h2>/g, '</h3>').replace(/<a class="link"[\s\S]*?<\/a>/, '') })
}
const text = h => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#039;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim().toLowerCase()
const index = [...new Map(cards.map(c => [c.html.match(/href="([^"]+)"/)?.[1] || c.html, { ...c, s: text(c.html + ' ' + (c.html.match(/data-(?:cat|for)="[^"]*"/g) || []).join(' ')) }])).values()]
await save('search-index.json', live(JSON.stringify(index)))
const searchJs = `<script>
/* snapshot only: the Laravel site searches on the server; this copy filters every product and article card here */
(() => {
  const q = (new URLSearchParams(location.search).get('q') || '').trim().slice(0, 80)
  if (!q) return
  const words = q.toLowerCase().split(/\\s+/).filter(w => w.length > 1)
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  document.title = 'Search: ' + q + ' | DPY Mercantile'
  const h1 = document.querySelector('.sr-head h1'); if (h1) h1.textContent = 'Results for \\u201c' + q + '\\u201d'
  const input = document.querySelector('.sr-form input[name=q]'); if (input) { input.value = q; input.removeAttribute('data-autofocus') }
  const box = document.querySelector('[aria-label="Search results"] .wrap')
  const req = new XMLHttpRequest(); req.open('GET', '/search-index.json', false); req.send()
  // whole words (a plural counts), so \u201cheat\u201d does not match \u201cheater\u201d
  const res = words.map(w => w.replace(/[^a-z0-9]/g, '')).filter(Boolean).map(w => new RegExp('(^|[^a-z0-9])' + w + '(s|es)?($|[^a-z0-9])'))
  const found = (req.status === 200 ? JSON.parse(req.responseText) : []).filter(c => res.length && res.every(r => r.test(c.s)))
  const ps = found.filter(c => c.t === 'p'), as = found.filter(c => c.t === 'a')
  if (!box) return
  if (!found.length) {
    const sugg = box.querySelector('.sr-chips')?.outerHTML || ''
    box.innerHTML = '<div class="sr-none" role="status"><h2>Nothing found for \\u201c' + esc(q) + '\\u201d</h2><ul><li>Check the spelling, or use fewer words</li><li>Try a brand (Rheem, Aquapower) or a type (heat pump, solar)</li></ul>' + sugg + '<p>Or tell us what you need: <a class="link" href="/contact#quote">Ask our team</a></p></div>'
    return
  }
  const form = document.querySelector('.sr-form')
  if (form) form.insertAdjacentHTML('afterend', '<p class="lede sr-sum" role="status">' + ps.length + ' product' + (ps.length === 1 ? '' : 's') + ' and ' + as.length + ' article' + (as.length === 1 ? '' : 's') + '.</p>')
  box.innerHTML = (ps.length ? '<div class="sr-group"><h2 class="thin h2">Products</h2><div class="grid g4 cat-grid">' + ps.map(c => c.html).join('') + '</div></div>' : '')
    + (as.length ? '<div class="sr-group"><h2 class="thin h2">Articles</h2><div class="bl-grid">' + as.map(c => c.html).join('') + '</div></div>' : '')
})()
</script>`

// 3. write the pages, with the local address swapped for the prototype's
for (const [path, html] of pages) {
  let out = live(html)
  if (path === '/search') out = out.replace('</body>', searchJs + '\n</body>')
  await save(fileFor(path), out)
}

// 4. the branded 404, sitemap, robots, uploads and the shared files
const nf = await get('/this-page-is-not-here')
await save('404.html', live(await nf.text()))
await save('sitemap.xml', live(sitemap))
await save('robots.txt', await (await get('/robots.txt')).text())
for (const u of uploads) { const r = await get(u); if (r.ok) await save(u.slice(1), Buffer.from(await r.arrayBuffer())) }
await cp(join(LARAVEL_PUBLIC, 'assets'), join(OUT, 'assets'), { recursive: true, dereference: true })
for (const f of ['favicon.ico', 'site.webmanifest']) await cp(join(LARAVEL_PUBLIC, f), join(OUT, f)).catch(() => {})
await save('_headers', await readFile(join(ROOT, 'tools', 'snapshot-headers.txt'), 'utf8'))
// the old dpymi.com.ph addresses keep leading to their new pages (the prototype's list; the paths are the same)
await save('_redirects', await readFile(join(ROOT, '_redirects'), 'utf8'))

// 5. images under a folder the old prototype never used: it told browsers to keep its images for 30 days, and some
// names (condo.webp, hotel.webp, business-hero.webp) now hold other photos, so returning visitors saw the old ones.
// Every image path in the pages and scripts starts with the literal "assets/img/", so one rewrite moves them all.
const IMG_FROM = 'assets/img/', IMG_TO = 'assets/media/'
await rename(join(OUT, 'assets', 'img'), join(OUT, 'assets', 'media'))
async function rewrite(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const f = join(dir, e.name)
    if (e.isDirectory()) { if (e.name !== 'media') await rewrite(f); continue }
    if (!/\.(html|js|css|json|xml|webmanifest|txt)$/.test(e.name)) continue
    const s = await readFile(f, 'utf8')
    if (s.includes(IMG_FROM)) await writeFile(f, s.split(IMG_FROM).join(IMG_TO))
  }
}
await rewrite(OUT)

console.log(`${pages.size} pages, ${index.length} search cards, ${uploads.size} uploads -> site/`)
