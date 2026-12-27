// Replays grounded close combat at 90 Hz against real posed hit capsules.
require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  window.match=(weapon=2,reach=1.56)=>{
   fresh(1)
   for(let p of a)p.hidden=p.id!==1
   const other=a[1]
   r.deeds.taxEnded=true;r.deeds.arrival=true;r.deeds.collector=true
   Object.assign(other,{x:0,z:16.5,y:0,yaw:0,station:true,weapon,angry:true,grudge:true,focus:-1,alert:52,repeat:0})
   pose(0,16.5+reach);aimAt(1,1)
   for(let j=0;j<20&&!other.swing;j++)step(1/90)
   if(!other.swing)throw Error('Enemy did not commit')
   return other
  }
  window.before=(q=0)=>{const s=a[1].swing;step(Math.max(0,s.at-s.age-q))}
  window.tap=()=>{r.primary();step(2/90);r.endPrimary()}
  window.safe=()=>{let m=match();before(.183);r.secondary(true);step(.284);return m}
  const a1=match();before(.231)
  check(r.self.hp===108&&a1.swing&&!a1.swing.fired,'wind-up inflicts no damage')
  step(.61)
  check(r.self.hp<108&&r.self.hp>=80,'one cut has a single active window')
  for(let weapon of [0,1,2]){
   for(let shape of weapon?['hew','cut','return','point']:['cross','jab','hook']){
    const t=match(weapon,weapon===2?1.57:weapon===1?1.37:.967)
    t.swing.move=shape;t.swing.heavy=['hew','hook'].includes(shape)
    before();step(.17)
    check(r.self.hp<108,'contact '+weapon+' '+shape)
   }
  }
  match();before(.279);r.keys.add('KeyS');step(.473);r.keys.clear()
  say('back',r.self.hp,r.x,r.z,a[1].z,a[1].swing?.fired);check(r.self.hp===108,'walk out of the committed attack')
  const sidestep=match();sidestep.swing.move='point';before(.218)
  r.keys.add('KeyD');step(.458);r.keys.clear()
  say('side',r.self.hp,r.x,r.z,a[1].z,a[1].yaw);check(r.self.hp===108&&r.x>.7,'sidestep a locked thrust')
  const hidden=match();before(.113)
  const blocked=r.blocked.bind(r)
  r.blocked=(x,z,...rest)=>z>16.92&&z<17.45?true:blocked(x,z,...rest)
  step(.317)
  check(r.self.hp===108,'new obstacle interrupts a live swing')
  const lateral=match();lateral.yaw=Math.PI*.5;before(.14);lateral.yaw=Math.PI*.5;step(.244)
  check(r.self.hp===108,'miss at the same distance if edge faces away')
  match();before(.183);r.secondary(true);r.secondary(false);step(.329)
  check(r.parries===1&&r.reversal?.victim===1,'short shield tap between animation frames')
  match();before(.511);r.secondary(true);step(.701)
  check(r.self.hp>103&&r.self.hp<107&&!r.parries&&!r.reversal&&r.wind<91,'bare fists absorb most of a heavy blow')
  match();grant('blade');before(.511);r.secondary(true);step(.701)
  check(r.self.hp===108&&!r.parries&&!r.reversal&&r.wind<91,'early guard blocks without a perfect parry')
  match();grant('blade');before(.453);r.secondary(true);r.secondary(false);step(.311);r.secondary(true);step(.34)
  check(!r.parries&&!r.reversal&&r.self.hp===108,'repeated taps do not reset perfect timing')
  match();before(.489);r.secondary(true);r.secondary(false);r.clear();step(.586)
  check(!r.parries&&!r.guardTime&&r.self.hp<108,'cancelling inputs stops the tap')
  const parried=safe()
  check(r.parries===1&&parried.stun>1.63&&!parried.swing&&r.self.hp===108,'parry actual cut')
  check(r.reversal?.victim===1,'short opening for a disarm')
  aimAt(1,1);tap()
  check(r.swing?.move==='wrench','light attack can take a plate before guard drops')
  step(.204)
  check(r.self.plate[1]===77&&r.self.source[1]===1&&parried.plate[1]===0&&parried.exposed,'plate and provenance transferred')
  check(r.deeds.stripped===1&&parried.hp===parried.max&&!parried.dead,'strip does not damage the actor')
  check(r.save(true),'new plate saves')
  ui.enter('menu');g.start('realm',true);window.r=g.realm;window.a=r.actors;window.w=r.world
  check(!a[1].plate[1]&&r.self.source[1]===1&&r.deeds.stripped===1&&!r.reversal,'resume real armour without reusing the opening')
  let foe=safe();r.secondary(false);step(.107);aimAt(1,0);tap();step(.247)
  check(!foe.plate[0]&&r.self.source[0]===1&&foe.plate[1]===77,'helmet can be taken independently')
  foe=safe();r.secondary(false);grant('blade');step(.112);aimAt(1,1);r.primary();step(.364);r.endPrimary();step(.201)
  check(!r.self.plate[1]&&foe.plate[1]<77&&foe.plate[1]>0,'charged attack selects riposte over theft')
  foe=safe();r.secondary(false);step(1.719);r.keys.add('KeyW');step(.093);r.keys.clear();aimAt(1,1);tap();step(.193)
  check(!r.self.plate[1]&&!r.deeds.stripped&&foe.plate[1]<77,'expired parry confers no privilege')
  fresh(1);step(.39);grant('blade')
  let strikes=[]
  for(let j=0;j<3;j++){tap();strikes.push(r.swing.move);step(.518)}
  check(strikes.join(',')==='cut,return,point','alternating swing and thrust chain')
  pose(.689,18.707);aimAt(1,2);r.primary();step(.419);r.endPrimary();step(.311)
  check(!a[1].plate[2]&&!(a[1].removed&4),'first heavy cut breaks protection')
  step(.447);aimAt(1,2);r.primary();step(.417);r.endPrimary();step(.364)
  check((a[1].removed&4)&&!a[1].weapon&&r.flying.some(f=>f.batch)&&r.loot.some(item=>item.type==='falx'),'second heavy cut severs exposed limb and drops held weapon')
 })
})

