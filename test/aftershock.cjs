require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  fresh(0);step(.711)
  window.restage=()=>{
   window.r=g.realm;window.a=r.actors;window.w=r.world;window.f=r.faults;window.d=f.debris
   window.resume=()=>{
    check(r.save(),'save during a cascade')
    const data=localStorage.getItem('vaerkh.salt.v3')
    say('ledger',data.length)
    ui.enter('menu');g.start('realm',true);restage()
   }
  }
  restage()
  const b=w.sites[1],n=b.top
  const agent=a[6],far=a[7]
  Object.assign(agent,{x:b.x,z:b.z,y:0})
  Object.assign(far,{x:b.x,z:b.z,y:3.47})
  const base=agent.hp+agent.plate[1],above=far.hp+far.plate[1]
  n.v.y=-13;n.age=1.13
  w.onGround(n,3.456)
  say('above',agent.hp,base,above,far.hp,far.plate[1],agent.plate[1],n.name,n.h,n.mass,n.p,b.x,b.z,far.buried,agent.buried)
  check(agent.hp+agent.plate[1]===base&&agent.buried==null&&far.hp+far.plate[1]<above&&far.buried===r.time,'impact on a surviving storey respects the height of bystanders')
  n.v.y=0;n.age=0
  fresh(0);restage();step(.711)
  const ids=[0,1,2,3,4,5,6,7]
  const breakLot=i=>{for(let n of w.sites[i].feet)if(n.state===0)r.impact(n,n.p.clone(),9,1.173,'throw')}
  grant('ore',40)
  for(let id of ids)breakLot(id)
  const pending=f.pending.length
  check(pending>303,'separate unsupported storeys detach together')
  resume()
  check(f.pending.length===pending,'save immediately after structural failure preserves the pending load')
  let samples=[],peak=0,maxRest=0
  for(let j=0;j<90*8;j++){
   const now=performance.now()
   step(1/90)
   samples.push(performance.now()-now)
   peak=Math.max(peak,d.flying.length);maxRest=Math.max(maxRest,d.rest.length)
   if(j===72||j===208||j===699)show()
   if(j===115){
    const moving=d.flying.length
    resume()
    check(d.flying.length===moving,'multi-building fragment count survives a reload')
   }
  }
  const done=ids.every(i=>w.sites[i].top.state!==0)
  samples.sort((x,y)=>x-y)
  say('eight facades',done,'sleeping',d.rest.length,'peak',peak,'rest cap',maxRest,'simulation ms',samples[360],samples[683],samples.slice(-7))
  check(done&&!f.pending.length&&!f.members.length&&!d.flying.length,'eight collapses finish without frozen members')
  check(maxRest<3800&&d.rest.length>400,'bounded persistent rubble field')
  check(d.rest.every(e=>Number.isFinite(e.p.y+e.q.y+e.q.x+e.p.x+e.p.z))&&a.every(k=>Number.isFinite(k.x+k.y+k.z)),'finite transforms after shock')
  check(!w.nodes.some(n=>n.state===0&&n.support.length&&!n.support.some(p=>p.state===0)),'no unsupported fixed piece survives')
  let size=d.rest.length
  resume()
  check(d.rest.length===size,'large save round-trip')
  check(qa.edifice.restoreHouse(r,w.sites[1]),'selective rebuild')
  step(4.2)
  check(w.sites[1].top.state===0&&d.rest.every(e=>e.n.building!==1)&&d.rest.length>0&&w.sites[2].top.state!==0,'other ruins remain where they fell')
  breakLot(1);step(.3)
  check(qa.edifice.restoreHouse(r,w.sites[1]),'rebuild mid-fall')
  step(4.49)
  check(!d.rest.some(e=>e.n.building===1)&&w.sites[1].top.state===0,'no duplicate fragments after stopping a fall')
 })
})
