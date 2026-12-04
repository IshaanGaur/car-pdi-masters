const {chromium}=require('playwright');const fs=require('fs');const ps=fs.readFileSync(process.argv[2],'utf8').trim().split('\n');const W=+(process.argv[3]||1366);
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:W,height:900}});
await pg.route(/firestore|googleapis|gstatic\.com\/firebasejs|googletagmanager/,r=>r.abort());
const agg={};
for(const p of ps){await pg.goto('http://localhost:8770'+p,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(400);
const r=await pg.evaluate(()=>{const parse=c=>{const m=c.match(/[\d.]+/g);if(!m)return null;const [r,g,b,a]=m.map(Number);return {r,g,b,a:a===undefined?1:a}};
const lin=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};const L=c=>0.2126*lin(c.r)+0.7152*lin(c.g)+0.0722*lin(c.b);
const bgOf=el=>{for(let e=el;e;e=e.parentElement){const cs=getComputedStyle(e);const bi=cs.backgroundImage;if(bi&&bi!=='none'){if(/url\(/.test(bi))return null;const cols=(bi.match(/rgba?\([^)]*\)/g)||[]).map(parse).filter(c=>c&&c.a>0.5);if(cols.length)return cols[0]}const c=parse(cs.backgroundColor);if(c&&c.a>0.5)return c}return {r:255,g:255,b:255,a:1}};
const out=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const seen=new Set();
while(n=walker.nextNode()){if(!n.textContent.trim())continue;const el=n.parentElement;if(!el||seen.has(el))continue;seen.add(el);if(el.closest('script,style,noscript,option,.brands-track'))continue;const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity<0.5)continue;const rc=el.getBoundingClientRect();if(!rc.width||!rc.height)continue;
const fg=parse(cs.color);const bg=bgOf(el);if(!fg||!bg)continue;const l1=L(fg),l2=L(bg);const ratio=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
if(ratio<3.2){const cls=[...el.classList].slice(0,2).join('.');const par=el.parentElement;const key=(par?par.tagName.toLowerCase()+(par.classList[0]?'.'+par.classList[0]:''):'')+' > '+el.tagName.toLowerCase()+(cls?'.'+cls:'');out.push([key,ratio.toFixed(2),cs.color,n.textContent.trim().slice(0,40)])}}return out});
for(const [k,ra,c,t] of r){agg[k]=agg[k]||{n:0,ra,c,t,p};agg[k].n++}}
for(const [k,v] of Object.entries(agg).sort((a,b)=>b[1].n-a[1].n))console.log(v.n,k,'| ratio',v.ra,v.c,'|',v.t,'|',v.p);
await b.close()})();
