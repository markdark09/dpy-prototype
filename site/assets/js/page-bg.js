/* One background for the whole page, hero to footer, instead of a colour per section: the water's journey through
   the heater, from cold to hot. Light sections take their tone from where they sit on the page, icy blue at the top
   warming through neutral to warm peach at the quote form and footer, so the page heats up as you scroll and no
   section reads as a block of its own. Navy sections (the deep water) hold solid behind their content, so text never
   sits on half-dark, and every change into or out of navy is a long eased blend across the edge. One gradient on
   <main> and one on the footer; the sections' own backgrounds step aside. Mixed in OKLab, so blends never pass
   through grey.
   The pieces that are pictures keep their own background: the homepage hero and blue band, and the photo headers
   (For Business, Careers, About). Their edge colour is where the gradient starts or picks up. A photo header followed
   by a light section does not end on a slab of navy: its page's CSS gives it --fade px of quiet room below its
   content, the header is masked out over that room, and the page's own gradient takes over there, already on its
   way from navy to the light tone below, so the photo dissolves into one long, eased change instead of meeting it.
   Measured on load and when the page's height changes (one style write each time, never per frame). Without
   script the sections keep their own colours and blends (site.css), as before.
   The water (water.js) reads each section's colour from data-tone, set here before the backgrounds are cleared. */
