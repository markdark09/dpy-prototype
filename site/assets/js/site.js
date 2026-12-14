/* DPY Mercantile: shared script for every page.
   The quote list (kept in this browser) and the email forms run everywhere. On the inner pages it also runs the header and menu
   and the scroll reveals; the homepage runs its own (window.DPY_HOME), tied to its GSAP animations. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
// pictures and links aren't dragged off the page, so dragging across a phone number selects it for copying
// (CSS -webkit-user-drag covers Chrome and Safari; the attribute covers Firefox, including links added later)
addEventListener('pointerdown', e => { const t = e.target.closest?.('a, img'); if (t && t.draggable !== false) t.draggable = false }, true)
addEventListener('dragstart', e => { if (e.target.closest?.('a, img')) e.preventDefault() })
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, HOME = !!window.DPY_HOME
const DPY = window.DPY = { $, $$, RM }

/* ---------- scrolling is the browser's own (a smooth-scroll library made pages repaint every frame on integrated graphics) ---------- */
DPY.lock = on => document.documentElement.classList.toggle('modal-open', on) // dialogs: the page stays put behind them
// a link to a section moves the keyboard there too, not just the view (the skip link, "Get a Quote", the contents lists):
// the next Tab carries on from the section, not from the link
const arrive = DPY.arrive = el => {
  if (typeof el === 'string') el = $(el); if (!el) return
  if (!el.matches('a[href], button, input, select, textarea, [tabindex]')) el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}
const go = DPY.go = HOME ? (el => window.DPYgo?.(el)) : (el, off = -80) => {
  if (typeof el === 'string') el = $(el); if (!el) return
  scrollTo({ top: el.getBoundingClientRect().top + scrollY + off, behavior: RM ? 'auto' : 'smooth' })
}

/* ---------- open panels (menu, finder, phone chat) shut the page behind them off from the keyboard and screen readers ---------- */
const shut = new Set()
DPY.only = (keep, on) => {
  if (!on) { shut.forEach(el => el.inert = false); shut.clear(); return }
  // everything beside the kept elements and beside each of their parents (a panel may sit inside <main>)
  const path = new Set(); keep.forEach(k => { for (let el = k; el && el !== document.body; el = el.parentElement) path.add(el) })
  path.forEach(el => [...el.parentElement.children].forEach(s => { if (!path.has(s) && !s.inert && s.tagName !== 'SCRIPT') { s.inert = true; shut.add(s) } }))
}

/* ---------- header and menu, on every page (the homepage adds its sliding highlight) ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return
  const id = a.getAttribute('href'); if (id.length < 2 || !$(id)) return
  e.preventDefault(); closeMenu(); go(id); arrive(id); history.replaceState(null, '', id)
})
const nav = $('.nav'), sheet = $('#sheet'), mb = $('.menu-btn')
const closeMenu = DPY.closeMenu = () => {
  if (!document.body.classList.contains('menu-open')) return
  document.body.classList.remove('menu-open'); document.documentElement.classList.remove('menu-lock'); mb?.setAttribute('aria-expanded', 'false'); DPY.only([], false)
}
mb?.addEventListener('click', () => {
  if (document.body.classList.contains('menu-open')) return closeMenu()
  document.body.classList.add('menu-open'); document.documentElement.classList.add('menu-lock'); mb.setAttribute('aria-expanded', 'true'); DPY.only([nav, sheet].filter(Boolean), true)
})
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { closeMenu(); mb?.focus() } })

if (!HOME) {
  // arriving with #section: land just above it once the layout has settled
  if (location.hash && $(location.hash)) addEventListener('load', () => setTimeout(() => { go(location.hash); arrive(location.hash) }, 60))

  /* ---------- header: always there; solid (and a little shorter) after a little scroll ---------- */
  const onScroll = () => nav.classList.toggle('solid', scrollY > 30)
  addEventListener('scroll', onScroll, { passive: true }); requestAnimationFrame(onScroll) // not straight away: reading the scroll position would force the first layout inside this script

  /* ---------- reveal on scroll, in small staggered groups ---------- */
  const io = new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting).forEach((e, i) => { e.target.style.transitionDelay = RM ? '0s' : Math.min(i * 70, 420) + 'ms'; e.target.classList.add('in'); io.unobserve(e.target) })
  }, { rootMargin: '0px 0px -8% 0px' })
  DPY.reveal = (root = document) => $$('[data-r]:not(.in)', root).forEach(el => io.observe(el))
  DPY.reveal()

  /* ---------- figures count up once as they come into view, on every page ([data-count]: a quantity, never a year; a
     data-suffix such as "+" joins at the end). With reduced motion they simply show. ---------- */
  if (!RM) {
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return
      cio.unobserve(e.target)
      const el = e.target, end = parseInt(el.textContent, 10), suffix = el.dataset.suffix || '', t0 = performance.now(), dur = 1400
      if (!(end > 0)) return
      const step = now => { const k = Math.min(1, (now - t0) / dur); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + (k === 1 ? suffix : ''); if (k < 1) requestAnimationFrame(step) }
      requestAnimationFrame(step)
    }), { rootMargin: '0px 0px -15% 0px' })
    $$('[data-count]').forEach(n => cio.observe(n))
  }
  // decorative loops pause while their section is off screen
  $$('.phead, [data-loop]').forEach(s => new IntersectionObserver(([e]) => s.classList.toggle('off', !e.isIntersecting)).observe(s))
}

