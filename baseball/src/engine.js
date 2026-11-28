// Home Run Derby engine: pitch, swing, ball flight with drag, bounces, and the gadgets beyond the fence.
// Units: metres, seconds. x = distance from home plate towards the outfield, y = height.
const E = (()=>{
let seed = 1;
function setSeed(s){ seed = (s >>> 0) || 1; }
function rand(){ seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }

const G = 9.81, K = 0.0036;                 // drag: a = -K |v| v
const MOUND = 17, FENCE = 120, FENCE_H = 3.2;
const SURF = {
  grass:{e:.38, tr:.7, roll:4.5}, tarmac:{e:.6, tr:.93, roll:.55}, sand:{e:.1, tr:.3, roll:11},
  wood:{e:.5, tr:.86, roll:1.2}, metal:{e:.55, tr:.9, roll:.8}, pad:{e:.38, tr:.7, roll:4.5, pad:1},
  hay:{stick:1}, pond:{stop:1}, tramp:{tramp:1}, cannon:{cannon:1}
};

// ---------- the field: plain grass, no fence and no gadgets (the 120 m home-run line is just paint) ----------
function makeField(s){ return {seed:s, segs:[], solids:[], balloons:[]}; }
function heightAt(f, x){
  let y = 0, slope = 0, it = null;
  for(const o of f.solids){ if(x < o.x || x > o.x + o.w) continue;
    const hy = o.ramp ? o.h*(x - o.x)/o.w : o.h;
    if(hy > y){ y = hy; slope = o.ramp ? o.h/o.w : 0; it = o; } }
  return {y, slope, it};
}
function surfAt(f, x, it){
  if(it) return it;
  for(const s of f.segs) if(x >= s.x0 && x <= s.x1) return s;
  return null;
}

// ---------- pitch ----------
const PITCHES = [{name:'Fastball', v:[27, 30], drop:0}, {name:'Changeup', v:[19, 22], drop:0}, {name:'Curveball', v:[22, 24.5], drop:7}, {name:'Slider', v:[24, 26.5], drop:3}];
function newPitch(dist, y0, mult){
  const k = PITCHES[Math.floor(rand()*PITCHES.length)], v = (k.v[0] + rand()*(k.v[1] - k.v[0]))*(mult || 1);
  const x0 = dist || MOUND; y0 = y0 || 1.9; const yT = 0.75 + rand()*0.35, T = x0/v, g = G + k.drop;
  const vy = (yT - y0 + 0.5*g*T*T)/T;
  return {name:k.name, v, mph:Math.round(v*2.237), T, x0, y0, vy, g, yT};
}
function pitchPos(p, t){ return {x:p.x0 - p.v*t, y:p.y0 + p.vy*t - 0.5*p.g*t*t}; }
// "just the ball": you swipe through the ball itself. u = where the swipe crossed it: 0 = dead centre,
// +1 = right under it (pops up), -1 = over the top (topped into the ground); |u| > 0.85 is only a foul tip
function contact(u, angDeg, p, pitch){
  const a = Math.abs(u), w0 = 0.24 - 0.1*p;
  if(a > 0.85) return {kind:'foul', e:u, u};
  const q = a <= w0 ? 1 : 1 - 0.6*Math.pow((a - w0)/(0.85 - w0), 1.15);
  const speed = (19 + 28*p)*(0.45 + 0.55*q) + 0.18*pitch.v;
  const la = Math.max(-14, Math.min(72, angDeg*0.85 + 8 + u*32)), r = la*Math.PI/180;
  return {kind:'hit', e:0, u, q, speed, la, vx:speed*Math.cos(r), vy:speed*Math.sin(r), perfect:a <= w0};
}

// ---------- swing: timing error e (s, negative = early), swipe angle (deg), power 0..1 ----------
const MISS = 0.15, FOUL = 0.095;
function swing(e, angDeg, p, pitch){
  const a = Math.abs(e), w0 = 0.032 - 0.012*p;
  if(a > MISS) return {kind:'miss', e};
  if(a > FOUL) return {kind:'foul', e};
  const q = a <= w0 ? 1 : 1 - 0.6*Math.pow((a - w0)/(FOUL - w0), 1.15);
  const speed = (19 + 28*p)*(0.45 + 0.55*q) + 0.18*pitch.v;
  const la = Math.max(-14, Math.min(72, angDeg*0.85 + 8 + e*170));
  const r = la*Math.PI/180;
  return {kind:'hit', e, q, speed, la, vx:speed*Math.cos(r), vy:speed*Math.sin(r), perfect:a <= w0};
}

// ---------- ball after contact ----------
function newBall(x, y, vx, vy){ return {x, y, vx, vy, t:0, state:'fly', maxX:x, maxY:y, uses:{}, ev:[], why:'', hold:0, holdIt:null, air:0}; }
const SUB = 1/480;
function step(f, b, dt){ let n = Math.max(1, Math.ceil(dt/SUB)); const h = dt/n; while(n-- > 0 && b.state!=='done') sub(f, b, h); }
function finish(b, why){ b.state = 'done'; b.why = why; b.vx = b.vy = 0; }
function sub(f, b, h){
  b.t += h;
  if(b.t > 90) return finish(b, 'stop');
  if(b.state==='held'){ b.hold -= h; if(b.hold <= 0){ const o = b.holdIt, sp = 40, r = 44*Math.PI/180;
      b.x = o.x + o.w*0.8; b.y = o.h + 0.6; b.vx = sp*Math.cos(r); b.vy = sp*Math.sin(r); b.state = 'fly'; b.ev.push({k:'boom', x:b.x, y:b.y}); } return; }
  const v = Math.sqrt(b.vx*b.vx + b.vy*b.vy);
  b.vx -= K*v*b.vx*h; b.vy -= (G + K*v*b.vy)*h;
  const px = b.x, py = b.y; b.x += b.vx*h; b.y += b.vy*h;
  // balloons
  if(b.y > 3) for(const o of f.balloons){ if(o.popped || Math.abs(b.x - o.x) > o.r + .4) continue;
    const dx = b.x - o.x, dy = b.y - o.y; if(dx*dx + dy*dy < (o.r + .3)*(o.r + .3)){ o.popped = true; b.vy = Math.max(b.vy, 0) + 9; b.vx = Math.max(b.vx, 0) + 4; b.ev.push({k:'pop', x:o.x, y:o.y, c:o.c}); } }
  // side walls of solids
  for(const o of f.solids){
    const x0 = o.x, x1 = o.x + o.w;
    let hit = 0;
    if(px <= x0 && b.x > x0 && b.y < (o.ramp ? 0 : o.h) - 0.02) hit = -1;
    else if(px >= x1 && b.x < x1 && b.y < o.h - 0.02) hit = 1;
    if(!hit) continue;
    if(o.type==='hay'){ b.x = hit < 0 ? x0 - 0.15 : x1 + 0.15; b.ev.push({k:'hay', x:b.x, y:b.y}); return finish(b, 'hay'); }
    b.x = hit < 0 ? x0 - 0.01 : x1 + 0.01; b.vx = -b.vx*0.35; b.vy *= 0.8;
    if(Math.abs(b.vx) > 1.5) b.ev.push({k:'clang', x:b.x, y:b.y, it:o.type});
  }
  // the ground (and the tops of things)
  const g = heightAt(f, b.x);
  if(b.y <= g.y){
    const so = surfAt(f, b.x, g.it), sname = so ? so.s : 'grass', sf = SURF[sname];
    if(sf.stop){ b.y = g.y - 0.12; b.ev.push({k:'splash', x:b.x, y:0}); return finish(b, 'splash'); }
    if(sf.stick){ b.y = g.y + 0.1; b.ev.push({k:'hay', x:b.x, y:b.y}); return finish(b, 'hay'); }
    if(sf.cannon && !b.uses[so.id]){ b.uses[so.id] = 1; b.state = 'held'; b.hold = 0.8; b.holdIt = so; b.x = so.x + so.w*0.35; b.y = so.h; b.vx = b.vy = 0; b.ev.push({k:'cannon', x:b.x, y:b.y}); return; }
    if(sf.tramp && (b.uses[so.id] || 0) < 3 && b.vy < -1){
      b.uses[so.id] = (b.uses[so.id] || 0) + 1; b.y = g.y;
      b.vy = Math.max(Math.abs(b.vy)*1.02, 13); b.vx = Math.max(b.vx, 0) + 2.5; b.ev.push({k:'boing', x:b.x, y:b.y}); return; }
    const S = sf.e !== undefined ? sf : SURF.grass;
    const nn = Math.sqrt(1 + g.slope*g.slope), nx = -g.slope/nn, ny = 1/nn, tx = 1/nn, ty = g.slope/nn;
    const vn = b.vx*nx + b.vy*ny; let vt = b.vx*tx + b.vy*ty;
    b.y = g.y;
    if(vn < -1.2){ vt *= S.tr; const out = -vn*S.e; b.vx = tx*vt + nx*out; b.vy = ty*vt + ny*out;
      if(-vn > 4) b.ev.push({k:'bounce', x:b.x, y:b.y, s:sname, v:-vn}); }
    else { const dec = S.roll*h; vt = Math.abs(vt) <= dec ? 0 : vt - Math.sign(vt)*dec; b.vx = tx*vt; b.vy = ty*vt; }
    if(S.pad && !b.uses[so.id] && b.vx > -1){ b.uses[so.id] = 1; b.vx = Math.max(b.vx, 0) + 12; if(b.vy < 0.5) b.vy = 0.5; b.ev.push({k:'boost', x:b.x, y:b.y}); }
    if(Math.abs(b.vx) < 0.1 && Math.abs(b.vy) < 0.1 && g.slope < 0.05) return finish(b, 'stop');
  }
  if(b.x < -8) return finish(b, 'back');
  if(b.x > b.maxX) b.maxX = b.x; if(b.y > b.maxY) b.maxY = b.y;
}
function simulate(f, b, maxT){ while(b.state!=='done' && b.t < (maxT || 90)) step(f, b, 1/60); return b; }
function resetField(f){ f.balloons.forEach(o=>o.popped = false); }

return {setSeed, rand, G, K, MOUND, FENCE, FENCE_H, SURF, makeField, heightAt, surfAt, newPitch, pitchPos, swing, contact, newBall, step, simulate, resetField, MISS, FOUL};
})();
if(typeof module !== 'undefined') module.exports = E;