(() => {
  const main = document.querySelector('main'), foot = document.querySelector('.foot')
  if (!main) return
  const PICTURE = '.hero, .band, .bh, .ch'

  // colours: [r, g, b] 0-255 <-> OKLab
  const parse = s => [...String(s).matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/g)]
    .map(m => ({ c: [+m[1], +m[2], +m[3]], a: m[4] === undefined ? 1 : +m[4] })).filter(x => x.a > .5).map(x => x.c)
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }
  const gam = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)
  const toLab = ([r, g, b]) => {
    r = lin(r); g = lin(g); b = lin(b)
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b)
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]
  }
  const toRgb = ([L, A, B]) => {
    const l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => Math.round(Math.min(255, Math.max(0, gam(v)))))
  }
  const css = c => `rgb(${c.join(' ')})`
  const lum = c => (.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) / 255

  // cold to hot: the tone of a light section at a share t of the page's height (stops in OKLab)
  const RAMP = [[0, [226, 237, 249]], [.35, [238, 243, 248]], [.62, [246, 243, 239]], [1, [251, 236, 225]]].map(([t, c]) => [t, toLab(c)])
  const ramp = t => {
    t = Math.min(1, Math.max(0, t))
    for (let k = 1; k < RAMP.length; k++) if (t <= RAMP[k][0]) { const [t0, a] = RAMP[k - 1], [t1, b] = RAMP[k], u = (t - t0) / (t1 - t0); return toRgb(a.map((v, j) => v + (b[j] - v) * u)) }
    return toRgb(RAMP.at(-1)[1])
  }
  const NAVY = [10, 24, 48]
  // the pieces: navy sections are marked by their class (a colour read from a section can be its blend, not its own);
  // pictures keep their own background, and the gradient picks up from their edges
  const pieces = [...main.querySelectorAll(':scope > section'), ...(foot ? [foot] : [])].map(el => {
    const pic = el.matches(PICTURE), dark = !pic && el.matches('.dark, .how, .sys')
    let first = null, c = dark ? NAVY : null
    if (pic) {
      const st = getComputedStyle(el), img = parse(st.backgroundImage), col = parse(st.backgroundColor)
      first = img[0] || col[0]; c = img.at(-1) || col[0] || NAVY
      if (el.matches('.bh, .ch')) first = c = NAVY // photo headers end in solid navy (their overlay)
      if (el.matches('.hero')) first = c = [42, 106, 174] // the hero fades into the band's blue
    }
    return { el, c, first, top: 0, bot: 0, dark, pic }
  })
  document.documentElement.classList.add('page-bg')

  // a photo header's foot: the room its CSS gives it (--fade, px), and the mask that dissolves it over that room
  // (fully there where the room starts, gone at the header's edge, eased so neither end shows)
  const fadeOf = el => parseFloat(getComputedStyle(el).getPropertyValue('--fade')) || 0
  const maskFoot = (el, f) => {
    const m = f ? `linear-gradient(180deg,#000 calc(100% - ${f.toFixed(0)}px),${[.125, .25, .375, .5, .625, .75, .875].map(s => `rgba(0,0,0,${(1 - s * s * (3 - 2 * s)).toFixed(3)}) calc(100% - ${(f * (1 - s)).toFixed(0)}px)`).join(',')},transparent 100%)` : ''
    if (el.style.maskImage !== m) { el.style.maskImage = m; el.style.webkitMaskImage = m }
  }

  const paint = () => {
    const y0 = main.getBoundingClientRect().top + scrollY
    for (const p of pieces) { const r = p.el.getBoundingClientRect(); p.top = r.top + scrollY - y0; p.bot = p.top + r.height }
    // light sections: their tone from where their middle sits, cold at the top to warm at the bottom; the water
    // (water.js) reads it from data-tone
    const total = Math.max(1, (foot ? foot.getBoundingClientRect().bottom + scrollY - y0 : main.offsetHeight))
    for (const p of pieces) { if (!p.dark && !p.pic) p.c = ramp((p.top + p.bot) / 2 / total); p.el.dataset.tone = p.c.join(',') }
    // stops down the page: [y, colour]. A dive into or out of navy spans the light neighbour's empty padding and the
    // navy section's own, so it is as long as the layout allows and text never sits on the in-between colours
    const stops = []
    const add = (y, c) => stops.push([y, c])
    const pad = (el, side) => parseFloat(getComputedStyle(el)['padding' + side]) || 0
    pieces.forEach((p, i) => {
      if (p === pieces.at(-1) && p.el === foot) return // the footer is painted on its own (below)
      if (p.pic) {
        // a photo header over a light section dissolves over its foot (never more than 40% of it); the gradient
        // under that room is where the dive into the light tone begins
        const nx = pieces[i + 1]
        p.fade = p.el.matches('.bh, .ch') && nx && !nx.dark && !nx.pic ? Math.min(fadeOf(p.el), (p.bot - p.top) * .4) : 0
        maskFoot(p.el, p.fade)
        add(p.top, p.first || p.c); add(p.bot - p.fade, p.c); return
      }
      if (i === 0) add(0, p.c) // the page starts on the first section's tone
      const prev = pieces[i - 1], next = pieces[i + 1], h = p.bot - p.top
      if (p.dark) {
        // solid navy where its content starts and ends
        add(p.top + Math.min(pad(p.el, 'Top') * .8, h * .25), p.c); add(p.bot - Math.min(pad(p.el, 'Bottom') * .8, h * .25), p.c)
      } else {
        // light: held from where its content starts; beside navy, the dive uses the whole empty padding
        // after a photo header that dissolves, the dive started under its foot and ends just above this section's
        // content; after any other picture, a short pick-up
        const inTop = prev && prev.dark ? Math.max(40, pad(p.el, 'Top') - 24) : prev && prev.pic ? (prev.fade ? Math.max(40, pad(p.el, 'Top') - 24) : Math.min(160, h * .25)) : h * .5
        const inBot = next && next.dark ? Math.max(40, pad(p.el, 'Bottom') - 24) : h * .5
        if (inTop + inBot >= h) add(p.top + h * .5, p.c)
        else { add(p.top + inTop, p.c); add(p.bot - inBot, p.c) }
      }
    })
    stops.sort((a, b) => a[0] - b[0])
    // between stops: eased in OKLab, so lightness changes evenly to the eye; into and out of navy with the softest
    // ends (smootherstep) and more steps, and a touch more blue in the middle so the blend never looks grey. No
    // saturated blues on the way: a band of bright blue reads as a line of its own
    const H = main.offsetHeight, out = [], tones = []
    stops.forEach(([y, c], k) => {
      out.push(`${css(c)} ${y.toFixed(0)}px`); tones.push([y, c])
      const nx = stops[k + 1]; if (!nx || nx[0] - y < 2) return
      const a = toLab(c), b = toLab(nx[1]), span = nx[0] - y
      if (a.every((v, j) => Math.abs(v - b[j]) < .002)) return
      const dive = (lum(c) < .35) !== (lum(nx[1]) < .35)
      const ts = dive ? [.1, .2, .3, .4, .5, .6, .7, .8, .9] : [.15, .3, .5, .7, .85]
      for (const t of ts) {
        const e = dive ? t * t * t * (t * (t * 6 - 15) + 10) : t * t * (3 - 2 * t)
        const lab = a.map((v, j) => v + (b[j] - v) * e)
        if (dive) lab[2] -= .018 * 4 * e * (1 - e)
        const col = toRgb(lab), yy = y + span * t
        out.push(`${css(col)} ${yy.toFixed(0)}px`)
        if (dive && (t === .3 || t === .5 || t === .7)) tones.push([yy, col])
      }
    })
    main.style.background = out.length ? `linear-gradient(180deg,${out.join(',')}) 0 0 / 100% ${H}px no-repeat, ${css(stops.at(-1)?.[1] || [255, 255, 255])}` : ''
    // the footer carries on from the last section's tone into the warmest peach: the hot end
    if (foot) {
      const f = pieces.at(-1), from = stops.at(-1)?.[1] || f.c, fh = foot.offsetHeight
      const a = toLab(from), b = toLab([247, 222, 204]), steps = [0, .15, .3, .5, .7, .85, 1]
      foot.style.background = `linear-gradient(180deg,${steps.map(t => { const e = t * t * (3 - 2 * t); return `${css(toRgb(a.map((v, j) => v + (b[j] - v) * e)))} ${(t * fh).toFixed(0)}px` }).join(',')})`
      const ft = foot.getBoundingClientRect().top + scrollY - y0
      tones.push([ft, from], [ft + fh, [247, 222, 204]])
    }
    // the tones down the page, in page coordinates, for the water (water.js)
    window.DPY_BG = { stops: tones.map(([y, c]) => [y + y0, c]) }
    dispatchEvent(new Event('pagebg'))
  }
  paint()
  let raf = 0
  const again = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint() }) }
  new ResizeObserver(again).observe(main)
  addEventListener('resize', again)
})()