// an empty search field takes the cursor with a mouse, but not on phones, where it would pop the keyboard over the page
if (matchMedia('(pointer:fine)').matches) $('[data-autofocus]')?.focus()

/* ---------- quote list: products a visitor wants priced, kept in this browser only ---------- */
const KEY = 'dpy-quote'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
const write = l => { try { localStorage.setItem(KEY, JSON.stringify(l)) } catch {} }
const Q = DPY.quote = {
  list: read,
  has: s => read().some(x => x.s === s),
  add(s, n, i = '', c = '') { const l = read(); if (!l.some(x => x.s === s)) { l.push({ s, n, i, c }); write(l) } Q.sync(true) },
  remove(s) { write(read().filter(x => x.s !== s)); Q.sync() },
  clear() { write([]); Q.sync() },
  sync(pop) {
    const l = read()
    $$('.ql-n').forEach(b => { b.textContent = l.length; b.hidden = !l.length; if (pop && !RM) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 400) } })
    $$('[data-add]').forEach(b => b.setAttribute('aria-pressed', l.some(x => x.s === b.dataset.add)))
    $$('[data-ql]').forEach(box => showList(box, l))
    document.dispatchEvent(new CustomEvent('dpy:quote', { detail: l }))
  },
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return
  e.preventDefault(); const d = b.dataset; Q.has(d.add) ? Q.remove(d.add) : Q.add(d.add, d.name, d.img, d.cat)
})
addEventListener('storage', e => e.key === KEY && Q.sync())

// a quote form's list: the products, a remove button each, the hidden "products" field and the matching "Interested in" chips
const ROOT = new URL('../../', document.currentScript.src).href
const TYPE = { instant: 'Instant', storage: 'Storage', heatpump: 'Heat pump', solar: 'Solar', tank: 'Tanks & pumps', pump: 'Tanks & pumps', pipe: 'Tanks & pumps' }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
function showList(box, l) {
  box.hidden = !l.length
  $('ul', box).innerHTML = l.map(x => `<li><span>${x.i ? `<img src="${esc(x.i.includes('://') || x.i.startsWith('/') ? x.i : ROOT + x.i)}" alt="">` : `<span class="ni">${esc(x.n.split(' ')[0].toUpperCase())}</span>`}</span><a href="${ROOT}products/${esc(x.s)}">${esc(x.n)}</a><button type="button" data-rm="${esc(x.s)}" aria-label="Remove ${esc(x.n)}">×</button></li>`).join('')
  const form = box.closest('form') || box.parentElement.querySelector('form')
  if (!form) return
  if (form.elements.products) form.elements.products.value = l.map(x => x.n).join('; ')
  l.forEach(x => { const v = TYPE[x.c]; const c = v && $$('input[name=interest]', form).find(i => i.value === v); if (c) c.checked = true })
}
document.addEventListener('click', e => {
  const r = e.target.closest('[data-ql] [data-rm]'); if (r) Q.remove(r.dataset.rm)
  if (e.target.closest('[data-ql] .clr')) Q.clear()
})
Q.sync()

