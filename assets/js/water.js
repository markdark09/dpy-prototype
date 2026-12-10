/* The water behind the homepage: light rippling through water, from the brand band down to the quote form.
   One fixed WebGL canvas, drawn at a fraction of the screen's resolution and scaled up (the ripples are soft, so
   nobody sees the difference). It sits between the section colours (their ::before, z-index -2) and the content.
   The ripples drift on their own and slide with the scroll, a little slower than the page, so the water reads as
   depth. Pale light over the blue band and the dark How it works section, a faint brand blue over the light
   sections, thinning out over the warm sand at the bottom like a shore.
   Costs: nothing runs while the hero or the footer fills the screen, or the tab is hidden; the resolution drops if
   frames run slow (Intel UHD). Reduced motion: one still frame, redrawn only on scroll. No WebGL: the page is
   simply the section colours, as before. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches
  const first = document.querySelector('main > .band'), last = document.getElementById('quote'), dark = document.getElementById('how'), warm = document.getElementById('service')
  if (!first || !last) return
  const cv = document.createElement('canvas')
  cv.className = 'water'
  cv.setAttribute('aria-hidden', 'true')
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
  if (!gl) return
  document.getElementById('main').prepend(cv)

  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
  // caustics: the light pattern on the floor of a pool, after Dave Hoskins' tileable water caustic (4 passes)
  const FS = `precision mediump float;
uniform vec2 uRes,uBand,uDeep;uniform float uScale,uTime,uScroll,uFadeA,uFadeB,uSand;
/* 1 inside [r.x, r.y], easing to 0 over f px either side */
float inside(float y,vec2 r,float f){return smoothstep(r.x-f,r.x+f*.3,y)*(1.-smoothstep(r.y-f*.3,r.y+f,y));}
float caustic(vec2 uv,float t){
  vec2 p=mod(uv*6.28318,6.28318)-250.;vec2 i=p;float c=1.,k=.005;
  for(int n=0;n<4;n++){float tt=t*(1.-(3.5/float(n+1)));
    i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));
    c+=1./length(vec2(p.x/(sin(i.x+tt)/k),p.y/(cos(i.y+tt)/k)));}
  c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uScale; /* css px, y down from the top of the screen */
  float y=px.y;
  vec2 uv=vec2(px.x,px.y+uScroll)/460.;
  float c=clamp(caustic(uv,uTime),0.,1.);
  c=c*.8+clamp(caustic(uv*1.9+vec2(.37,.11),uTime*1.3),0.,1.)*.25; /* a finer second layer for depth */
  float s=smoothstep(uFadeA,uFadeA+260.,y)*(1.-smoothstep(uFadeB-260.,uFadeB,y)); /* fade in under the hero, out over the footer */
  float d=max(inside(y,uBand,200.),inside(y,uDeep,180.)); /* 1 over the blue band and the dark How it works */
  float w=smoothstep(uSand-200.,uSand+360.,y); /* the warm sand sections: the shore, where the water thins out */
  vec3 col=mix(mix(vec3(.05,.41,.76),vec3(.16,.55,.90),w),vec3(.85,.93,1.),d);
  float a=clamp(c,0.,1.)*s*mix(mix(.08,.045,w),.15,d);
  gl_FragColor=vec4(col*a,a);
}`
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
  const pr = gl.createProgram()
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); return }
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const U = {}; for (const n of ['uRes', 'uBand', 'uDeep', 'uScale', 'uTime', 'uScroll', 'uFadeA', 'uFadeB', 'uSand']) U[n] = gl.getUniformLocation(pr, n)

  // page positions (measured on resize, not every frame): the water's top and bottom, the blue top of the band,
  // the dark section, and where the warm sand starts (the Service section turns sand 260px in)
  let top = 0, bottom = 0, bandB = -1e5, dA = -1e5, dB = -1e5, sand = 1e6, vw = 0, vh = 0
  const measure = () => {
    const y = scrollY, r = first.getBoundingClientRect()
    top = r.top + y; bottom = last.getBoundingClientRect().bottom + y; bandB = top + r.height * .42
    if (dark) { const d = dark.getBoundingClientRect(); dA = d.top + y; dB = d.bottom + y }
    if (warm) sand = warm.getBoundingClientRect().top + y + 260
    vw = innerWidth; vh = innerHeight
  }
  // resolution: a share of a CSS pixel, lowered when frames run slow
  const STEPS = [.5, .38, .28]
  let step = matchMedia('(max-width:760px)').matches ? 1 : 0, scale = 0
  const size = () => {
    const s = STEPS[step]
    const w = Math.max(1, Math.round(vw * s)), h = Math.max(1, Math.round(vh * s))
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h) }
    scale = w / vw
  }

  let raf = 0, t0 = performance.now(), slow = 0, last_t = 0, shown = false
  const draw = now => {
    const y = scrollY
    const visible = y + vh > top && y < bottom
    if (visible !== shown) { shown = visible; cv.classList.toggle('on', visible) }
    if (!visible) return false
    gl.uniform2f(U.uRes, cv.width, cv.height)
    gl.uniform1f(U.uScale, scale)
    gl.uniform1f(U.uTime, RM ? 7 : (now - t0) / 1000 * .32)
    gl.uniform1f(U.uScroll, RM ? y : y * .55)
    gl.uniform1f(U.uFadeA, top - y); gl.uniform1f(U.uFadeB, bottom - y)
    gl.uniform2f(U.uBand, top - y - 400, bandB - y); gl.uniform2f(U.uDeep, dA - y, dB - y); gl.uniform1f(U.uSand, sand - y)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    return true
  }
  const loop = now => {
    raf = 0
    if (document.hidden) return
    const drew = draw(now)
    if (drew && last_t) {
      // frame governor: a run of slow frames drops the resolution one step
      slow = now - last_t > 24 ? slow + 1 : Math.max(0, slow - 1)
      if (slow > 40 && step < STEPS.length - 1) { step++; slow = 0; size() }
    }
    last_t = drew ? now : 0
    // the animation keeps going only while the water is on screen; scrolling wakes it again
    if (drew) raf = requestAnimationFrame(loop)
  }
  const kick = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(RM ? now => { raf = 0; draw(now) } : loop) }

  const resize = () => { measure(); size(); kick() }
  resize()
  addEventListener('scroll', kick, { passive: true })
  addEventListener('resize', resize)
  document.addEventListener('visibilitychange', kick)
  // sections grow after fonts, photos and the 3D load: re-measure when the page's height changes
  new ResizeObserver(() => { measure(); kick() }).observe(document.getElementById('main'))
})()
