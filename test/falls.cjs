require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  fresh(2);step(1.63);for(let n of a)n.hidden=n.id!==1
  const p=a[1];pose(.49,19.86,0,-.224)
  r.deeds.arrival=r.deeds.collector=true
  window.fallen=p
  window.hit=()=>{
   qa.actors.actorPose(p,r.time)
   const pos=p.hit.find(h=>h.id===1).q
   qa.combat.hurt(r,p,1,pos,V(-.41,-.137,-.85).normalize(),274,'crush',-1,true)
   qa.combat.kill(r,p)
   r.pitch=-.31
  }
  window.proof=()=>say('pelvis',p.x,p.z,'hip/head/chest',p.fall.node.slice(0,3).map(n=>n.p.toArray().map(x=>+x.toFixed(2))),'sleep',p.fall.sleep)
  hit();proof()
 })
 let j=0
 for(let delta of [.016,.14,.196,.1,.132,.125,.613,2.411]){
  await shot(process.env.CAPTURE?'body'+(j++):null,()=>{},delta)
  await page.evaluate(()=>proof())
 }
 await page.evaluate(()=>{
  const p=fallen
  check(p.dead&&p.fall.node.length===15,'fifteen-point inertial body')
  check(p.fall.node.every(n=>n.p.y>=-.012&&n.p.y<.897),'landed on the street')
  check(p.fall.sleep,'ragdoll goes to sleep')
  const head=qa.actors.actorPose(p,r.time).at(qa.actors.actorPose(p,r.time).head)
  check(head.y<.342&&head.z<p.z-.216,'head follows impact away from attacker')
  check(p.hit.every(x=>Number.isFinite(x.p.y+x.q.x)),'posed hit volumes retained')
  const prev=p.fall.node.map(n=>n.p.clone())
  check(r.save(),'store body')
  ui.enter('menu');g.start('realm',true);window.r=g.realm;window.a=r.actors;window.w=r.world
  check(a[1].dead&&a[1].fall.node.every((n,i)=>n.p.distanceTo(prev[i])<.001),'restored positions agree within a millimetre')
  step(.61)
  check(a[1].fall.node.every((n,i)=>n.p.distanceTo(prev[i])<.053),'no bounce at resume')
  const body=a[1]
  qa.combat.transplant(r,body,{ratio:.571,removed:0,tissue:[29,100,34,34,43,43],drip:0,drain:0,injured:false,dead:false})
  check(!body.dead&&!body.fall&&body.hp>0,'suture releases death constraints')
 })
})