/* ---------- compare: up to 4 products, kept in this browser; a bar at the bottom shows them and opens the Compare page ---------- */
const CKEY = 'dpy-compare', CMAX = 4
const cread = () => { try { return JSON.parse(localStorage.getItem(CKEY)) || [] } catch { return [] } }
const cwrite = l => { try { localStorage.setItem(CKEY, JSON.stringify(l.slice(0, CMAX))) } catch {} }
const COMPARE_PAGE = /\/compare$/.test(location.pathname.replace(/\.html$/, ''))
let tray = null, trayT
const C = DPY.compare = {
  list: cread, max: CMAX,
  set(l) { cwrite(l); C.sync() },
  toggle(s, n, i) {
    const l = cread()
    if (l.some(x => x.s === s)) return C.set(l.filter(x => x.s !== s))
    if (l.length >= CMAX) return C.sync(`Compare up to ${CMAX} at a time. Remove one first.`)
    l.push({ s, n, i }); C.set(l)
  },
  sync(note) {
    const l = cread()
    $$('[data-cmp]').forEach(b => b.setAttribute('aria-pressed', l.some(x => x.s === b.dataset.cmp)))
    if (!COMPARE_PAGE) drawTray(l, note)
    document.dispatchEvent(new CustomEvent('dpy:compare', { detail: l }))
  },
}
function drawTray(l, note) {
  if (!tray) {
    tray = document.createElement('div'); tray.className = 'ctray'; tray.setAttribute('role', 'region'); tray.setAttribute('aria-label', 'Products to compare')
    tray.innerHTML = '<div class="ct-in"><span class="ct-k">Compare</span><ul></ul><p class="ct-note" aria-live="polite"></p><a class="btn red sm ct-go">Compare <b></b></a><button class="ct-x" type="button" aria-label="Clear the comparison">Clear</button></div>'
    document.body.append(tray)
    tray.addEventListener('click', e => { if (e.target.closest('.ct-go[aria-disabled="true"]')) e.preventDefault(); const r = e.target.closest('[data-crm]'); if (r) C.set(cread().filter(x => x.s !== r.dataset.crm)); if (e.target.closest('.ct-x')) C.set([]) })
  }
  $('ul', tray).innerHTML = l.map(x => `<li><span>${x.i ? `<img src="${esc(x.i.includes('://') || x.i.startsWith('/') ? x.i : ROOT + x.i)}" alt="">` : esc(x.n.split(' ')[0])}</span><button type="button" data-crm="${esc(x.s)}" aria-label="Remove ${esc(x.n)}">×</button></li>`).join('') + Array.from({ length: CMAX - l.length }, () => '<li class="e"></li>').join('')
  $('.ct-go', tray).href = ROOT + 'compare?p=' + l.map(x => x.s).join(',')
  $('.ct-go b', tray).textContent = l.length
  $('.ct-go', tray).classList.toggle('dis', l.length < 2); $('.ct-go', tray).setAttribute('aria-disabled', l.length < 2)
  $('.ct-note', tray).textContent = note || (l.length === 1 ? 'Pick one more to compare' : '')
  clearTimeout(trayT); if (note) trayT = setTimeout(() => $('.ct-note', tray).textContent = l.length === 1 ? 'Pick one more to compare' : '', 3500)
  tray.classList.toggle('on', l.length > 0); document.body.classList.toggle('ctray-on', l.length > 0)
}
document.addEventListener('click', e => { const b = e.target.closest('[data-cmp]'); if (!b) return; e.preventDefault(); C.toggle(b.dataset.cmp, b.dataset.name, b.dataset.img) })
addEventListener('storage', e => e.key === CKEY && C.sync())
C.sync()

/* ---------- between pages: the clicked card's photo becomes the product page's photo (@view-transition in base.css).
   Only one element may carry the name, so earlier ones are cleared, including this page's own product photo. ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('.pc a[href*="products/"], .model a[href*="products/"]'), im = a && $('.pic img', a.closest('.pc, .model'))
  if (!im || e.ctrlKey || e.metaKey || e.shiftKey) return
  $$('[style*="view-transition-name"]').forEach(el => el.style.viewTransitionName = '')
  const main = $('.plinth ~ img.main'); if (main) main.style.viewTransitionName = 'none'
  im.style.viewTransitionName = 'product-photo'
})

/* ---------- sending a form ----------
   Posts to /api/send, which emails DPY's team. If that isn't set up yet, fails, or the page was opened from disk,
   it opens the visitor's email app with the request written out instead, so a request is never lost.
   Resolves to 'sent', 'mail', or { error, field } when the visitor has something to fix. */
