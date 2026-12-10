/* Water light on the homepage sections: ripples like sunlight on the floor of a pool.
   Which sections get it depends on the background option (<html data-bg>, set from ?bg= while we compare options):
   - two (default): the blue brand band (the surface) and How it works (the deep water)
   - sunlit: every section from the band to the quote form, each tuned to its colour: pale light on the blues, cool
     light over a deeper ice tone on the light sections, warm shallow-water light on the sand ones
   - still: the same as sunlit, frozen (no animation)
   - glow: like two; the other sections get static light and grain in CSS instead
   - flow: one continuous sheet of water from the band to the quote form. The ripples run across section edges
     without a break and the tint changes gradually with the section colours (still drawn by one canvas per section,
     so it scrolls exactly with the page and never slides behind it)
   Each section has its own canvas (CSS: "the water" in index.html), so the ripples are part of the section: they
   scroll with it, never slide behind it, and on wide screens stay still behind the pinned How it works panel. They
   fade in and out inside the section, so a section's edge is always its plain colour (no lines between sections).
   Costs, for an Intel UHD laptop: a canvas and its WebGL context exist only while its section is within a screen of
   the view (released after, so the page never holds more than a few contexts next to the 3D and the map); only the
   rows near the screen are drawn; drawn at a fraction of the CSS resolution, lowered if frames run slow; nothing
   runs in a hidden tab. Reduced motion: still ripples. No WebGL: the plain section colours, as before. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches
  const MODE = document.documentElement.dataset.bg || 'two'
  const ANIMATE = !RM && MODE !== 'still'
  const FLOW = MODE === 'flow'
  const ALL = MODE === 'sunlit' || MODE === 'still' || FLOW

  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
  // caustics after Dave Hoskins' tileable water caustic (4 passes)
  const FS = `precision mediump float;
uniform vec2 uRes,uSec;uniform float uScale,uTime,uFadeIn,uFadeOut,uSeed,uBaseA,uLineA;uniform vec3 uShade,uLight;
float caustic(vec2 uv,float t){
  vec2 p=mod(uv*6.28318,6.28318)-250.;vec2 i=p;float c=1.,k=.005;
  for(int n=0;n<4;n++){float tt=t*(1.-(3.5/float(n+1)));
    i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));
    c+=1./length(vec2(p.x/(sin(i.x+tt)/k),p.y/(cos(i.y+tt)/k)));}
  c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uScale; /* css px from the canvas's top left */
  /* uSec: where the water starts and ends, in the same coordinates; it fades in after the start, out before the end */
  float s=smoothstep(uSec.x,uSec.x+uFadeIn,px.y)*(1.-smoothstep(uSec.y-uFadeOut,uSec.y,px.y));
  if(s<=0.){gl_FragColor=vec4(0.);return;}
  vec2 uv=px/460.+vec2(uSeed,0.);
  float t=uTime+uSeed*9.;
  float c=clamp(caustic(uv,t),0.,1.)*.8+clamp(caustic(uv*1.9+vec2(.37,.11),t*1.3),0.,1.)*.25;
  /* a soft deeper tone (the water), then the light lines over it */
  float a1=uBaseA*s*(.82+.18*sin(uv.x*2.1+uv.y*1.3+t*.4)),a2=clamp(c,0.,1.)*uLineA*s;
  gl_FragColor=vec4(uLight*a2+uShade*a1*(1.-a2),a2+a1*(1.-a2));
}`
  // the continuous sheet: the ripples follow page coordinates (uTop: the canvas's top on the page, wrapped to the
  // ripples' repeat), and the look follows 12 stops down the page (uY, in canvas coordinates), eased between stops
  const FS_FLOW = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;uniform float uScale,uTime,uTop;uniform float uY[12];uniform vec3 uSh[12],uLi[12];uniform vec2 uA[12];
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
  for(int i=0;i<11;i++){if(y>=uY[i]){float t=clamp((y-uY[i])/max(uY[i+1]-uY[i],1.),0.,1.);t=t*t*(3.-2.*t);
    sh=mix(uSh[i],uSh[i+1],t);li=mix(uLi[i],uLi[i+1],t);a=mix(uA[i],uA[i+1],t);}}
  if(a.x+a.y<=0.){gl_FragColor=vec4(0.);return;}
  vec2 uv=vec2(px.x,y+uTop)/460.;
  float c=clamp(caustic(uv,uTime),0.,1.)*.8+clamp(caustic(uv*1.9+vec2(.37,.11),uTime*1.3),0.,1.)*.25;
  float a1=a.x*(.82+.18*sin(uv.x*2.1+uv.y*1.3+uTime*.4)),a2=clamp(c,0.,1.)*a.y;
  gl_FragColor=vec4(li*a2+sh*a1*(1.-a2),a2+a1*(1.-a2));
}`
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
  const PALE = { light: hex('#D9EDFF'), shade: [0, 0, 0], baseA: 0 }
  const ICE = { light: hex('#FFFFFF'), shade: hex('#CFE0F2'), baseA: .55, lineA: .75 }
  const SAND = { light: hex('#FFFDF8'), shade: hex('#EEDBC6'), baseA: .55, lineA: .8 }
  // the continuous sheet's stops, in page coordinates: in under the hero, pale light on the blue band, cool light on
  // the ice, pale again through the navy of How it works, cool on the light sections, warm on the sand, out over the
  // footer. The blue and navy stops keep the ice's shade colour (with none of it), so the blends never turn grey.
  const flowStops = () => {
    const q = sel => { const r = document.querySelector(sel).getBoundingClientRect(); return { t: r.top + scrollY, b: r.bottom + scrollY, h: r.height } }
    const band = q('main > .band'), range = q('main > .range'), how = q('#how'), sol = q('main > .sol'), svc = q('#service'), qt = q('#quote')
    const DIM = { ...ICE, light: PALE.light, baseA: 0, lineA: 0 }, BLUE = { ...ICE, light: PALE.light, baseA: 0, lineA: .2 }, DEEP = { ...BLUE, lineA: .16 }, END = { ...SAND, baseA: 0, lineA: 0 }
    return [[band.t, DIM], [band.t + 160, BLUE], [band.t + band.h * .45, BLUE], [band.b, ICE], [range.b - 260, ICE], [range.b - 60, DEEP],
      [how.b + 40, DEEP], [sol.t + 220, ICE], [svc.t + 40, ICE], [svc.t + 300, SAND], [qt.b - 300, SAND], [qt.b, END]]
  }
  let STOPS = null
  // per section: where the water may start and end (px in from the section's edges, clear of the navy blends) and how
  // it looks; fadeOut can depend on the section's height
  const SECTIONS = [
    ['main > .band', { ...PALE, lineA: .2, fadeIn: 160, fadeOut: h => h * .55, seed: 0 }, true],
    ['main > .range', { ...ICE, fadeIn: 240, fadeOut: 300, cutB: 160, seed: .21 }],
    ['#how', { ...PALE, lineA: .16, fadeIn: 280, fadeOut: 280, seed: .53 }, true],
    ['main > .sol', { ...ICE, fadeIn: 240, fadeOut: 260, cutT: 140, seed: .87 }],
    ['#clients', { ...ICE, fadeIn: 200, fadeOut: 240, seed: .34 }],
    ['#service', { ...SAND, fadeIn: 260, fadeOut: 220, seed: .65 }],
    ['#branches', { ...SAND, fadeIn: 200, fadeOut: 240, seed: .12 }],
    ['#blog', { ...SAND, fadeIn: 200, fadeOut: 240, seed: .44 }],
    ['#quote', { ...SAND, fadeIn: 200, fadeOut: 260, seed: .76 }],
  ]

  const STEPS = [.5, .38, .28]
  let step = matchMedia('(max-width:760px)').matches ? 1 : 0
  const t0 = performance.now()
  const live = new Set()
  let vh = innerHeight

  const make = (section, o) => {
    const w = { section, o, cv: null, gl: null, U: {}, scale: 0, sticky: false }
    w.build = () => {
      const cv = document.createElement('canvas')
      cv.className = 'water'
      cv.setAttribute('aria-hidden', 'true')
      // preserveDrawingBuffer: only the rows near the screen are redrawn; the rest keep their last frame
      const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: 'low-power' })
      if (!gl) return false
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
      const pr = gl.createProgram()
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FLOW ? FS_FLOW : FS)); gl.linkProgram(pr)
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false
      section.prepend(cv)
      gl.useProgram(pr)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
      if (FLOW) for (const n of ['uRes', 'uScale', 'uTime', 'uTop', 'uY', 'uSh', 'uLi', 'uA']) w.U[n] = gl.getUniformLocation(pr, n)
      else {
        for (const n of ['uRes', 'uSec', 'uScale', 'uTime', 'uFadeIn', 'uFadeOut', 'uSeed', 'uBaseA', 'uLineA', 'uShade', 'uLight']) w.U[n] = gl.getUniformLocation(pr, n)
        gl.uniform1f(w.U.uFadeIn, o.fadeIn); gl.uniform1f(w.U.uSeed, o.seed); gl.uniform1f(w.U.uBaseA, o.baseA); gl.uniform1f(w.U.uLineA, o.lineA)
        gl.uniform3fv(w.U.uShade, o.shade); gl.uniform3fv(w.U.uLight, o.light)
      }
      gl.enable(gl.SCISSOR_TEST)
      w.cv = cv; w.gl = gl
      w.size()
      return true
    }
    w.size = () => {
      const { cv, gl } = w; if (!cv) return
      const cw = cv.clientWidth, ch = cv.clientHeight, s = STEPS[step]
      const bw = Math.max(1, Math.round(cw * s)), bh = Math.max(1, Math.round(ch * s))
      if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh }
      w.scale = bw / Math.max(1, cw)
      w.sticky = getComputedStyle(cv).position === 'sticky'
      gl.viewport(0, 0, bw, bh)
      gl.uniform2f(w.U.uRes, bw, bh); gl.uniform1f(w.U.uScale, w.scale)
      if (FLOW) {
        // the stops in this canvas's coordinates, and its top on the page wrapped to 4600px (ten repeats of the
        // ripples and nineteen of the finer layer, so neighbouring canvases line up exactly)
        const top = section.getBoundingClientRect().top + scrollY
        gl.uniform1f(w.U.uTop, top % 4600)
        gl.uniform1fv(w.U.uY, STOPS.map(([y]) => y - top))
        gl.uniform3fv(w.U.uSh, STOPS.flatMap(([, p]) => p.shade)); gl.uniform3fv(w.U.uLi, STOPS.flatMap(([, p]) => p.light))
        gl.uniform2fv(w.U.uA, STOPS.flatMap(([, p]) => [p.baseA, p.lineA]))
      } else gl.uniform1f(w.U.uFadeOut, typeof o.fadeOut === 'function' ? o.fadeOut(section.offsetHeight) : o.fadeOut)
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
      // the water's start and end in canvas coordinates: a sticky canvas moves inside its section, so they follow it
      if (!FLOW) {
        const r = w.sticky ? section.getBoundingClientRect() : c
        gl.uniform2f(U.uSec, r.top - c.top + (o.cutT || 0), r.bottom - c.top - (o.cutB || 0))
      }
      gl.uniform1f(U.uTime, ANIMATE ? (now - t0) / 1000 * .32 : 7)
      // only the rows within half a screen of the view, unless the whole canvas needs a first paint
      const y0 = w.full ? 0 : Math.max(0, -c.top - vh * .5), y1 = w.full ? c.height : Math.min(c.height, vh * 1.5 - c.top)
      const first = w.full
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
    if (ANIMATE) {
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

  // build a section's canvas when it comes within a screen of the view, release it when it moves further away
  const io = new IntersectionObserver(es => {
    for (const e of es) {
      const w = e.target._water
      if (e.isIntersecting) { if (!w.cv && w.build()) live.add(w) } else { live.delete(w); w.drop() }
    }
    kick()
  }, { rootMargin: '100% 0px' })
  for (const [sel, o, always] of SECTIONS) {
    const el = document.querySelector(sel)
    if (!el || !(always || ALL)) continue
    el._water = make(el, o)
    io.observe(el)
  }
  const relayout = () => { vh = innerHeight; if (FLOW) STOPS = flowStops(); for (const w of live) w.size(); kick() }
  if (FLOW) STOPS = flowStops()
  addEventListener('resize', relayout)
  new ResizeObserver(relayout).observe(document.getElementById('main'))
  document.addEventListener('visibilitychange', kick)
  // without animation the loop doesn't run, so scrolling draws the newly reached rows (and moves sticky fades)
  if (!ANIMATE) addEventListener('scroll', kick, { passive: true })
})()
