// Stops a website deploy if the Razorpay payment page or the CMS safety fix is missing.
// Runs automatically before `firebase deploy` (see firebase.website.json "predeploy").
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const problems = [];
const need = (file, text, why) => { if (!read(file).includes(text)) problems.push(`${file}: missing ${why} (${text})`); };

need('payment.html', 'razorpayPayButton', 'the Razorpay "Continue to Secure Payment" button');
need('payment.html', '/payment.js', 'the payment script');
need('payment.html', 'checkout.razorpay.com', 'the Razorpay checkout script');
need('payment.js', 'cpmCreateBookingRazorpayOrderV1', 'the Razorpay order call');
need('site.js', 'sanitizeCmsNode', 'the CMS sanitising fix');
need('site.js', 'fillPreferredDates', 'the Preferred Date list filler');
need('site.js', 'ensureMobileMenu', 'the mobile menu button for every page');
need('site.js', 'const CMS_PAGE_OVERRIDES=false', 'GitHub-as-master for page content (old CMS copies must not replace pages)');
need('index.html', 'CPM_SUBMIT_BOOKING', 'the original paid booking form');
need('index.html', 'id="mobile"', 'the customer mobile number field');
need('scripts/enhance-seo-pages.js', 'function removeLegacyBookingCoordinatorReferences', 'legacy booking reference cleanup');
need('site.js', 'ensureSitewidePaidBookingForm', 'sitewide paid booking form for service and locality pages');
need('site.js', 'window.CPM_SUBMIT_BOOKING=async function(e)', 'the paid booking handler');
need('site.js', "bookingStatus:'PAYMENT_PENDING'", 'pending-payment Firestore booking creation');
need('site.js', "location.href='/payment.html?'", 'Razorpay payment page redirect');
for (const f of ['site.js', 'payment.html', 'config/pricing.json']) {
  if (/9821097137|110317414950|CNRB0008598/.test(read(f))) problems.push(`${f}: still has the old manual UPI/bank details`);
}
// Every public page must use the Car PDI Masters number (99711 16411) for calls and WhatsApp.
const pages = [];
const walk = dir => {
  for (const e of fs.readdirSync(path.join(root, dir || '.'), { withFileTypes: true })) {
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) { if (!/^(\.|_|functions$|node_modules$|scripts$)/.test(e.name)) walk(rel); }
    else if (e.name.endsWith('.html') && !e.name.includes('.backup-')) pages.push(rel);
  }
};
walk('');
for (const f of pages) {
  const html = read(f);
  for (const m of html.matchAll(/(?:wa\.me\/|tel:)\+?(\d+)/g)) {
    if (m[1].replace(/^91/, '') !== '9971116411') problems.push(`${f}: call/WhatsApp link uses ${m[1]} instead of 9971116411`);
  }
  if (/98765[\s-]?43210/.test(html)) problems.push(`${f}: shows the placeholder number 98765 43210`);
  // Every real page (not a redirect stub) must use the shared site design: logo header, menu, site styles and booking script.
  const isRedirect = /http-equiv="refresh"/i.test(html);
  if (!isRedirect) {
    const design = [
      ['<header class="nav">', 'the site header'],
      ['/assets/cpm-logo.png', 'the Car PDI Masters logo'],
      ['href="/style.css"', 'the site stylesheet'],
      ['src="/site.js"', 'the site script (menu, booking, pricing)'],
      ['nav class="links"', 'the site menu'],
      ['/cpm-icon-48.png', 'the site icon for Google (cpm-icon-48.png)'],
      ['<footer', 'the site footer'],
      ['footer-bottom', 'the footer bottom line (copyright)'],
      ['</html>', 'the end of the page (the file looks cut off)']
    ];
    for (const [text, why] of design) if (!html.includes(text)) problems.push(`${f}: missing ${why} - build new pages from an existing page such as locations/delhi/dwarka.html`);
    for (const m of html.matchAll(/<a\b[^>]*href="[^"]+\.pdf(?:\?[^"]*)?"[^>]*>/g)) {
      if (!/target="_blank"/.test(m[0])) problems.push(`${f}: a PDF link (e.g. the sample report) must open in a new tab (target="_blank")`);
    }
    if (/cdn\.tailwindcss\.com/.test(html)) problems.push(`${f}: is a stand-alone Tailwind page; use the site design instead`);
    for (const m of html.matchAll(/<a[^>]*href="https:\/\/wa\.me[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) {
      if (/\bbook\b/i.test(m[1].replace(/<[^>]*>/g, ''))) problems.push(`${f}: a "Book" button opens WhatsApp; Book buttons must go to /#booking`);
    }
  }
}
// Rendered-output regression guards. These run after the SEO enhancer so they catch
// defects in the HTML that would actually be deployed, not just source-code defects.
const generatedModelRoutes = new Set(['/car-pdi/']);
try {
  const catalog = JSON.parse(read('models/catalog.json'));
  for (const m of (catalog.models || [])) {
    if (!m.brandSlug || !m.modelSlug) continue;
    generatedModelRoutes.add('/car-pdi/' + m.brandSlug + '/');
    generatedModelRoutes.add('/car-pdi/' + m.brandSlug + '/' + m.modelSlug + '/');
  }
} catch (_) {}

for (const f of pages) {
  const html = read(f);
  const rendered = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '');

  const guards = [
    [/\$\{[^}]+\}/g, 'unresolved template placeholder'],
    [/\bundefined\b/gi, 'undefined value'],
    [/\bNaN\b/g, 'NaN value'],
    [/₹—/g, 'missing price placeholder'],
    [/\bCarParakh\b|https?:\/\/(?:www\.)?carparakh\.com/gi, 'stale CarParakh reference'],
    [/98765[\s-]?43210/g, 'placeholder phone number'],
    [/\bEnquiry First\b/gi, 'stale enquiry-first label'],
    [/\bRequest a Callback\b/gi, 'stale callback booking label']
  ];
  for (const [rx, label] of guards) {
    if (rx.test(rendered)) problems.push(f + ': ' + label);
  }

  if (/\uFFFD/.test(html) || /â|Ã/.test(html)) problems.push(f + ': UTF-8 mojibake or replacement character');

  // Only an actually empty href, "#" itself, or javascript:void(0) is a placeholder.
  if (/href=["'](?:["']|#["'])|href=["']javascript:void\(0\)["']/i.test(html)) {
    problems.push(f + ': empty/placeholder href');
  }

  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)) {
    const raw = m[1].trim();
    if (!raw || /^(#|mailto:|tel:|javascript:|data:)/i.test(raw) || (/^https?:\/\//i.test(raw) && !/^https?:\/\/(?:www\.)?carmasters\.co\.in\//i.test(raw))) continue;
    let u;
    try { u = new URL(raw, 'https://www.carmasters.co.in/'); } catch (_) {
      problems.push(f + ': malformed href ' + raw);
      continue;
    }
    if (u.hostname && !/^(?:www\.)?carmasters\.co\.in$/i.test(u.hostname)) continue;
    const p = u.pathname || '/';
    // Legacy extensionless service/locality URLs are 301 redirects, not indexable pages.
    // Never ship an internal link to one; link directly to the .html canonical URL.
    if (/^\/services\/[a-z0-9-]+\/?$/i.test(p) || /^\/locations\/(?:delhi|gurugram)\/[a-z0-9-]+\/?$/i.test(p)) {
      problems.push(f + ': internal href points to a redirect URL; use the .html canonical path ' + p);
      continue;
    }
    if (!(p.endsWith('/') || p.endsWith('.html'))) continue;

    if (p.startsWith('/car-pdi/')) {
      if (!generatedModelRoutes.has(p)) problems.push(f + ': internal href points to unknown generated model route ' + p);
      continue;
    }

    const rel = p === '/' ? 'index.html' : (p.endsWith('/') ? p.slice(1) + 'index.html' : p.slice(1));
    if (!fs.existsSync(path.join(root, rel))) problems.push(f + ': internal href points to missing file ' + p);
  }
}

// Every indexable HTML page must have a complete, self-consistent SEO head and valid JSON-LD.
// This catches regressions outside the locality-page-only checks below.
for (const f of pages) {
  const html = read(f);
  const isRedirect = /http-equiv="refresh"/i.test(html);
  const isNoindex = /<meta name="robots" content="[^"]*noindex/i.test(html);
  if (isRedirect || isNoindex) continue;

  const expectedUrl = f === 'index.html'
    ? 'https://www.carmasters.co.in/'
    : f.endsWith('/index.html')
      ? `https://www.carmasters.co.in/${f.slice(0, -'index.html'.length)}`
      : `https://www.carmasters.co.in/${f}`;

  const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  if (titles.length !== 1 || !titles[0][1].trim()) problems.push(`${f}: indexable page must have exactly one non-empty <title>`);

  const descriptions = [...html.matchAll(/<meta\s+name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/gi)];
  if (descriptions.length !== 1 || !descriptions[0][1].trim()) problems.push(`${f}: indexable page must have exactly one non-empty meta description`);

  const canonicals = [...html.matchAll(/<link\s+rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/gi)].map(m => m[1]);
  if (canonicals.length !== 1 || canonicals[0] !== expectedUrl) {
    problems.push(`${f}: canonical must be exactly ${expectedUrl} (found ${canonicals.join(', ') || 'none'})`);
  }

  if (!/<h1\b[^>]*>/i.test(html)) problems.push(`${f}: indexable page is missing an H1`);

  // Every indexable public page should expose the anonymised sample report as trust evidence.
  if (!/href=["']\/sample-report\.html["']/i.test(html)) problems.push(`${f}: indexable page must link to /sample-report.html`);

  for (const m of html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(m[1]); } catch (_) { problems.push(`${f}: broken structured data (JSON-LD)`); }
  }
}

// Google indexing: location pages must point to themselves, be indexable and carry valid breadcrumb data.
for (const f of pages.filter(p => p.startsWith('locations/'))) {
  const html = read(f);
  if (/http-equiv="refresh"/i.test(html)) continue;
  const url = `https://www.carmasters.co.in/${f}`;
  const canon = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]);
  if (canon.length !== 1 || canon[0] !== url) problems.push(`${f}: canonical must be exactly ${url} (found ${canon.join(', ') || 'none'})`);
  if (/<meta name="robots" content="[^"]*noindex/i.test(html)) problems.push(`${f}: location page is set to noindex`);
  if (!html.includes('"BreadcrumbList"')) problems.push(`${f}: missing breadcrumb data (BreadcrumbList)`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (_) { problems.push(`${f}: broken structured data (JSON-LD)`); }
  }
}
// Short addresses like /locations/delhi must forward to the real pages (Google reported a 404 on it).
if (!read('firebase.website.json').includes('"/locations/delhi"')) problems.push('firebase.website.json: missing the /locations/delhi -> /locations/delhi.html redirect');
// The payment page only works with a booking, so it stays out of Google and out of the sitemap.
if (!/<meta name="robots" content="noindex/.test(read('payment.html'))) problems.push('payment.html: must stay noindex (it is not a page for Google)');
const sitemap = read('sitemap.xml');
const htmlSitemap = read('site-map.html');
const htmlSitemapLinks = new Set([...htmlSitemap.matchAll(/href=["'](\/locations\/(?:delhi|gurugram)\/[^"']+\.html)["']/g)].map(m => m[1]));
for (const m of sitemap.matchAll(/<loc>https:\/\/www\.carmasters\.co\.in\/(locations\/(?:delhi|gurugram)\/[^<]+)<\/loc>/g)) {
  const rel = '/' + m[1];
  if (!htmlSitemapLinks.has(rel)) problems.push(`site-map.html: missing crawlable link for ${rel}`);
}
if (sitemap.includes('/payment.html')) problems.push('sitemap.xml: must not list payment.html');
for (const m of sitemap.matchAll(/<loc>https:\/\/www\.carmasters\.co\.in\/([^<]*)<\/loc>/g)) {
  const sitemapPath = m[1];
  const f = sitemapPath === '' ? 'index.html' : (sitemapPath.endsWith('/') ? sitemapPath + 'index.html' : sitemapPath);
  if (!fs.existsSync(path.join(root, f))) problems.push(`sitemap.xml: lists ${sitemapPath} but that page does not exist`);
  else if (/<meta name="robots" content="[^"]*noindex/i.test(read(f))) problems.push(`sitemap.xml: lists ${sitemapPath} but that page is noindex`);
}
for (const f of ['favicon.ico', 'cpm-icon-48.png', 'cpm-icon-96.png', 'cpm-icon-192.png', 'apple-touch-icon.png'])
  if (!fs.existsSync(path.join(root, f))) problems.push(`${f}: site icon file is missing`);
