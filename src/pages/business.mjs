import { CLIENTS, PRODUCTS, SITE, crumbsHtml, dims, img, I } from '../../tools/lib.mjs'

const SECTORS = [
  { k: 'hotels', t: 'Hotels & Resorts', img: 'hotel', need: 'Every guest showers in the same two morning hours, and the pool, kitchen and laundry need hot water too.', we: 'Central heat pump plants with large storage tanks and circulation pumps, sized for full occupancy, so the last guest gets the same hot shower as the first.', parts: [['Deron air to water heat pumps', 'deron-air-to-water-heat-pump'], ['HAASE energy storage tanks', 'haase-energy-storage-tank'], ['Wilo circulation pumps', 'wilo-pumps'], ['Pool heat pumps', 'deron-swimming-pool-heat-pump']], cl: 'Hotels & Resorts' },
  { k: 'hospitals', t: 'Hospitals & Clinics', img: 'plant', need: 'Wards, operating rooms, kitchens and laundries need hot water around the clock, at safe and steady temperatures.', we: 'Heat pumps backed up by electric heaters, hygienic storage tanks that keep bacteria out, and mixing valves, so supply never stops and never scalds.', parts: [['Heat pumps', 'deron-air-to-water-heat-pump'], ['Rotex Sanicube hygienic tanks', 'rotex-sanicube'], ['Champion storage tanks', 'champion-storage-tank'], ['Maintenance plans', '../service']], cl: 'Hospitals & Schools' },
  { k: 'towers', t: 'Condos & Residential Towers', img: 'condo', need: 'Developers need units that fit small bathrooms, work on every floor\'s water pressure and are easy for owners to look after.', we: 'Instant or storage heaters for each unit, chosen for the floor plan and pressure, or one central system for the whole tower.', parts: [['Aquapower instant heaters', 'aquapower-a35m-a55'], ['Gratek Aquarius with pump', 'gratek-aquarius-aqa-30e'], ['Rheem storage heaters', 'rheem'], ['PPR pipes & fittings', 'aquaplast-ppr-pipes']], cl: 'Residences & Offices' },
  { k: 'commercial', t: 'Restaurants, Gyms & Offices', img: 'shower', need: 'Kitchens need hot water for cleaning at peak hours. Gyms need dozens of showers running at once after classes.', we: 'Systems sized to your busiest hour: storage heaters or heat pumps with tanks, plus exhaust fans for kitchens and changing rooms.', parts: [['Everhot storage heaters', 'everhot'], ['5 Star integral heat pumps', '5-star-integral-heat-pump'], ['Aquapower Q9M instant heaters', 'aquapower-q6m-q9m'], ['Katen exhaust fans', 'katen-exhaust-fans']], cl: 'Food & Fitness' },
]
const STEPS = [
  ['Site survey', 'Free. Our sales engineers visit, look at the plant room, the roof and the pipes, and ask how the building is used.'],
  ['System design', 'We size the heaters, tanks and pumps for your peak hour, and plan where everything goes.'],
  ['Written proposal', 'An itemized quotation: units, pipes, pumps, installation and commissioning.'],
  ['Supply & installation', 'Genuine units from 12 brands, installed by our own technicians, then tested and commissioned with your engineers.'],
  ['Maintenance', 'Preventive maintenance and repairs from our own branches, for as long as the system runs.'],
]
// [logo file or '' for the name in type, brand as the products are labelled]
const BRANDS = [['deron.jpg', 'Deron'], ['haase.webp', 'HAASE'], ['enermax.webp', 'Enermax'], ['champion.jpg', 'Champion'], ['wilo.webp', 'Wilo'], ['5star.jpg', '5 Star'], ['aquapower.jpg', 'Aquapower'], ['rheem.webp', 'Rheem'], ['', 'Everhot'], ['', 'Rotex'], ['grundfos.webp', 'Grundfos'], ['my-pv.webp', 'my-PV']]
// a brand with one product links to it. The Laravel site sends a brand with several to its search page; the prototype
// has no search, and its range page cannot filter by brand, so those stay names here
const brandLink = (R, brand) => {
  const mine = PRODUCTS.filter(p => p.brand === brand)
  return mine.length === 1 ? `${R}products/${mine[0].slug}` : ''
}
// the buyers' first questions, answered only with what the rest of the site already states; shown on the page and
// given to search engines as FAQPage data (the two must match)
const FAQ = [
  ['Is the site survey really free?', 'Yes. Our sales engineers visit, look at the plant room, the roof and the pipes, and ask how the building is used. You then get a written, itemized proposal: units, pipes, pumps, installation and commissioning.'],
  ['Do you work with our engineers and contractors?', 'Yes. We size the heaters, tanks and pumps with your engineers and contractors for the busiest hour of the day, and test and commission the system with them before handover.'],
  ['How much can a heat pump save?', 'A heat pump uses roughly a quarter to a third of the power of an electric heater for the same hot water. What that means for your building depends on how much hot water it uses, so we work it out in the free site survey and proposal.'],
  ['Who looks after the system after handover?', 'We do. Our own technicians handle preventive maintenance, repairs and spare parts from our branches in Manila, Cebu and Davao, with yearly maintenance plans.'],
  ['Which brands do you install?', `Genuine units from ${BRANDS.length} brands: ${BRANDS.map(b => b[1]).slice(0, -1).join(', ')} and ${BRANDS.at(-1)[1]}. We keep spare parts for them in stock.`],
]
// the sample reviews, as on the homepage, until DPY sends real ones
// sample quotes, kept for when DPY sends real ones (the reviews section is left out until then, as on the website)
const REVIEWS = [
  ['R', 'Ramon S.', 'Engineering Manager · Resort, Boracay', 'We switched our guest rooms to heat pumps with DPY. Hot water has never run out at full occupancy, and our power bill dropped noticeably.'],
  ['M', 'Maricel D.', 'Facilities Head · Hospital, Iloilo', "For a hospital, hot water can't stop. DPY designed the backup system, installed it on schedule, and their maintenance team checks it every quarter."],
  ['J', 'Jun P.', 'Unit owner · Condo, Pasig', 'They visited our condo, recommended an instant heater that fit the small bathroom, and installed it the same week. Very professional.'],
]

