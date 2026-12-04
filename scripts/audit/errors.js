const {chromium}=require('playwright');const fs=require('fs');const ps=fs.readFileSync(process.argv[2],'utf8').trim().split('\n');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});let bad=0;
pg.on('pageerror',e=>{bad++;console.log('ERR',pg.url(),e.message)});
for(const p of ps){await pg.goto('http://localhost:8770'+p,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(150);
const o=await pg.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);if(o){bad++;console.log('OVERFLOW',p)}}
console.log('checked',ps.length,'issues',bad);await b.close()})();
