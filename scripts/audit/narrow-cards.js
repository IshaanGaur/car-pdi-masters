const {chromium}=require('playwright');const fs=require('fs');const ps=fs.readFileSync(process.argv[2],'utf8').trim().split('\n');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});
await pg.route(/firestore|googleapis|gstatic\.com\/firebasejs|googletagmanager/,r=>r.abort());const agg={};
for(const p of ps){await pg.goto('http://localhost:8770'+p,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>{const o=[];document.querySelectorAll('main article, main a[class*="card"], main div[class*="card"]').forEach(e=>{const w=e.getBoundingClientRect().width;if(w>0&&w<150&&e.textContent.trim().length>40&&!e.closest('.brands-section'))o.push((e.parentElement.className||e.parentElement.tagName)+' > '+e.tagName+'.'+e.className)});return [...new Set(o)]});
for(const k of r){agg[k]=agg[k]||[];agg[k].push(p)}}
for(const [k,v] of Object.entries(agg))console.log(v.length,k,v[0]);await b.close()})();
