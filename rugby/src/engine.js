// Conversion Kings engine: where each kick is taken from, the wind, the ball's flight and whether it's a goal.
// Pitch coordinates (metres): x across the pitch (posts centred on x = 0, touchlines at ±35),
// z out from the goal line (posts at z = 0, the field is z > 0, in-goal z < 0), y up.
const E = (()=>{
let seed = 1;
function setSeed(s){ seed = (s >>> 0) || 1; }
function rand(){ seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }

const G = 9.81, K = 0.0032, WIND = 0.5, CURL = 0.17;   // drag, direct wind push, swerve from a curved swipe
const HALF = 2.8, BAR = 3.0, POST_H = 16, R = 0.16, TOUCH = 35;

// kick number n (0 = first): further back, wider out and windier as n grows
function newKick(n){
  const back = 10 + Math.min(32, n*1.7) + rand()*6;
  const wide = Math.min(32, 3 + n*2.4)*rand();
  const x = (rand() < 0.5 ? -1 : 1)*wide;
  const ws = n < 1 ? 0 : Math.min(14, 1.5 + (n - 1)*1.0)*(0.55 + 0.45*rand()), wa = rand()*Math.PI*2;
  return {n, x, z:back, wind:{x:Math.cos(wa)*ws, z:Math.sin(wa)*ws, s:ws}};
}
const kickDist = k=>Math.hypot(k.x, k.z);
// yaw: radians right (+) / left (−) of the line to the middle of the posts; power 0..1; spin −1..1 (+ swerves right)
function launch(k, yaw, power, spin){
  // facing the posts, screen-right is a smaller heading angle, so a flick to the right (yaw > 0) subtracts
  const a = Math.atan2(-k.x, -k.z) - yaw, sp = 15 + 21*power, el = 34*Math.PI/180, h = sp*Math.cos(el);
  return {x:k.x, y:0.16, z:k.z, vx:Math.sin(a)*h, vy:sp*Math.sin(el), vz:Math.cos(a)*h, spin, t:0, state:'fly', res:null, cross:null, maxY:0, ev:[]};
}
const SUB = 1/480;
function step(b, w, dt){ let n = Math.max(1, Math.ceil(dt/SUB)); const h = dt/n; while(n-- > 0 && b.state!=='done') sub(b, w, h); }
function sub(b, w, h){
  b.t += h;
  const rx = b.vx - w.x, rz = b.vz - w.z, ry = b.vy, rs = Math.sqrt(rx*rx + ry*ry + rz*rz);
  let ax = -K*rs*rx + WIND*w.x, ay = -G - K*rs*ry, az = -K*rs*rz + WIND*w.z;
  const vh = Math.sqrt(b.vx*b.vx + b.vz*b.vz);
  if(b.y > 0.2 && vh > 1){ const dx = b.vx/vh, dz = b.vz/vh; ax += b.spin*CURL*vh*(-dz); az += b.spin*CURL*vh*dx; }   // right of travel = (−dz, dx)
  b.vx += ax*h; b.vy += ay*h; b.vz += az*h;
  const pz = b.z, px = b.x, py = b.y;
  b.x += b.vx*h; b.y += b.vy*h; b.z += b.vz*h; if(b.y > b.maxY) b.maxY = b.y;
  // through the plane of the posts?
  if(pz > 0 && b.z <= 0 && !b.res){
    const f = pz/(pz - b.z), cx = px + (b.x - px)*f, cy = py + (b.y - py)*f, ax_ = Math.abs(cx);
    b.cross = {x:cx, y:cy};
    if(ax_ <= HALF - R){
      if(cy > BAR + R) b.res = 'goal';
      else if(cy >= BAR - R){ if(cy >= BAR){ b.res = 'goal'; b.how = 'bar'; b.ev.push('bar'); b.vy = Math.abs(b.vy)*0.5 + 1; b.vz *= 0.6; }
        else { b.res = 'bar'; b.ev.push('bar'); b.z = 0.02; b.vz = Math.abs(b.vz)*0.35; b.vy = -Math.abs(b.vy)*0.3; } }
      else b.res = 'under';
    } else if(ax_ < HALF + R && cy < POST_H){
      b.res = 'post'; b.ev.push('post'); b.z = 0.02; b.vz = Math.abs(b.vz)*0.35; b.vx = b.vx*0.5 + Math.sign(cx)*2.5;
    } else b.res = cx < 0 ? 'wideL' : 'wideR';
  }
  // the ground
  if(b.y <= 0){
    if(!b.res && b.t > 0.1) b.res = 'short';
    b.y = 0; if(b.vy < -1.5){ b.vy = -b.vy*0.42; b.vx *= 0.6; b.vz *= 0.6; b.ev.push('bounce'); } else b.vy = 0;
    const fr = Math.max(0, 1 - 2.5*h); b.vx *= fr; b.vz *= fr;
    if(Math.hypot(b.vx, b.vz) < 0.6 && b.vy===0) b.state = 'done';
  }
  if(b.t > 7) b.state = 'done';
}
function simulate(k, b){ while(b.state==='fly' && !(b.res && b.t > 3.2)) step(b, k.wind, 1/60); return b; }

return {setSeed, rand, G, HALF, BAR, POST_H, R, TOUCH, newKick, kickDist, launch, step, simulate};
})();
if(typeof module !== 'undefined') module.exports = E;
