// the film: plays it from the button, with drawing off except for the stills. film.cjs out w h [first last]
const {chromium}=require('playwright');(async()=>{const [,,out,w=1200,h=760,a=0,z=8]=process.argv;const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:+w,height:+h},hasTouch:+w<600,isMobile:+w<600});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,200)));
await p.goto((process.env.URL||'http://localhost:4819/')+'index.html?still&pr='+(process.env.PR||.6));await p.waitForFunction(()=>document.documentElement.dataset.ready,null,{timeout:60000});
await p.evaluate(async()=>{const E=Flight.E;await Promise.all([0,1,2,3,4,5].map(E.load));await E.solidLoad();const d=E.draw;Flight.clock=6;window.go=(s)=>{const n=Math.max(2,Math.round(s/.05));E.draw=()=>{};for(let k=0;k<n-2;k++){Flight.clock+=.05;Flight.frame()}E.draw=d;for(let k=0;k<2;k++){Flight.clock+=.05;Flight.frame()}E.gl.finish()};go(3)});
await p.evaluate(()=>document.getElementById('film').click());await p.waitForTimeout(300);
const D=[[2.2,1.6,3],[4],[2.8,2.6],[2.2,2.6,2.6],[3,2.6],[3.4,2.6],[2.8,2.6],[2.4],[2.5,4,4]];
for(let i=+a;i<=+z;i++){await p.evaluate(i=>Flight.filmAt(i,0),i);let k=0;for(const s of D[i]){await p.evaluate(s=>go(s),s);await p.waitForTimeout(900);await p.screenshot({path:`${out}-${i}${k++}.jpg`,type:'jpeg',quality:82});}}
console.log(await p.evaluate(()=>[document.querySelector('.film .line').textContent,document.querySelector('.fin').hidden,document.activeElement.textContent,Flight.sound.on].join(' | ')));
if(+z===8){await p.keyboard.press('Escape');console.log('closed',await p.evaluate(()=>{go(2);return [document.querySelector('.film').hidden,document.activeElement.id,Flight.aiming,Flight.sound.on,Math.round(Flight.v.py)].join(' | ')}))}
await b.close()})()
