# Car PDI Masters website — notes for Claude

Read this first. It replaces re-exploring the repo at the start of a session.

## Owner and how to work
- Owner writes Hinglish; reply in Hinglish, short and plain.
- Owner does not want long manual setups (cloud consoles, keys, env vars). Do not propose new tools or integrations that need such steps; prefer what is already connected (Windsor, Zapier, Metricool, Gmail). If a manual step is truly unavoidable, keep it to one or two clicks and say why first.
- **Google reviews: "review check karo / reply kardo" = use Zapier, never Windsor and never ask for a screenshot (owner was annoyed 2026-12-13 that this was forgotten).** Steps: Zapier app Google Business Profile (`GoogleMyBusinessCLIAPI`) → "Make API GET Request" on `https://mybusiness.googleapis.com/v4/accounts/109328370752267351267/locations/10469447181560292991/reviews` with `pageSize=50` (lists every review with its `reviewReply`) → draft replies for those with no `reviewReply` → show the owner → after approval post each with the "Create Reply" action (`review_name` = `accounts/109328370752267351267/locations/10469447181560292991/reviews/<reviewId>`). Signature "— Team Car PDI Masters". Never touch the Agrika Tour & Travels location.
- GBP posts: before creating one, list `.../localPosts?pageSize=10` (same Zapier GET action) to see LIVE and SCHEDULED posts, so the same topic is not posted twice on one day (14 Dec a duplicate used-car post had to be deleted). Create with the "Create Post" action (topic STANDARD, CTA BOOK/LEARN_MORE/CALL), only after the owner says ok. Allowed claims only.
- Standing approval: if a change is clearly valuable, make it, open a PR, merge it and let it deploy. Don't ask again each time.
- Goal: rank #1 for car PDI searches in Delhi NCR, a premium professional site, more bookings.
- Work in small shippable steps (branch → PR → merge → deploy → verify live), so a usage limit never leaves work half-done.
- Experience claim: "5,000+ cars inspected" and "inspecting cars since 2018". Never write "10+ years".
- **Never risk a penalty or spam (owner, 2026-12-08, standing rule).** No fake/paid/incentivised or family reviews, no paid or spam backlinks, no hidden text or keyword stuffing, no doorway or copy-paste pages, no cloaking, no fake stats or claims, no bulk or unsolicited messages to customers, nothing that breaks Google, Google Cloud or Indian IT Rules. If a request would risk a penalty, say so plainly and offer a safe way.
- Google Cloud emails: the quarterly "[Legal Update] … Terms and Policies" reminder is general and needs no action. Essential Contacts on My First Project (project-8b3a3275-…) is set (All = owner's Gmail). Billing account verification (2026-12-09): identity accepted, proof of address still needed. A downloaded e-EPIC PDF is not accepted (billing support confirmed); it needs a photo of the physical card (front and back) or a phone/utility bill under 60 days old in the owner's name. The owner has ordered a replacement PVC voter card (Form 8) and will upload it when it arrives. Never ask for or handle the documents; the owner uploads them only on the console verify page. Payment functions run on this billing account.
- Phone is always 99711 16411. "Book" buttons go to `/#booking`. See `DEPLOY-WEBSITE.md`. Never edit `scripts/check-website.js` just to make it pass.

## Site and deploy
- Static site on Firebase Hosting, www.carmasters.co.in. Repo IshaanGaur/car-pdi-masters, branch `main`.
- Merging to `main` runs `.github/workflows/deploy-website.yml`: build chain, deploy, live checks, then IndexNow submit of every sitemap URL.
- Build chain (`firebase.website.json` predeploy, mirrored in `.github/workflows/check-website.yml`):
  `enhance-seo-pages → generate-brand-model-pages → apply-seo-meta → add-new-car-pdi-links → add-nearby-area-links → unify-layout → minify-css → check-website`.
  - `generate-brand-model-pages.js` writes `car-pdi/**` (127 model pages + brand hubs, not in git) and the model part of `sitemap.xml`.
  - `unify-layout.js` replaces every page's header, contact strip and footer and normalises button wording. Edit the footer and nav there, not in the pages.
  - `add-nearby-area-links.js` adds "Nearby areas" links to Delhi and Gurugram locality pages.
  - `minify-css.js` minifies `style.css` only at deploy. The readable source stays in git. It always writes to the repo next to the script, so never run it by hand; use `scripts/audit/run.sh`, which builds in a temp copy.
- PRs: GraphQL is blocked, so use the REST API:
  - Create: `gh api repos/IshaanGaur/car-pdi-masters/pulls -f title=… -f head=BR -f base=main -F body=@file`
  - Merge: `gh api -X PUT repos/IshaanGaur/car-pdi-masters/pulls/N/merge -f merge_method=merge`
  - Deploy status: `gh api "repos/IshaanGaur/car-pdi-masters/actions/workflows/deploy-website.yml/runs?branch=main&per_page=1"`

## Admin panel (car-pdi-masters-admin.web.app)
- There is no source repo for it: it is the built bundle on branch `admin-panel-ev-luxury` (`admin-panel/assets/index-cpmNcr1.js`), patched by string replacement. Pushing that branch runs `.github/workflows/admin-panel.yml`, which clones the live release and swaps in `index.html` and the bundle. Rename the bundle on each change (cache is 1 hour) and update `index.html` and the workflow.
- Bundle is now `index-cpmCsv3.js` (2026-12-15): Delhi "Other areas" in the sync list (`nC`, 100 locations) and a "Download CSV (n)" button on Bookings (exports the filtered rows).
- Locations (Firestore `locations`): the booking form lists docs with `status == ACTIVE` and `enabledForOrders == true` as "Area, City". IDs are the area slug for Delhi and `city-area` for other cities.
- Booking form (2026-12-15, owner request after customer complaints): City select + typed Area (datalist suggestions), like CarParakh. A typed area that matches an active `locations` doc uses that doc; any other area uses the city's catch-all doc ("Other areas"/"Other sectors"/"All areas"). Delhi needs an active "Other areas" doc for unlisted Delhi areas. Also saves inspectionCity, inspectionArea, inspectionPlaceType, pincode, mapsUrl.
- "Sync All 99 NCR Locations" (2026-12-08) writes 74 Delhi areas (`nC`) plus Gurugram 14, Noida 7, Greater Noida, Ghaziabad 2 and Faridabad (`nCX`). Existing docs keep their status, so paused or removed areas stay that way. Add a city's areas to `nCX` when new locality pages go live.

## Prices (GST included)
- GST (owner, 2026-12-12): Car PDI Masters itself is not GST-registered (turnover under ₹20 lakh), but customer billing is done through Car Parakh, which invoices with GST, so "GST included" on the site is correct. Do not remove it or flag it again unless billing moves to Car PDI Masters.
- Standard PDI ₹1,999 (book ₹499, balance ₹1,500).
- Comprehensive 360° PDI ₹2,499 (book ₹499, balance ₹2,000).
- EV Car PDI ₹2,999 (book ₹499, balance ₹2,500).
- Luxury Car PDI ₹4,999 (book ₹1,999, balance ₹3,000).

The source of truth is Firestore `pricing/current`, edited in the admin panel (car-pdi-masters-admin.web.app). `site.js` fills every `data-price="…"` element from it, and `config/pricing.json` is the fallback. Price page: `/car-pdi-price.html`.

## Payment functions (8 Dec 2026)
- CI deploys `cpmCreateBookingRazorpayOrderV1` and `cpmConfirmBookingRazorpayPaymentV1` from `functions/index.js`. A paid booking moves NEW/PAYMENT_PENDING → CONFIRMED (same rule as the Admin panel; inspector assignment needs CONFIRMED + PAID). Balance payment is separate (`balancePaymentStatus`).
- `cpmRazorpayPaymentWebhookV1` is NOT deployed by CI. The live webhook (deployed 18 Oct) uses secret `LiveWebhookSecret` and returns 404 for unknown orders; the repo uses `RAZORPAY_LIVE_WEBHOOK_SECRET` and returns 200. Check which secret matches the Razorpay dashboard before ever deploying it.

## Firestore rules
- `firestore.rules` in this repo is the live rules file (copied from the console on 8 Dec 2026, owner approved). Edit it here, not in the console, or the next deploy will overwrite the console change.
- `.github/workflows/deploy-firestore-rules.yml` runs `scripts/firestore-rules-test.mjs` in the emulator and deploys only if every test passes.
- A website booking is accepted only if its plan and prices match `pricing/current` (`validPlanPrice`). New plan or packageId on the site = add it to `validPlanPrice` and the test, or bookings for it are refused. Before 8 Dec 2026 Luxury and EV bookings were refused this way.

## Booking form
- The form is injected by `site.js`.
- Car make, model and variant come from `assets/car-data.js` (luxury makes and models with flag 2 → Luxury plan; EV models with flag 1 → EV plan).
- `enforceCarPackage()` locks the plan to suit the chosen car.

## Design
- One navy theme on every page. The theme, spacing and grid layers are at the end of `style.css`, scoped with `html body:not(#cpm-a):not(#cpm-b)` so they win over older rules.
- Don't add light or white cards.
- Sections use 56px padding (40px on phones).

## Checking changes
`bash scripts/audit/run.sh /some/tmp/dir` builds a temp copy exactly like the deploy, serves it and audits every page. It checks:
- JS errors and horizontal overflow
- low-contrast text
- leftover white cards
- squeezed cards on phones
- big empty gaps

- PDF links must have `target="_blank"` (check-website.js enforces it).

Known harmless results:
- the Shalimar Bagh whitespace text node
- the booking-section gap of about 205px
- "before footer", which is the brand logo strip

## SEO data
- Bing Webmaster (2026-12-12, 3 months): 130 impressions, 2 clicks; sitemap Success, 295 URLs; AI Performance 2 Copilot citations. Top Bing queries: "pdi report" / "pdi report format" / "pdi report sample" (pos 6-8, served by /sample-report.html), model checklists (Sierra, XEV 9e, Grand Vitara, Harrier, Brezza: pages exist), local (Preet Vihar 3.3, R.K. Puram 4, Dwarka 5). After the freeze: consider strengthening /sample-report.html for "PDI report format/sample"; Tata Sierra EV has no model page (/car-pdi/tata/sierra-ev/ is 404).
- Google Search Console is connected through the Windsor.ai MCP: connector `searchconsole`, account `https://www.carmasters.co.in/`. The free plan only gives the last 30 days, so use `date_preset: last_28d`.
- Findings from 2026-12-04 (28 days):
  - Big Delhi and Gurugram head terms rank at positions 25–40: "car pdi service in delhi" (301 impressions), "new car pdi" (226), "pdi in delhi" (214), "car pdi gurgaon" (118).
  - "car pdi service" (position 6) and "new car pdi service near me" (position 5) get impressions but almost no clicks.
  - Locality pages already rank in the top 3.
  - "<model> pdi checklist" searches appear (XUV 7XO, Sierra, XEV 9S).
- Done 2026-12-04:
  1. Delhi and Gurgaon pages strengthened for the head terms (price and why-us sections, descriptive anchors site-wide).
  2. New titles and descriptions for the home, Delhi, Gurgaon and Used Car PDI pages. These are in `scripts/apply-seo-meta.js`, which overrides page titles at build.
  3. Model pages have a 10-step "<Model> PDI Checklist" section and FAQs on the checklist and the price (the price follows the booking-form package from `assets/car-data.js`). Titles read "<Model> PDI Checklist & Inspection in Delhi NCR".
- Design rule: text inside cards is white or light grey, never blue. `scripts/audit/blue-text.js` checks this.
- Next SEO steps:
  1. Re-check the positions and CTR of the step 1 and step 2 queries in GSC after 2–4 weeks.
- Done 2026-12-05:
  1. Luxury page has a "Recent Luxury Car Inspections" section with real photos (`assets/inspections/`, number plates blurred). Social copies are in `assets/social/`.
  2. The Car PDI guide has a "PDI meaning: quick answers" block with FAQPage schema.
  3. New guide `blog/how-to-choose-car-pdi-service-delhi.html` ("best car pdi service in delhi").
  4. Open Graph tags added to all guides.
  5. `/services/pre-purchase-inspection.html` now 301s to Used Car PDI.
- Google Business Profile review link: https://g.page/r/CRtXvRV6PV_9EBM/review (in the footer via `unify-layout.js`; the profile URL without `/review` is in the home page `sameAs`).
- LinkedIn company page: https://www.linkedin.com/company/car-pdi-masters/ (in the home page `sameAs`).
- Listings started 2026-12-12: Mappls (MapmyIndia) business added, Mappls Pin 4we6qb (https://mappls.com/4we6qb), category "Automotive Repair" (no inspection category), address "Opposite OPG World School, Dwarka, New Delhi 110075"; waits for Mappls validation, then check phone/website/hours. Apple Business Connect: account (admin@carmasters.co.in) and location draft made, but organisation verification is stuck: Udyam uploaded, second method needs GST, a utility bill or domain TXT, and "Generate TXT Record" fails with "Unable to add domain". Retry once later; otherwise park until a bill or GST exists. Update same day: Apple then gave a TXT code only for www.carmasters.co.in; www is a CNAME to Firebase, so a TXT cannot sit there. The owner added `apple-domain-verification=...` as a TXT on @ in GoDaddy (harmless, leave it); Verify did nothing. Method 2 = Government-Issued Business Licence (Udyam PDF) is filled; the Business ID (Udyam number) match failed even though the Udyam enterprise name is CAR PDI MASTERS. Park Apple unless it verifies on a later retry. Never publish the house address (organisation address in Apple is private). Next listing: Sulekha (free only).
- Social profiles are listed once, in the home page Organization `sameAs` (FB, IG, YouTube, LinkedIn, GBP, Justdial); the AutomotiveBusiness block keeps only GBP and Justdial. Do not add them to a second block (owner: no duplicates). Reddit was removed from `sameAs` on 2026-12-12 (account broken, server error); add it back only once the account works and has activity. The real username is **u/Carpdimasters** (one "s"; the old schema link `Carpdimasterss` was wrong). Account is not banned (14 Dec): comments vanish because AutoModerator removes posts from new, 1-karma accounts in r/CarsIndia etc. Plan: build karma with helpful comments, no links; drafts only, owner posts. **Reddit comment style (owner rule, 14 Dec):** write drafts in casual Hinglish, one or two plain paragraphs, like a normal person typing on a phone: no bullet or numbered lists, no bold/headings, no em dashes or curly quotes, no emojis, plain keyboard characters only, short sentences, a small natural typo or two is fine. Polished list-style English gets removed by AutoMod as AI-looking. Tailor each draft to the post (car model, city); never reuse the same text. Only fresh posts (1–2 days old). Update 14 Dec: even a plain Hinglish comment showed "Comment removed by Reddit" (sitewide spam filter, account-level flag, not AutoMod). Appeal submitted at reddit.com/appeals on 14 Dec. Pause all Reddit commenting until Reddit lifts the restriction; never make a new account (ban evasion). Add Bing Places only once the listing is live.
- The backlinks and citations pack was sent to the owner and is deliberately not in this public repo.
- Done 2026-12-07 (evening):
  1. llms.txt rewritten (facts, prices, booking steps, quick answers) and robots.txt allows all major search and AI bots (PR 274).
  2. Home schema: Justdial sameAs, hasMap, inspection hours 07:00-19:00 daily, phone/WhatsApp contactPoint 24h (PR 275). Justdial listing: https://www.justdial.com/Delhi/Car-Pdi-Masters-Opposite-Opg-World-School-Dwarka/011PXX11-XX11-261201183716-I5P5_BZDET
  3. Noida locality pages `locations/noida/sector-{18,62,63,76,137,150}.html` (PR 276). `add-nearby-area-links.js` now covers Noida. Next cities when the owner asks: Greater Noida, Ghaziabad, Faridabad (one city at a time, real local detail only).
  4. DLF Phase 3/4/5 pages made distinct; provider schema on location pages points to `#organization`.
  5. `models/buyer-notes.json`: model-specific "what to check" notes for the 30 most-sold cars, rendered by `generate-brand-model-pages.js`. Maruti Eeco has no model page yet.
- Decision 2026-12-08 (owner): keep the inline Punch and Harrier EV videos on home, location, model and guide pages. Search Console's "Video isn't on a watch page" status for those pages is expected, is not an error and does not affect ranking; don't swap the videos for thumbnails and don't click "Validate fix" again. Video rich results come from `/videos/*.html` (VideoObject uploadDate has +05:30).
- Done 2026-12-08 (PR 278): price tables styled site-wide, locality FAQ headings aligned, booking strip reads "₹499 (Luxury ₹1,999)", footer logo 44px on phones, Noida guides upgraded (videos, prices, sector links, FAQ), llms.txt lists Noida sectors and key localities.
- Done 2026-12-07: 14 model pages that were dropped on 2026-12-02 (they returned 404 while Google still showed them, some with clicks) are published again through `SEARCH_DEMAND_BATCH_A` in `generate-brand-model-pages.js` and `check-brand-model-pages.js`. Skoda Superb is not approved, so `/car-pdi/skoda/superb/` 301s to `/car-pdi/skoda/`. Before taking a model out of a publish set, redirect its URL instead of letting it 404.
- Finding 2026-12-08: Dwarka, Dwarka Sector 14/22, Saket, Mayapuri and Subhash Nagar lost most clicks from about 5–7 Nov (Dwarka 39 → 5 clicks, 28 days vs previous 28). The site overall grew (317 vs 218 clicks). Commit 055c99f (3 Dec) 301'd 8 Dwarka sector pages to dwarka.html; its message said they had 0 clicks, which was wrong (Sector 14 had 21). The Search Console branded-query change of 5 Dec only affects the Branded filter and does not explain this drop.
- Done 2026-12-08 (PR 283): the templated "Structured … information for customers in …" service-card text on 18 Delhi locality pages replaced with real descriptions; Dwarka page cleaned (no sector self-links, "based in Dwarka (110075)", nearby Mahipalpur/Kakrola/Matiala/Janakpuri); old Dwarka Sector cards on Palam, Kakrola, Matiala, Najafgarh collapsed into one Dwarka link.
- Done 2026-12-08 (PR 285, from the full audit): booking form time slots are 7 AM–7 PM (owner: "practically 7 to 7"; matches schema, GBP, llms.txt); "certified inspectors", "100% unbiased" and "advanced diagnostic equipment" removed from Karol Bagh, Green Park, Peeragarhi; "₹499 / ₹499" strips fixed; how-to-choose guide linked from the Delhi page and New Car PDI guide; model "other models" list is circular (every model gets sibling links); BreadcrumbList on all guides and contact-us. Don't claim certifications or "100%" anything.
- Done 2026-12-08 (PRs 287–289, after the Ahrefs Site Audit email): 15 old pre-restructure URLs (/delhi.html, /locations/<area>.html …) now 301; Open Graph + X card on model pages and brand hubs; dates on guide Article schema; brand hubs (`brandContent()` in `generate-brand-model-pages.js`) have a model/fuel/gearbox/price table, engine and gearbox checks naming the brand's models, one buyer-note point per model and a brand FAQ with FAQPage schema (now ~900–1,700 words). Everything comes from `models/catalog.json`, buyer notes and `pkg()`; keep it that way.
- Ahrefs Webmaster Tools project "Carmasters" (owner's account): Site Audit emails go to the owner's Gmail. `*.carmasters.co.in` shows ~550 referring domains with DR 0 while `www` shows 0; not yet checked what they are.
- Done 2026-12-09 (PR 316), FINAL, don't redo: model pages made unique. All 141 models have buyer notes; each page has an at-a-glance table, checklist steps from its own notes (used-car steps for `used_historical` models), FAQs built from model data; generic repeated sections removed. Nearest-neighbour overlap 86.8% → 72.4% (the rest is shared videos, links and booking text). Leave them alone now so Google can re-crawl; judge in GSC after 3–4 weeks.
- **FREEZE 2026-12-09 → ~2027-01-06 (owner): final full audit done, now let Google settle.** No new pages, title/meta changes or content rewrites until the re-measure on ~6 Jan 2027; only real bug fixes (booking, payment) or price changes. The audit PDF (owner keeps it) has the 28-day baseline: ~316 clicks; home 91 clicks pos 10.8; new-car-pdi pos 32.5; delhi pos 22.3; gurugram pos 17.6; "car pdi service in delhi" 331 impr pos 26. Audit fixes (PR 319): brand-strip names were dark on dark outside `<main>` (fixed in style.css), FAQPage schema now lists only questions visible on the page (7 location pages), Cyber City / Golf Course Road / DLF Phase 1–5 lost 5 repeated template sections and the generic card text. After the freeze, in this order: home vs Delhi/Gurgaon cannibalization decision, real local content for Faridabad / Greater Noida / Ghaziabad (72–74% alike), genuine citations, real case studies.
- Freeze exception 2026-12-15 (owner approved, About page): /about-us.html rewritten from the owner's real story: loved cars since childhood; 2018 job with a local used car dealer in Karol Bagh; dropped a buy/sell plan (too much investment); started inspecting cars in 2018; also worked as a PDI inspector with large used car platforms (owner named Cars24, Carosa and one more; NOT named on the page unless the owner confirms) before starting Car PDI Masters. Sections: at a glance (PDI definition), story, what we stand for, how to choose an inspection service, how it works, proof (sample PDF, Fortuner case study, inline Punch and Harrier EV videos), 11 FAQs with standalone answers, Last updated line. Schema: AboutPage (about/mainEntity #organization), Organization (founder, same sameAs as home; no foundingDate because the year the own business started is not confirmed), Person (Ishaan Gaur), FAQPage = visible FAQs. Never add invented anecdotes; ask the owner. Owner said the business itself started in 2026: never state a founding year; "since 2018" is about Ishaan and the team inspecting. Team section (founder in the field daily, 3–4 days on-the-job training, back-office report check, tools) and "what an inspection does not cover" are from the owner. Still wanted: owner photo at work; what was found on the Porsche Taycan.
- Freeze exception 2026-12-14 (owner approved, SXO): home, /services/new-car-pdi.html and /services/used-car-pdi.html got a quick-facts row under the H1 (price via data-price, 300+ checks, where, report 20–30 min), "Rated 5.0 on Google" on the two service pages, 3 "how it works" steps under the buttons; long hero paragraphs moved below the buttons (not deleted); service kicker line removed. Titles, H1s and meta unchanged. CSS at the end of style.css (`.hero-quickfacts`, `.hero-steps`; colours need the `:not(#cpm-a):not(#cpm-b):not(#cpm-c)` selector to beat the global !important text rule). Re-check calls/CTR after 2–3 weeks.
- Freeze exception 2026-12-10 (owner approved, PR 327): /services/new-car-pdi.html cleaned: 5 repeated sections removed (quick answers, why-new-car-pdi, pdi-details, inspection-tools-report, noida-pdi), headings made natural, "new car PDI" 65 → 23 mentions, ~3,100 words. Homepage untouched. Baseline: new-car-pdi pos ~31 for "new car pdi" (homepage ~22). Re-check in GSC after 2–3 weeks; on 6 Jan do the homepage side (homepage = brand + "car PDI service in Delhi NCR", more "new car PDI" links to the service page, owner photos). Don't add the removed sections back.
- Audit backlog (not approved yet): /hi/ pages have no hreflang (they are not translations of an English page, so not needed); CSS/JS served no-cache (deliberate).
- Open: home page competes with delhi.html and gurugram.html for "car pdi delhi" / "car pdi gurgaon" (cannibalization). Re-check in GSC on 18 Dec (reminder set) along with Dwarka recovery before changing titles again.
- Done 2026-12-08 (PRs 291–293): Punch and Harrier EV videos re-encoded (~3 MB each); home booking form has the lead-consent checkbox (without it home-page leads were not captured); Noida chips link to sector pages; security headers (nosniff, referrer, frame, permissions) in `firebase.website.json`. Payment: `functions/pricing-guard.js` makes `cpmCreateBookingRazorpayOrderV1` charge only a booking amount set in Admin pricing (plus EV ₹499 / Luxury ₹1,999 defaults) and take LIVE/TEST from Admin; a custom booking amount in Admin must also exist in pricing or that payment is refused. The deploy workflow deploys that function too. Deliberately not done: CSP (would risk breaking Razorpay/Firebase), apex DNS (GoDaddy is off limits), brand cards opening the booking form (by design).
- Phones have a fixed bottom bar with Call and WhatsApp (`.cpm-callbar`, added by `site.js`, hidden on `/payment`); it replaces the round WhatsApp button there. `unify-layout.js` adds a "Skip to content" link to each page's `<main id="main">`.
- Social and hiring creatives (owner, 2026-12-16): they must look professional, like the CarParakh hiring post: clean navy layout, clear title, short "Full-time · Salaried · Field role" style line, locations as chips, one strong apply button, and a one-line company intro at the top of the caption. No busy layouts and no AI images of a showroom or office we don't have. Show the owner the final image and caption together before posting.
- YouTube skills (owner, 2026-12-16): the yt-* pack (Jakeschincariol/youtube-agent-skill) and youtube-seo are installed through the Default environment setup script. Use them only for Car PDI Masters (its YouTube channel), not for CarParakh. Uploads and posts go through Metricool only after the owner approves.
- Inspection photos (owner, 2026-12-10): before any photo goes on the site or social, blur the number plate and put "Car PDI Masters" text over the plate area; also hide VINs, faces and any customer details. Use only photos the customer agreed to.
- Google reviews (owner, 2026-12-09): show the 5.0 rating only, never the review count (a small count makes us look new). index.html, locations/delhi.html and locations/gurugram.html say "rated 5.0 out of 5 on Google"; the home hero says "Rated 5.0 on Google" (`.hero-rating`).
- Google Business Profile is connected through Zapier (app `GoogleMyBusinessCLIAPI`, CPM location `locations/10469447181560292991`; the other location, Agrika Tour & Travels, is a separate business — never touch it). Reviews, replies and posts work; the Performance API (calls, website clicks, Maps/Search impressions, search keywords) works through the "Make API GET Request" action, one metric per call. Reply signature is "— Team Car PDI Masters". Windsor's free plan allows one account, used by Search Console.
- Search Console API: dropped (2026-12-10). A service account (`gsc-reader`) could not be added in Search Console ("Failed to add user: email not found" on both the Domain and the URL-prefix property, with Restricted and Full; the legacy "Add an owner" page is not available). The owner deleted the account and its key, and the `GSC_SERVICE_ACCOUNT_JSON` env var was removed. Do not retry unless the owner asks. GSC data keeps coming from Windsor.
- Weekly report: every Monday 9:13 IST a scheduled task runs in the owner's session (GSC + GBP numbers, review reply drafts, 1–3 actions). Baseline 8 Nov–7 Dec: 38 GBP call clicks, 32 website clicks, ~1,425 mobile Search vs 27 mobile Maps impressions.
- Home on phones (2026-12-08, owner approved): service and checkpoint cards two to a row, tighter "How it works" steps, decorative hero report card hidden, brand tiles dark with white logos (`filter: brightness(0) invert(1)`). Phone page height went from ~33,700px to ~28,000px. Then locations (area chips in one swipe row per city) and pricing (checklist in two columns) made shorter: ~26,900px.
