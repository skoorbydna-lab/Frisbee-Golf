// leaderboard sending: refused writes are kept and retried; old averages that never arrived are re-sent once
const vm = require('vm'), fs = require('fs');
const src = fs.readFileSync('/tmp/hr0.js','utf8') + '\n' + fs.readFileSync('/tmp/hr1.js','utf8');
function stub(){ const store={}; const f=function(){}; return new Proxy(f,{ get(t,p){ if(p===Symbol.toPrimitive) return ()=>0; if(p==='then') return undefined; if(p in store) return store[p]; return store[p]=stub(); }, set(t,p,v){ store[p]=v; return true; }, apply(){ return stub(); }, construct(){ return stub(); } }); }
class FakeEl{ constructor(id){ this.id=id; this.style={}; this.dataset={}; this.innerHTML=''; this.textContent=''; this.value=''; const cl=new Set(); this.classList={add:c=>cl.add(c),remove:c=>cl.delete(c),toggle(){},contains:c=>cl.has(c)}; } querySelectorAll(){ return []; } addEventListener(){} getContext(){ return stub(); } }
const written = []; let deny = true;
const firebase = { apps:[{name:'hr', firestore:()=>db}], firestore:{FieldValue:{serverTimestamp:()=>'TS'}} };
const db = { collection:c=>({ add:async d=>{ if(deny){ const e = new Error('denied'); e.code='permission-denied'; throw e; } written.push([c, d]); } }) };
const els={}, timers=[];
const ls = {s:{'hrd2-sets':JSON.stringify([{name:'Andy',a:118.4,b:230,how:'Derby',when:1}]), 'hrd2-hits':JSON.stringify([{name:'Andy',d:230,how:'Derby',when:1}])}, getItem(k){ return this.s[k] ?? null; }, setItem(k,v){ this.s[k]=String(v); }};
const ctx = { console, Math, Date, JSON, Object, Array, String, Number, Set, Map, Proxy, Symbol, Promise, Error, firebase, isNaN, Infinity,
  document:{ getElementById:id=>els[id]||(els[id]=new FakeEl(id)), createElement:t=>new FakeEl(t), querySelectorAll:()=>[], head:{appendChild(){}} }, location:{pathname:'/baseball/'},
  innerWidth:844, innerHeight:390, addEventListener(){}, requestAnimationFrame(){}, setTimeout:(cb)=>{ timers.push(cb); }, clearTimeout(){}, performance:{now:()=>0}, localStorage:ls, navigator:{} };
ctx.window = ctx; vm.createContext(ctx); vm.runInContext(src, ctx);
(async()=>{
  console.log('queued on load:', ls.s['hrd2-cloudq']);
  for(const t of timers.splice(0)) await t(); await new Promise(r=>setTimeout(r, 20));
  console.log('after denied flush, queue:', ls.s['hrd2-cloudq'], 'written', written.length);
  deny = false; els.mBoard.onclick(); await new Promise(r=>setTimeout(r, 50));
  console.log('after rules fixed (opened leaderboard):', JSON.stringify(written), '| queue', ls.s['hrd2-cloudq'], '| sent', ls.s['hrd2-sent']);
})();