const SENT = {
  quote: 'We have your request. Our team will call you to arrange your free site visit.',
  service: 'We have your request. Our service team will call you to confirm a visit.',
  careers: 'We have your application and CV. Our team will be in touch if your experience fits the role.',
}
DPY.send = async ({ form, kind, name, phone, email, fields, cv, files, mailto }) => {
  if (/^https?:$/.test(location.protocol)) {
    try {
      const r = await fetch('/api/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, name, phone, email, consent: true, fields, ...(cv ? { cv } : {}), ...(files?.length ? { files } : {}), hp_field: form?.elements.hp_field?.value || '', turnstile: form?.elements['cf-turnstile-response']?.value || '' }),
      })
      if (r.ok) return 'sent'
      // a Turnstile token works once: get a fresh one before the visitor sends again
      if (window.turnstile && form?.querySelector('.cf-turnstile')) window.turnstile.reset(form.querySelector('.cf-turnstile'))
      const j = await r.json().catch(() => ({}))
      if ((r.status === 400 || r.status === 413) && j.field) return { error: j.error, field: j.field }
      if (r.status === 429) return { error: j.error }
    } catch { /* offline or blocked: the email app below still gets the request out */ }
  }
  location.href = mailto
  return 'mail'
}
// what every form shares: a hidden field only bots fill, a busy button, a line for problems, the right thank-you text
DPY.formKit = form => {
  if (!form.elements.hp_field) form.insertAdjacentHTML('beforeend', '<div class="hp" aria-hidden="true"><label>Leave this empty <input name="hp_field" tabindex="-1" autocomplete="off"></label></div>')
  const btn = $('button[type=submit]', form), label = btn.innerHTML
  // Cloudflare Turnstile, once the site has its keys (the page says so on <html data-turnstile>): usually invisible
  const TS = document.documentElement.dataset.turnstile
  if (TS && /^[\w-]+$/.test(TS) && !$('.cf-turnstile', form)) {
    btn.parentElement.insertAdjacentHTML('beforebegin', `<div class="cf-turnstile" data-sitekey="${TS}" data-size="flexible" data-appearance="interaction-only"></div>`)
    if (!document.querySelector('script[src^="https://challenges.cloudflare.com/turnstile/"]')) document.head.append(Object.assign(document.createElement('script'), { src: 'https://challenges.cloudflare.com/turnstile/v0/api.js', async: true, defer: true }))
  }
  let err = $('.f-err', form)
  if (!err) { err = document.createElement('p'); err.className = 'f-err'; err.setAttribute('role', 'alert'); btn.parentElement.before(err) }
  if (!err.id) err.id = 'ferr' + Math.random().toString(36).slice(2, 8)
  return {
    busy(on) {
      btn.disabled = on; btn.classList.toggle('busy', on); btn.setAttribute('aria-busy', on)
      btn.innerHTML = on ? '<span class="spin" aria-hidden="true"></span>Sending…' : label
    },
    error(msg, field) {
      err.textContent = msg || ''
      const el = field && form.elements[field]
      if (el?.focus) { (el.closest('.ok, .qt-ok, .drop, .att') || el).classList.add('bad'); this.flag([el]); el.focus() }
    },
    // fields to fix are marked for screen readers too, pointing at the line that says what is wrong
    flag(els) { els.forEach(el => { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', err.id) }) },
    unflag(el) { if (el?.removeAttribute) { el.removeAttribute('aria-invalid'); if (el.getAttribute('aria-describedby') === err.id) el.removeAttribute('aria-describedby') } },
    // the thank-you panel covers the form: while it shows, the fields under it are out of reach
    done(result, kind, doneEl) {
      const p = $('p', doneEl); if (!p.dataset.mail) p.dataset.mail = p.textContent
      p.textContent = result === 'sent' ? SENT[kind] : p.dataset.mail
      this.thanks(doneEl, true)
    },
    thanks(doneEl, on) {
      doneEl.classList.toggle('on', on)
      ;[...form.children].forEach(el => { if (el !== doneEl && !el.classList.contains('hp')) el.inert = on })
      if (on) $('.again', doneEl)?.focus(); else form.elements[0]?.focus?.({ preventScroll: true })
    },
  }
}

// files with a quote request: up to 3 (plans, photos, specs), 5 MB in all, the same limits the form sender checks.
// A file input can't drop one file, so the chosen files are kept here; `say` shows a problem in the form's error line.
const toBase64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = no; r.readAsDataURL(f) })
DPY.attach = (form, say) => {
  const box = $('[data-attach]', form); if (!box) return null
  const input = $('input[type=file]', box), drop = $('.att-drop', box), list = $('.att-list', box)
  const MAX = 3, BYTES = 5 * 1024 * 1024, TYPE = /\.(pdf|jpe?g|png|hei[cf]|docx?|xlsx?)$/i
  let files = []
  const size = n => n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1) + ' MB'
  const render = () => {
    list.replaceChildren(...files.map((f, i) => {
      const li = document.createElement('li')
      li.innerHTML = '<span class="nm"></span><span class="sz"></span><button type="button"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8"/></svg></button>'
      $('.nm', li).textContent = f.name; $('.sz', li).textContent = size(f.size)
      const b = $('button', li); b.setAttribute('aria-label', 'Remove ' + f.name); b.dataset.i = i
      return li
    }))
    box.classList.toggle('full-up', files.length >= MAX)
    input.disabled = files.length >= MAX
  }
  const add = picked => {
    let msg = ''
    for (const f of picked) {
      if (files.some(x => x.name === f.name && x.size === f.size)) continue
      if (!TYPE.test(f.name)) { msg = `${f.name}: please attach a PDF, a photo (JPG, PNG or HEIC), or a Word or Excel file.`; continue }
      if (files.length >= MAX) { msg = `Please attach up to ${MAX} files.`; break }
      if (files.reduce((t, x) => t + x.size, 0) + f.size > BYTES) { msg = 'Those files are too large. Please send up to 5 MB in all.'; continue }
      files.push(f)
    }
    render(); box.classList.toggle('bad', !!msg); say(msg)
  }
  input.addEventListener('change', () => { add([...input.files]); input.value = '' })
  // dropped files; without preventDefault the browser would open a file dropped on the box
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over') })
  drop.addEventListener('dragleave', () => drop.classList.remove('over'))
  drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); if (!input.disabled) add([...e.dataTransfer.files]) })
  list.addEventListener('click', e => {
    const b = e.target.closest('button[data-i]'); if (!b) return
    files.splice(+b.dataset.i, 1); render(); box.classList.remove('bad'); say('')
    input.focus()
  })
  return {
    count: () => files.length,
    read: () => Promise.all(files.map(async f => ({ name: f.name, data: await toBase64(f).catch(() => '') }))),
    clear() { files = []; render() },
  }
}

