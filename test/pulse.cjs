require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  window.choose=id=>{let b=r.choices().find(x=>x.id===id);if(!b||b.disabled)throw Error('Missing choice '+id+' / '+r.choices().map(x=>x.id+(x.disabled?'*':'')).join(','));b.fn();ui.draw()}
  window.reload=()=>{
   r.save();ui.enter('realm',true);window.r=g.realm;window.a=r.actors;window.w=r.world;g.render();ui.update()
  }
  window.here=(i,who='pulse',dist=1.583)=>{
   let h=w.dwellings[i],node=typeof who==='string'?h[who]:who
   const target=node.p.clone().add(V(0,node===h.pulse?.183:node===h.plate?0:.289,0)),p=V(0,0,dist).applyQuaternion(node.q).add(node.p)
   pose(p.x,p.z,0,0,node===h.pulse?(h.levels.length-1)*3.411:0)
   lookAt(target)
   if(r.hover?.item!==node)console.log('hover',i,node.id,node.kind,r.hover?.kind,r.hover?.item?.id)
   return r.hover?.item===node
  }
  check(w.dwellings.length===40&&a.every(x=>w.dwellings[x.id].owner===x.id),'each inhabitant owns one heart')
  let missed=[]
  for(let i=0;i<40;i++){
   for(let what of ['pulse','plate'])if(!here(i,what,what==='plate'?1.053:1.75))missed.push([i,what,r.hover?.kind])
  }
  check(!missed.length,'each heart and plaque can be reached '+JSON.stringify(missed))
  fresh();step(.327)
  r.use();choose('save')
  r.switch('listen');r.pitch=.17;step(1.891)
  check(r.tools.has('wire')&&r.hearing&&r.active==='cut','listen after helping Iria')
 })
 await shot('vein0')
 await shot('vein1',()=>{pose(0,20.91,0,.265);step(2.124)})
 await shot('vein2',()=>{
  let t=qa.pulse.knot(r,a[1]),p=t[5]
  window.cutNode=p;lookAt(p);step(.09)
  say(g.project(p),a[1].hp,w.dwellings[1].pulse.state)
 })
 await shot('vein3',()=>{
  let p=window.cutNode
  const armour=a[1].plate.join()
  g.wire.direct([p.clone().add(V(-.423,0,0)),p.clone().add(V(.423,0,0))])
  step(.42)
  say(w.broken,w.dwellings[1].pulse.state,a[1].stun,a[1].hp,a[1].shockUntil,r.time)
  check(!qa.pulse.intact(r,1)&&a[1].stun>5&&armour===a[1].plate.join()&&w.broken===1,'wire disrupts one heart only, armour spared')
 })
 await shot('vein4',()=>{
  r.switch('strike');pose(.972,18.843);aimAt(1,0);r.use()
  check(r.panel==='lift','cut allows disarming the guard')
 })
 await page.evaluate(()=>{
  choose('part0')
  check(r.self.source[0]===1&&r.self.plate[0]>0,'equip the helm from an unconscious guard')
  reload()
  check(!qa.pulse.intact(r,1)&&a[1].stun>4&&r.sundered===1,'remote short circuit survives reload')
  fresh();step(.317);here(1,'plate',1.171)
 })
 await shot('vein5')
 await shot('vein6',()=>{r.use();check(r.panel==='plateDoor','read the plaque')})
 await shot('vein7',()=>{choose('trace');check(r.pin?.tracking===1,'follow owner of the heart');r.pin=null;here(1)})
 await shot('vein8',()=>{r.use();check(r.panel==='pulse','tend the remote heart')})
 await page.evaluate(()=>{
  choose('borrow');reload()
  check(r.bond===1,'one borrowed life persisted')
  qa.combat.hurtYou(r,199,r.eye.clone().add(r.look),0,null,true)
  check(!r.asleep&&r.bypassed===1&&r.bond==null&&!qa.pulse.intact(r,1)&&r.self.hp===48,'fatal attack was deflected exactly once')
  const h=w.dwellings[1]
  grant('core');r.ore=9
  check(qa.edifice.restoreHouse(r,h)&&r.mend.length&&r.ore===4,'repair can return the heart')
  step(.217);reload()
  check(qa.pulse.intact(r,1)&&r.ore===4&&r.bond==null,'funded repair survives save in flight')
  r.shield=0;qa.combat.hurtYou(r,199,r.eye.clone().add(r.look),0,null,true)
  check(r.asleep,'second lethal attack kills normally')
  fresh();step(.274)
  qa.combat.kill(r,a[1]);here(1);r.use();r.ore=3;choose('recall')
  check(!a[1].dead&&a[1].friend&&!r.ore&&!r.vials,'bring someone back from their attic')
  fresh();step(.131);here(1);r.use();choose('copy')
  check(!r.vials&&r.echoes.includes(1)&&qa.goods.identity(r).id===1,'copy a living face')
  fresh();step(.363)
  let m=w.stalls.find(n=>n.name==='faces')
  check(here(0,m,1.321),'face stall responds to aim')
  r.use()
 })
 await shot('vein9')
 await page.evaluate(()=>{
  choose('face0');check(!r.coins&&qa.goods.identity(r).id===0,'bought a familiar face')
  let m=w.stalls.find(n=>n.name==='phials')
  check(here(0,m,1.377),'blood dispensary responds to aim')
  const before=r.self.hp;r.use();choose('donate');check(r.coins===3&&r.self.hp===before-26,'sell own blood once per stall')
  r.use();check(!r.choices().some(i=>i.id==='donate'),'cannot donate twice to one stall');r.open()
  r.use();choose('vial');check(r.coins===1&&r.vials===2,'buy back bottled blood')
  fresh();step(.3);let roof=w.dwellings[1].top
  r.impact(roof,roof.p,99,1.4);step(.33)
  check(!qa.pulse.intact(r,1)&&a[1].shockUntil>r.time,'a fallen roof breaks its own heart')
  say('pieces',r.initialSize,'joints',w.joints,'broke',w.broken)
 })
})
