/* The water: light rippling through water, like sunlight on the floor of a pool, as one continuous sheet from the
   hero to the footer. The ripples run across section edges without a break, and their tint follows the page's colour
   journey: pale light over the hero photo, the blue band and the navy sections, cool light over a slightly deeper
   tone on the light sections, warm light on the sand.
   It is drawn by one canvas per section (CSS: "the water" in base.css), so it scrolls exactly with the page and never
   slides behind it. The ripples follow page coordinates and the look follows stops down the page, so neighbouring
   canvases line up exactly.
   Where: the homepage (its sections, tuned by hand below) and any page that loads this script (About): every
   top-level section and the footer, its look chosen from the section's colour class.
   Costs, for an Intel UHD laptop: a canvas and its WebGL context exist only while its section is within a screen of
   the view (released after, so the page never holds more than a few contexts next to the 3D and the map); only the
   rows near the screen are redrawn; drawn at a fraction of the CSS resolution, lowered if frames run slow; nothing
   runs in a hidden tab. Reduced motion: still ripples. No WebGL: the plain section colours. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches
  const MAX = 24 // stops down the page

  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
  // caustics after Dave Hoskins' tileable water caustic (4 passes). uTop: the canvas's top on the page, wrapped to the
  // ripples' repeat; uY: the stops in canvas coordinates (uN of them), eased between
  const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;uniform float uScale,uTime,uTop;uniform float uY[${MAX}];uniform vec3 uSh[${MAX}],uLi[${MAX}];uniform vec2 uA[${MAX}];uniform int uN;
float caustic(vec2 uv,float t){
  vec2 p=mod(uv*6.28318,6.28318)-250.;vec2 i=p;float c=1.,k=.005;
  for(int n=0;n<4;n++){float tt=t*(1.-(3.5/float(n+1)));
    i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));
    c+=1./length(vec2(p.x/(sin(i.x+tt)/k),p.y/(cos(i.y+tt)/k)));}
  c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uScale;
  float y=px.y;
  vec3 sh=uSh[0],li=uLi[0];vec2 a=uA[0];
  for(int i=0;i<${MAX - 1};i++){if(i+1>=uN)break;if(y>=uY[i]){float t=clamp((y-uY[i])/max(uY[i+1]-uY[i],1.),0.,1.);t=t*t*(3.-2.*t);
    sh=mix(uSh[i],uSh[i+1],t);li=mix(uLi[i],uLi[i+1],t);a=mix(uA[i],uA[i+1],t);}}
  if(a.x+a.y<=0.){gl_FragColor=vec4(0.);return;}
  vec2 uv=vec2(px.x,y+uTop)/460.;
  float c=clamp(caustic(uv,uTime),0.,1.)*.8+clamp(caustic(uv*1.9+vec2(.37,.11),uTime*1.3),0.,1.)*.25;
  float a1=a.x*(.82+.18*sin(uv.x*2.1+uv.y*1.3+uTime*.4)),a2=clamp(c,0.,1.)*a.y;
  gl_FragColor=vec4(li*a2+sh*a1*(1.-a2),a2+a1*(1.-a2));
}`

  // the looks: a shade (a slightly deeper tone, the water) and the light lines over it. The photo, blue and navy looks
  // keep the ice's shade colour with none of it, so blends between looks never pass through grey.
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
  const look = (shade, baseA, light, lineA) => ({ shade: hex(shade), baseA, light: hex(light), lineA })
  const L = {
    photo: look('#CFE0F2', 0, '#D9EDFF', .1), // over the hero's steam photo
    blue: look('#CFE0F2', 0, '#D9EDFF', .2), // the blue band
    deep: look('#CFE0F2', 0, '#D9EDFF', .16), // navy, at a section's edges
    calm: look('#CFE0F2', 0, '#D9EDFF', .05), // navy, inside: a faint shimmer, so the content (and the pinned How it works) stands clear
    ice: look('#CFE0F2', .55, '#FFFFFF', .75), // pale blue and grey sections
    white: look('#DCE8F4', .4, '#FFFFFF', .7), // white sections
    sand: look('#EEDBC6', .55, '#FFFDF8', .8), // warm sand sections and the footer
  }

  // a section's look from the colour it is painted: the last colour of its background gradient (where a section has
  // settled after blending in from the one above), else its background colour. Navy: calm; warm: sand; pure white:
  // white; any other light colour: ice
  const lookOf = el => {
    // page-bg.js has read it already (and cleared the section's own background)
    if (el.dataset.tone) { const [r, g, b] = el.dataset.tone.split(',').map(Number); return pick({ r, g, b }) }
    const st = getComputedStyle(el)
    const rgb = s => [...s.matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/g)]
      .map(m => ({ r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] })).filter(c => c.a > .5)
    const c = rgb(st.backgroundImage).at(-1) || rgb(st.backgroundColor)[0]
    return c ? pick(c) : L.white
  }
  function pick(c) {
    const lum = (.2126 * c.r + .7152 * c.g + .0722 * c.b) / 255
    return lum < .35 ? L.calm : c.r - c.b > 8 ? L.sand : Math.min(c.r, c.g, c.b) >= 252 ? L.white : L.ice
  }
  // where each look sits: [element, [[y within it (from its height), look], ...]]
  const top = px => h => Math.min(px, h * .3), bottom = px => h => h - Math.min(px, h * .3), at = f => h => h * f
  const q = s => document.querySelector(s)
  const band = q('main > .band')
  const ZONES = band ? [
    [q('main > .hero'), [[top(0), L.photo], [bottom(220), L.photo], [bottom(0), L.blue]]],
    [band, [[at(.45), L.blue], [bottom(0), L.ice]]],
    [q('main > .range'), [[bottom(470), L.ice], [bottom(20), L.deep]]],
    [q('#how'), [[top(320), L.calm], [bottom(420), L.calm], [bottom(0), L.deep]]],
    [q('main > .sol'), [[top(20), L.deep], [top(440), L.ice]]],
    [q('#clients'), []],
    [q('#service'), [[top(40), L.ice], [top(300), L.sand]]],
    [q('#branches'), []], [q('#blog'), []], [q('#quote'), []],
    [q('.foot'), [[bottom(0), L.sand]]],
  ] : [...document.querySelectorAll('main > section'), q('.foot')].filter(Boolean).map(el => {
    // other pages: the look from the colour the section is painted. A section's colour blends in from the one above
    // over its first --b px (site.css), so its look takes over over the same stretch and holds to its bottom: the water
    // changes exactly where the colour does, never brighter lines on a still dark start
    const lk = lookOf(el), b = parseFloat(getComputedStyle(el).getPropertyValue('--b')) || 40
    return [el, [[top(b), lk], [bottom(0), lk]]]
  })
  const hosts = ZONES.map(([el]) => el).filter(Boolean)
  if (!hosts.length) return
  // no water where WebGL is drawn in software (no graphics card, or a blocked driver: SwiftShader, llvmpipe, Microsoft
  // Basic Render): there it would take the main thread and make the page sluggish. ?water in the address forces it
  // on, for screenshots from a browser without a graphics card
  if (!new URLSearchParams(location.search).has('water')) {
    const g = document.createElement('canvas').getContext('webgl')
    if (!g) return
    const info = g.getExtension('WEBGL_debug_renderer_info')
    const renderer = String(g.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : g.RENDERER))
    g.getExtension('WEBGL_lose_context')?.loseContext()
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) return
  }

  let STOPS = []
  const measure = () => {
    const out = []
    for (const [el, zs] of ZONES) {
      if (!el) continue
      const r = el.getBoundingClientRect(), t = r.top + scrollY
      for (const [y, lk] of zs) out.push([t + y(r.height), lk])
    }
    STOPS = out.sort((a, b) => a[0] - b[0]).slice(0, MAX)
  }
  // a uniform array is always MAX long: the unused end is zeros
  const pad = (list, n) => { const a = new Float32Array(MAX * n); a.set(list); return a }

  const STEPS = [.5, .38, .28]
  let step = matchMedia('(max-width:760px)').matches ? 1 : 0
  const t0 = performance.now()
  const live = new Set()
  let vh = innerHeight

  const make = section => {
    const w = { section, cv: null, gl: null, U: {}, scale: 0 }
    w.build = () => {
      const cv = document.createElement('canvas')
      cv.className = 'water'
      cv.setAttribute('aria-hidden', 'true')
      // preserveDrawingBuffer: only the rows near the screen are redrawn; the rest keep their last frame
      const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: 'low-power' })
      if (!gl) return false
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
      const pr = gl.createProgram()
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr)
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false
      section.prepend(cv)
      gl.useProgram(pr)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
      for (const n of ['uRes', 'uScale', 'uTime', 'uTop', 'uY', 'uSh', 'uLi', 'uA', 'uN']) w.U[n] = gl.getUniformLocation(pr, n)
      gl.enable(gl.SCISSOR_TEST)
      w.cv = cv; w.gl = gl
      w.size()
      return true
    }
    w.size = () => {
      const { cv, gl, U } = w; if (!cv) return
      const cw = cv.clientWidth, ch = cv.clientHeight, s = STEPS[step]
      const bw = Math.max(1, Math.round(cw * s)), bh = Math.max(1, Math.round(ch * s))
      if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh }
      w.scale = bw / Math.max(1, cw)
      gl.viewport(0, 0, bw, bh)
      gl.uniform2f(U.uRes, bw, bh); gl.uniform1f(U.uScale, w.scale)
      // the stops in this canvas's coordinates, and its top on the page wrapped to 4600px (ten repeats of the
      // ripples and nineteen of the finer layer, so neighbouring canvases line up exactly)
      const t = cv.getBoundingClientRect().top + scrollY
      gl.uniform1f(U.uTop, t % 4600)
      gl.uniform1i(U.uN, STOPS.length)
      gl.uniform1fv(U.uY, pad(STOPS.map(([y]) => y - t), 1))
      gl.uniform3fv(U.uSh, pad(STOPS.flatMap(([, p]) => p.shade), 3)); gl.uniform3fv(U.uLi, pad(STOPS.flatMap(([, p]) => p.light), 3))
      gl.uniform2fv(U.uA, pad(STOPS.flatMap(([, p]) => [p.baseA, p.lineA]), 2))
      w.full = true
    }
    w.drop = () => {
      if (!w.cv) return
      w.gl.getExtension('WEBGL_lose_context')?.loseContext()
      w.cv.remove(); w.cv = w.gl = null
    }
    w.draw = now => {
      const { cv, gl, U } = w
      const c = cv.getBoundingClientRect()
      gl.uniform1f(U.uTime, RM ? 7 : (now - t0) / 1000 * .32)
      // only the rows within half a screen of the view, unless the whole canvas needs a first paint
      const first = w.full
      const y0 = first ? 0 : Math.max(0, -c.top - vh * .5), y1 = first ? c.height : Math.min(c.height, vh * 1.5 - c.top)
      w.full = false
      if (y1 <= y0) return
      const s = w.scale
      gl.scissor(0, Math.floor((c.height - y1) * s), cv.width, Math.ceil((y1 - y0) * s) + 1)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      // shown at once, with its first frame: a fade would leave a seam against a neighbour's water after a jump
      if (first) cv.classList.add('on')
    }
    return w
  }

  let raf = 0, slow = 0, lastT = 0
  const loop = now => {
    raf = 0
    if (document.hidden || !live.size) { lastT = 0; return }
    for (const w of live) if (w.cv) w.draw(now)
    if (!RM) {
      if (lastT) {
        // frame governor: a run of slow frames drops the resolution one step, for every canvas
        slow = now - lastT > 24 ? slow + 1 : Math.max(0, slow - 1)
        if (slow > 40 && step < STEPS.length - 1) { step++; slow = 0; for (const w of live) w.size() }
      }
      lastT = now
      raf = requestAnimationFrame(loop)
    }
  }
  const kick = () => { if (!raf && !document.hidden && live.size) raf = requestAnimationFrame(loop) }

  measure()
  // build a section's canvas when it comes within a screen of the view, release it when it moves further away
  const io = new IntersectionObserver(es => {
    for (const e of es) {
      const w = e.target._water
      if (e.isIntersecting) { if (!w.cv && w.build()) live.add(w) } else { live.delete(w); w.drop() }
    }
    kick()
  }, { rootMargin: '100% 0px' })
  for (const el of hosts) { el.classList.add('has-water'); el._water = make(el); io.observe(el) }
  const relayout = () => { vh = innerHeight; measure(); for (const w of live) w.size(); kick() }
  addEventListener('resize', relayout)
  new ResizeObserver(relayout).observe(document.body)
  document.addEventListener('visibilitychange', kick)
  // with reduced motion the loop doesn't run, so scrolling draws the newly reached rows
  if (RM) addEventListener('scroll', kick, { passive: true })
})()
