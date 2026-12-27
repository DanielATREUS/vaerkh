require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  fresh(2)
  const b=window.b=w.sites[1],c=Math.cos(b.angle),s=Math.sin(b.angle)
  window.Z=(x,z,y=0)=>({x:b.x+c*x+s*z,z:b.z-s*x+c*z,y})
  for(const p of a)p.hidden=true
  window.m=a[4]
  Object.assign(m,Z(-1.306,.44,3.43),{hidden:false,station:true,weapon:2,yaw:b.angle})
  Object.assign(r,Z(-.966,2.218,3.43))
  r.yaw=-b.angle;r.pitch=-.22
  step(.099)
  check(!qa.sight.line(r,m,Z(-1.306,.44,0)),'cannot see through the floor below')
  window.at=V(m.x,m.y+1.333,m.z)
  m.plate[2]=0
  qa.combat.hurt(r,m,2,at,V(0,-1,0),75,'wire')
  qa.combat.kill(r,m)
  step(2.713)
  window.drop=r.loot.find(o=>o.type==='falx')
  window.finger=r.flying.find(o=>o.batch)
  say('upper',drop?.p.toArray(),m.y,finger?.p.toArray(),r.blood.length,r.blood.filter(o=>o.y>3.32).length)
  check(drop?.p.y>3.55&&m.y>3.41,'actor and weapon on the upper floor')
  check(finger?.ground,'severed part at rest')
  check(r.blood.filter(o=>o.y>3.32).length>4,'blood stains on actual upper floor')
 })
 await shot('weight0',()=>{r.pitch=-.814})
 await page.evaluate(()=>{
  Object.assign(r,Z(-1.529,6.239,0));r.pitch=.337;r.camera()
  for(let n of b.feet)r.impact(n,n.p.clone(),9)
  window.damaged=w.broken
  step(.216)
  say('start fall',m.y,drop.p.y,finger.p.y,finger.ground)
  check(m.y<3.413&&m.y>2.42&&drop.p.y<3.61&&drop.p.y>2.45,'fall is in progress')
  step(4.322)
  say('bottom',m.y,drop.p.y,finger.p.y,r.blood.filter(o=>o.y>2.85).length)
  check(m.y<.03&&drop.p.y<.251&&finger.p.y<.32,'no floating bodies, parts or loot after collapse')
  check(!r.blood.some(o=>o.y>2.85),'no floating stains')
  grant('ore',12);grant('core')
  check(qa.edifice.restoreHouse(r,b),'house repair')
  step(3.757)
  check(w.broken===0,'restored all '+damaged+' pieces including cables')
 })
 await shot('weight1')
})
