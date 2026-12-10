import { SITE, crumbsHtml, img, I, BRANCHES } from '../../tools/lib.mjs'
import { ORG, ORG_REF } from '../org.mjs'

// from dpymi.com.ph/dpy-mercantile, /gratek-smart-water-corp and /awards; registration numbers left out on purpose
const TIME = [
  ['2001', 'DPY Mercantile begins', 'Mr. Danilo P. Yap Jr. sets up DPY Mercantile in August 2001 to supply quality water heaters for homes, businesses and industry.'],
  ['2011', 'DPY Mercantile, Inc.', 'On May 27, 2011 the business becomes a corporation, to grow into a leading supplier of water heaters, heat exchangers and after-sales service.'],
  ['2017', 'Gratek Smart Water Corp.', 'Gratek is established to serve homeowners, condo developers and resorts with water heaters and hassle-free service.'],
  ['2021', 'Golden Globe awardee', 'DPY is named an awardee of the Golden Globe Annual Awards for Business Excellence.'],
  ['Today', 'Three branches, twelve brands', 'Sales and service from Manila, Cebu and Davao, with partners from Germany, Australia and beyond.'],
]
const VALUES = [['P', 'Professionalism', 'We do the job right, on time, and stand behind it.'], ['R', 'Respect', 'For our customers, our partners and each other.'], ['I', 'Integrity', 'Honest advice, even when the right heater is the cheaper one.'], ['Z', 'Zeal', 'We care about getting hot water right, every time.'], ['E', 'Excellence', 'World-class products, installed to a high standard.']]