export default {
  path: 'business', nav: 'business', cta: 'project',
  title: 'Hot Water Systems for Hotels, Hospitals & Buildings',
  desc: 'Central hot water systems designed, installed and maintained by DPY Mercantile: heat pumps, storage tanks and pumps for hotels, hospitals, condos and commercial buildings.',
  crumbs: [['For Business']],
  ogImage: 'assets/img/og-business.jpg',
  ld: [
    { '@type': 'Service', name: 'Central hot water systems for buildings', serviceType: 'Hot water system design, supply, installation and maintenance', url: SITE + 'business', provider: { '@type': 'Organization', name: 'DPY Mercantile Inc.', url: SITE }, areaServed: { '@type': 'Country', name: 'Philippines' } },
    { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ],
  css: `
.bh{position:relative;isolation:isolate;overflow:clip;padding:160px 0 70px;color:#fff;background:var(--night)}
.bh > picture img{position:absolute;inset:0;z-index:-2;width:100%;height:100%;object-fit:cover;object-position:50% 40%}
.bh::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,#0A1830 0,rgba(10,24,48,.94) 8%,rgba(10,24,48,.72) 18%,rgba(10,24,48,.38) 30%,rgba(10,24,48,.12) 40%,rgba(10,24,48,0) 48%),linear-gradient(90deg,rgba(6,16,31,.92) 0%,rgba(6,16,31,.7) 45%,rgba(6,16,31,.25) 100%)} /* the bottom melts into the navy section below */
/* one column: the text runs across the whole photo, so the photo is dimmed evenly instead of only on the left */
@media (max-width:980px){.bh::after{background:linear-gradient(180deg,rgba(10,24,48,.78),rgba(10,24,48,.8) 50%,rgba(10,24,48,.9) 80%,#0A1830)}}
.bh .crumbs{color:#9DB0C6}.bh .crumbs [aria-current]{color:#fff}.bh .crumbs li+li::before{color:#5E7896}
.bh .kick{color:#7CC0FF}
.bh .lede{color:#CFE0F2;margin-top:18px;font-size:16px;max-width:540px}
.bh .btn.line{color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.6)}.bh .btn.line:hover{background:#fff;color:var(--ink)}
.bh .ph-stats{justify-content:flex-start;margin-top:56px;padding-top:26px;border-top:1px solid rgba(255,255,255,.14)}
.bh .ph-stats small{color:#9DB0C6}
/* the system schematic */
.sch{position:relative;border-radius:30px;padding:26px;background:linear-gradient(180deg,#0B1D38,#0A1830);box-shadow:0 40px 80px -50px rgba(1,20,50,.8);color:#fff}
.sch svg{width:100%;height:auto;overflow:visible}
.sch-x{overflow-x:auto;scrollbar-width:none}.sch-x::-webkit-scrollbar{display:none}
.sch .swipe{display:none;margin:8px 0 0;font-size:12.5px;color:#8FA6C0}
.sch .pipe{fill:none;stroke-width:6;stroke-linecap:round;stroke-linejoin:round}
.sch .hot{stroke:#E3473B}.sch .cold{stroke:#4C9BE8}.sch .warm{stroke:#F08A4B}
.sch .flow{fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-dasharray:2 16;opacity:.75;animation:flow 1.6s linear infinite}
.sch .flow.slow{animation-duration:2.4s}
@keyframes flow{to{stroke-dashoffset:-36}}
.sch .box{fill:#132B4E;stroke:rgba(255,255,255,.18);stroke-width:1.5}
.sch .lbl{font:600 17px var(--font);fill:#fff}
.sch .sub{font:500 14px var(--font);fill:#8FA6C0}
.sch a:hover .box,.sch a:focus-visible .box{fill:#1B3A66;stroke:#7CC0FF}
.sch a{outline:none}
.sch .fin{stroke:rgba(255,255,255,.22);stroke-width:1.5}
.sch .sun{fill:#FFC24D}
.sch .tap{fill:#7CC0FF}
.sch .hotfill{fill:url(#tankFill)}
.leg{display:flex;flex-wrap:wrap;gap:16px;margin-top:16px;font-size:12.5px;color:#9DB0C6}
.leg span{display:inline-flex;align-items:center;gap:8px}
.leg i{width:22px;height:5px;border-radius:4px}
.sch-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:22px}
.sch-steps div{padding:16px;border-radius:18px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.sch-steps b{display:block;font-size:14.5px;font-weight:600;margin-bottom:4px}
.sch-steps p{margin:0;font-size:14px;line-height:1.5;color:#9DB0C6}
.sch-steps em{font-style:normal;font-size:11px;font-weight:700;letter-spacing:.12em;color:#7CC0FF}
/* the system section: dark like the hero above it; the diagram stays in view while the parts scroll past */
.sys{background:#0A1830;color:#fff;padding:96px 0 40px}
.sys .sec-head .lede{color:#9DB0C6}
.sys .kick{color:#7CC0FF}
.sys-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:56px;align-items:start}
.sys-vis{position:sticky;top:calc(50vh - 230px);z-index:2}
.sys-steps{list-style:none;margin:0;padding:0}
.sys-steps li{min-height:56vh;display:flex;flex-direction:column;justify-content:center;gap:10px;opacity:.7;transition:opacity .5s var(--ease)}
.sys-steps li:first-child{min-height:44vh;justify-content:flex-start;padding-top:40px}
.sys-steps li.on{opacity:1}
.sys-steps em{font-style:normal;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#7CC0FF}
.sys-steps h3{margin:0;font-size:clamp(20px,1.9vw,26px);font-weight:500;letter-spacing:-.02em;line-height:1.2}
.sys-steps p{margin:0;max-width:440px;font-size:15.5px;line-height:1.6;color:#B4C3D4}
.sys-steps .link{align-self:flex-start;color:#fff;font-size:14.5px}
/* each part with the real equipment we install: scenes fill the tile, cut-outs sit on a light panel */
.eq{position:relative;margin:0 0 8px;width:100%;max-width:440px;aspect-ratio:16/9;border-radius:20px;overflow:hidden;background:linear-gradient(160deg,#F4F8FC,#DCE7F3);box-shadow:0 30px 60px -36px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.08)}
.eq img{width:100%;height:100%;object-fit:cover;transition:transform 1.2s var(--ease)}
.eq.cut img{object-fit:contain;padding:16px 20px}
.sys-steps li.on .eq img{transform:scale(1.03)}
.eq figcaption{position:absolute;left:12px;bottom:10px;padding:5px 11px;border-radius:999px;background:rgba(10,24,48,.82);color:#fff;font-size:12px;font-weight:600}
/* which part is being read, under the diagram: four segments, filled up to the current one; each jumps to its part */
.sys-prog{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:18px}
.sys-prog a{display:grid;gap:8px;padding:2px 0 6px;font-size:12.5px;font-weight:600;color:#8FA6C0;transition:color .4s}
.sys-prog a::before{content:"";height:3px;border-radius:3px;background:rgba(255,255,255,.12);transition:background .5s var(--ease)}
.sys-prog a:hover,.sys-prog a:focus-visible{color:#fff}
.sys-prog a:focus-visible{outline:2px solid #7CC0FF;outline-offset:4px;border-radius:4px}
.sys-prog a.done::before{background:#4C9BE8}
.sys-prog a.on{color:#fff}.sys-prog a.on::before{background:linear-gradient(90deg,#4C9BE8,#E3473B)}
/* one part at a time: the rest dims and its pipes stop */
.sch [data-part]{transition:opacity .5s var(--ease)}
.sch:not([data-step="all"]) [data-part]{opacity:.42} /* the rest of the system stays readable */
.sch:not([data-step="all"]) .flow[data-part]{opacity:0}
.sch[data-step="heat"] [data-part~="heat"],.sch[data-step="store"] [data-part~="store"],.sch[data-step="move"] [data-part~="move"],.sch[data-step="return"] [data-part~="return"]{opacity:1}
.sch[data-step="heat"] .flow[data-part~="heat"],.sch[data-step="store"] .flow[data-part~="store"],.sch[data-step="move"] .flow[data-part~="move"],.sch[data-step="return"] .flow[data-part~="return"]{opacity:.75}
.sch[data-step="heat"] [data-part~="heat"] .box,.sch[data-step="store"] [data-part~="store"] .box,.sch[data-step="move"] [data-part~="move"] .box,.sch[data-step="return"] [data-part~="return"] .box{stroke:#7CC0FF;stroke-width:2.5;fill:#1B3A66}
@media (prefers-reduced-motion:reduce){.sch [data-part],.sys-steps li,.eq img,.sys-prog a,.sys-prog a::before{transition:none}}
/* sectors */
.sx{display:grid;grid-template-columns:1.05fr .95fr;gap:20px;align-items:stretch}
.sx-pic{position:relative;min-height:420px;border-radius:26px;overflow:hidden;background:#dfe8f1}
.sx-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .5s,transform 1.2s var(--ease)}
.sx-pic img:not(.on){opacity:0;transform:scale(1.04)}
.sx-txt{padding:30px;border-radius:26px;background:#fff;box-shadow:var(--card)}
.sx-txt h3{margin:0 0 14px;font-size:26px;font-weight:600;letter-spacing:-.03em}
.sx-txt .q{margin:0 0 4px;font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--red)}
.sx-txt .q.b{color:var(--blue)}
.sx-txt p{margin:0 0 18px;font-size:15px;line-height:1.6;color:var(--ink2)}
.sx-parts{list-style:none;margin:0 0 20px;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.sx-parts a{display:flex;align-items:center;justify-content:space-between;gap:8px;height:100%;padding:10px 12px;border-radius:12px;background:#F4F7FA;font-size:13px;font-weight:600;transition:background .3s}
.sx-parts a:hover{background:#E8EEF5}
.sx-parts svg{flex:none;width:13px;height:13px;color:var(--dim)}
.sx-logos{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px 16px;align-items:center;margin-top:22px;padding-top:18px;border-top:1px solid var(--line)}
.sx-logos small{grid-column:1/-1;font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}
.sx-logos img{width:100%;height:34px;object-fit:contain;filter:grayscale(1);opacity:.7}
@media (max-width:480px){.sx-logos{grid-template-columns:repeat(3,minmax(0,1fr))}.sx-logos img:nth-of-type(n+4){display:none}}
.sx-panel[hidden]{display:none}
/* process */
.proc{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:14px;counter-reset:s;position:relative}
.proc::before{content:"";position:absolute;left:24px;right:24px;top:23px;height:2px;background:linear-gradient(90deg,var(--sky),#FF8A3D 60%,var(--red2));opacity:.5}
.proc li{position:relative;counter-increment:s}
.proc li::before{content:counter(s,decimal-leading-zero);position:relative;display:grid;place-items:center;width:48px;height:48px;margin-bottom:16px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px var(--ink);font-size:13px;font-weight:700}
.proc li:first-child::before{background:var(--ink);color:#fff}
.proc b{display:block;font-size:16px;font-weight:600;letter-spacing:-.02em;margin-bottom:6px}
.proc p{margin:0;font-size:14.5px;line-height:1.55;color:var(--mute)}
/* brands */
.bwall{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(6,1fr);gap:12px}
.bwall li{min-width:0;display:grid;place-items:center;height:92px;padding:0 14px;border-radius:16px;background:#fff;box-shadow:var(--card)}
.bwall img{max-height:34px;max-width:min(110px,100%);width:auto;filter:grayscale(1);opacity:.75;transition:filter .4s,opacity .4s}
.bwall li:hover img,.bwall a:focus-visible img{filter:none;opacity:1}
.bwall span{font-size:15px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:#3A4655}
/* a brand with products on the site: the whole tile is the link */
.bwall a{display:grid;place-items:center;width:calc(100% + 28px);height:100%;margin:0 -14px;padding:0 14px;border-radius:inherit;transition:background .3s}
.bwall a:hover{background:#F4F7FA}
.bwall a:hover span{color:var(--ink)}
/* questions: the heading stays beside the answers on wide screens */
.fq-grid{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:20px 64px;align-items:start}
.fq-head{position:sticky;top:110px}
.fq-head .lede{margin-top:18px}
.fq details{border-bottom:1px solid var(--line)}
.fq details:first-child{border-top:1px solid var(--line)}
.fq summary{position:relative;display:block;padding:22px 48px 22px 0;font-size:17px;font-weight:600;letter-spacing:-.02em;line-height:1.4;cursor:pointer;list-style:none;transition:color .3s}
.fq summary::-webkit-details-marker{display:none}
.fq summary::after{content:"";position:absolute;right:8px;top:50%;width:16px;height:16px;margin-top:-8px;background:linear-gradient(var(--red),var(--red)) center/16px 2px no-repeat,linear-gradient(var(--red),var(--red)) center/2px 16px no-repeat;transition:transform .35s var(--ease)}
.fq details[open] summary::after{transform:rotate(45deg)}
.fq summary:hover{color:var(--blue)}
.fq summary:focus-visible{outline:2px solid var(--blue);outline-offset:4px;border-radius:6px}
.fq p{margin:-6px 0 22px;max-width:640px;font-size:15.5px;line-height:1.65;color:var(--ink2)}
@media (max-width:980px){.sys{padding:72px 0 24px}.sys-grid{grid-template-columns:minmax(0,1fr);gap:0}.sys-vis{top:62px;margin:0 calc(var(--g) * -1);padding:10px var(--g) 12px;background:#0A1830;box-shadow:0 18px 24px -18px #0A1830}.sys-steps li,.sys-steps li:first-child{min-height:0;justify-content:flex-start;padding:30px 0}.sys-steps li:last-child{padding-bottom:40vh}.sx{grid-template-columns:1fr}.sx-pic{min-height:280px}.proc{grid-template-columns:1fr 1fr}.proc::before{display:none}.sch-steps{grid-template-columns:1fr 1fr}.bwall{grid-template-columns:repeat(3,1fr)}}
@media (max-width:640px){.sch svg{width:680px;max-width:none}.sys-vis .leg{display:none}.bh{padding:120px 0 48px}.sch{padding:14px;border-radius:22px}.sch-steps,.proc,.sx-parts{grid-template-columns:1fr}.sx-txt{padding:22px}.bwall{gap:8px}.bwall li{height:64px;padding:0 8px}.bwall span{font-size:11.5px}}
/* phone: the five steps read as a timeline, each circle joined to the next */
@media (max-width:640px){.proc{gap:0}.proc li{min-height:48px;padding:0 0 26px 66px}.proc li::before{position:absolute;left:0;top:0;margin:0}.proc li:not(:last-child)::after{content:"";position:absolute;left:23px;top:54px;bottom:6px;width:2px;border-radius:2px;background:linear-gradient(180deg,var(--sky),#FF8A3D);opacity:.5}.proc b{padding-top:12px}}
@media (max-width:980px){.fq-grid{grid-template-columns:minmax(0,1fr)}.fq-head{position:static}}
/* Customer reviews (resources/views/site/partials/reviews.blade.php): the homepage and the For Business page */
.tm{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:40px}
.tm figure{margin:0;display:flex;flex-direction:column;gap:14px;padding:24px 24px 22px;border-radius:22px;background:#fff;box-shadow:0 1px 0 rgba(1,30,70,.05),0 18px 36px -30px rgba(1,30,70,.45)}
.tm .st{color:#F2A33A;font-size:14px;letter-spacing:2px}
.tm blockquote{margin:0;font-size:15px;line-height:1.55;color:var(--ink);letter-spacing:-.01em}
.tm figcaption{margin-top:auto;display:flex;align-items:center;gap:12px;font-size:13.5px;color:var(--mute)}
.tm figcaption b{display:block;font-size:13.5px;color:var(--ink);font-weight:600}
.tm figcaption i{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:14px;color:#fff;background:linear-gradient(135deg,var(--blue),var(--navy))}
.tm figure:nth-child(2) figcaption i{background:linear-gradient(135deg,#E3262B,#7A0F2E)}
.tm figure:nth-child(3) figcaption i{background:linear-gradient(135deg,#F2A33A,#C76A0E)}
@media (max-width:900px){.tm{grid-template-columns:1fr}}
/* the reviews are samples until DPY sends real ones (README, sample content): say so on the page */
`,
  body: R => {
    const L = s => s.startsWith('../') ? R + s.slice(3) : `${R}products/${s}`
    const logos = cat => CLIENTS[cat].slice(0, 5).map(([f, n]) => img(R, `assets/img/clients/${f}.webp`, n, ' loading="lazy"')).join('')
    return `
<section class="bh">
  <!-- art direction: phones get a tall crop of the photo, wider screens the whole photo -->
  <picture>
    <source media="(max-width:640px)" srcset="${R}assets/img/business-hero-phone.webp" width="${dims('assets/img/business-hero-phone.webp')[0]}" height="${dims('assets/img/business-hero-phone.webp')[1]}">
    ${img(R, 'assets/img/business-hero.webp', '', ` srcset="${R}assets/img/business-hero-1400.webp 1400w, ${R}assets/img/business-hero.webp 2400w" sizes="100vw" fetchpriority="high"`)}
  </picture>
  <div class="wrap">
    ${crumbsHtml(R, [['For Business']])}
    <span class="kick">For hotels, hospitals &amp; buildings</span>
    <h1 class="thin h1 on-dark">Hot Water Systems<br>Built Around Your Building</h1>
    <p class="lede">We design, supply, install and maintain central hot water systems: heat pumps, storage tanks, pumps and pipes, from one team since 2001.</p>
    <div class="ph-acts"><a class="btn red" href="${R}contact?type=project#quote">Book a free site survey ${I.arr}</a><a class="btn line" href="${R}projects">See our projects</a></div>
    <ul class="ph-stats"><li><b>25</b><small>Years in hot water</small></li><li><b>100+</b><small>Hotel &amp; hospital projects</small></li><li><b>12</b><small>Brands we install</small></li><li><b>3</b><small>Service branches</small></li></ul>
  </div>
</section>

<!-- the signature section: the diagram stays in view while its four parts are told one at a time -->
<section class="sys" aria-labelledby="scT">
  <div class="wrap">
    <div class="sec-head"><div><span class="kick">How a central system works</span><h2 class="thin h2 on-dark" id="scT">One System,<br>Four Parts</h2></div><p class="lede">A typical central hot water system for a hotel or hospital. Scroll through it part by part, or tap a part to see the equipment we use.</p></div>
    <div class="sys-grid">
      <div class="sys-vis">
        <div class="sch" data-loop data-step="all">
          <div class="sch-x" data-x><svg viewBox="0 0 1000 440" role="img" aria-labelledby="schT">
        <title id="schT">Diagram: heat pumps and solar panels heat water into a storage tank, a circulation pump sends it to every floor, and cooled water returns to be reheated.</title>
        <defs><linearGradient id="tankFill" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4C9BE8"/><stop offset=".55" stop-color="#F08A4B"/><stop offset="1" stop-color="#E3473B"/></linearGradient></defs>
        <!-- pipes -->
        <path data-part="heat" class="pipe hot" d="M190 210 H300 V140 H372"/><path data-part="heat" class="flow" d="M190 210 H300 V140 H372"/>
        <path data-part="heat" class="pipe cold" d="M372 330 H300 V260 H190"/><path data-part="heat" class="flow slow" d="M372 330 H300 V260 H190"/>
        <path data-part="heat" class="pipe warm" d="M220 70 H330 V160 H372"/><path data-part="heat" class="flow slow" d="M220 70 H330 V160 H372"/>
        <path data-part="move" class="pipe hot" d="M488 140 H560 V200 H600"/><path data-part="move" class="flow" d="M488 140 H560 V200 H600"/>
        <!-- the riser: up to floor 5 and down to floor 1, a branch to every floor at its middle -->
        <path data-part="move" class="pipe hot" d="M690 200 H760 V66 H790"/><path data-part="move" class="flow" d="M690 200 H760 V66 H790"/>
        <path data-part="move" class="pipe hot" d="M760 200 V306 H790"/><path data-part="move" class="flow" d="M760 200 V306 H790"/>
        <path data-part="move" class="pipe hot" d="M760 126 H790 M760 186 H790 M760 246 H790"/>
        <path data-part="return" class="pipe cold" d="M950 360 V400 H540 V330 H488"/><path data-part="return" class="flow slow" d="M950 360 V400 H540 V330 H488"/>
        <!-- solar -->
        <a data-part="heat" href="${R}products/5-star-solar-water-heater"><g><rect class="box" x="40" y="30" width="180" height="80" rx="14"/><g transform="translate(58 46)"><rect x="0" y="0" width="46" height="30" rx="3" fill="#24477A" class="fin"/><path class="fin" d="M15 0v30M31 0v30M0 15h46"/><circle class="sun" cx="58" cy="6" r="6"/></g><text class="lbl" x="132" y="68">Solar</text><text class="sub" x="132" y="87">optional</text></g></a>
        <!-- heat pump -->
        <a data-part="heat" href="${R}products/deron-air-to-water-heat-pump"><g><rect class="box" x="40" y="180" width="150" height="110" rx="14"/><circle cx="82" cy="235" r="26" fill="none" class="fin"/><path class="fin" d="M82 209v52M56 235h52M64 217l36 36M100 217l-36 36" opacity=".7"/><text class="lbl" x="118" y="230">Heat</text><text class="lbl" x="118" y="247">pumps</text><text class="sub" x="118" y="266">Deron</text></g></a>
        <!-- tank -->
        <a data-part="store" href="${R}products/haase-energy-storage-tank"><g><rect class="box" x="372" y="110" width="116" height="250" rx="22"/><rect class="hotfill" x="384" y="122" width="92" height="226" rx="16" opacity=".85"/><text class="lbl" x="430" y="236" text-anchor="middle">Storage</text><text class="lbl" x="430" y="253" text-anchor="middle">tank</text><text class="sub" x="430" y="384" text-anchor="middle" style="fill:#8FA6C0">HAASE · Champion</text></g></a>
        <!-- pump -->
        <a data-part="move" href="${R}products/wilo-pumps"><g><rect class="box" x="600" y="160" width="90" height="80" rx="40"/><circle cx="645" cy="200" r="20" fill="none" class="fin"/><path d="M637 188l18 12-18 12z" fill="#7CC0FF"/><text class="sub" x="645" y="264" text-anchor="middle">Wilo pump</text></g></a>
        <!-- building -->
        <g data-part="move return"><rect class="box" x="790" y="30" width="160" height="330" rx="14"/>${[0, 1, 2, 3, 4].map(i => `<g transform="translate(806 ${44 + i * 60})"><rect width="128" height="44" rx="8" fill="rgba(255,255,255,.04)" class="fin"/><circle class="tap" cx="22" cy="22" r="5"/><circle class="tap" cx="42" cy="22" r="5"/><circle class="tap" cx="62" cy="22" r="5"/><text class="sub" x="78" y="26">Floor ${5 - i}</text></g>`).join('')}</g>
      </svg></div>
          <div class="leg"><span><i style="background:#E3473B"></i>Hot water</span><span><i style="background:#F08A4B"></i>Solar heat</span><span><i style="background:#4C9BE8"></i>Return to be reheated</span></div>
          <nav class="sys-prog" aria-label="The four parts"><a href="#part-heat" data-for="heat">01 Heat</a><a href="#part-store" data-for="store">02 Store</a><a href="#part-move" data-for="move">03 Move</a><a href="#part-return" data-for="return">04 Return</a></nav>
        </div>
      </div>
      <ol class="sys-steps">
        <li data-step="heat" id="part-heat"><figure class="eq">${img(R, 'assets/img/dpy/deron-units-row.webp', 'Deron heat pumps on a rooftop', ' loading="lazy"', '(max-width:980px) 100vw, 440px')}<figcaption>Deron heat pumps</figcaption></figure><em>01 · Heat</em><h3>Heat pumps, plus solar if the roof allows</h3><p>Heat pumps move warmth from the air into the water, using roughly a quarter to a third of the power of an electric heater. Solar panels on the roof add free heat on sunny days.</p><a class="link" href="${R}products/deron-air-to-water-heat-pump">Deron air-to-water heat pumps ${I.arr}</a></li>
        <li data-step="store" id="part-store"><figure class="eq">${img(R, 'assets/img/dpy/haase-tank-photo.webp', 'A HAASE energy storage tank', ' loading="lazy"', '(max-width:980px) 100vw, 440px')}<figcaption>HAASE storage tank</figcaption></figure><em>02 · Store</em><h3>A storage tank sized for your busiest hour</h3><p>An insulated tank holds enough hot water for the morning rush, so the last guest gets the same hot shower as the first.</p><a class="link" href="${R}products/haase-energy-storage-tank">HAASE energy storage tanks ${I.arr}</a></li>
        <li data-step="move" id="part-move"><figure class="eq cut">${img(R, 'assets/img/dpy/wilo-booster-triple.webp', 'A Wilo booster pump set', ' loading="lazy"', '(max-width:980px) 100vw, 440px')}<figcaption>Wilo pump set</figcaption></figure><em>03 · Move</em><h3>A pump that keeps every floor hot</h3><p>A circulation pump sends hot water up the riser and round every floor, so the tap on the top floor runs hot in seconds.</p><a class="link" href="${R}products/wilo-pumps">Wilo circulation pumps ${I.arr}</a></li>
        <li data-step="return" id="part-return"><figure class="eq cut">${img(R, 'assets/img/dpy/aquaplast.webp', 'Aquaplast PPR pipes, an elbow and a valve', ' loading="lazy"', '(max-width:980px) 100vw, 440px')}<figcaption>Aquaplast pipes</figcaption></figure><em>04 · Return</em><h3>A return loop, so nothing is wasted</h3><p>Water that cools in the pipes flows back to the tank to be reheated, instead of running down the drain while someone waits for hot water.</p><a class="link" href="${R}products/aquaplast-ppr-pipes">Aquaplast heat-resistant pipes ${I.arr}</a></li>
      </ol>
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="sxT">
  <div class="wrap">
    <div class="sec-head"><div><span class="kick">By building</span><h2 class="thin h2" id="sxT">What Your Building<br>Needs From Hot Water</h2></div><p class="lede">Every building uses hot water differently. Pick yours to see what we usually install.</p></div>
    <ul class="tabs" role="tablist" aria-label="Building type">${SECTORS.map((s, i) => `<li role="presentation"><button class="chip" role="tab" id="t-${s.k}" aria-controls="p-${s.k}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${s.t}</button></li>`).join('')}</ul>
    <div class="sx">
      <div class="sx-pic">${SECTORS.map((s, i) => { const t = img(R, `assets/img/${s.img}.webp`, '', ` class="${i ? '' : 'on'}" data-k="${s.k}"`, '(max-width:980px) 220vw, 1600px'); return i ? t.replace(' src=', ' data-src=').replace(' srcset=', ' data-srcset=') : t }).join('')}</div>
      <div class="sx-txt">${SECTORS.map((s, i) => `<div class="sx-panel" role="tabpanel" id="p-${s.k}" aria-labelledby="t-${s.k}"${i ? ' hidden' : ''}>
        <h3>${s.t}</h3><p class="q">The challenge</p><p>${s.need}</p><p class="q b">What we install</p><p>${s.we}</p>
        <ul class="sx-parts">${s.parts.map(([n, u]) => `<li><a href="${L(u)}">${n}${I.arr}</a></li>`).join('')}</ul>
        <div class="sx-logos"><small>Trusted by</small>${logos(s.cl)}</div></div>`).join('')}</div>
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="prT">
  <div class="wrap">
    <div class="sec-head"><div><span class="kick">How we work</span><h2 class="thin h2" id="prT">From Survey to<br>Service, One Team</h2></div><p class="lede">You deal with the same company from the first site visit to the tenth maintenance check.</p></div>
    <ol class="proc">${STEPS.map(([t, d]) => `<li data-r><b>${t}</b><p>${d}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="sec soft" aria-labelledby="brT">
  <div class="wrap">
    <div class="sec-head"><div><span class="kick">Brands</span><h2 class="thin h2" id="brT">Equipment We<br>Supply &amp; Install</h2></div><p class="lede">From Germany, Australia and beyond, chosen for Philippine conditions and backed by our own spare parts.</p></div>
    <ul class="bwall">${BRANDS.map(([f, n]) => { const mark = f ? img(R, 'assets/img/logos/' + f, n, ' loading="lazy"') : `<span>${n}</span>`, href = brandLink(R, n); return `<li data-r>${href ? `<a href="${href}" aria-label="${n} products">${mark}</a>` : mark}</li>` }).join('')}</ul>
  </div>
</section>

<section class="sec" aria-labelledby="fqT">
  <div class="wrap fq-grid">
    <div class="fq-head"><span class="kick">Questions</span><h2 class="thin h2" id="fqT">Questions From<br>Building Owners</h2><p class="lede">Short answers to what hotel, hospital and building teams ask us first.</p></div>
    <div class="fq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div>
</section>`
  },
  js: `
// the system section: the step in the middle of the screen lights its parts; on narrow screens the diagram slides to them
{
  const sch = $('.sys .sch'), x = $('[data-x]', sch), steps = $$('.sys-steps li'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches
  const CX = { all: 0, heat: 170, store: 430, move: 700, return: 760 }
  const set = k => {
    if (sch.dataset.step === k) return
    sch.dataset.step = k
    steps.forEach(li => li.classList.toggle('on', li.dataset.step === k))
    const at = steps.findIndex(li => li.dataset.step === k)
    $$('.sys-prog a').forEach((a, i) => { a.classList.toggle('on', i === at); a.classList.toggle('done', at > -1 && i < at) })
    if (x.scrollWidth > x.clientWidth + 4) x.scrollTo({ left: CX[k] * x.scrollWidth / 1000 - x.clientWidth / 2, behavior: RM ? 'auto' : 'smooth' })
  }
  // the step being read is the one whose heading is nearest the reading line: the diagram's middle on wide screens,
  // the middle of the space under the stuck diagram on phones. Before the first step reaches it, the whole system shows.
  const vis = $('.sys-vis')
  let ticking = false
  const pick = () => {
    ticking = false
    const v = vis.getBoundingClientRect(), wide = innerWidth > 980
    const line = wide ? v.top + v.height / 2 : (Math.max(v.bottom, 0) + innerHeight) / 2
    const marks = steps.map(li => { const r = li.querySelector('h3').getBoundingClientRect(); return r.top + r.height / 2 })
    if (marks[0] > line + innerHeight * 0.18) return set('all')
    let best = 0
    marks.forEach((m, i) => { if (Math.abs(m - line) < Math.abs(marks[best] - line)) best = i })
    set(steps[best].dataset.step)
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(pick) } }
  // only listen while the section is near the screen
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll, { passive: true }); pick() }
    else { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll) }
  }, { rootMargin: '200px 0px' }).observe($('.sys'))
}
const tabs = $$('[role=tab]'), panels = $$('.sx-panel'), pics = $$('.sx-pic img')
// the other buildings' photos load once the page has settled (or at once, when their tab is picked)
const load = p => { if (!p.dataset.src) return; if (p.dataset.srcset) p.srcset = p.dataset.srcset; p.src = p.dataset.src; delete p.dataset.src }
addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => pics.forEach(load), { timeout: 3000 }))
function show(i, focus) {
  tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1 })
  panels.forEach((p, j) => { p.hidden = i !== j; if (i === j && !RM) p.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.2,.7,0,1)' }) })
  pics.forEach((p, j) => { if (i === j) load(p); p.classList.toggle('on', i === j) })
  if (focus) tabs[i].focus()
}
tabs.forEach((t, i) => { t.addEventListener('click', () => show(i)); t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show((i + d + tabs.length) % tabs.length, true) } }) })
`,
}
