// Gives every page the same header, contact strip, breadcrumb separators and footer, so the site
// looks like one website on every URL. Page content (hero, sections, schema, meta) is not touched.
// Safe to run repeatedly; runs in the predeploy chain after the page generators.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SKIP_DIRS = /^(\.|_|functions$|node_modules$|scripts$|reports$|assets$|config$|models$)/;

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = path.posix.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.test(e.name)) walk(rel); }
    else if (e.name.endsWith('.html') && !e.name.includes('.backup-')) files.push(rel);
  }
})('');

const WA = 'https://wa.me/919971116411';
const WA_TEXT = WA + '?text=Hello%20Car%20PDI%20Masters%2C%20I%20want%20to%20book%20a%20car%20inspection.';

function header(isHome) {
  const p = isHome ? '' : '/';
  const links = [
    [p + '#services', 'Services'],
    [p + '#locations', 'Locations'],
    ['/car-pdi/', 'Car Models'],
    [p + '#checkpoints', '300+ Checkpoints'],
    [p + '#process', 'How It Works'],
    ['/sample-report.html', 'Sample Report'],
    [p + '#faq', 'FAQs'],
    [p + '#contact', 'Contact']
  ].map(([h, t]) => `<a href="${h}">${t}</a>`).join('');
  return '<header class="nav"><div class="container navin">' +
    '<a class="brand" href="/" aria-label="Car PDI Masters home"><img src="/assets/cpm-logo.png" width="193" height="240" alt="Car PDI Masters"></a>' +
    '<button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="main-navigation">☰</button>' +
    `<nav class="links" id="main-navigation" aria-label="Main navigation">${links}</nav>` +
    `<div class="nav-actions"><a class="whatsapp-link" href="${WA_TEXT}" target="_blank" rel="noopener">WhatsApp</a>` +
    `<a class="btn btn-primary nav-cta" href="${p}#booking">Book Inspection</a></div>` +
    '</div></header>';
}

function strip(label) {
  return '<div class="contact-strip"><div class="container contact-strip-in">' +
    `<span>${label}</span>` +
    '<span><a href="tel:+919971116411">99711 16411</a></span>' +
    `<a href="${WA}" target="_blank" rel="noopener">WhatsApp Us</a>` +
    '</div></div>';
}

