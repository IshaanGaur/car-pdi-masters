// Build-time title/description overrides for SEO.
// Runs from firebase.website.json "predeploy", AFTER scripts/enhance-seo-pages.js.
// Each page keeps exactly ONE <title> and ONE meta description.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const OVERRIDES = {
  'services/new-car-pdi.html': {
    title: 'New Car PDI in Delhi NCR | PDI for New Car from ₹1,499',
    description: 'New car PDI in Delhi NCR before delivery: 300+ checks, paint thickness readings, OBD scan and a photo report from ₹1,499. Call 99711 16411.'
  },
  'services/used-car-pdi.html': {
    title: 'Used Car PDI in Delhi NCR | PDI for Used Car from ₹1,499',
    description: 'Used car PDI in Delhi NCR before you pay: 300+ checks, paint thickness for accident repairs, OBD scan and a photo report. Call 99711 16411.'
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
