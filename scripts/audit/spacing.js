// Finds large empty vertical space: gaps between content blocks and cards much taller than their content.
const {chromium}=require('playwright');const fs=require('fs');
const ps=process.argv[2].endsWith('.txt')?fs.readFileSync(process.argv[2],'utf8').trim().split('\n'):[process.argv[2]];
const W=+(process.argv[3]||1366);const BASE=process.argv[4]||'http://localhost:8770';
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:W,height:900}});
await pg.route(/firestore|googleapis|gstatic\.com\/firebasejs|googletagmanager/,r=>r.abort());const agg={};
for(const p of ps){await pg.goto(BASE+p,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(300);
await pg.evaluate(()=>{window.DBG=!!0});const r=await pg.evaluate((W)=>{const out=[];const key=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.classList.length?'.'+[...e.classList].slice(0,2).join('.'):'');
// leaf content boxes
const leaves=[...document.querySelectorAll('main *, .booking-section *, footer')].filter(e=>{if(e.closest('script,style'))return false;const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own&&!/^(IMG|VIDEO|IFRAME|INPUT|SELECT|TEXTAREA|BUTTON|FOOTER|SVG)$/.test(e.tagName))return false;const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.height>0&&r.width>0&&cs.visibility!=='hidden'&&+cs.opacity>0}).map(e=>{const r=e.getBoundingClientRect();return {e,t:r.top+scrollY,b:r.bottom+scrollY}}).sort((a,b)=>a.t-b.t);
let maxB=leaves.length?leaves[0].b:0,prev=leaves[0];
for(const l of leaves.slice(1)){if(l.t-maxB>(W<600?110:150)){let s=l.e.closest('section,footer');out.push(['gap',Math.round(l.t-maxB),'before '+(s?key(s):key(l.e))+(window.DBG?' prev='+key(prev.e)+' '+prev.e.textContent.trim().slice(0,30)+' next='+key(l.e)+' '+l.e.textContent.trim().slice(0,30):'')])}if(l.b>maxB){maxB=l.b;prev=l}}
// cards with empty space
document.querySelectorAll('main article, main [class*="card"]:not(.brand-card), main details').forEach(c=>{const r=c.getBoundingClientRect();if(r.height<120||r.width<150)return;let lo=1e9,hi=-1e9;c.querySelectorAll('*').forEach(x=>{if(x.children.length&&!/^(P|H\d|A|SPAN|LI|IMG|VIDEO|STRONG)$/.test(x.tagName))return;const q=x.getBoundingClientRect();if(q.height>0&&q.width>0){lo=Math.min(lo,q.top);hi=Math.max(hi,q.bottom)}});if(hi<0)return;const empty=r.height-(hi-lo);if(empty>110&&empty/r.height>0.35)out.push(['card',Math.round(empty),key(c.parentElement)+' > '+key(c)])});
return out},W);
for(const [t,v,k] of r){const kk=t+' '+k;agg[kk]=agg[kk]||{n:0,max:0,p};agg[kk].n++;agg[kk].max=Math.max(agg[kk].max,v)}}
for(const [k,v] of Object.entries(agg).sort((a,b)=>b[1].n-a[1].n))console.log(v.n,'max',v.max,k,'|',v.p);await b.close()})();
