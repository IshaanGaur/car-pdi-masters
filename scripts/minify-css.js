// Build step: removes comments and extra whitespace from style.css so the stylesheet
// downloads faster. Runs on the deploy checkout only; the readable source stays in git.
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'style.css');
const src = fs.readFileSync(file, 'utf8');
if (src.startsWith('/*min*/')) { console.log('style.css already minified.'); process.exit(0); }

// Split into quoted strings (kept as-is) and code (comments removed, whitespace collapsed).
const tokens = [];
let code = '';
for (let i = 0; i < src.length; i++) {
  const ch = src[i];
  if (ch === '/' && src[i + 1] === '*') { const end = src.indexOf('*/', i + 2); i = end < 0 ? src.length : end + 1; code += ' '; continue; }
  if (ch === '"' || ch === "'") {
    let j = i + 1;
    while (j < src.length && src[j] !== ch) { if (src[j] === '\\') j++; j++; }
    tokens.push(code, src.slice(i, j + 1)); code = ''; i = j; continue;
  }
  code += ch;
}
tokens.push(code);
const out = tokens.map((t, i) => i % 2 ? t : t
  .replace(/\s+/g, ' ')
  .replace(/\s*([{};,>~])\s*/g, '$1')
  .replace(/;}/g, '}')
).join('').trim();
fs.writeFileSync(file, '/*min*/' + out + '\n');
console.log(`Minified style.css: ${src.length} -> ${out.length} bytes.`);