$$('form[data-mail]').forEach(form => {
  const done = $('.f-done', form), kit = DPY.formKit(form), att = DPY.attach(form, m => kit.error(m))
  const kind = form.dataset.kind || (form.dataset.mail.startsWith('service') ? 'service' : 'quote')
  form.addEventListener('input', e => { e.target.classList.remove('bad'); e.target.closest('.ok, .drop')?.classList.remove('bad'); kit.unflag(e.target); kit.error('') })
  form.addEventListener('submit', async e => {
    e.preventDefault()
    if ($('.busy', form)) return
    const need = $$('[required]:not([type=checkbox])', form).filter(x => !x.value.trim())
    const tel = $('input[type=tel]', form); if (tel && tel.value.trim() && !/^[0-9+()\s-]{7,}$/.test(tel.value.trim())) need.push(tel)
    const ok = $('.ok input', form); ok?.closest('.ok').classList.toggle('bad', !ok.checked)
    // mark what's missing (the CV's visible box too, its input is hidden) and say so, for screen readers as well
    need.forEach(x => { x.classList.add('bad'); x.closest('.drop')?.classList.add('bad') }); kit.flag(need)
    if (need.length) {
      const onlyCv = need.length === 1 && need[0].type === 'file'
      kit.error(onlyCv ? 'Please attach your CV (PDF or Word).' : 'Please fill in the marked fields.')
      return need[0].focus()
    }
    if (ok && !ok.checked) { kit.error('Please tick the box to agree to the privacy notice.'); kit.flag([ok]); return ok.focus() }
    const lines = []
    for (const el of $$('input,select,textarea', form)) {
      if (!el.name || el.name === 'consent' || el.name === 'hp_field' || el.type === 'file') continue
      if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) continue
      const lb = el.dataset.label || form.querySelector(`label[for="${el.id}"]`)?.textContent.replace('*', '').trim() || el.closest('[data-group]')?.dataset.group || el.name
      if (el.value.trim()) lines.push([lb, el.value.trim(), el.name])
    }
    const merged = {}; lines.forEach(([k, v]) => merged[k] = merged[k] ? merged[k] + ', ' + v : v)
    const body = Object.entries(merged).map(([k, v]) => `${k}: ${v}`).join('\n')
    const val = n => (form.elements[n]?.value || '').trim(), who = val('fullname')
    // a CV (Careers): checked here first, then sent as base64 with the request
    const file = form.elements.cv?.files?.[0]
    let cv
    if (file) {
      if (!/\.(pdf|docx?)$/i.test(file.name)) return kit.error('Please attach your CV as a PDF or Word file.', 'cv')
      if (file.size > 5 * 1024 * 1024) return kit.error('That file is too large. Please send a CV under 5 MB.', 'cv')
      cv = { name: file.name, data: await toBase64(file).catch(() => '') }
    }
    // an email app can't be handed a file, so the fallback email asks for it
    const files = att ? await att.read() : []
    const note = form.elements.cv ? '\n\n(Please attach your CV to this email before sending.)' : files.length ? `\n\n(Please attach your files to this email before sending: ${files.map(f => f.name).join(', ')}.)` : ''
    // name, mobile and email travel on their own; everything else as labelled lines
    const own = new Set(lines.filter(([, , n]) => ['fullname', 'phone', 'email'].includes(n)).map(([lb]) => lb))
    const fields = Object.entries(merged).filter(([k]) => !own.has(k))
    kit.busy(true)
    const res = await DPY.send({
      form, kind, name: who, phone: val('phone'), email: val('email'), fields, cv, files,
      mailto: `mailto:${form.dataset.mail}?subject=${encodeURIComponent((form.dataset.subject || 'Website request') + (who ? ': ' + who : ''))}&body=${encodeURIComponent(body + note)}`,
    })
    kit.busy(false)
    if (res.error) return kit.error(res.error, res.field)
    if (res === 'sent') att?.clear()
    if (done) {
      kit.done(res, kind, done)
      const w = $('.who', done); if (w) w.textContent = who ? ', ' + who.split(' ')[0] : ''
    }
  })
  $('.again', form)?.addEventListener('click', () => kit.thanks(done, false))
})

