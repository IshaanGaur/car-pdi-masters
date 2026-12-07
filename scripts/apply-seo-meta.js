// Build-time title/description overrides for SEO.
// Runs from firebase.website.json "predeploy", AFTER scripts/enhance-seo-pages.js.
// Each page keeps exactly ONE <title> and ONE meta description.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const OVERRIDES = {
  'index.html': {
    title: 'Car PDI Service in Delhi & Gurgaon | New & Used Car from ₹1,999',
    description: 'Independent car PDI at the dealer, stockyard or your home in Delhi, Gurgaon & Noida. 300+ checks, paint thickness, OBD scan, same-day photo report.'
  },
  'locations/delhi.html': {
    title: 'Car PDI Service in Delhi | New & Used Car PDI from ₹1,999',
    description: 'Car PDI and car inspection service in Delhi at the dealer, seller or your home. 300+ checks, paint thickness, OBD scan, same-day report. ₹1,999 incl. GST.'
  },
  'locations/gurugram.html': {
    title: 'Car PDI Service in Gurgaon | New & Used Car from ₹1,999',
    description: 'Car PDI and car inspection in Gurgaon at the showroom, seller or your home: Golf Course Rd, Sohna Rd, DLF. 300+ checks, paint gauge, OBD scan. From ₹1,999.'
  },
  'services/new-car-pdi.html': {
    title: 'New Car PDI Service in Delhi NCR | PDI for New Car ₹1,999',
    description: 'New car PDI in Delhi NCR before delivery: 300+ checks, paint thickness readings, OBD scan and a photo report from ₹1,999. Call 99711 16411.'
  },
  'services/used-car-pdi.html': {
    title: 'Used Car Inspection & PDI in Delhi NCR | From ₹1,999',
    description: 'Used car inspection in Delhi NCR before you pay the seller: accident and repaint check with a paint gauge, OBD scan, 300+ points and a same-day report.'
  },
  'services/ev-car-pdi.html': {
    title: 'EV Car PDI in Delhi NCR | PDI for Electric Car Delivery',
    description: 'EV car PDI in Delhi NCR before delivery: charging-area, electrical, body and paint checks with a photo report. See our real Harrier EV PDI.'
  },
  'services/luxury-car-pdi.html': {
    title: 'Luxury Car PDI in Delhi NCR | BMW, Mercedes & Audi PDI',
    description: 'Luxury car PDI in Delhi NCR for BMW, Mercedes, Audi, Volvo and Porsche: paint thickness, trim and electronics checks. Call 99711 16411.'
  }
};

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function setMeta(html, attr, name, value) {
  const re = new RegExp('(<meta\\s+' + attr + '="' + name + '"[^>]*?content=")[^"]*("[^>]*>)', 'i');
  return re.test(html) ? html.replace(re, '$1' + escapeAttr(value) + '$2') : html;
}

let changed = 0;
for (const [file, o] of Object.entries(OVERRIDES)) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) { console.warn('SEO meta override skipped, file not found: ' + file); continue; }
  const original = fs.readFileSync(full, 'utf8');
  if (/http-equiv=["']refresh/i.test(original)) continue;
  if (/name=["']robots["']\s+content=["'][^"']*noindex/i.test(original)) continue;
  let html = original;
  html = html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, '<title>' + escapeAttr(o.title) + '</title>');
  html = setMeta(html, 'name', 'description', o.description);
  html = setMeta(html, 'property', 'og:title', o.title);
  html = setMeta(html, 'property', 'og:description', o.description);
  html = setMeta(html, 'name', 'twitter:title', o.title);
  html = setMeta(html, 'name', 'twitter:description', o.description);
  if (html !== original) { fs.writeFileSync(full, html, 'utf8'); changed++; }
}
console.log('SEO title/description overrides applied to ' + changed + ' page(s).');