const FOOTER = '<footer><div class="container footergrid">' +
  '<div class="footer-about"><a class="brand footer-brand" href="/" aria-label="Car PDI Masters home"><img src="/assets/cpm-logo.png" width="193" height="240" alt="Car PDI Masters"></a>' +
  '<p>Independent new car PDI, used car PDI, EV car PDI and luxury car inspection across Delhi NCR (Delhi, Gurugram, Noida, Greater Noida, Ghaziabad and Faridabad) and in Jalandhar, Punjab.</p>' +
  `<p class="footer-contact"><a href="tel:+919971116411">📞 99711 16411</a><a href="${WA}" target="_blank" rel="noopener">WhatsApp Us</a><a href="mailto:admin@carmasters.co.in">✉ admin@carmasters.co.in</a></p>` +
  '<div class="cpm-social cpm-social-footer"><a class="cpm-social-btn yt" href="https://www.youtube.com/@CarPdiMasterss" target="_blank" rel="noopener" aria-label="Car PDI Masters on YouTube"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.8 3-5.8 3z"/></svg></a><a class="cpm-social-btn ig" href="https://www.instagram.com/carpdimasters/" target="_blank" rel="noopener" aria-label="Car PDI Masters on Instagram"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3c1.2-.1 1.6-.1 4.8-.1zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7 1.2.1 1.6.1 4.9.1s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z"/></svg></a><a class="cpm-social-btn fb" href="https://www.facebook.com/profile.php?id=61596393222834" target="_blank" rel="noopener" aria-label="Car PDI Masters on Facebook"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg></a><a class="cpm-social-btn li" href="https://www.linkedin.com/company/car-pdi-masters/" target="_blank" rel="noopener" aria-label="Car PDI Masters on LinkedIn"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.6V9h3.5v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z"/></svg></a></div></div>' +
  '<div><h2 class="footer-heading">Services</h2><ul class="footer-links">' +
  '<li><a href="/services/new-car-pdi.html">New Car PDI</a></li>' +
  '<li><a href="/services/used-car-pdi.html">Used Car PDI</a></li>' +
  '<li><a href="/services/ev-car-pdi.html">EV Car PDI</a></li>' +
  '<li><a href="/services/luxury-car-pdi.html">Luxury Car PDI</a></li>' +
  '<li><a href="/services/360-degree-car-inspection.html">360° Car Inspection</a></li>' +
  '<li><a href="/car-pdi/">Car PDI by Brand &amp; Model</a></li>' +
  '</ul></div>' +
  '<div><h2 class="footer-heading">Locations</h2><ul class="footer-links">' +
  '<li><a href="/locations/delhi.html">Car PDI Service in Delhi</a></li>' +
  '<li><a href="/locations/gurugram.html">Car PDI Service in Gurgaon</a></li>' +
  '<li><a href="/locations/noida.html">Car PDI in Noida</a></li>' +
  '<li><a href="/locations/greater-noida.html">Car PDI in Greater Noida</a></li>' +
  '<li><a href="/locations/ghaziabad.html">Car PDI in Ghaziabad</a></li>' +
  '<li><a href="/locations/faridabad.html">Car PDI in Faridabad</a></li>' +
  '<li><a href="/locations/jalandhar.html">Car PDI in Jalandhar</a></li>' +
  '<li><a href="/site-map.html">All Locations</a></li>' +
  '</ul></div>' +
  '<div><h2 class="footer-heading">Company</h2><ul class="footer-links">' +
  '<li><a href="/about-us.html">About Us</a></li>' +
  '<li><a href="/#process">How It Works</a></li>' +
  '<li><a href="/car-pdi-price.html">Car PDI Price</a></li>' +
  '<li><a href="/sample-report.html">Sample Report</a></li>' +
  '<li><a href="/#faq">FAQs</a></li>' +
  '<li><a href="/#contact">Contact</a></li>' +
  '<li><a href="/#booking">Book Inspection</a></li>' +
  '<li><a href="https://g.page/r/CRtXvRV6PV_9EBM/review" target="_blank" rel="noopener">Review us on Google</a></li>' +
  '</ul></div>' +
  '</div><div class="container footer-bottom">© 2026 Car PDI Masters. All rights reserved. · Serving Delhi NCR' +
  '<span class="footer-legal"><a href="/terms-and-conditions.html">Terms &amp; Conditions</a> · <a href="/cancellation-refund-policy.html">Cancellation &amp; Refund Policy</a> · <a href="/privacy-policy.html">Privacy Policy</a> · <a href="/contact-us.html">Contact Us</a></span></div>' +
  '<p id="booking-platform-disclosure" class="booking-platform-disclosure">Car PDI Masters carries out the vehicle inspection. Choose an inspection plan, submit your vehicle and appointment details through the website booking form, pay the booking amount securely through Razorpay, and pay the remaining balance before the inspection starts.</p>' +
  '</footer>';

function defaultLabel(f) {
  if (f.startsWith('blog/')) return 'Car Inspection Guides · Delhi NCR';
  if (f.startsWith('car-pdi/')) return 'Car PDI by Brand &amp; Model · Delhi NCR';
  return 'Delhi NCR Service Area · Delhi, Gurugram, Noida, Greater Noida, Ghaziabad &amp; Faridabad';
}

