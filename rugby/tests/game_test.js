// plays a Challenge with real flicks (straight up, fast) until three misses, then checks the end screen and records
const vm = require('vm'), fs = require('fs');
const src = fs.readFileSync('/tmp/ck0.js','utf8') + '\n' + fs.readFileSync('/tmp/ck1.js','utf8');
function stub(){ const store={}; const f=function(){}; return new Proxy(f,{ get(t,p){ if(p===Symbol.toPrimitive) return ()=>0; if(p==='then') return undefined; if(p in store) return store[p]; return store[p]=stub(); }, set(t,p,v){ store[p]=v; return true; }, apply(){ return stub(); }, construct(){ return stub(); } }); }
class FakeEl{ constructor(id){ this.id=id; this.h={}; this.style={}; this.dataset={}; this.innerHTML=''; this.textContent=''; this.value=''; const cl=new Set(id==='menu'?[]:['endScreen','board','pauseScreen','howScreen','retryBtn'].includes(id)?['hidden']:[]); this.classList={add:c=>cl.add(c),remove:c=>cl.delete(c),toggle(){},contains:c=>cl.has(c)}; }
  querySelectorAll(){ return []; } addEventListener(t,f){ (this.h[t]=this.h[t]||[]).push(f); } fire(t,e){ (this.h[t]||[]).forEach(f=>f(e||{})); if(this['on'+t]) this['on'+t](e||{}); } getContext(){ return stub(); } setPointerCapture(){} }
const els={}, timers=[]; let now=0, raf=null;
const ctx = { console, Math, Date, JSON, Object, Array, String, Number, Set, Map, Proxy, Symbol, Promise, isNaN, Infinity,
  document:{ getElementById:id=>els[id]||(els[id]=new FakeEl(id)), createElement:t=>new FakeEl(t), querySelectorAll:()=>[], addEventListener(){}, head:{appendChild(){}} }, location:{pathname:'/rugby/'},
  innerWidth:390, innerHeight:844, devicePixelRatio:3, addEventListener(){}, requestAnimationFrame:cb=>{raf=cb;},
  setTimeout:(cb,ms)=>{ timers.push({cb,due:now+(ms||0)}); return timers[timers.length-1]; }, clearTimeout(){}, performance:{now:()=>now},
  localStorage:{s:{}, getItem(k){ return this.s[k] ?? null; }, setItem(k,v){ this.s[k]=String(v); }}, navigator:{} };
ctx.window = ctx; vm.createContext(ctx); vm.runInContext(src, ctx);
const T = ctx.__ck;
function step(n=1){ for(let i=0;i<n;i++){ now+=1000/60; raf(now); for(;;){ const k=timers.findIndex(o=>o.due<=now); if(k<0) break; timers.splice(k,1)[0].cb(); } } }
function flick(dxPerFrame, frames, bendPx){
  const c = els.c, x = 195, y = 700; c.fire('pointerdown',{clientX:x,clientY:y,pointerId:1});
  for(let j=1;j<=frames;j++){ step(1); const f=j/frames; c.fire('pointermove',{clientX:x + dxPerFrame*j + bendPx*Math.sin(Math.PI*f), clientY:y - 60*j, pointerId:1}); }
  c.fire('pointerup',{clientX:x + dxPerFrame*frames, clientY:y - 60*frames, pointerId:1});
}
els.nameIn.value = 'Andy'; step(2); els.mChallenge.fire('click'); step(2);
const log = []; let g = 0;
while(T.state!=='end' && g++ < 60){
  let k=0; while(T.state!=='aim' && T.state!=='end' && k++<600) step(1); if(T.state==='end') break;
  const kk = T.kick; flick(0, 6, 0);
  k=0; while(T.state!=='result' && k++<1000) step(1);
  log.push(`kick ${g}: ${kk.z.toFixed(0)} m out ${kk.x.toFixed(0)} across (${Math.hypot(kk.x,kk.z).toFixed(0)} m), wind ${(kk.wind.s*3.6).toFixed(0)} km/h → ${T.ball.res} (crossed x ${T.ball.cross ? T.ball.cross.x.toFixed(1) : '-'}) · ${els.hint.innerHTML.replace(/<[^>]+>/g,'')}`);
  step(160);
}
console.log(log.join('\n'));
console.log('state', T.state, '| goals', T.goals, '| end:', els.endTitle.textContent, '|', els.endBody.innerHTML.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,120));
console.log('records', ctx.localStorage.s['ck-scores'], ctx.localStorage.s['ck-long'] && JSON.parse(ctx.localStorage.s['ck-long']).length, '\nqueue', ctx.localStorage.s['ck-cloudq']);
// curl: a bent flick swerves
const E = ctx.E || null;
