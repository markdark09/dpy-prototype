/* The water: light rippling through water, like sunlight on the floor of a pool, as one continuous sheet from the
   hero to the footer, over the page's one background (page-bg.js).
   It takes its colour from the background itself: page-bg.js publishes the background's tones down the page
   (window.DPY_BG), and the shader works the look out from the tone at each point: a faint shimmer on navy, light
   lines on the blues, light lines over a slightly deeper tint on the pale tones, warm on the warm ones. So wherever
   the background has no line, the water cannot draw one.
   The ripples follow page coordinates, so the canvases (one per section, CSS "the water" in base.css) line up exactly
   and the water moves 1:1 with the page. Two caustic layers at different scales, one turned, and a slow variation in
   strength, so the pattern never visibly repeats across a wide screen.
   Costs, for an Intel UHD laptop: a canvas and its WebGL context exist only while its section is within a screen of
   the view (released after); only the rows near the screen are redrawn; drawn at a fraction of the CSS resolution,
   lowered if frames run slow; nothing runs in a hidden tab. One vec4 per tone stop, well inside what phones allow.
   Off where WebGL is drawn in software (no graphics card or a blocked driver), where it would make the page sluggish;
   ?water forces it on, for screenshots. Reduced motion: still ripples. No WebGL: the plain background. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches
  const MAX = 40 // tone stops down the page (one vec4 each)

  const hosts = [...document.querySelectorAll('main > section'), document.querySelector('.foot')].filter(Boolean)
  if (!hosts.length) return
  if (!new URLSearchParams(location.search).has('water')) {
    const g = document.createElement('canvas').getContext('webgl')
    if (!g) return
    const info = g.getExtension('WEBGL_debug_renderer_info')
    const renderer = String(g.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : g.RENDERER))
    g.getExtension('WEBGL_lose_context')?.loseContext()
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) return
  }

  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
  // caustics after Dave Hoskins' tileable water caustic (4 passes)
  const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;uniform float uScale,uTime,uTop;uniform vec4 uS[${MAX}];uniform int uN;
float caustic(vec2 uv,float t){
  vec2 p=mod(uv*6.28318,6.28318)-250.;vec2 i=p;float c=1.,k=.005;
  for(int n=0;n<4;n++){float tt=t*(1.-(3.5/float(n+1)));
    i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));
    c+=1./length(vec2(p.x/(sin(i.x+tt)/k),p.y/(cos(i.y+tt)/k)));}
  c/=4.;c=1.17-pow(c,1.4);return clamp(pow(abs(c),5.5),0.,1.);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uScale;
  float y=px.y;
  /* the background's tone here: eased between the stops (rgb, y in canvas coordinates) */
  vec3 tone=uS[0].rgb;
  for(int i=0;i<${MAX - 1};i++){if(i+1>=uN)break;vec4 a=uS[i],b=uS[i+1];if(y>=a.w){float t=clamp((y-a.w)/max(b.w-a.w,1.),0.,1.);tone=mix(a.rgb,b.rgb,t*t*(3.-2.*t));}}
  float lum=dot(tone,vec3(.2126,.7152,.0722)),warm=clamp((tone.r-tone.b)*10.,0.,1.);
  float lineA=.2+.2*smoothstep(.2,.38,lum)+.45*smoothstep(.62,.9,lum); /* navy: a shimmer; blues: light lines; pale: clear lines */
  float baseA=.5*smoothstep(.72,.92,lum); /* a slightly deeper tint under the lines, on the pale tones only */
  vec3 light=mix(vec3(.85,.93,1.),mix(vec3(1.),vec3(1.,.985,.96),warm),smoothstep(.5,.85,lum));
  vec3 shade=tone*mix(vec3(.84,.9,.97),vec3(.9,.9,.92),warm);
  /* the ripples: page coordinates (uTop: the canvas's top on the page). Two layers, the second turned and finer, and
     a slow change in strength across the page, so nothing repeats visibly */
  vec2 pg=vec2(px.x,y+uTop);
  float c1=caustic(pg/820.,uTime);
  vec2 r=mat2(.8,-.6,.6,.8)*pg;
  float c2=caustic(r/530.+vec2(.31,.17),uTime*1.21+3.);
  float vary=.62+.38*sin(pg.x/1370.+pg.y/2110.+uTime*.15)*sin(pg.y/1630.-pg.x/2470.);
  float c=clamp((c1*.75+c2*.45)*vary,0.,1.);
  float a1=baseA*(.85+.15*sin(pg.x/600.+pg.y/900.+uTime*.4)),a2=c*lineA;
  gl_FragColor=vec4(light*a2+shade*a1*(1.-a2),a2+a1*(1.-a2));
}`

  // the background's tones down the page, from page-bg.js: [page y, [r, g, b]]; at most MAX, evenly thinned
  let STOPS = []
  const measure = () => {
    const s = window.DPY_BG?.stops || [[0, [255, 255, 255]]]
    if (s.length <= MAX) { STOPS = s; return }
    STOPS = Array.from({ length: MAX }, (_, k) => s[Math.round(k * (s.length - 1) / (MAX - 1))])
  }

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
      for (const n of ['uRes', 'uScale', 'uTime', 'uTop', 'uS', 'uN']) w.U[n] = gl.getUniformLocation(pr, n)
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
      const t = cv.getBoundingClientRect().top + scrollY
      gl.uniform1f(U.uTop, t)
      gl.uniform1i(U.uN, STOPS.length)
      const a = new Float32Array(MAX * 4)
      STOPS.forEach(([y, c], k) => a.set([c[0] / 255, c[1] / 255, c[2] / 255, y - t], k * 4))
      gl.uniform4fv(U.uS, a)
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
      gl.uniform1f(U.uTime, RM ? 7 : (now - t0) / 1000 * .5)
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
  addEventListener('pagebg', relayout) // page-bg.js repainted (the page's height changed)
  document.addEventListener('visibilitychange', kick)
  // with reduced motion the loop doesn't run, so scrolling draws the newly reached rows
  if (RM) addEventListener('scroll', kick, { passive: true })
})()