function cleanLabel(s) {
  return s.replace(/<[^>]+>/g, '').replace(/&#\d+;|[\u{1F300}-\u{1FAFF}☀-➿]/gu, '').replace(/\s+/g, ' ').trim();
}

let changed = 0;
for (const f of files) {
  const full = path.join(ROOT, f);
  let html = fs.readFileSync(full, 'utf8');
  if (/http-equiv="refresh"/i.test(html)) continue; // redirect stubs
  if (!/<header class="nav">/.test(html) || !/<footer[\s>]/.test(html)) continue;
  const before = html;
  const isHome = f === 'index.html';

  // Contact strip: keep the page's own label, otherwise a default; always the same markup.
  const stripRx = /\s*<div class="contact-strip">[\s\S]*?<\/div>\s*<\/div>/;
  let label = '';
  const sm = html.match(stripRx);
  if (sm) {
    const span = sm[0].match(/<span>([\s\S]*?)<\/span>/);
    if (span) label = cleanLabel(span[1]);
    html = html.replace(stripRx, '');
  }
  if (!label) label = defaultLabel(f);

  // Header at the top; the contact strip sits just above the footer so the page starts with its content.
  html = html.replace(/<header class="nav">[\s\S]*?<\/header>/, header(isHome));
  // Skip link for keyboard and screen-reader users, pointing at the page's <main>.
  html = html.replace(/<a class="skip-link"[^>]*>[^<]*<\/a>\s*/g, '');
  html = html.replace(/<main(?![^>]*\bid=)([^>]*)>/, '<main id="main"$1>');
  const mainId = (html.match(/<main[^>]*\bid="([^"]+)"/) || [])[1];
  if (mainId) html = html.replace('<header class="nav">', `<a class="skip-link" href="#${mainId}">Skip to content</a><header class="nav">`);

  // Breadcrumbs: one separator between items, never two in a row.
  html = html.replace(/(<span>(?:›|&#8250;)<\/span>\s*){2,}/g, '<span>›</span> ');

  // Inner pages: FAQ cards open and close (question visible, answer on tap) so pages are shorter.
  // The answer text stays in the HTML; FAQPage schema is untouched.
  if (!isHome) html = html.replace(/<article class="faq-item">\s*<h3>([\s\S]*?)<\/h3>([\s\S]*?)<\/article>/g, '<details class="faq-item"><summary><h3>$1</h3></summary>$2</details>');
  html = html.replace(/<footer[\s\S]*?<\/footer>/, strip(label) + '\n' + FOOTER);
  // X (Twitter) card: pages with an Open Graph image get a large preview card.
  if (/property="og:image"/.test(html) && !/name="twitter:card"/.test(html)) html = html.replace('</head>', '<meta name="twitter:card" content="summary_large_image"></head>');
  // One robots meta for every indexable page: full snippets, large image and video previews.
  // Pages set to noindex (payment.html and the like) are left as they are.
  html = html.replace(/<meta name="robots" content="index,\s*follow[^"]*">/i, '<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1">');

  // Same button wording everywhere.
  html = html.replace(/<a class="btn ([^"]*)" href="\/payment\.html">\s*(?:Pay (?:&#8377;|₹)\d+ Booking|Payment|Payment Options)\s*<\/a>/g,
    '<a class="btn $1" href="tel:+919971116411">Call 99711 16411</a>');
  html = html.replace(/(<a class="btn[^"]*"[^>]*>)\s*(?:Call Now: 99711 16411|Call to Book: 99711 16411|Call to Book|📞 Call 99711 16411)\s*</g, '$1Call 99711 16411<');
  html = html.replace(/(<a class="btn[^"]*"[^>]*>)\s*(?:💬 WhatsApp Instant Inquiry|💬 WhatsApp Inquiry|Enquire on WhatsApp →|WhatsApp Inquiry)\s*</g, '$1Enquire on WhatsApp<');
  html = html.replace(/(<a class="btn[^"]*"[^>]*>)\s*(?:Book Online|Start Booking|Book Your Inspection)\s*</g, '$1Book Inspection<');

  // Page-type classes for the shared layout rules in style.css.
  if (f.startsWith('blog/')) html = html.replace(/<body(?![^>]*article-page)([^>]*)>/, (m, a) => /class="/.test(a) ? m.replace('class="', 'class="article-page ') : `<body class="article-page"${a}>`);
  if (f.startsWith('car-pdi/')) html = html.replace(/<body(?![^>]*model-page)([^>]*)>/, (m, a) => /class="/.test(a) ? m.replace('class="', 'class="model-page ') : `<body class="model-page"${a}>`);

  if (html !== before) { fs.writeFileSync(full, html); changed++; }
}
console.log(`Unified header, contact strip and footer on ${changed} page(s).`);
