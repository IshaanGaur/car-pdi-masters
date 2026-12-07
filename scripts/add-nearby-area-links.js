// Adds a "Nearby areas" block to every Delhi, Gurugram and Noida locality page, linking the
// localities listed next to it on the city page. This connects locality pages to each other
// (not only to the city page), which helps visitors and search engines find them.
// Safe to run repeatedly: the block is replaced, not duplicated.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const CITIES = [
  { dir: 'delhi', name: 'Delhi', hub: 'locations/delhi.html' },
  { dir: 'gurugram', name: 'Gurugram', hub: 'locations/gurugram.html' },
  { dir: 'noida', name: 'Noida', hub: 'locations/noida.html' }
];
const strip = s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/\s*→\s*$/, '').trim();
let changed = 0;
for (const c of CITIES) {
  const hub = fs.readFileSync(path.join(ROOT, c.hub), 'utf8');
  const seen = new Map();
  const rx = new RegExp(`<a[^>]*href="/locations/${c.dir}/([a-z0-9-]+)\\.html"[^>]*>([\\s\\S]*?)</a>`, 'g');
  let m;
  while ((m = rx.exec(hub))) {
    let label = strip((m[2].match(/<strong>([\s\S]*?)<\/strong>/) || m[2].match(/<h3>([\s\S]*?)<\/h3>/) || [, m[2]])[1]);
    label = label.replace(/^Car PDI in /i, '').replace(/\s+(?:area page|service area page|service area)$/i, '').trim();
    if (!seen.has(m[1]) && label && label.length < 40 && fs.existsSync(path.join(ROOT, 'locations', c.dir, m[1] + '.html'))) seen.set(m[1], label);
  }
  const list = [...seen.entries()];
  list.forEach(([slug], i) => {
    const file = path.join(ROOT, 'locations', c.dir, slug + '.html');
    let html = fs.readFileSync(file, 'utf8');
    if (/http-equiv="refresh"/i.test(html)) return;
    const near = [];
    for (let d = 1; near.length < 8 && d < list.length; d++) {
      for (const j of [i + d, i - d]) if (j >= 0 && j < list.length && near.length < 8) near.push(list[j]);
    }
    const cards = near.map(([s, l]) => `<a class="related-card" href="/locations/${c.dir}/${s}.html"><strong>Car PDI in ${l}</strong><span>${l}, ${c.name} →</span></a>`).join('') +
      `<a class="related-card" href="/${c.hub}"><strong>Car PDI Service in ${c.dir === 'gurugram' ? 'Gurgaon' : c.name}</strong><span>All ${c.name} areas →</span></a>`;
    const block = `<section class="section" id="nearby-areas"><div class="container"><div class="section-head"><div class="eyebrow dark">NEARBY AREAS</div><h2>Car PDI in areas near ${seen.get(slug)}</h2><p>We also inspect new and used cars in these nearby ${c.name} areas.</p></div><div class="related-grid">${cards}</div></div></section>`;
    const before = html;
    html = html.replace(/<section class="section" id="nearby-areas">[\s\S]*?<\/section>/, '');
    if (/<section class="final-cta">/.test(html)) html = html.replace(/<section class="final-cta">/, block + '<section class="final-cta">');
    else html = html.replace(/<\/main>/, block + '</main>');
    if (html !== before) { fs.writeFileSync(file, html); changed++; }
  });
  console.log(`${c.name}: ${list.length} locality pages found on the city page.`);
}
console.log(`Nearby-area links updated on ${changed} page(s).`);
