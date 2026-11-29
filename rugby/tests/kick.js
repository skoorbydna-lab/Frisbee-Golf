const E = require('../src/engine.js');
// straight kicks, no wind: how far does each power carry, and at what height at the posts?
for(const z of [15, 30, 45]) for(const p of [0.3, 0.6, 1]){ const k = {x:0, z, wind:{x:0,z:0,s:0}}; const b = E.simulate(k, E.launch(k, 0, p, 0)); console.log(`z ${z} power ${p}: ${b.res} at height ${b.cross ? b.cross.y.toFixed(1) : '-'}`); }
// curl and wind deflection over 30 m
const k0 = {x:0, z:30, wind:{x:0,z:0,s:0}};
console.log('spin +1 crosses at x =', E.simulate(k0, E.launch(k0, 0, 0.8, 1)).cross.x.toFixed(2), '| spin −0.5:', E.simulate(k0, E.launch(k0, 0, 0.8, -0.5)).cross.x.toFixed(2));
const kw = {x:0, z:30, wind:{x:8,z:0,s:8}}; console.log('8 m/s crosswind crosses at x =', E.simulate(kw, E.launch(kw, 0, 0.8, 0)).cross.x.toFixed(2));
const kh = {x:0, z:45, wind:{x:0,z:8,s:8}}; console.log('45 m into an 8 m/s headwind, full power:', E.simulate(kh, E.launch(kh, 0, 1, 0)).res);
// a needed yaw tolerance at 40 m: angle subtended by the posts
console.log('posts at 40 m subtend ±', (Math.atan(2.65/40)*180/Math.PI).toFixed(1), '°');
// difficulty ladder
E.setSeed(3); for(const n of [0,3,6,10,15,20,30]){ const k = E.newKick(n); console.log(`kick ${n+1}: ${k.z.toFixed(0)} m out, ${Math.abs(k.x).toFixed(0)} m ${k.x<0?'left':'right'}, ${E.kickDist(k).toFixed(0)} m away, wind ${(k.wind.s*3.6).toFixed(0)} km/h`); }
// direction check: as you look at the posts, right on screen is the camera's right; a flick to the right must cross right
for(const k of [{x:0, z:30, wind:{x:0,z:0,s:0}}, {x:-20, z:30, wind:{x:0,z:0,s:0}}, {x:20, z:30, wind:{x:0,z:0,s:0}}]){
  const L = Math.hypot(k.x, k.z), f = {x:-k.x/L, z:-k.z/L}, right = {x:-f.z, z:f.x};   // same as the game's camera
  const sideOf = b=>{ const c = b.cross; return (c.x - 0)*right.x + (0 - 0)*right.z; };
  const r = E.simulate(k, E.launch(k, 0.08, 0.8, 0)), l = E.simulate(k, E.launch(k, -0.08, 0.8, 0)), sr = E.simulate(k, E.launch(k, 0, 0.8, 1));
  console.log(`from x ${k.x}: flick right → crosses ${sideOf(r) > 0 ? 'RIGHT ✓' : 'LEFT ✗'}, flick left → ${sideOf(l) < 0 ? 'LEFT ✓' : 'RIGHT ✗'}, curl right → ${sideOf(sr) > 0 ? 'RIGHT ✓' : 'LEFT ✗'}`);
}
