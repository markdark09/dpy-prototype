/* Water in two places on the homepage: the blue brand band (the surface, right after the hero) and How it works (the
   deep water around the heater). Light ripples like the floor of a pool, shimmering in place. Every other section
   keeps its plain colour.
   Each section has its own canvas (CSS: "the water" in index.html), so the ripples are part of the section: they
   scroll with it at the same speed, and on wide screens they stay still behind the pinned How it works panel. They
   fade in and out inside the section, so they never end in a line at its edge.
   Drawn at a fraction of the screen's resolution and scaled up (the ripples are soft, so nobody sees the
   difference). Costs: a canvas draws only while its section is on screen and the tab is visible, and drops its
   resolution if frames run slow (Intel UHD). Reduced motion: still ripples. No WebGL: the sections are simply their
   colours, as before. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
  // caustics: the light pattern on the floor of a pool, after Dave Hoskins' tileable water caustic (4 passes)
  const FS = `precision mediump float;
uniform vec2 uRes,uSec;uniform float uScale,uTime,uFadeIn,uFadeOut,uSeed,uAlpha;
float caustic(vec2 uv,float t){
  vec2 p=mod(uv*6.28318,6.28318)-250.;vec2 i=p;float c=1.,k=.005;
  for(int n=0;n<4;n++){float tt=t*(1.-(3.5/float(n+1)));
    i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));
    c+=1./length(vec2(p.x/(sin(i.x+tt)/k),p.y/(cos(i.y+tt)/k)));}
  c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uScale; /* css px from the canvas's top left */
  /* uSec: the section's top and bottom in the same coordinates; fade in after its top, out before its bottom */
  float s=smoothstep(uSec.x,uSec.x+uFadeIn,px.y)*(1.-smoothstep(uSec.y-uFadeOut,uSec.y,px.y));
  if(s<=0.){gl_FragColor=vec4(0.);return;}
  vec2 uv=px/460.+vec2(uSeed,0.);
  float t=uTime+uSeed*9.;
  float c=clamp(caustic(uv,t),0.,1.)*.8+clamp(caustic(uv*1.9+vec2(.37,.11),t*1.3),0.,1.)*.25;
  float a=clamp(c,0.,1.)*s*uAlpha;
  gl_FragColor=vec4(vec3(.85,.93,1.)*a,a);
}`
  const STEPS = [.5, .38, .28]
  const t0 = performance.now()

  const water = (section, { fadeIn, fadeOut, seed, alpha }) => {
    const cv = document.createElement('canvas')
    cv.className = 'water'
    cv.setAttribute('aria-hidden', 'true')
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
    if (!gl) return
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    const pr = gl.createProgram()
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return
    section.prepend(cv)
    gl.useProgram(pr)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const U = {}; for (const n of ['uRes', 'uSec', 'uScale', 'uTime', 'uFadeIn', 'uFadeOut', 'uSeed', 'uAlpha']) U[n] = gl.getUniformLocation(pr, n)
    gl.uniform1f(U.uFadeIn, fadeIn); gl.uniform1f(U.uSeed, seed); gl.uniform1f(U.uAlpha, alpha)

    // resolution: a share of a CSS pixel, lowered when frames run slow
    let step = matchMedia('(max-width:760px)').matches ? 1 : 0, scale = 0, cw = 0, sticky = false
    const size = () => {
      cw = cv.clientWidth
      const s = STEPS[step], w = Math.max(1, Math.round(cw * s)), h = Math.max(1, Math.round(cv.clientHeight * s))
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h) }
      scale = w / Math.max(1, cw)
      sticky = getComputedStyle(cv).position === 'sticky'
      gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uScale, scale)
      gl.uniform1f(U.uFadeOut, typeof fadeOut === 'function' ? fadeOut(section.offsetHeight) : fadeOut)
    }

    let raf = 0, on = false, slow = 0, lastT = 0
    const draw = now => {
      // a sticky canvas moves inside its section, so the fades follow the section's edges; an absolute canvas
      // covers the section, so its edges are the canvas's own (no layout read needed)
      if (sticky) { const c = cv.getBoundingClientRect(), r = section.getBoundingClientRect(); gl.uniform2f(U.uSec, r.top - c.top, r.bottom - c.top) }
      else gl.uniform2f(U.uSec, 0, cv.clientHeight)
      gl.uniform1f(U.uTime, RM ? 7 : (now - t0) / 1000 * .32)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = now => {
      raf = 0
      if (!on || document.hidden) { lastT = 0; return }
      draw(now)
      if (lastT) {
        // frame governor: a run of slow frames drops the resolution one step
        slow = now - lastT > 24 ? slow + 1 : Math.max(0, slow - 1)
        if (slow > 40 && step < STEPS.length - 1) { step++; slow = 0; size() }
      }
      lastT = now
      if (!RM) raf = requestAnimationFrame(loop)
    }
    const kick = () => { if (on && !raf && !document.hidden) raf = requestAnimationFrame(loop) }

    size()
    new ResizeObserver(() => { size(); kick() }).observe(cv)
    new IntersectionObserver(([e]) => { on = e.isIntersecting; cv.classList.toggle('on', on); kick() }).observe(section)
    document.addEventListener('visibilitychange', kick)
    // reduced motion: still ripples, but a sticky canvas's fades follow the scroll
    if (RM && sticky) addEventListener('scroll', kick, { passive: true })
  }

  const band = document.querySelector('main > .band'), deep = document.getElementById('how')
  // the band turns from blue to pale ice in its lower half, where pale ripples would not show: they fade out over it
  if (band) water(band, { fadeIn: 160, fadeOut: h => h * .55, seed: 0, alpha: .2 })
  if (deep) water(deep, { fadeIn: 280, fadeOut: 280, seed: .53, alpha: .16 })
})()
