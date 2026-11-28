const E = require('../src/engine.js');
const flat = {segs:[], solids:[], balloons:[]};
for(const p of [0.3,0.6,0.8,1]){ let row='p '+p+': '; for(const ang of [5,15,22,30,40,55]){
  const s = E.swing(0, ang, p, {v:28}); const b = E.newBall(0,0.9,s.vx,s.vy); let carry=null;
  while(b.state!=='done'){ E.step(flat,b,1/240); if(carry===null && b.y<=0.0001 && b.t>0.05) carry=b.x; }
  row += `${ang}°→${s.la.toFixed(0)}° c${(carry||0).toFixed(0)} r${b.x.toFixed(0)} | `; } console.log(row); }
