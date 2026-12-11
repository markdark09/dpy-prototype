# DPY Mercantile × Gratek: website prototype v8 ("Mist")

The homepage plus a full set of inner pages (see **The other pages** below).

Modelled on the Fundora landing page:
- a soft, steamy hero
- a thin grey-gradient headline
- floating light cards around a centrepiece
- a coloured brand band that fades to white
- frosted panels on photos
- a three-card plan row

The green is replaced with **DPY's logo colours**:

| Logo part | Used for |
|---|---|
| Drop blues (#013C80 → #0D68C3) | Water, cold, the brand band |
| Gear red (#C70A0E) | Heat, hotspots, the featured buttons |
| Gear black | Type and the primary button |

**Open it:** double-click `index.html`. GSAP, Lenis, Three.js and MapLibre are bundled in `assets/vendor/`. Opened from disk, the 3D borrows Three.js from unpkg, because browsers block local modules on `file://`. Online, everything except the Manrope font, the map tiles and Street View comes from the site itself.

## Testing

Run `npm install` once, then:

- `npm test`: the form sender's 13 unit checks (no browser, nothing is emailed).
- `npm run test:pages`: every browser check in `tools/test/`, against the local site. It starts `wrangler dev` on port 8787 if nothing is running there, and stops it after. It prints only failures and a pass/FAIL line per set, and exits with an error if anything failed. Run it before every PR.
  - `server`: all 107 rules in `_redirects` answer 301 to a page that exists; the repo's own files (config, sources, tests, `node_modules`, `.dev.vars`) answer 404; the form sender refuses GET and other sites.
  - `pages`: every page in `sitemap.xml` at phone, tablet and desktop size: loads, no script errors, no sideways scroll, no text field under 16px on touch screens.
  - `forms`: the homepage, Contact and Service forms on a phone (pinned send button, chat button stepping aside, both sending outcomes, the earliest service day) and their desktop send row.
  - `careers`: Apply, every validation path, the CV box, sending with the CV, and the email fallback.
  - `design`: rules that broke before: the header number on For Business, benefit cards filling their rows, spec tables, the hidden quote bar, one-line Add buttons, small-text contrast.
  - `links`: every link on every page leads to a page that answers, and every link to a #section finds that section.
  - `motion`: page transitions (and none with reduced motion), and iPhone home-bar and notch spacing in portrait and landscape.
- Options: `ONLY=forms,careers` runs some sets; `SHOTS=/some/folder` saves screenshots; `BASE=https://prototype.dpy-mi.workers.dev` checks the live copy.
- First time on a machine: `npx playwright install chromium`. On Linux it also needs `npx playwright install-deps chromium` (admin rights). WebKit (Safari's engine) runs too if installed; otherwise the transition check says it skipped it.

**Not covered by the checks:** a real iPhone or Safari, a real email through Resend, and Cloudflare itself (redirects and caching on the live domain). Those are checked by hand at launch.

## Deploying (Cloudflare Workers)

**Since December 2026 the address shows the final Laravel site, not this prototype.** DPY's link should show the
design being built in markdark09/dpy-website, so `site/` holds a static copy of it and `wrangler.jsonc` serves that
folder (Worker: `worker/snapshot.js`, which only answers the forms at `/api/send`). To refresh it after the Laravel
site changes: start the Laravel site (Sail, http://localhost:24080), run `node tools/snapshot.mjs`, commit `site/`.
The copy keeps the old dpymi.com.ph redirects (`_redirects`), and its search filters the product and article cards
in the browser (`site/search-index.json`), since there is no server to search. The prototype's own pages, Worker and
checks below are unchanged; to serve them again, restore `main`, `directory` and `run_worker_first` in
`wrangler.jsonc` from git history.

Live at **https://prototype.dpy-mi.workers.dev**. It is a Cloudflare Worker named `prototype` (account subdomain `dpy-mi`), connected to the GitHub repo markdark09/dpy-prototype. Every push to `main` goes live in about 30 seconds. There's no build step.

- `package.json`: pins Wrangler (4.158.0) and Playwright, so Cloudflare's build and our machines run the same versions. Cloudflare's branch previews (`wrangler preview`) need Wrangler 4.135 or newer installed in the project; without this file every PR build failed. `npm install`, then `npm run dev` (local site and form sender on port 8787), `npm test` (form-sender tests), `npm run build` (regenerates pages, redirects and sitemap). `allowScripts` lets only esbuild and workerd, Wrangler's own parts, run install scripts.
- `.node-version` (22) and `engines` in `package.json`: Wrangler 4.158 needs Node 22 or newer. Cloudflare's build reads `.node-version`; its older build image otherwise runs Node 18, where every Wrangler 4 command fails at once. This is the likely cause of the failed branch builds since November; if a build still fails, Workers > prototype > Settings > Build can also set `NODE_VERSION` = `22` and the build image to the latest.
- `wrangler.jsonc`: the Worker name (it must match the dashboard), the folder to serve, `404.html` for unknown paths, and `worker/index.js`, which runs only for the paths in `run_worker_first` (forms, job openings, the admin page, the sitemap). Every other address is served straight from the files.
- `.assetsignore`: files that are not served (this README, the config, `package.json` and its lockfile, `node_modules/`, `src/`, `tools/`, `worker/`, git files, and any local secrets file such as `.dev.vars`). The site is served from the repo root, so anything new at the root must be added here.
- `_headers`: `noindex` for the whole prototype, basic security headers, 30-day caching for `/assets/*`, and `index.html` always fresh.
- `_redirects`: generated by the build (see **Old addresses** below). Don't edit it by hand.
- `sitemap.xml`: generated by the build, with every page at the `SITE` address in `tools/lib.mjs`.
- `404.html`: a branded "page not found" page.
- `robots.txt`: blocks all crawlers (prototype).
- The share-preview tags (Open Graph and Twitter) point to https://prototype.dpy-mi.workers.dev/, so links pasted in Messenger and Viber show `assets/img/og-cover.jpg`.

### The forms send for real (once Resend is set up)

The quote forms (homepage and Contact), the service booking form and the Careers application form post to `/api/send` (`worker/send.js`). It emails DPY's team through [Resend](https://resend.com), the same setup as makarios-it.com. Quote requests, service requests and job applications each go to their own inbox. A job application must include an email and a CV (PDF or Word, up to 5 MB), which arrives as an attachment. A quote request may carry up to 3 files (floor plans, photos of the site or the old heater, specs: PDF, JPG, PNG, HEIC, Word or Excel, 5 MB in all), attached to the email the same way; the email-app fallback asks the visitor to attach them. The server checks the file's first bytes, not just its name, and cleans the file name. The recipient is fixed on the server, so the endpoint can't be used to email anyone else. The email puts **Call 09XX...** first as a tap-to-call button, because the site promises a call back. Spam is stopped by a hidden field that only bots fill, a same-site check, and an optional limit of 5 requests per visitor per 10 minutes.

**Until it is set up, nothing breaks:** the server answers "not set up" and the page opens the visitor's email app with the request written out, as the prototype always did. The thank-you message says which one happened. The same fallback covers a failed send and a page opened from disk.

So the code can be merged and deployed before any of this is set. Switching it on has two stages, both in Cloudflare > Workers > `prototype` > Settings > Variables and secrets.

**Stage 1, a test (we can do this alone).** Until `dpymi.com.ph` is verified in Resend, Resend only delivers to the Resend account owner's own address. So for a test, send both kinds of request there:

| Name | Type | Value |
|---|---|---|
| `RESEND_API_KEY` | Secret | the Resend key (`re_...`) |
| `QUOTE_TO` | Text | the Resend account's own email |
| `SERVICE_TO` | Text | the Resend account's own email |
| `CAREERS_TO` | Text | the Resend account's own email |

Leave `MAIL_FROM` unset; it defaults to `DPY Website <onboarding@resend.dev>`, which works without a verified domain.

**Stage 2, real delivery (needs DPY).** Whoever manages DNS for `dpymi.com.ph` adds the records Resend gives (DKIM, SPF, return path) to verify the domain. Then change:

| Name | Type | Value |
|---|---|---|
| `QUOTE_TO` | Text | `sales@dpymi.com.ph` (must exist as a mailbox or forward) |
| `SERVICE_TO` | Text | `support@dpymi.com.ph` (must exist as a mailbox or forward) |
| `CAREERS_TO` | Text | `careers@dpymi.com.ph` (must exist as a mailbox or forward) |
| `MAIL_FROM` | Text | `DPY Website <website@dpymi.com.ph>` |

Optional: bind a KV namespace as `RATE_LIMIT` to turn on the per-visitor limit. `keep_vars` in `wrangler.jsonc` stops a deploy from wiping these.

Tests: `node --test worker/send.test.mjs` (13 checks). They stand in for Resend's replies, so nothing is sent; a real email has not gone through yet. Stage 1 above is that check.

### Old addresses

`_redirects` sends every address the WordPress site at dpymi.com.ph had (both of its sitemaps and its menu: 48 addresses) to the page that replaces it, with a permanent (301) redirect. For example, `/product/aquapower-s35m/` goes to `/products/aquapower-s35m-s45m` and `/products/heat-pumps/` goes to `/water-heaters?type=heatpump`. This keeps the site's Google ranking and the old links on Facebook, Lazada and in old emails working. Any other `/product/...` address goes to Water Heaters, and the old sitemap addresses go to `/sitemap.xml`. Product addresses come from `from` in `src/products.mjs`; the other pages are listed in `tools/build.mjs`.

Checked on 2026-11-05 against both live sitemaps: all 48 addresses have a rule, and every rule leads to a page that exists. The redirects only matter to visitors once `dpymi.com.ph` points to this Worker; on the preview link nobody arrives on the old addresses.

**When it becomes the live site:**
- Change `SITE` in `tools/lib.mjs` to `https://www.dpymi.com.ph/` and run the build. This updates the sitemap too.
- Change `<meta name="robots">` to `index,follow`.
- Remove the `X-Robots-Tag` line from `_headers`.
- Allow crawling in `robots.txt` and add `Sitemap: https://www.dpymi.com.ph/sitemap.xml`.
- Add `<link rel="canonical">` back.
- Point the share-image and structured-data URLs at the real domain.
- Set up the form settings above, and make sure every address the site shows exists (see **Email addresses**).
- Turn on Cloudflare Web Analytics and submit the sitemap in Google Search Console.
- Use the Google Maps Embed API (with a key) for Street View.

## The other pages

The old site was organised around DPY's two companies and its suppliers' categories, with several empty pages. The new one is organised around what a customer is trying to do: choose a heater, get it priced, get it fixed, or find a branch.

| Page | Address | What it does |
|---|---|---|
| Water Heaters | `/water-heaters` | All 24 products, filtered by type and by "for homes / for business" (the filter stays in the address, e.g. `?type=heatpump`, so a view can be shared). The four ways to heat water are compared in plain terms (taps at once, upfront and running cost, space). The 4-question finder suggests a type and the models to look at. |
| Product pages | `/products/<name>` | One page per product: the photo on the homepage's glass plinth, three key facts, "best for", what you get (DPY's own feature text, rewritten plainly), **the spec tables typed up from DPY's spec-sheet images** so they read on a phone, warranty where DPY states it, related products. On phones a "Get a quote for this" bar stays in reach. |
| For Business | `/business` | For hotels, hospitals, condo towers and commercial buildings: what each needs and what DPY installs (linked to the products), an animated diagram of a central system (heat pumps, storage tank, circulation pump, return loop), the 5-step process, the brands, and a link to the savings calculator. |
| Service | `/service` | Repair, installation and maintenance (the live site's page is empty). Quick checks a customer can safely try first, what a maintenance visit covers, warranty, and a booking form that goes to service@. |
| Projects | `/projects` | The 32 client logos with names, filtered by building type, and real DPY project photos. |
| About | `/about` | The story (2001, incorporation in 2011, Gratek, the 2021 award), DPY for buildings vs Gratek for homes, mission, vision and the five values (they spell PRIZE). Registration numbers are left out on purpose: it says "Registered with DTI and SEC". |
| Contact | `/contact` | The quote form, every phone number and email, Messenger and Viber, and the same branch map as the homepage (satellite fly-in and Street View). |
| Compare | `/compare` | Up to four products side by side (power, running cost, tank, hot water, what it serves, power supply, where it goes, size, models, features, warranty, best for), with "show only the differences" and quick sets (instant heaters, heat pumps, lowest running cost...). Products are added from the compare button on any card or product page; a bar at the bottom collects them. A comparison can be shared by link (`/compare?p=...`). |
| Careers | `/careers` | The six openings listed on the live site. Each Apply button picks the role in the application form below (role, name, mobile, email, city, CV upload, message). If sending isn't set up, the visitor's email app opens with the application and asks them to attach the CV. |
| Privacy | `/privacy` | The privacy notice as a page (the homepage keeps its dialog). |

**Quote list.** "Add to quote" on any product card or product page puts it in a list that follows the visitor across pages (kept in their browser only). The count shows on the "Get a Quote" button, and both quote forms (the homepage's and the contact page's) list the products, tick the matching types and include them in the request. "Get a quote for this" adds the product and goes straight to the form. The finder passes its answers to the form too.

**How the pages are made.** The inner pages are generated by `node tools/build.mjs` from `src/` (one file per page in `src/pages/`, the product data in `src/products.mjs`, the typed spec sheets in `src/specs.json`). The homepage is still the hand-written `index.html`, but the build also writes its header, menu and footer (between the `<!-- @nav -->` and `<!-- @footer -->` markers), so every page has exactly the same ones. The generated `.html` files are committed, so Cloudflare still deploys with no build step. After changing anything in `src/`, `tools/` or the shared files below, run the build and commit the output. `src/` and `tools/` are not published (`.assetsignore`). Links use clean addresses (`/about`, not `/about.html`), which Cloudflare serves directly, so view the pages through a local web server rather than by double-clicking.

**One design, shared by every page:**

| File | What's in it | Used by |
|---|---|---|
| `assets/css/base.css` | Font, colours, type, buttons, the header and phone menu, the footer, Messenger and Viber buttons, the quote list, the "Ask DPY" chat | Every page, the homepage included |
| `assets/css/site.css` | Page heads, sections, product cards, filters, forms, spec tables | Inner pages |
| `assets/js/site.js` | The quote list and the email forms everywhere; on inner pages also smooth scrolling, the header and the scroll reveals (the homepage keeps its own, tied to its GSAP animations) | Every page |
| `assets/js/branches.js` + `src/branches.html` + `src/branches.css` | The branch map (satellite fly-in, pins, Street View). One map for both pages: the build writes the markup and styles into each. | Homepage and Contact |
| `assets/js/ask.js` | The "Ask DPY" chat. It builds itself on any page; its links scroll on the homepage and open the right page elsewhere (e.g. "See our clients" opens Projects). | Every page |

**Speed of the inner pages (Lighthouse, mobile, October 2026, local server with compression):** 98–100 on every page checked. How:
- **No stylesheet to wait for.** The build writes the shared styles straight into each page (about 8 KB compressed), so the first paint needs no extra request. `base.css` and `site.css` stay the files you edit.
- **Phones get phone-size photos.** Large photos have a `-800.webp` copy and a `srcset`, so a phone downloads about 30–60 KB instead of 100–200 KB.
- **Nothing hidden that the visitor sees first.** Photos at the top of a page don't wait for the fade-in. The "By building" photos on For Business load after the page settles, and the Contact map loads only once it scrolls into view.
- **Scripts wait their turn.** The chat wakes only when the visitor reaches for it. The chat's markup is already in the page, so nothing shifts when it starts. No script forces a layout while the page is loading.
- **The homepage** scores 97 on the same test (three runs on 2026-11-05: largest paint 2.4 s, blocking time 70 to 90 ms, layout shift 0.002), up from about 81 to 88 in October. What's left is the hero intro and the GSAP animations, which delay the first heater's appearance on a slow phone. Google's PageSpeed test on the live link should be run once more after merging (its free daily quota was used up when we checked).

The homepage keeps inline only what is unique to it (the hero, the 3D tank, the map, the calculator and so on). When the shared styles moved out, its layout was checked element by element at desktop and phone width: identical, apart from the quote list added to its form. `/assets/*` is cached for 30 days, so the build stamps each shared file with a version (`base.css?v=…`). A change reaches returning visitors straight away.

## Real DPY content

Every product shown is a unit DPY sells. The photos are DPY's own, from dpymi.com.ph. Cut-outs were trimmed, cleaned and resized in `assets/img/dpy/`:
- Aquapower S35M / A35M
- Gratek Aquarius
- Everhot
- Rheem
- 5 Star CZ2.0 solar
- 5 Star integral heat pump
- Deron heat pump

Real photos from the site:
- **Partner logos:** in `assets/img/logos/`.
- **HAASE tank installation:** in the "Supply & Installation" card.
- **DPY team:** in the "Free Consultation" card.
- **Resort and residential tower renders:** in the "Solutions" tabs.

Each product card now links to its category on the new Water Heaters page, and the brand wall to each brand's product page. The inner pages add DPY's photos of the my-PV AC·THOR 9s, AC·THORi and power meter, the Katen exhaust fan, the Aquapower Q35M and Q6M, the Gratek Aquarius AQA-30, the Deron air-to-water and water-to-water units, the Enermax diagram and the HAASE system diagram, all cut out or resized from dpymi.com.ph.

## What's on the page

- **Hero.**
  - DPY's heaters take turns on a glass plinth under a soft spotlight, with a faint reflection: the Aquapower AQP-28N (black glass, with shower set), Everhot storage heaters, 5 Star CZ2.0 solar, and the Deron DE-27W/S heat pump (cropped from DPY's Deron lineup photo). All photos come from dpymi.com.ph product pages.
  - Each heater has one hotspot.
  - The switcher underneath fills as each product is shown. Clicking it jumps to a product, and hovering pauses it.
  - On desktop the heater turns gently toward the cursor.
  - **Badge:** the line above the headline ends with the Gratek "g" mark.
  - **Gratek card** (same height as the dial card): about Gratek Smart Water Corp., the DPY company for homes. It shows the Gratek logo, a "Home & retail" tag, the tagline "Your one-stop hub for hot water at home", and the brands Gratek carries (Rheem, Everhot, Aquapower), all as described on its page on dpymi.com.ph. "Visit Gratek →" opens that page.
  - "Set your temperature" is a real control: drag it, scroll over it or use the arrow keys. Turning it changes the hero: the glow behind the heater shifts from cool blue to warm orange, heat waves rise off the heater from about 42°C, and the whole room takes on a warm tint. The knob and the mode label (Cool, Warm, Comfortable, Hot, Very hot) change colour, and the number gives a small bump. Once after load, the dial sweeps up to 57°C and back to show it is live, and any touch stops this.
  - The headline draws its gradient on each line separately, because a nested gradient-text clip vanished in Chrome after scrolling back up.
  - The bathroom backdrop is out of focus, so the product stands forward.
- **Brand wall.** A still grid of the 12 brands DPY carries (real logos where the site has them, set in type otherwise). Hovering a tile brings the logo to full colour and shows what DPY supplies from that brand (taken from dpymi.com.ph), linking to that category. It is 6 columns on desktop, 4 on tablet and 3 on phone.
- **Our Water Heaters.** Four product cards with the real cut-outs. Each shows its type, model names, three facts, "Get a Quote" and a link to dpymi.com.ph.
  - **Complete Hot Water Systems** (a row under the four heaters). It covers the other product categories on dpymi.com.ph, each with a real product photo from DPY's site cut out from its background, its brands, a one-line purpose and a link to its page: Storage Tanks (Champion, HAASE, Enermax), Circulation Pumps (Wilo booster set, Grundfos), PPR Pipes & Fittings (Aquaplast) and AC·THOR solar control (my-PV). The assistant knows about them too.
- **How it works (pinned on desktop, deep navy background).** A real-time 3D cutaway of the Rheem electric storage heater DPY supplies, built with Three.js. It has the grey enamel shell, domed top with trim ring, upper and lower access panels, the Rheem badge (cut from DPY's own Rheem product photo) and a rating label. A caption reads "Shown: Rheem electric storage heater · supplied & installed by DPY".
  - A quarter of the tank is cut away to show the real layers: white enamelled steel shell, polyurethane foam insulation and the glass-lined steel inner tank.
  - Inside are the dip tube, copper heating element, magnesium anode rod, thermostat housing, T&P relief valve and drain valve.
  - Scrolling plays it out:
    1. Cold water runs down the dip tube and fills the tank from the bottom.
    2. Twin elements, as in Rheem's dual-element tanks: the upper one heats the top first, then the lower one heats the rest. A shimmering heat plume and convection streaks lift the hot water into a layer at the top.
    3. The thermostat cycles the lower element at 50°C.
    4. Hot water leaves from the top while cold refills below.
  - The step rail runs from 01 to 04 and fills from blue to red as the water heats. Finished steps show a tick, and the current one has a soft pulse ring.
  - Numbered labels are pinned to the 3D parts.
  - A small instrument readout shows the tank temperature, set point and element status.
  - The camera orbits slightly with the scroll and the cursor.
  - It ends with a closing line and a "Find My Water Heater" button.
  - If WebGL or Three.js isn't available, the Everhot photo shows instead.
- **The Right Water Heater for Every Building.** Tabs for Condos, Family Homes, Hotels & Resorts and Hospitals, each naming the recommended heater type. Beside them is a heat-pump card with the Deron unit.
- **How Much Could You Save?** A savings calculator. A slider sets hot showers a day, with presets (family home, small resort, mid-size hotel, large hotel, hospital), and the electricity rate is editable (default ₱12/kWh). It shows a year's running cost for an electric heater, a heat pump and solar with electric backup as animated bars, plus the headline saving. The assumptions are printed under it: 40 L per shower heated from 27 to 42°C, heat pump about 3.5× as efficient, solar covering about 65%. "Get an exact quote" pre-fills the form. **DPY should check these assumptions** against their own sizing.
- **Our Clients.** 32 real client logos taken from the project-reference pages of DPY and Gratek on dpymi.com.ph (in `assets/img/clients/`), sorted by category (Hotels & Resorts, then Hospitals & Schools, Residences & Offices, Food & Fitness). Logos are grey until hovered, when they show in full colour with the client's name. The filter tabs light up the chosen group and dim the rest, so nothing moves. It ends with "Your building next? Talk to our project team". Confirm with DPY that these clients may be shown.
- **From Quote to Hot Shower.** Free Consultation (DPY team photo), Supply & Installation (HAASE installation photo) and After-Sales Service.
- **Branches.** A cinematic satellite map (MapLibre GL with Esri World Imagery) of the whole Philippines, with pins and labels for the five branches (Manila head office, Boracay, Iloilo, Cebu, Davao) and smaller pins for Baguio City and Tagaytay. Picking a branch from the list on the map, or clicking its pin, flies the camera down to a tilted street-level view of that city and brings up a card with the address, "Directions" (Google Maps route), "Call" and the phone numbers. After landing, the camera dives to the street and fades into **Google Street View facing the office** (a walk view you can drag to look around and click to walk). "Map view" goes back up, and "All branches" flies back out. Pins use the offices' Google Maps coordinates: Manila is DPY's own Google listing, Iloilo is the Joy Agro Building, Cebu is Horacio Sr. Centre, and Davao is Camella Northpoint. Each walk view starts at the nearest Street View point (8–20 m away), turned to face the building. Boracay has no street-level photos, so it opens a 360° photo of Station 2 beach, labelled "(area)". The map library loads only when the section comes near, renders only while moving (about 52–58 fps during a flight on Intel UHD, zero cost when still), and leaves the page scroll alone. On phones the branches become a row of chips over the map. **To confirm:** Google lists DPY Davao at "Door 2, Corner Yangtze St., Bacaca Road, Riverview Village", not Camella Northpoint as on the website. The Boracay address (Station 2, Manoc-Manoc) needs an exact spot. The Manila walk view shows the street front at the pin, so DPY should check that it's their gate. and the hero says "7 Service branches" while the site lists 5. For a live site, register a free ArcGIS developer account for the imagery, or switch to Mapbox or MapTiler satellite tiles.
- **Find My Water Heater quiz.** It opens from the hero button, a "Not sure which one you need?" banner that closes the products section, after Complete Hot Water Systems, the How It Works ending, and the assistant. It asks four quick questions (where, how many showers, what matters most, sunny roof), with a progress bar and a Back button. The answer is a recommendation with the real product photo, models, three reasons, a note for hotels, hospitals or commercial buildings, and an "also worth a look" second option. "Get a free quote for this" closes the quiz, scrolls to the form and pre-fills the building, interest, showers and a summary of the answers. On phones it opens as a bottom sheet.
- **Get a Free Quote** (the closing ask, just above the footer). On the left, a red-to-navy panel: "Ready for hot water done right?", three promises (free site visit and sizing, written quotation, one team from quote to after-sales) and a tap-to-call number. On the right, a short form: name and mobile (required), email, building type and interest chips, nearest branch, number of showers, and a message. Every "Get a Quote" button on the page (nav, product cards, service plans, the assistant) glides here and pre-fills what the visitor was looking at, such as ticking "Heat pump" from the heat-pump card. Submitting checks the required fields, then sends the request to DPY's sales inbox (see **The forms send for real**). The button shows "Sending" while it works. If the server reports a problem, such as a mobile number it can't use, the form says what to fix and puts the cursor there. If sending isn't set up yet, it opens an email to sales@dpymi.com.ph with the details filled in. Either way a thank-you says what happens next.
- **Messaging:** Messenger (m.me/dpymercantileinc, from DPY's Facebook page) and Viber (sales number 0933 867 2954) buttons in the quote panel and at the bottom of the chat window. The assistant offers Messenger with contact answers. **To confirm:** that this number is on Viber, and that the Facebook page answers Messenger.
- **Footer.** Facebook, Instagram, YouTube and the Lazada shop are linked, as listed on dpymi.com.ph. Branches are updated to Manila (head office, Pasig), Boracay, Iloilo, Cebu and Davao, plus "also sold in Baguio & Tagaytay". Phone numbers and "Get a free quote" are added.
- **Ask DPY assistant** (bottom right on every screen). Its icon is the droplet from the DPY logo, without the gear. Every 7 seconds it warms from the logo blues to red and back (hot water). On the button it wobbles like a real drop every few seconds and leaves a small ripple. In the chat header it bobs quickly while the assistant is "thinking". A chat window that answers from the site's own content:
  - which heater fits a condo, home, hotel or hospital
  - instant vs storage vs heat pump vs solar
  - prices (free site visit and quote), installation, repairs and maintenance
  - brands, branches by city (with directions), contacts, Gratek, clients and the company
  It offers suggested questions and action buttons (call, email, quote, scroll to a section). After 9 seconds a one-time nudge appears for 7 seconds, and on phones it opens as a bottom sheet. It understands simple Taglish such as "magkano", "sira" and "salamat".
  **It is a front-end prototype:** answers come from keyword matching over a built-in knowledge list, not a live AI. For production, put the same knowledge behind a small server that calls an AI model (for example Claude), so it can handle any phrasing, and add a "talk to a person" handoff.
- **Phones and tablets:** in How It Works the tank stays pinned at the top while the four steps scroll under it, so you always see what each step does. Labels near the screen edge flip inward. The Solutions and Clients tabs are a single swipeable row, and section spacing is tighter.
- **Navigation (all pages):** Water Heaters · For Business · Service · Projects · About · Careers · Contact, then the sales number and a red "Get a Quote". The logo goes home, so the bar has no separate Home link; the phone menu still lists Home first. The current page is highlighted. The bar turns solid white with a soft shadow once the page scrolls, so text never shows through behind the links. Below 1360 px the number shrinks to a round call button. Below 1180 px the links fold into the menu button. Below 560 px "Get a Quote" moves into the menu, leaving the logo, a call button and the menu button. The phone menu is opaque, its links come in one after another (instantly with reduced motion), and under them are the sales and service numbers, Messenger, Viber and the branch hours. Compare and Privacy are reached from the footer. On the homepage "Get a Quote" still glides to its own form. The footer links to the new pages.

## Privacy, search and sharing

- **BIR Registration Seal Badge** in the footer of every page, as the BIR requires for businesses online. It's `assets/brand/bir-seal.png`, cut from the badge file BIR issued (GRATEK_BIR_REGISTRATION_SEAL_BADGE.png): the grey panels were cleared and the QR code kept its exact pixels on a white square, so it scans on any background. It shows at about 110 px for the QR. **To confirm:** this badge is Gratek Smart Water Corp.'s; if DPY Mercantile Inc. has its own BIR badge (it's a separate company), add that one beside it.

- **Privacy Notice** (Data Privacy Act, RA 10173). It opens from the quote form and the footer. The form now needs a consent tick before it sends. **The text is a draft:** DPY must confirm the Data Protection Officer contact, the retention period and the service providers.
- **Prototype: kept out of search results** (robots meta `noindex`, the `X-Robots-Tag` header and `robots.txt`). The SEO below is ready for when it goes live.
- **Search basics:** the page title ("Water Heaters & Heat Pumps Philippines | DPY Mercantile Inc.", 60 characters) and description (157 characters) lead with what people search for. The language is set to English (Philippines), The headings go in order (one h1, then h2s; the footer column titles are h2s styled small). 
- **Icons:** the SVG favicon, plus a PNG fallback, a home-screen icon (`apple-touch-icon.png`) and `site.webmanifest`. Opened straight from disk, Chrome logs a harmless manifest error; it loads normally once the site is on a web server.
- **Share previews:** Open Graph and Twitter tags with a 1200×630 cover image (`assets/img/og-cover.jpg`). Links pasted into Facebook, Messenger or Viber show the hero.
- **Structured data (schema.org JSON-LD):** DPY Mercantile as the organization, with phones, socials and Gratek as a sub-organization, plus each of the five branches as a local business with address, map coordinates and opening hours (Mon–Sat, 8 AM–6 PM). It also describes the website and the page, and uses a PNG logo (`assets/brand/dpy-logo.png`), which search engines need instead of SVG. This helps "water heater near me" searches. Swap the domain when the new site goes live.


## Phones, pages and motion (November 2026 pass)

- **Moving between pages** is a short cross-fade (0.2 s) instead of a white flash. The header and the chat button stay put. Tapping a product card carries its photo into the product page's photo position. It is a CSS View Transition (`@view-transition` in `base.css`, plus a few lines in `site.js`): browsers that support it (Chrome and Edge 126+, and by the published support tables Safari 18.2+) show it, and others, like Firefox, simply load the page. It is off when the visitor has asked for reduced motion. Tested in Chromium: the transition runs, the product photo moves, Back works, and with reduced motion there is none. Not yet seen in Safari: WebKit can't run on our test machine, so check it on a real iPhone.
- **Compare:** the table scrolls sideways, so its header can't stick to the page. A slim strip of the product names now pins under the menu while the table is on screen. It is sized from the real columns and slides sideways with the table, so halfway down "Warranty" you can still see which column is which.
- **iPhones:** the pages use `viewport-fit=cover`, and the side margins, the chat button, the compare bar, the product page's quote bar, the phone menu and the bottom sheets (chat, quiz) keep clear of the notch and the home bar. Tested in Chromium with an iPhone's insets set by hand (34 px home bar in portrait; 47 px notch sides and 21 px home bar in landscape) on the homepage, a product page, Compare and Water Heaters. That test found the chat button sitting on the quote bar's Call button on product pages; fixed. Still worth one look on a real iPhone. The header has no top inset because the site always opens in the browser (`"display": "browser"` in `site.webmanifest`), where the status bar sits outside the page. If it ever becomes an installable full-screen app, give `.nav` `padding-top: env(safe-area-inset-top)` and push the page tops down by the same amount.
- **Long forms on phones** (homepage and Contact quote, Service booking): the send button stays at the bottom of the screen while the form is on screen, the way the product page's quote bar does, so nobody has to scroll to the end to find it. The chat button steps aside while a form fills the bottom of the screen or a field is being typed in, so it never covers that button or the text, and comes back past the form. The three form cards clip their rounded corners with `overflow:clip`, because `overflow:hidden` stops a button from sticking. Desktop is unchanged.
- **Service booking's preferred day** starts from tomorrow in the visitor's own date (it used the UTC date before, a day off before 8 AM in the Philippines), and the date field keeps the look of the other fields on iPhones.
- **No zoom on tap:** on phones and tablets every text box, list and message box is 16px, so iOS no longer zooms the page when one is tapped. Before, the forms, the savings calculator's rate and the Compare picker were 13 to 15px.
- **Careers applications:** each opening's Apply button picks the role in an application form further down the page and moves there. The form takes the CV as a PDF or Word file up to 5 MB, shown in a styled drop box (not the browser's plain file button), and sends it to `careers@` as an attachment. If sending isn't set up, the email app opens with the application and asks the person to attach the CV. The privacy notice now says applications are kept for up to one year.
- **Solutions diagram (For Business):** the hot-water riser now reaches every floor, Floor 1 included.
- **Design review fixes (2026-11-06):**
  - On For Business, the header's phone number was dark on the dark photo. It now shows white until the bar turns solid.
  - On product pages the benefit cards always fill their rows: 4 in one row, 5 as 3 + 2, 7 as 4 + 3 (13 products had a gap on the last row). On tablets an odd last card spans the row.
  - Spec tables use narrower header cells, so most fit the page. The two that still scroll sideways (Deron air-to-water and Deron pool, 15 columns each) show a soft shadow at the right edge until you reach the end.
  - Small notes and labels used a grey at 2.6:1 contrast. It is now 4.7:1 on white (WCAG AA); the footer's small print went from 3.0:1 to 4.7:1.
  - On phones the Water Heaters grid cards say "Add", then "Added", instead of an "Add to quote" that broke onto two lines. The button still reads the full product name to screen readers.
- **Type (2026-11-06):** section and page headings keep the thin grey gradient, but their first line is now weight 500 and the second stays at 300 (`::first-line`, so it follows the wrap on phones). The homepage hero title stays all thin. Reading text went up to at least 14px (product card descriptions, timelines, process steps, job and plan text, spec tables), consent lines to 13.5px, form field names to 13px, small print and hints to 12.5 to 13px, uppercase labels and tags to 11.5 to 12px (11px for the hero's brand chips, so they stay on one row). `npm run test:pages` now fails if any page shows sentence text under 12.5px or anything under 11px (10.5px on phones).
- **The banner that closes each page fits the page (2026-11-06):** Water Heaters: "Ready for a quote?". Products and Compare: "Not sure this is the one?", opening the finder (`water-heaters#finder`). For Business and Projects: "Planning a building?", booking a site survey (`contact?type=project`). Service: "Hot water stopped?" with the service number 0956 416 0815. About keeps "Not sure what you need?". Careers, Contact and Privacy end with their own content, so they have none. The wording lives in `CTAS` in `tools/lib.mjs`; a page picks one with `cta:`.
- A quote button that's been pressed shows a tick instead of the plus.
- **A shorter homepage top on phones (2026-11-06):** the Gratek card and the temperature dial share one swipeable row (the next card peeks in), the three stats sit in one row, and the "12 brands" bubble gives way to the brand wall just below it. The hero went from 1,464 to 1,190px and the first heater card moved up from 2,442 to 2,102px on a 390px phone. Desktop is unchanged: the row is `display: contents` there, so the cards keep their places around the heater. Lighthouse (phone) after the change: 97, 97, 93.
- **For Business: "One System, Four Parts" is the page's signature section (2026-11-06).** It moved up to sit right under the dark hero, on a dark band of its own. On desktop the diagram stays in view (plain `position: sticky`, no scroll hijacking) while the four parts scroll past beside it: Heat, Store, Move, Return. The part in the middle of the screen lights up in the diagram, its pipes flow and the rest dims. Each part links to the equipment DPY installs for it (Deron heat pumps, HAASE tanks, Wilo pumps, Aquaplast pipes). On phones and tablets the diagram sticks to the top of the screen and slides sideways to the part being told; it can still be swiped. The diagram's labels are larger, so they read at the smaller desktop size. Reduced motion: no flowing pipes, no sliding, the highlight changes instantly. Lighthouse (phone): performance 100, accessibility 100.
- **Round 2 (2026-11-06, from Mark's check of the local site):**
  - **How it works, on every product page.** A diagram in the For Business style, drawn for the kind of product (instant, storage, heat pump, solar, storage tank, pump, pipes, AC·THOR, exhaust fan) and adapted to it: multipoint heaters feed a sink too, Gratek models show their built-in pump, each heat pump shows its real heat source (outdoor air, ground or river water, a pool), the all-in-one 5 Star shows the tank in the same unit, and the Rotex Sanicube shows drinking water heated in its stainless coil. HAASE has its own drawing, redrawn from DPY's diagram (an energy store whose heat reaches the showers through a fresh water unit); DPY's original image (756 px wide, blurry when shown full width) was removed on 2026-11-09, since the drawing shows the same system; Enermax is shown as a heat exchanger tank and Champion as a direct storage tank. Re-read on 2026-11-06 with an engineer's eye: the instant heater's switch-off order (heater off before the tap), and no claims about timers, displays or pressure gauges a model may not have. Numbered markers match four steps beside it; pointing at a step lights its marker, and while the diagram is on screen the steps play in order. Under it, "How to use it": four general steps, marked as general guidance (`src/howto.mjs`).
  - **Range cards on the homepage:** the photo and the name open the product shown (Aquapower A35M / A55, Rheem, 5 Star integral, 5 Star solar), with the photo gliding into the product page.
  - **Savings calculator corrected.** It divided the electric heater's draw by 3.5, counting the heater's losses twice, and used ₱12/kWh; every figure was about 20% low. It now works from the heat needed and starts at ₱15/kWh (Meralco's household average, October 2026). The chat assistant and the For Business text say the same.
  - **For Business, step by step:** the highlighted part now follows the step you are reading (the heading nearest the diagram's middle), checked every 40px down the section at desktop, tablet and phone size. The "Trusted by" logos sit in one even row of five (three on narrow phones). The "Try the savings calculator" button pointed at the For Business page itself; it now opens the calculator on the homepage.
  - **Contact:** the quote form uses the same two-panel design as the homepage and Service (a red sales panel beside the form), with the contact cards in one row of four above it.
  - **Sales numbers together:** "0933 867 2954 / 0915 245 3528" wherever the site says "call or text" (phone menu, Contact, the homepage quote panel, the assistant). Buttons that dial keep the main line. A phone number never breaks across lines.
  - **Copying and dragging:** pictures and links can't be dragged off the page. With a mouse, phone numbers select like text, so they can be copied (a browser won't drag-select inside a link); on touch screens they stay tap-to-call.
  - **The "12 brands" bubble** shows Gratek's "g" mark only.
  - **Logo walls fill their rows:** Projects shows 8 a row (all 32 in four rows; each filter fills or centres its rows), and the homepage wall keeps 8 a row down to tablets and 4 on phones.
  - **Compare:** the product picker is styled like the site's other fields, and the closing banner says "Ready for a quote?".
  - **Homepage privacy link** pointed at a `#privacy` that didn't exist; it now points at the Privacy page and still opens the pop-up.
- **Specifications on every product page (2026-11-06).** 21 products have spec tables; the other 3 say plainly why not and offer the sheet with a quote (the button opens Contact with the product in the quote list and the request written in). New tables, each from a source we could check:
  - **my-PV AC·THOR 9s, AC·THOR i, Power Meter:** my-PV's own datasheets (download.my-pv.com).
  - **HAASE (11 common sizes)** and **Rotex Sanicube (SC 328/0/0, HYC 544/0/0):** DPY's own HAASE catalogue and Rotex brochure, the PDFs linked from DPY's product pages (read from the scanned pages).
  - **Aquaplast PP-R pipes:** the maker's published product lines (Aquaplast by Formül Plastik, Turkey; the print on DPY's own pipe photo reads "...RMUL COMPOSITE PIPE - TSE"). Only the unambiguous data is shown: pressure classes, outer diameters 20 to 125 mm, 95°C, standards. The maker's tables give no units for wall thickness, so those columns are left out.
  - **On request:** Wilo (DPY names no model; the pump is chosen per building), Enermax (no maker data found; only an Australian importer) and Katen (nothing published by Katen, Gratek or DPY).
  - **Found while checking, for DPY:** DPY's page calls the AC·THOR i "6KW"; it is a 0 to 3.6 kW unit (6 kW only with a second 3 kW element). DPY says the AC·THOR 9s suits single, two or three phase supplies, while my-PV's datasheet lists a three-phase connection (the page says so and invites a question). The Power Meter's sensors take cables up to 10 mm across, not "10 mm²". The Katen BPT12-13A is a ducted ceiling fan (round duct collar in DPY's photo), not a wall or window fan; the site now says so.
- **A description on every product page (2026-11-07).** An Overview section under the header, two short paragraphs per product: what it is and how it works, then the facts that matter. Written only from facts already on our pages and spec sheets (DPY's live pages list features, not descriptions), so nothing new to confirm beyond the items below. The same text is the product description in the page's structured data for Google.
  - **my-PV, made consistent:** the AC·THOR 9s no longer says "1 to 3 phase" anywhere (header, key figures, features and Compare now follow my-PV's datasheet: a three-phase connection, ask about yours). The AC·THOR i shows 0 to 3.6 kW, as the datasheet says, in place of 0 to 3 kW.
- **How it works, For Business style, on every product page (2026-11-09).** The diagram stays in view while its four steps scroll past; the step being read lights its parts of the drawing and its number, and the rest dims, as in the For Business system section. Tapping a number scrolls to its step. "How to use it" is now its own section below. On phones the drawing sticks under the menu bar.
- **For Business, menu bar over the diagram (2026-11-09):** scrolling back up on phones and tablets no longer hides the top of the stuck system diagram.
- **HAASE (2026-11-09):** the blurry "How it fits in" image (DPY's 756 px diagram) is gone, since the drawing above shows the same system; the drawing labels the return pipe "Back to the sources" and keys orange as "Solar or chiller heat".
- **Sharper photos (2026-11-09):** the For Business building photos now load their 1,600 px version (they were cropped from the 800 px one). The product photos are already DPY's originals (for example the 5 Star heat pump is 139 x 411 px on dpymi.com.ph), so they look soft on high-density screens; sharper ones need DPY's original files or the makers' press images.
- **Header (2026-11-09):** it no longer hides while scrolling; it stays, and gets a little shorter (76 to 62 px) once the page scrolls. Sticky bars and diagrams sit just under it.
- **Service form (2026-11-09):** a Warranty choice (support@ now covers warranty), and the Brand list has every brand DPY sells (Rotex, Enermax, Wilo, my-PV and Katen were missing). The footer link reads "Service & warranty".
- **Branches and hours (2026-11-17, per DPY):** the site shows three branches, Manila (head office, Pasig), Cebu and Davao; Boracay and Iloilo are removed from the branch map, the branch cards, the quote and service forms, the assistant and the homepage's business data for Google, and "five branches" now reads three. The "Also sold in Baguio City & Tagaytay" pins and note are removed from the map and the assistant too. Hours are Monday to Saturday, 8 AM to 6 PM everywhere (the business data says 18:00). Older notes below that mention five branches describe the site before this change.
- **Blog (2026-11-17):** seven sample articles, a Blog page with topic filters, the three newest on the homepage, and "Blog" in the header and footer. See "Blog" below.
- **Careers: a page for every opening, and an admin page for DPY's staff (2026-11-09).** See "Careers admin" below.
- **Email addresses (2026-11-09):** service@ became **support@dpymi.com.ph** (service, maintenance and warranty) everywhere, and **hello@** is shown for general inquiries on the Contact page and in the footer. See "Email addresses".
- **Checked** at 390, 820 and 1440 wide on every page: no sideways scrolling and no script errors. The three request forms were driven through each outcome (sent, not set up, a field to fix, too many requests). The Careers form was checked at phone and desktop size: Apply picks the role, missing fields and a missing CV are marked, an image file is refused, the file shows in the box, it sends with the CV, and the email fallback asks for the CV.


## Performance (checked on Intel UHD integrated graphics)

| Screen | Idle | Scrolling |
|---|---|---|
| Desktop | about 140 fps | about 96 fps |
| Phone size | about 140 fps | about 131 fps |

**Light mode.** On touch screens, PCs with 4 or fewer CPU cores, and data-saver connections, purely decorative loops stop: hero steam, card float, hotspot pulses, heat-wave and drop loops, and step rings. Everything interactive still animates. The chat drop's colour change is now an opacity cross-fade between two ready-made drops, instead of an animated SVG gradient that repainted the always-visible button every frame. On a phone-size screen with the CPU slowed 4×, the idle frame rate went from 32 to about 102 fps and scrolling from 28 to about 66 fps.


How it stays fast:
- **Hero blur:** baked into `hero-steam-soft.webp`, not applied live.
- **Frosted panels:** a pre-blurred copy of the photo, not `backdrop-filter`.
- **3D cutaway:** Three.js no longer loads with the page. It downloads and builds the scene in the first idle moment after the page loads (or earlier if you scroll toward it), so it never stalls a scroll. Shaders compile in the background, shader error checks are off, it's capped at 1.25× resolution, and the render loop stops completely while the tank is off screen.
- **A smooth opening:** the hero intro starts only once the page has painted. The 3D tank builds after the intro and the dial sweep (about 6.5 s in), in small steps. The entrance animations further down are set up in an idle moment after the first paint. The page is re-measured for scroll animations once, after the intro, instead of twice during it. Hidden heaters do not pulse, and the heat waves only move while visible.
- **Native scrolling everywhere.** The smooth-scroll library (Lenis) was removed (October 2026): on Intel UHD it made the browser repaint large parts of the page on every frame. Without it, scrolling the whole homepage draws about 1.5x as many frames (typical frame 7.0 ms instead of 9.7 ms) with fewer slow frames. Chrome already scrolls smoothly with a mouse wheel, and the How It Works tank eases after each wheel step (scrub 0.5).
- **Branch map:** the map library is parsed when the browser is idle, and the fly-in waits until the map is on screen.
- **Scroll work:** entrance animations stop listening to the scroll once they've played. The temperature dial places its knob by maths instead of measuring the SVG path each frame, and plays one intro sweep instead of two overlapping ones.
- **Logos:** the unneeded multiply blending on the brand and client logos is gone (they sit on white cards).

Measured on this PC: the page is ready (DOMContentLoaded) in 0.72 s instead of 1.23 s, the longest start-up freeze fell from 493 ms to 183 ms, and the worst freeze while scrolling on desktop is back to about 70 ms.
- **Loops:** they pause when their section is off screen.

## Email addresses

The site uses role-based addresses. Each one should forward to the people who handle it:

| Address | Used for on the site |
|---|---|
| hello@dpymi.com.ph | General inquiries: footer, Contact page, the assistant's "Email us", Google business data (company and branches) |
| sales@dpymi.com.ph | Quote form, every "Get a Quote", footer "quotes", sales contact in the business data |
| support@dpymi.com.ph | Service, maintenance and warranty (was service@ until 2026-11-09, per DPY): Service form, Contact page, footer, the assistant, customer-service contact in the business data. DPY's list said "dpymy.com.ph" for sales@ and support@; that domain has no mail records, so dpymi.com.ph is used |
| privacy@dpymi.com.ph | Privacy notice (Data Protection Officer) |
| careers@dpymi.com.ph | Careers application form (and its email fallback) |

## Careers admin (job openings)

Each opening has its own page (`/careers/sales-engineer-manila` and so on): what the role involves, what DPY looks for, what DPY offers, and an Apply button that opens the Careers form with that role already picked. DPY's staff add, edit, close, reorder and remove openings themselves at **`/admin`**, and changes show on the site within a minute, with no rebuild.

- **How it works:** the openings are stored in a Cloudflare KV namespace bound as `JOBS`. The Worker (`worker/careers.js`) draws the Careers list and each role's page from it, and adds the open roles to the sitemap. Until the first save, everything comes from `src/jobs.json` (the six openings on dpymi.com.ph). Each save keeps the previous list for 60 days (`history:<rev>` keys), in case something must be put back. If two people edit at once, the second save is refused and that person gets the latest list, with what they typed kept, to save again. This check is best-effort: KV copies take up to a minute to reach other Cloudflare locations, so two saves from different cities within the same minute could still overwrite one another (the earlier list is in history). For a few HR editors that is fine; if many people will edit, move the list to a Durable Object, which gives one strongly consistent copy.
- **Who can get in:** Cloudflare Access asks for a work email and sends a one-time code. The Worker also checks Access's signed token (`worker/admin.js`), so the admin stays shut if Access is missing or misconfigured. Without the settings below, `/admin` says "not switched on yet".
- **Sample text:** the six roles' details (duties, requirements) are samples written for the prototype, marked as such on each page. DPY's HR replaces them by editing each role. Closed roles keep their page, which then says the position is filled.

**Switching it on (one time, in DPY's Cloudflare account):**

1. **Storage:** nothing to do. `wrangler.jsonc` names the `JOBS` binding without an id, so the first deploy creates the namespace and later deploys reuse it.
2. **Access:** Zero Trust (free for up to 50 people) > Access > Applications > Add an application > Self-hosted. Add the site's domain twice, with the paths `admin` and `api/admin/*`. On the prototype address (`*.workers.dev`), the Worker's Settings > Domains & Routes has an "Enable Cloudflare Access" switch for workers.dev, but that protects the whole address, so use it only once the site is on its own domain or edit the created application down to those two paths. Policy: Allow, with the HR staff's emails (or "Emails ending in @dpymi.com.ph"). Login method: One-time PIN.
3. **Worker settings** (Workers > prototype > Settings > Variables and secrets, as Text): `ACCESS_TEAM_DOMAIN` = the team domain (e.g. `dpymi.cloudflareaccess.com`), `ACCESS_AUD` = the application's "Application Audience (AUD) Tag".
4. Open `/admin`, enter a listed email, type the code from the inbox.

**Testing locally:** put `ADMIN_DEV=1` in `.dev.vars` (never committed). It opens `/admin` without Access, and only on localhost. Local saves go to `.wrangler/state`; clear them with `npx wrangler kv key delete jobs --binding JOBS --local`.

## Blog (guides and news)

`/blog` lists every article, with the newest featured and topic filters (Guides, Tips, For Business, News; `/blog?topic=business` links straight to one). Each article (`/blog/<article>`) has a cover picture, a contents list beside the text on wide screens, a "Talk to an engineer" box, the products it mentions, and more articles. The homepage shows the three newest, between the branches and the quote form, and "Blog" is in the header menu and the footer.

- **Where the articles live:** `src/articles.mjs` (title, topic, date, cover picture, summary, body, related products). `node tools/build.mjs` makes the pages, the homepage teaser and the sitemap entries. Read times are worked out from the text.
- **The seven articles are samples**, marked as such on the Blog page and at the end of each article. They are written only from facts already on the site (product pages, spec sheets, the For Business page, the savings calculator with the same numbers: 60 showers a day at ₱15/kWh is about ₱241,000 a year electric and ₱65,000 with a heat pump). No client news, names or figures are made up. DPY's team should review them, and add real news (projects, events, awards) with their own photos.
- **Cover pictures:** the Pexels stock photos on the site (bathroom, plant room, technician), DPY's own renders and team photo, and the AC·THOR product shot.
- **Later:** the same admin page as the job openings could manage articles, if DPY's staff will write them.



Where dpymi.com.ph has no information, the prototype uses realistic sample content. Replace it before launch:

| Where | Sample used |
|---|---|
| Testimonials (under the client logos) | Three sample reviews: a Boracay resort engineer, an Iloilo hospital facilities head and a Pasig condo owner. Swap in real customer quotes with their permission. Until then the page labels them **Sample** (the `.tm-note` line in `index.html`; remove it with the samples). |
| Branch hours | Mon–Sat, 8:00 AM – 6:00 PM, closed Sundays and holidays (branch card and assistant) |
| Hero stat | "5 Branches nationwide", matching the branches page |
| Privacy notice | Job applications kept 1 year (new section, for the Careers form); retention of 5 years after the last transaction; hosting and email providers as processors; "Last updated: October 2026" |
| Viber / Messenger | Viber on the sales number 0933 867 2954; Messenger via the Facebook page |
| Savings calculator | 40 L per shower warmed 27→42°C (0.70 kWh of heat); electric heater 95% efficient; heat pump COP 3.5 on the heat itself; solar covering 65% with an electric backup; ₱15/kWh default (Meralco household average, October 2026: ₱15.06). Update the default rate once a year. Checked 2026-11-06: the old version divided the electric heater's draw by 3.5, counting its losses twice, and used ₱12/kWh, so every figure was about 20% low. |
| Gratek "Aquarius" and quiz recommendations | General guidance, following the Solutions section |
| Branch pins and walk views | Google Maps listings and nearest Street View; Davao uses the website address (Camella Northpoint); Boracay shows the Station 2 area |
| Stock photos | All from Pexels, free for commercial use under the Pexels license, 2400 px with an 800 px copy (since 2026-11-20): bathroom `shower.webp` (Pexels 7031878), plant room `plant.webp` (20046689, a heat pump with insulated tanks), technician `technician.webp` (34938442), For Business hero `business-hero.webp` with a tall phone crop and `og-business.jpg` (16714960, a beachfront resort hotel). DPY's renders, team and HAASE photos are the 1920 px copies from dpymi.com.ph; larger originals are still needed from DPY |
| Careers | One-line role descriptions (the live site lists titles only) |
| Service page | The quick checks, the maintenance checklist and the reply wording are general good practice; DPY's service team should check them |
| About page | The one-line meaning under each value (the core values themselves are with DPY's management); the opening statement ("Since 2001, one team...") is written from the facts on the page |
| Water Heaters compare table | Upfront and running cost shown as low / medium / high, as general guidance |
| Rotex Sanicube | No photo on the live site ("coming soon"), so the page shows the brand name |
| How it works / How to use it (product pages) | General explanations and general care steps by kind of product, written for this prototype (`src/howto.mjs`). DPY's engineers should check them, especially the use steps and figures quoted from the specs (60°C, 92 to 96%, under 5°C a day, 260°C fusion) |
| For Business, "Restaurants, Gyms & Offices" tab | Uses the home bathroom stock photo (`shower`). Replace with a photo from a restaurant or gym DPY has fitted |

## Notes

- **Photos from dpymi.com.ph:** the product photos, partner logos, team and installation photos, and project renders come from DPY's own site, so confirm they can be reused on the new site.
- **Stock photos:** the bathroom, plant room, technician and For Business hero photos are Pexels stock photos, not DPY's own.
- **Rheem photo:** only a small one exists on the site, so ask DPY for larger product shots.
- **Illustrative content:** the hotspot labels, the dial and the 26–50°C demo are generic. The 3D model follows the look of Rheem's electric storage heaters but isn't an exact model, so DPY's engineers should check the parts and the 50°C set point. Confirm DPY may show the Rheem logo this way (as a Rheem distributor this is normal, but check).
- **Content to confirm with DPY:** 100+ references, the brands carried, and whether free consultation covers projects. The buttons open an email to sales@dpymi.com.ph.
- **To confirm for the inner pages:** which branch list is right (see below); whether the six job openings are still open, and the careers@ address; whether ENERMAX, GRUNDFOS, SYSTEM AIR and KATEN are still carried; whether Rotex Sanicube or Enermax is the current heat-exchanger tank (the Rotex page shows an Enermax image); warranty terms for the storage heaters, heat pumps and solar; the year Gratek was formed.

## Found on the live site (October 2026 check)

- The server's firewall (Mod_Security) turns away anything that isn't a normal browser, which may also stop Facebook and Messenger link previews and some search tools.
- **Empty pages:** Services and Preventive Maintenance; a second "Where to Buy" page at `/contact-us/contact-us-2/`; five heat-pump subcategory pages; "Integral Heat Pump" shows "No results". The Champion, Exhaust Fan, Aquaplast and Wilo product pages have no description.
- **Branches don't match:** the Branches page lists Manila, Iloilo, Davao, Cebu and Boracay; the Contact page lists Manila, Davao, Iloilo, Boracay, Pasig, Baguio and Tagaytay.
- **Homepage brands vs product pages:** ENERMAX, GRUNDFOS, SYSTEM AIR and KATEN are on the homepage but have no product page; Wilo, Rotex and my-PV have pages but aren't on the homepage. Wilo pumps are filed under Heat Pumps.
- **Typos:** "Exaust Fan" (also in the page address), "EFFECIENCY", "DEHUMINDIFICTION", "achor", "was birth upon".
- **The AC·THORi page** is titled "6KW" but its text says 0–3 kW.
- **Spec sheets are images,** so they can't be read by search engines or zoomed on a phone (the new product pages type them up). A few printed values look wrong on the sheets themselves: the 5 Star heat pump's power supply "220-240/150" and 100 L size "560/1370"; Everhot "ERAS0120" without the G; the solar absorber area "2m".
- **Registration numbers** (DTI and SEC) are published on the About page.

Added in the November 2026 check:
- **`robots.txt` says "Sitenap"** instead of "Sitemap", so search engines don't find the sitemap from it.
- **The sitemaps are stale:** the product list was last updated in October 2024.
- **The footer says © 2022.**
- **Phone numbers to confirm:** the top bar shows **6733 3712**, which this prototype doesn't list. The footer's landlines **576-14-37** and **400-83-69** have 7 digits, but Metro Manila numbers have needed a leading 8 since 2019 (so 8576-1437 and 8400-8369), if they still work at all. The only email shown on the live site is admin@dpymi.com.ph (we can't see which mailboxes actually exist), so DPY should confirm that every address this prototype uses (see **Email addresses**) exists, or is created or forwarded, before launch.
