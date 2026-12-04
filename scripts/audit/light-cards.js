const {chromium}=require('playwright');const fs=require('fs');const ps=fs.readFileSync(process.argv[2],'utf8').trim().split('\n');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1366,height:900}});
await pg.route(/firestore|googleapis|gstatic\.com\/firebasejs|googletagmanager/,r=>r.abort());
const agg={};
for(const p of ps){await pg.goto('http://localhost:8770'+p,{waitUntil:'domcontentloaded'});await pg.waitForTimeout(400);
const r=await pg.evaluate(()=>{const out=[];const lum=c=>{const m=c.match(/[\d.]+/g);if(!m)return null;const [r,g,b,a]=m.map(Number);if(a!==undefined&&a<0.35)return null;return (0.2126*r+0.7152*g+0.0722*b)/255};
document.querySelectorAll('body *').forEach(el=>{if(el.closest('header.nav,.contact-strip,footer,.hero,script,style,svg,img,video,.brands-section'))return;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return;const rect=el.getBoundingClientRect();if(rect.width<30||rect.height<16)return;
let L=lum(cs.backgroundColor);const bi=cs.backgroundImage;let grad=false;if(bi&&bi!=='none'&&/gradient/.test(bi)){const cols=bi.match(/rgba?\([^)]*\)/g)||[];const ls=cols.map(lum).filter(x=>x!==null);if(ls.length&&Math.min(...ls)>0.75){L=Math.min(...ls);grad=true}}
if(L!==null&&L>0.75){const cls=[...el.classList].slice(0,3).join('.');const par=el.parentElement;const pc=par?[...par.classList].slice(0,2).join('.'):'';const key=(cls?'':'['+(par?par.tagName.toLowerCase():'')+(pc?'.'+pc:'')+'] > ')+el.tagName.toLowerCase()+(cls?'.'+cls:'');out.push([key,rect.width>1100?'wide':'card',grad])}});return out});
for(const [k,t,g] of r){agg[k]=agg[k]||{n:0,t,g,pages:new Set()};agg[k].n++;agg[k].pages.add(p)}}
const rows=Object.entries(agg).sort((a,b)=>b[1].n-a[1].n);
for(const [k,v] of rows)console.log(v.n,v.t,v.g?'grad':'',k,'|',[...v.pages].slice(0,2).join(' '));
await b.close()})();