if (!read('index.html').includes('"@type":"WebSite"')) problems.push('index.html: missing the site name data for Google (WebSite)');
if (/SCAN &(amp;)?amp; PAY|SCAN & PAY/.test(read('payment.html'))) problems.push('payment.html: has the old QR-only "SCAN & PAY" page');


// Audit regression guards: WhatsApp enquiry CTAs must remain real links,
// and the AI discovery file must ship with the website.
const walkHtml = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? walkHtml(full) : (entry.isFile() && entry.name.endsWith('.html') ? [full] : []);
});
if (!fs.existsSync(path.join(root, 'llms.txt'))) problems.push('llms.txt: missing AI-readable business/service summary');
const robots = read('robots.txt');
for (const bot of ['OAI-SearchBot','Google-Extended','Claude-SearchBot','PerplexityBot']) {
  if (!new RegExp('User-agent\\s*:\\s*' + bot + '[\\s\\S]{0,120}?Allow\\s*:\\s*\\/','i').test(robots)) {
    problems.push('robots.txt: explicit AI/search crawler allow missing for ' + bot);
  }
}
if (!/2,500\+/.test(read('llms.txt')) || !/10\+ years/.test(read('llms.txt')) || !/300\+ checkpoints/.test(read('llms.txt'))) {
  problems.push('llms.txt: core factual trust signals are incomplete');
}
for (const file of walkHtml(root)) {
  const html = fs.readFileSync(file, 'utf8');
  if (/\bCarParakh\b|https?:\/\/(?:www\.)?carparakh\.com/i.test(html)) {
    problems.push(path.relative(root, file) + ': stale CarParakh customer-facing reference remains after SEO build');
  }
  const badEnquiry = [...html.matchAll(/<a\b[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi)]
    .filter(match => /enquire on whatsapp/i.test(match[2].replace(/<[^>]*>/g, ' ')) && !/^https:\/\/wa\.me\//i.test(match[1]));
  if (badEnquiry.length) problems.push(path.relative(root, file) + ': Enquire on WhatsApp CTA does not open WhatsApp');
}

if (!/<section class=["']section booking-section["'] id=["']booking["'][^>]*>[\s\S]*?CPM_SUBMIT_BOOKING/i.test(read('index.html'))) problems.push('index.html: original paid booking form is missing');
if (/<section class=["']section booking-section["'] id=["']booking["'][^>]*(?:hidden|aria-hidden=["']true["'])/i.test(read('index.html'))) problems.push('index.html: paid booking form must be visible');

if (problems.length) {
  console.error('\nWEBSITE DEPLOY STOPPED - this folder has an old or incomplete website:\n  - ' + problems.join('\n  - '));
  console.error('\nRun `git pull` to get the latest version from GitHub, then deploy again. See DEPLOY-WEBSITE.md.\n');
  process.exit(1);
}
console.log('Website check passed: Razorpay payment page, booking date list and CMS fix are present.');
