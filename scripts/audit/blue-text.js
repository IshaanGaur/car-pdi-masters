// Lists blue text (other than buttons) inside cards, so cards keep white/grey text on the navy theme.
const {chromium}=require('playwright');const fs=require('fs');const ps=fs.readFileSync(process.argv[2],'utf8').trim().split('\n');
const CARDS='.coverage-card,.related-card,.area-card,.service-card,.resource-card,.faq-item,.location-service-card,.glance-card,.payment-card,.process-card,.cpm-checkpoint-card,.plan-card,.city-card,.about-card,.about-points,.contact-box,.benefit,.local-checks,.glance-faq,.service-card-body,.checklist-box,.city-chip,details';
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1366,height:900}});
await pg.route(/firestore|googleapis|gstatic\.com\/firebasejs|googletagmanager/,r=>r.abort());const agg={};
for(const p of ps){await pg.goto('http://localhost:8770'+p,{waitUntil:'domcontentloaded'});
const r=await pg.evaluate((CARDS)=>{const o=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const seen=new Set();
while(n=w.nextNode()){if(!n.textContent.trim())continue;const el=n.parentElement;if(!el||seen.has(el))continue;seen.add(el);
if(!el.closest(CARDS)||el.closest('.btn,button,.brands-section,header,footer'))continue;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')continue;
const m=cs.color.match(/[\d.]+/g).map(Number);const [R,G,B]=m;if(B-R>80&&B-G>25){const c=el.closest(CARDS);o.push((c.className.split(' ')[0])+' > '+el.tagName.toLowerCase()+(el.className?'.'+String(el.className).split(' ')[0]:'')+' '+cs.color+' "'+n.textContent.trim().slice(0,30)+'"')}}return o},CARDS);
for(const k of r){agg[k]=agg[k]||{n:0,p};agg[k].n++}}
for(const [k,v] of Object.entries(agg).sort((a,b)=>b[1].n-a[1].n))console.log(v.n,k,'|',v.p);await b.close()})();
