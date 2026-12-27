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

  window.key=code=>{
   const e={code,preventDefault(){},target:document.body}
   ui.town.keyDown(e);ui.town.keyUp(e)
  }
  window.weave=code=>{key(code);step(.084);key(code)}
  let foe=match()
  before(.338)
  weave('KeyD')
  say('dodge',r.dodge,r.wind,r.shield,r.tapDirection,r.ground)
  check(r.dodge?.side===1&&r.wind===82&&!(r.shield>0),'right double step uses stamina and grants no immunity')
  step(.54)
  check(r.self.hp===108&&r.x>.801&&!r.dodge&&!r.blocked(r.x,r.z,r.y),'double step evades a committed cut')
  weave('KeyD')
  check(!r.dodge&&r.wind<100,'no repeated dodge during recovery')
  foe=match()
  before(.372)
  weave('KeyS');step(.631)
  check(r.z>19.04&&r.self.hp===108,'step back out of reach')
  foe=match()
  before(.41)
  const wall=qa.edifice.defineBuild(r,-.967,0,r.z,0,2)
  weave('KeyA')
  step(.38)
  check(!r.blocked(r.x,r.z,r.y)&&r.x>-.61&&r.x<=-.193,'dodge stops against a real pillar')
  foe=match();foe.swing.move='hew';foe.swing.heavy=true
  before(.147)
  const post=qa.edifice.defineBuild(r,0,0,17.39,0,2)
  const n=w.nodes[post.items[0]]
  step(.324)
  say('post',n.hp,n.state,r.intercepts,r.self.hp)
  check(r.intercepts===1&&n.state===0&&n.hp<1.38&&r.self.hp===108,'intercepted enemy blow damages intervening post once')
  foe=match();foe.swing.move='hew';foe.swing.heavy=true
  before(.236)
  const post2=qa.edifice.defineBuild(r,0,0,17.391,0,2)
  const n2=w.nodes[post2.items[0]];n2.hp=1.87
  const story=qa.edifice.defineBuild(r,.137,3.396,17.39,0,1,[n2.id])
  step(.343)
  check(n2.state>0&&story.items.every(i=>w.nodes[i].state>0),'enemy edge can destroy support and bring down the deck')
  check(r.self.hp===108,'no simultaneous damage through a collapsed post')
  foe=match()
  before(.177)
  const tank=qa.edifice.defineBuild(r,0,0,17.271,0,5)
  const boiler=w.nodes[tank.items[0]]
  step(.256)
  say('tank',boiler.fuse,boiler.state,r.intercepts,r.self.hp)
  check(boiler.fuse>r.time&&r.intercepts===1,'a blade sets off a boiler on its arc')
  step(.596)
  check(boiler.detonated&&r.maxChain>=0,'chain continues after contact')
  foe=match();foe.swing.move='point';foe.swing.heavy=false
  grant('blade')
  r.lookBy(2.84,.041);tap();before(.216);aimAt(1,2);tap();step(.241)
  say('bound',r.binds,r.self.hp,foe.hp,foe.plate,foe.swing?.blockedAt)
  check(r.binds===1&&foe.swing?.blockedAt&&r.swing?.blockedAt,'live edges can meet in the air')
  check(r.self.hp===108&&foe.plate[1]===77&&!r.parries,'steel bind resolves both contacts without a free parry')
  foe=match();grant('blade');before(.27)
  r.lookBy(2.6,.01);tap();step(.46)
  check(!r.binds&&r.self.hp<108,'swinging away cannot catch the enemy blade')
  foe=match();foe.station=false
  before();step(.92)
  say('flank',foe.x,foe.z,foe.guard)
  check(Math.abs(foe.x)>.041&&!r.blocked(foe.x,foe.z,foe.y),'armed fighter seeks a flank after recovery')
 })
})
