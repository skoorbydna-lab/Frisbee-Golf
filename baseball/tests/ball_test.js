const vm = require('vm'), fs = require('fs');
const src = fs.readFileSync('/tmp/hr0.js','utf8') + '\n' + fs.readFileSync('/tmp/hr1.js','utf8');
function stub(){ const store={}; const f=function(){}; return new Proxy(f,{ get(t,p){ if(p===Symbol.toPrimitive) return ()=>0; if(p==='then') return undefined; if(p in store) return store[p]; return store[p]=stub(); }, set(t,p,v){ store[p]=v; return true; }, apply(){ return stub(); }, construct(){ return stub(); } }); }
class FakeEl{ constructor(id){ this.id=id; this.h={}; this.style={}; this.dataset={}; this.innerHTML=''; this.textContent=''; this.value=''; const cl=new Set(['menu','dist'].includes(id)?[]:['passScreen','howScreen','endScreen','board','pauseScreen','skipBtn'].includes(id)?['hidden']:[]); this.classList={add:c=>cl.add(c),remove:c=>cl.delete(c),toggle:(c,f)=>{ if(f===undefined?!cl.has(c):f) cl.add(c); else cl.delete(c); },contains:c=>cl.has(c)}; }
  querySelectorAll(){ return []; } addEventListener(t,f){ (this.h[t]=this.h[t]||[]).push(f); } fire(t,e){ (this.h[t]||[]).forEach(f=>f(e||{})); if(this['on'+t]) this['on'+t](e||{}); } getContext(){ return stub(); } setPointerCapture(){} }
const els = {}; const timers=[]; let now=0, raf=null;
const ctx = { console, Math, Date, JSON, Object, Array, String, Number, Set, Map, Proxy, Symbol, Promise, isNaN, Infinity,
  document:{ getElementById:id=>els[id]||(els[id]=new FakeEl(id)), createElement:t=>new FakeEl(t), querySelectorAll:()=>[], addEventListener(){}, head:{appendChild(){}} }, location:{search:'', pathname:'/baseball/'},
  innerWidth:844, innerHeight:390, devicePixelRatio:3, addEventListener(){}, requestAnimationFrame:cb=>{raf=cb;},
  setTimeout:(cb,ms)=>{ const o={cb,due:now+(ms||0)}; timers.push(o); return o; }, clearTimeout(o){ const i=timers.indexOf(o); if(i>=0) timers.splice(i,1); },
  performance:{now:()=>now}, localStorage:{s:{'hrd-settings':JSON.stringify({view:'ball'})}, getItem(k){ return this.s[k] ?? null; }, setItem(k,v){ this.s[k]=String(v); }}, navigator:{} };
ctx.window = ctx; vm.createContext(ctx); vm.runInContext(src, ctx);
const T = ctx.__hr;
function step(n=1){ for(let i=0;i<n;i++){ now+=1000/60; raf(now); for(;;){ const k=timers.findIndex(o=>o.due<=now); if(k<0) break; timers.splice(k,1)[0].cb(); } } }
// a real swipe: finger down, then a fast flick that crosses the threshold `lead` seconds from now
function swipe(angDeg, frames, offset){
  const c = els.c, x = 150, y = 250; c.fire('pointerdown',{clientX:x,clientY:y,pointerId:1});
  const L = 390*0.26, a = angDeg*Math.PI/180;
  for(let j=1;j<=frames;j++){ step(1); c.fire('pointermove',{clientX:x + Math.cos(a)*L*j/frames, clientY:y - Math.sin(a)*L*j/frames, pointerId:1}); }
  c.fire('pointerup',{clientX:x + Math.cos(a)*L, clientY:y - Math.sin(a)*L, pointerId:1});
}
els.nameIn.value = 'Andy';
step(2); els.mDerby.fire('click'); step(1);
let log = [], g = 0;
const offs = [0, 0.3, -0.3, 0.6, -0.6, 0.95, 0.1, -0.1, null, 0.2];
while(T.state!=='end' && g++ < 40){
  let k=0; while(T.state!=='pitch' && T.state!=='end' && k++<1000) step(1);
  if(T.state==='end') break;
  const off = offs[(g-1) % 10];
  while(T.ballScreen()[0] > 844*0.55) step(1);
  const [bx, by, R] = T.ballScreen(), c = els.c;
  if(off===null){ c.fire('pointerdown',{clientX:100,clientY:100,pointerId:1}); for(let j=1;j<=3;j++){ step(1); c.fire('pointermove',{clientX:100+j*60,clientY:60,pointerId:1}); } c.fire('pointerup',{clientX:280,clientY:60,pointerId:1}); }
  else { // finger passes `off`×R below (+) / above (−) the ball, rising 25°
    const y0 = by + off*R; c.fire('pointerdown',{clientX:bx-150,clientY:y0+150*Math.tan(25*Math.PI/180),pointerId:1});
    for(let j=1;j<=4;j++){ step(1); const [nx, ny] = T.ballScreen(); const x = bx - 150 + j*90; c.fire('pointermove',{clientX:x, clientY:ny + off*R - (x - nx)*Math.tan(25*Math.PI/180), pointerId:1}); }
    c.fire('pointerup',{clientX:bx+250,clientY:y0-100,pointerId:1}); }
  const sw = T.sw;
  k=0; while(T.state!=='result' && T.state!=='end' && k++ < 8000) step(1);
  const p = T.players[0];
  log.push(`off=${off} → ${sw ? sw.kind + (sw.u!==undefined ? ' u=' + sw.u.toFixed(2) : '') + ' pow=' + sw.power.toFixed(2) + ' ang=' + sw.ang.toFixed(0) + (sw.la ? ' la=' + sw.la.toFixed(0) : '') : 'no swing'} org=${T.org.toFixed(1)} : ${p.hits[p.hits.length-1]} m · ${els.hint.innerHTML.replace(/<[^>]+>/g,'')}`);
  step(200);
}
console.log(log.join('\n'));
console.log('state', T.state, '|', els.endBody.innerHTML.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,160));
