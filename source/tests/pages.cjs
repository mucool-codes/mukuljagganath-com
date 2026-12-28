// every page at four sizes: overflow, cut text, small buttons, dead links, errors. Add 'nogl' to test without WebGL.
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const nogl=process.argv[2]==='nogl';const b=await chromium.launch({args:nogl?['--disable-gpu','--disable-3d-apis']:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const path=require('path'),S=path.join(__dirname,'../../public/'),B=process.env.URL||'http://localhost:4812/';const list=fs.readdirSync(S).filter(f=>f.endsWith('.html'));
for(const [w,h] of nogl?[[1440,900]]:(process.env.SZ?JSON.parse(process.env.SZ):[[1440,900],[1024,768],[820,1180],[360,740]]))for(const f of list){const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));p.on('response',r=>r.status()>=400&&er.push(r.status()+' '+r.url()));await p.goto(B+f+'?pr=.15');await p.waitForTimeout(nogl?800:2500);
const r=await p.evaluate(()=>{const o=[];const W=innerWidth;if(document.documentElement.scrollWidth>W)o.push('overflow '+document.documentElement.scrollWidth);
for(const e of document.querySelectorAll('h1,h2,h3,p,a,button,dt,dd,b')){const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(!r.width||c.visibility==='hidden'||e.closest('.vh,.skip,.srv,.tags,.tiers,#sun'))continue;if(r.right>W+1||r.left<-1)o.push('off '+e.tagName+' '+e.textContent.slice(0,30)+' '+Math.round(r.left)+'-'+Math.round(r.right));if((e.tagName==='A'||e.tagName==='BUTTON')&&r.height<40&&!e.closest('p,li'))o.push('small '+e.textContent.slice(0,24)+' '+Math.round(r.height))}
for(const a of document.querySelectorAll('a[href]'))if(a.getAttribute('href').startsWith('#')&&a.getAttribute('href').length>1&&!document.querySelector(a.getAttribute('href')))o.push('dead '+a.getAttribute('href'));
return [document.querySelectorAll('h1').length,o,[...document.querySelectorAll('a[href]')].map(a=>a.href)]});
if(r[0]!==1||r[1].length||er.length)console.log(w,f,'h1:'+r[0],r[1].slice(0,6).join(' | '),er.slice(0,3).join(' || '));
if(w===1440)for(const l of new Set(r[2]))if(l.includes('localhost')){const u=l.split('#')[0].replace(/\?.*/,'').slice(B.length);if(u&&!fs.existsSync(S+u)&&!fs.existsSync(S+u+'.html'))console.log('MISSING',f,l)}
await p.close()}
console.log('done',list.length);await b.close()})()