export default {
  path: 'about', nav: 'about',
  title: 'About DPY Mercantile & Gratek Smart Water',
  // the company in full on the page about it: founded August 2001 by Mr. Danilo P. Yap Jr. (the timeline below)
  ld: [{ '@type': 'AboutPage', url: SITE + 'about', name: 'About DPY Mercantile & Gratek Smart Water', about: ORG_REF }, { ...ORG, foundingDate: '2001-08', founder: { '@type': 'Person', name: 'Danilo P. Yap Jr.' } }],
  desc: 'Since 2001, DPY Mercantile Inc. and Gratek Smart Water Corp. have supplied, installed and serviced water heaters for homes, hotels and hospitals across the Philippines.',
  crumbs: [['About']],
  css: `
/* the team, wider than the text and unmasked once as the page opens */
.ab-photo{position:relative;margin:56px calc((min(100vw - 32px,1280px) - 100%) / -2) 0;border-radius:32px;overflow:hidden;aspect-ratio:1920/700;box-shadow:0 50px 90px -50px rgba(1,30,70,.55)}
.ab-photo img{width:100%;height:100%;object-fit:cover;object-position:50% 40%}
.ab-photo figcaption{position:absolute;left:20px;bottom:18px;padding:7px 14px;border-radius:999px;background:rgba(255,255,255,.94);font-size:12.5px;font-weight:600}
.js .ab-photo{animation:ab-open 1.4s var(--ease) both .15s}
.js .ab-photo img{animation:ab-settle 1.8s var(--ease) both .15s}
@keyframes ab-open{from{clip-path:inset(9% 7% round 32px)}to{clip-path:inset(0 round 32px)}}
@keyframes ab-settle{from{transform:scale(1.08)}}
/* who we are: one statement in large type, the detail beneath it */
.story-lead{max-width:24ch;margin:0 0 56px;font-size:clamp(28px,3.4vw,46px);font-weight:300;line-height:1.16;letter-spacing:-.03em;color:var(--ink)}
.story-lead b{font-weight:600}
.intro{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(24px,4vw,56px);padding-top:28px;border-top:1px solid rgba(1,30,70,.1)}
.intro p{margin:0;font-size:16.5px;line-height:1.7;color:var(--ink2)}
.intro .legit{grid-column:1/-1;margin-top:8px}
/* timeline: the company's story as water warming up. The rail fills from cold to hot and each year lights in its
   own temperature as the section comes into view (once); without script or with reduced motion it is simply lit */
.tl{--rail:linear-gradient(90deg,var(--sky),#FF8A3D 62%,var(--red2));position:relative;list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:20px}
.tl::before,.tl::after{content:"";position:absolute;left:0;right:0;top:9px;height:2px;border-radius:2px}
.tl::before{background:rgba(1,30,70,.1)}
.tl::after{background:var(--rail);transform-origin:0 50%}
.tl li{--c:var(--blue);position:relative;padding-top:40px}
.tl li:nth-child(2){--c:#2E7FD6}.tl li:nth-child(3){--c:#F07A2C}.tl li:nth-child(4){--c:#E3262B}.tl li:nth-child(5){--c:var(--red)}
.tl li::before{content:"";position:absolute;z-index:1;left:0;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 3px var(--c),0 0 0 6px color-mix(in oklab,var(--c) 18%,transparent)}
.tl em{display:block;font-style:normal;font-size:clamp(44px,4.6vw,68px);font-weight:200;line-height:1;letter-spacing:-.05em;color:var(--c)}
.tl b{display:block;margin:14px 0 6px;font-size:16px;font-weight:600;color:var(--ink)}
.tl p{margin:0;font-size:14.5px;line-height:1.6;color:var(--mute)}
.js .tl::after{transform:scaleX(0);transition:transform 2.2s cubic-bezier(.65,0,.35,1)}
.js .tl li::before{box-shadow:inset 0 0 0 3px #C9D3DE,0 0 0 6px transparent;transition:box-shadow .6s var(--ease) var(--d)}
.js .tl em{color:#C9D3DE;transition:color .9s var(--ease) var(--d)}
.js .tl li > :not(em){opacity:.0;transform:translateY(10px);transition:opacity .7s var(--ease) var(--d),transform .9s var(--ease) var(--d)}
.js .tl.lit::after{transform:none}
.js .tl.lit li::before{box-shadow:inset 0 0 0 3px var(--c),0 0 0 6px color-mix(in oklab,var(--c) 18%,transparent)}
.js .tl.lit em{color:var(--c)}
.js .tl.lit li > :not(em){opacity:1;transform:none}
.tl li:nth-child(1){--d:.1s}.tl li:nth-child(2){--d:.5s}.tl li:nth-child(3){--d:.9s}.tl li:nth-child(4){--d:1.3s}.tl li:nth-child(5){--d:1.7s}
/* two companies, each led by a real photo */
.duo{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.co{display:flex;flex-direction:column;gap:12px;padding:0 30px 30px;border-radius:28px;background:#fff;box-shadow:var(--card);overflow:hidden}
.co-pic{position:relative;margin:0 -30px 10px;aspect-ratio:16/8;overflow:hidden;background:#EAF2FA}
.co-pic img{width:100%;height:100%;object-fit:cover;transition:transform 1.2s var(--ease)}
.co:hover .co-pic img{transform:scale(1.04)}
.co-pic figcaption{position:absolute;left:16px;bottom:14px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.94);font-size:12px;font-weight:600}
.co img.lg{height:48px;width:auto;align-self:flex-start}
.co .k{font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--blue)}
.co.g .k{color:var(--red)}
.co h3{margin:0;font-size:24px;font-weight:600;letter-spacing:-.03em}
.co p{margin:0;font-size:14.5px;line-height:1.6;color:var(--ink2)}
.co ul{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.co li{font-size:12px;font-weight:600;padding:5px 11px;border-radius:999px;background:#F4F7FA}
.co .link{margin-top:auto;align-self:flex-start}
/* mission & values: set in type, no boxes. Each company a column, divided by one hairline; its vision as a large light
   statement, its mission as a paragraph (the client's own sentence). The values spell PRIZE across one row. */
.tagline-big{margin:-22px 0 56px;max-width:30ch;font-size:clamp(24px,2.6vw,34px);font-weight:300;line-height:1.25;letter-spacing:-.025em;color:#9DB0C6}
.tagline-big b{font-weight:500;color:#fff}
.mv{display:grid;grid-template-columns:1fr 1fr;margin-bottom:88px;border-top:1px solid rgba(255,255,255,.12)}
.mv article{display:flex;flex-direction:column;gap:28px;padding:36px 48px 8px 0}
.mv article + article{padding:36px 0 8px 48px;border-left:1px solid rgba(255,255,255,.12)}
.mv .co-name{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin:0;padding-bottom:22px;border-bottom:2px solid #5FA8EC}
.mv article.g .co-name{border-bottom-color:#E3473B}
.mv .co-name img{height:46px;width:auto}
.mv .co-name .knock{filter:brightness(0) invert(1)} /* the Gratek logo is red and black: white on the navy */
.mv .co-name small{font-size:14px;color:#8FA6C0;padding-bottom:4px}
.mv h3{margin:0 0 10px;font-size:14px;font-weight:500;color:#8FA6C0}
.mv .vis p{margin:0;font-size:clamp(21px,1.75vw,26px);font-weight:300;line-height:1.42;letter-spacing:-.015em;color:#fff}
.mv .mis p{margin:0;max-width:60ch;font-size:15.5px;line-height:1.72;color:#B4C3D4}
/* the values spell PRIZE across the page, cold to hot like the timeline above: one word, five meanings */
.prize{display:grid;grid-template-columns:repeat(5,1fr);gap:0 24px}
.prize div{--c:#5FA8EC}
.prize div:nth-child(2){--c:#9DBBE0}.prize div:nth-child(3){--c:#F4B27A}.prize div:nth-child(4){--c:#F07A3C}.prize div:nth-child(5){--c:#E3262B}
.prize em{display:block;font-style:normal;font-size:clamp(96px,13vw,200px);font-weight:200;line-height:.8;letter-spacing:-.05em;color:var(--c);padding-bottom:18px;border-bottom:2px solid var(--c)}
.prize b{display:block;margin:18px 0 6px;font-size:16px;font-weight:600}
.prize span{font-size:14px;color:#9DB0C6;line-height:1.55}
/* the close. The award as a rating plate, the metal nameplate every water heater carries: brushed steel, four rivets,
   engraved type. Careers over the team photo: real people. */
.close{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:stretch}
.plate{position:relative;display:flex;flex-direction:column;justify-content:center;gap:6px;padding:44px 48px;border-radius:14px;color:#2E3742;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.18) 0 1px,rgba(0,0,0,.02) 1px 3px),linear-gradient(160deg,#EEF1F4 0%,#CDD4DB 38%,#F3F5F7 55%,#C3CBD3 100%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -1px 0 rgba(0,0,0,.18),inset 0 0 0 1px rgba(0,0,0,.08),0 30px 60px -36px rgba(1,30,70,.55)}
.plate::before{content:"";position:absolute;inset:12px;border-radius:8px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14),inset 0 1px 0 1px rgba(255,255,255,.5);pointer-events:none}
.plate i{position:absolute;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFFFFF,#AEB7C0 55%,#7D8791);box-shadow:0 1px 1px rgba(0,0,0,.3)}
.plate i:nth-of-type(1){left:22px;top:22px}.plate i:nth-of-type(2){right:22px;top:22px}.plate i:nth-of-type(3){left:22px;bottom:22px}.plate i:nth-of-type(4){right:22px;bottom:22px}
.plate small{font-size:12.5px;font-weight:700;color:#5A6573;text-shadow:0 1px 0 rgba(255,255,255,.7)}
.plate b{display:block;max-width:22ch;font-size:clamp(20px,1.8vw,25px);font-weight:600;line-height:1.25;letter-spacing:-.01em;color:#232B35;text-shadow:0 1px 0 rgba(255,255,255,.7)}
.plate .yr{margin:10px 0 0;font-size:clamp(54px,5vw,76px);font-weight:200;line-height:1;letter-spacing:-.04em;background:linear-gradient(180deg,#D9A33A,#8C5D0E);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 1px 0 rgba(255,255,255,.6))}
.plate p{margin:8px 0 0;max-width:46ch;font-size:13.5px;line-height:1.55;color:#4A5562}
.join{position:relative;isolation:isolate;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;gap:16px;min-height:360px;padding:36px 40px;border-radius:28px;color:#fff;background:#0A1830;box-shadow:0 30px 60px -36px rgba(1,30,70,.6)}
.join > img{position:absolute;inset:0;z-index:-2;width:100%;height:100%;object-fit:cover;object-position:70% 40%;transition:transform 1.4s var(--ease)}
.join:hover > img{transform:scale(1.04)}
.join::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,rgba(10,24,48,.94) 0%,rgba(10,24,48,.7) 42%,rgba(10,24,48,.1) 80%)}
.join b{display:block;font-size:clamp(26px,2.4vw,34px);font-weight:500;letter-spacing:-.025em}
.join p{margin:8px 0 0;max-width:42ch;font-size:15px;line-height:1.55;color:#CFE0F2}
.join .btn{background:#fff;color:var(--ink)}.join .btn:hover{background:#EAF2FA}
.legit{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.legit span{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px var(--line);font-size:13px;font-weight:600}
.legit svg{width:14px;height:14px;color:#1E9E55}
@media (max-width:980px){.mv article,.mv article + article{padding:32px 0 8px;border-left:0}.mv article + article{border-top:1px solid rgba(255,255,255,.12);margin-top:24px}.prize div:nth-child(odd){padding-left:0;border-left:0}.prize div:nth-child(even){padding-left:22px}}
@media (max-width:980px){.intro,.duo,.mv,.close{grid-template-columns:1fr}.intro{gap:16px}.tl{--rail:linear-gradient(180deg,var(--sky),#FF8A3D 62%,var(--red2));grid-template-columns:1fr;gap:0}.tl::before,.tl::after{left:7px;right:auto;top:8px;bottom:28px;width:2px;height:auto}.tl::after{transform-origin:50% 0}.js .tl::after{transform:scaleY(0)}.js .tl.lit::after{transform:none}.tl li{padding:0 0 34px 44px}.tl li::before{top:8px}.tl em{font-size:44px}.prize{grid-template-columns:1fr 1fr;row-gap:8px}.award{grid-template-columns:auto 1fr}.award .btn{grid-column:1/-1;justify-self:start}}
@media (prefers-reduced-motion:reduce){.js .ab-photo,.js .ab-photo img{animation:none}.js .tl::after,.js .tl li::before,.js .tl em,.js .tl li > :not(em){transition:none}}
@media (max-width:640px){.ab-photo{aspect-ratio:4/3;border-radius:24px}.join{grid-template-columns:1fr}.co{padding:24px}.prize div:last-child{grid-column:1/-1}}
`,
  body: R => `
<section class="phead">
  <span class="glow warm"></span>
  <div class="wrap">
    ${crumbsHtml(R, [['About']])}
    <div class="ph-grid">
      <div><span class="kick">About us</span><h1 class="thin h1">25 Years of<br>Hot Water Done Right</h1><p class="lede">DPY Mercantile Inc. and its home company, Gratek Smart Water Corp., supply, install and service water heaters for homes, hotels and hospitals across the Philippines.</p></div>
      <ul class="ph-stats"><li><b>2001</b><small>Founded</small></li><li><b>3</b><small>Branches</small></li><li><b>12</b><small>Brands</small></li></ul>
    </div>
    <figure class="ab-photo">${img(R, 'assets/img/dpy/team.webp', 'The DPY Mercantile team', ' fetchpriority="high"', '(max-width:1280px) 100vw, 1280px')}<figcaption>The DPY team</figcaption></figure>
  </div>
</section>

<section class="sec" aria-label="Who we are">
  <div class="wrap">
    <p class="story-lead" data-r>Since 2001, <b>one team</b> has supplied, installed and serviced the hot water of Filipino homes, hotels and hospitals.</p>
    <div class="intro" data-r>
      <p>DPY Mercantile was set up in 2001 by Mr. Danilo P. Yap Jr. with one aim: to supply the most complete range of quality water heaters for homes, businesses and industry in the Philippines.</p>
      <p>Partnerships with manufacturers from Germany, Australia and beyond give us the technology and the technical support to solve real engineering problems, and to recommend the most cost-effective system for each client.</p>
      <p>What sets us apart is what happens after the sale. Our own technicians install every system, and our after-sales team keeps it running, from a single condo shower to a hospital's round-the-clock supply.</p>
      <div class="legit"><span>${I.ck}Registered with DTI and SEC</span><span>${I.ck}Incorporated 2011</span><span>${I.ck}Golden Globe awardee 2021</span></div>
    </div>
  </div>
</section>

<section class="sec soft" aria-labelledby="tlT">
  <div class="wrap">
    <div class="sec-head"><div><span class="kick">Our story</span><h2 class="thin h2" id="tlT">From One Business<br>to Two Companies</h2></div></div>
    <ol class="tl">${TIME.map(([y, t, d]) => `<li><em>${y}</em><b>${t}</b><p>${d}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="sec" id="gratek" aria-labelledby="duoT">
  <div class="wrap">
    <div class="sec-head"><div><span class="kick">Two companies, one team</span><h2 class="thin h2" id="duoT">DPY for Buildings,<br>Gratek for Homes</h2></div><p class="lede">Whichever you call, you get the same engineers, the same brands and the same after-sales service.</p></div>
    <div class="duo">
      <article class="co" data-r><figure class="co-pic">${img(R, 'assets/img/dpy/haase-install.webp', 'DPY technicians installing HAASE energy storage tanks', ' loading="lazy"', '(max-width:980px) 100vw, 554px')}<figcaption>Our team installing HAASE storage tanks</figcaption></figure><img class="lg" src="${R}assets/brand/dpy-logo.svg" alt="DPY Mercantile Inc." width="150" height="48" loading="lazy"><span class="k">Projects &amp; commercial</span><h3>DPY Mercantile Inc.</h3><p>Hot water systems for hotels, hospitals, condo towers and industry: heat pumps, storage and heat exchange tanks, pumps and pipes, designed and installed as one system.</p><ul><li>Deron</li><li>HAASE</li><li>Enermax</li><li>Champion</li><li>Wilo</li><li>Grundfos</li></ul><a class="link" href="${R}business">Hot water for buildings ${I.arr}</a></article>
      <article class="co g" data-r><figure class="co-pic">${img(R, 'assets/img/shower.webp', 'A home bathroom with a hot shower', ' loading="lazy"', '(max-width:980px) 100vw, 554px')}</figure>${img(R, 'assets/brand/gratek-logo.png', 'Gratek Smart Water Corp.', ' class="lg" loading="lazy"')}<span class="k">Homes &amp; retail</span><h3>Gratek Smart Water Corp.</h3><p>"Your one-stop hub for hot water at home." Instant, storage and solar water heaters for homeowners, condo developers and resorts, with free consultation, on-site inspection, repairs and preventive maintenance.</p><ul><li>Rheem</li><li>Everhot</li><li>Aquapower</li><li>5 Star</li><li>Aquaplast</li><li>Katen</li></ul><a class="link" href="${R}water-heaters?for=home">Water heaters for homes ${I.arr}</a></article>
    </div>
  </div>
</section>

<section class="sec dark" aria-labelledby="mvT">
  <div class="wrap">
    <div class="sec-head"><div><span class="kick">What drives us</span><h2 class="thin h2" id="mvT">Mission, Vision<br>&amp; Values</h2></div></div>
    <p class="tagline-big" data-r><b>Your Reliable Water Solutions Partner.</b> DPY for buildings, Gratek for homes, one team behind both.</p>
    <div class="mv">
      <article data-r><p class="co-name"><img src="${R}assets/brand/dpy-logo-white.svg" alt="DPY Mercantile Inc." width="144" height="46" loading="lazy"><small>Commercial and industrial</small></p>
        <div class="vis"><h3>Vision</h3><p>To be one of the most trusted and sought-after providers of innovative commercial and industrial water heating system solutions and technical services in the Philippines.</p></div>
        <div class="mis"><h3>Mission</h3><p>DPY Mercantile Inc. provides world-class commercial and industrial water heating products, system solutions, and technical services to project-based clients by building strong partnerships with globally established suppliers, addressing the growing demand for reliable, energy-efficient, and sustainable water heating solutions, and developing a unified, professional, and service-oriented team that delivers technical expertise, project coordination, quality installation, warranty support, and dependable after-sales service.</p></div></article>
      <article class="g" data-r><p class="co-name">${img(R, 'assets/brand/gratek-logo.png', 'Gratek Smart Water Corp.', ' class="knock" loading="lazy"')}<small>Homes and retail</small></p>
        <div class="vis"><h3>Vision</h3><p>To be one of the most trusted and sought-after providers of reliable, accessible, and innovative domestic water heating solutions and services in the Philippines.</p></div>
        <div class="mis"><h3>Mission</h3><p>Gratek Smart Water Corp. provides world-class domestic water heating products and services to residential, retail, and online customers by building strong partnerships with globally established suppliers and market channels, addressing the growing demand for safe, affordable, and energy-efficient domestic water heating solutions, and developing a unified, professional, and service-oriented team that delivers customer education, product support, proper installation guidance, warranty support, and dependable after-sales service.</p></div></article>
    </div>
    <div class="prize">${VALUES.map(([l, t, d]) => `<div data-r><em>${l}</em><b>${t}</b><span>${d}</span></div>`).join('')}</div>
  </div>
</section>

<section class="sec" aria-label="Award and careers">
  <div class="wrap close">
    <div class="plate" id="awards" data-r><i></i><i></i><i></i><i></i><small>Awardee</small><b>Golden Globe Annual Awards for Business Excellence</b><em class="yr">2021</em><p>A joint undertaking of the National Data Research Examiner and Marketing Services Inc., SINAG News Magazine and SINAG Foundation.</p></div>
    <a class="join" href="${R}careers" data-r>${img(R, 'assets/img/dpy/team.webp', '', ' loading="lazy"', '(max-width:980px) 100vw, 560px')}<div><b>Grow with us</b><p>We see our people as our most valuable asset. We train you, give you room to grow, and we're hiring in Manila and Cebu.</p></div><span class="btn">See open roles ${I.arr}</span></a>
  </div>
</section>`,
  // the timeline lights up once, when its top reaches the upper two thirds of the screen (by position, not by how much
  // of it shows: on phones it is taller than the screen); reduced motion shows it lit at once (CSS: "timeline")
  js: `
const tl = $('.tl')
if (tl) { if (RM) tl.classList.add('lit'); else new IntersectionObserver(([e], o) => { if (e.isIntersecting) { tl.classList.add('lit'); o.disconnect() } }, { rootMargin: '0px 0px -35% 0px' }).observe(tl) }
`,
}