/* ---------- phones: on the long forms the send button stays at the bottom of the screen (CSS, base.css). The chat button
   steps aside while a form fills the bottom of the screen or a field has focus, so it never covers that button or the text
   being typed. It comes back past the form and once the thank-you shows. ---------- */
{
  const forms = $$('form.form, form.qt-form'), near = new Set()
  if (forms.length && 'IntersectionObserver' in window) {
    const typing = () => { const a = document.activeElement; return forms.some(f => f.contains(a)) && a.matches('input:not([type=checkbox],[type=radio]),select,textarea') }
    const set = () => document.body.classList.toggle('form-on', [...near].some(f => !$('.f-done.on, .qt-done.on', f)) || typing())
    // the bottom 18% of the screen: a form there means its sticky button is there too
    const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? near.add(e.target) : near.delete(e.target)); set() }, { rootMargin: '-82% 0px 0px 0px' })
    forms.forEach(f => {
      io.observe(f); f.addEventListener('focusin', set); f.addEventListener('focusout', () => setTimeout(set))
      const d = $('.f-done, .qt-done', f); if (d) new MutationObserver(set).observe(d, { attributes: true, attributeFilter: ['class'] })
    })
  }
}

/* ---------- card edges (base.css): the light round each edge runs only while the card is on screen, each card at its
   own point in the turn so a row never moves in step ---------- */
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const CARDS = '.model,.pc,.bc,.plan,.ty,.way,.co,.sy,.job'
  const edges = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('edge-run', e.isIntersecting) })
  let n = 0
  const watch = c => { if (c._edge) return; c._edge = 1; c.style.setProperty('--edge-delay', -((n++ * 3.7) % 11).toFixed(2) + 's'); edges.observe(c) }
  const scan = () => $$(CARDS).forEach(watch)
  scan(); addEventListener('DOMContentLoaded', scan); addEventListener('load', scan)
  // some cards are drawn by a page's own script (the homepage's water heater types), after this one runs
  new MutationObserver(ms => { for (const m of ms) for (const el of m.addedNodes) if (el.nodeType === 1) { if (el.matches(CARDS)) watch(el); el.querySelectorAll?.(CARDS).forEach(watch) } })
    .observe(document.documentElement, { childList: true, subtree: true })
}

/* ---------- lit cards (base.css): the soft light sits where the pointer is on the card under it. Mouse and trackpad
   only; one style write per frame at most, on that card alone. ---------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const cards = '.model,.pc,.bc,.plan,.ty,.way,.co,.sy,.job'
  let card = null, x = 0, y = 0, queued = false
  addEventListener('pointermove', e => {
    card = e.target.closest?.(cards); if (!card) return
    const r = card.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top
    if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; if (card) { card.style.setProperty('--mx', x + 'px'); card.style.setProperty('--my', y + 'px') } }) }
  }, { passive: true })
}
})()
