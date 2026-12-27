require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  fresh(1);step(.331)
  grant('ore',31)
  check(r.save(),'a normal life can save')
  const k='vaerkh.salt.v3'
  localStorage.setItem(k+'.city1',localStorage.getItem(k))
  localStorage.setItem(k+'.city2',localStorage.getItem(k))
  ui.enter('menu')
  const snapshot=()=>JSON.stringify([k,k+'.city1',k+'.city2',k+'.active'].map(x=>localStorage.getItem(x)))
  const saved=snapshot()
  window.door=tool=>{
   ui.go('duel');ui.go('pillar'+tool)
   window.r=g.realm;window.w=r.world;window.a=r.actors
   window.b=w.sites[1];window.pier=b.feet[3]
   check(r.pillar.tool===tool&&r.slot===null&&!r.blocked(r.x,r.z,r.y),'valid unsaved '+tool+' entrance')
   check(b.top.state===0&&!pier.state&&b.feet.filter(m=>m.state===0).length===1,'last supporting path present')
  }
  door('lift');step(.939);show()
  check(r.ironAim===a[1]&&!r.hover,'gauntlet aimed at the collector')
  r.primary();step(.623);show()
  check(r.prediction?.post&&!pier.state&&!r.toppled,'forecast sees the pillar without breaking it')
  const yaw=r.yaw
  r.lookBy(.306,.03);step(.19);show()
  check(!r.prediction.post&&r.prediction.postHere&&!pier.state,'aiming off the pillar withdraws the signal')
  r.yaw=yaw;r.pitch=-.054;step(.862);show()
  check(r.prediction.post&&!a[1].dead,'a steady aim brings the signal back')
  r.primary();step(.931)
  check(r.toppled===1&&pier.state!==0&&w.dwellings[0].pulse.state!==0,'two clicks bring down the house')
  check(a[0].stun>0&&!a[0].dead&&r.afterbeats?.length,'severed second heart visibly affects its owner')
  check(!r.save(true)&&snapshot()===saved&&!r.saveFailed,'explicit saving cannot replace a life')
  step(6.719)
  ui.pause(true)
  check(!document.querySelector('[data-do=saveWorld]')&&!!document.querySelector('[data-do=again]'),'memory has replay in place of save')
  ui.go('again')
  check(g.realm!==r&&g.realm.pillar.tool==='lift'&&!g.realm.toppled,'another try uses fresh structures')
  ui.pause(true);door('strike')
  const foe=a[1]
  for(let i=0;i<4*90&&!foe.swing;i++)step(1/90)
  check(foe.swing?.target===-1,'Orso advances under his own control')
  aimAt(1,1);step(foe.swing.at-foe.swing.age-.191);show()
  check(r.pillar.sawBlade&&foe.swing.at-foe.swing.age>.229&&ui.ui.classList.contains('warnSteel'),'first cut slows while the shield is lit')
  r.secondary(true);step(.334);show()
  check(r.pillar.clashed&&!ui.ui.classList.contains('warnSteel'),'defence ends the cue and does not freeze the blade')
  check(r.parries===1&&r.reversal?.victim===1,'player can parry first attack')
  r.secondary(false);aimAt(1,0);r.primary();r.endPrimary();step(.324)
  check(!foe.plate[0]&&r.self.source[0]===1&&r.toppled===0,'take the helm without sacrificing a house')
  ui.pause(true);ui.go('again')
  window.r=g.realm;window.w=r.world;window.a=r.actors
  const reduce=g.reduced;g.reduced=true
  let warned=0
  for(let i=0;i<420&&r.self.hp===108;i++){
   step(1/90)
   if(r.pillar.sawBlade&&!r.pillar.clashed)warned++
  }
  g.reduced=reduce
  check(warned>=44&&warned<71&&r.self.hp<108&&!r.parries,'reduced motion gives time to read the cut but no automatic block')
  ui.pause(true);door('listen');step(1.11);show()
  const first=r.hooks.find(h=>h.a.id===0),second=r.hooks.find(h=>h.a.id===1)
  check(first&&second,'both living pulses visible')
  g.wire.begin(first.x/g.asp,first.y);g.wire.extend(second.x/g.asp,second.y);show();g.wire.end()
  check(r.sutured&&w.dwellings[1]===b&&b.pulse.resident===1&&!a[0].injured,'trade wounds and ownership')
  r.impact(pier,pier.p.clone(),9);step(.436);show()
  check(a[1].shockUntil>r.time&&!(a[0].shockUntil>r.time),'same falling house disables Orso instead')
  step(7.21);ui.pause(true);ui.go('home')
  check(snapshot()===saved,'three untouched saves after every entrance, autosave, pause and exit')
  ui.go('play')
  check(!g.realm.pillar&&g.realm.ore===31&&g.realm.toppled===0&&!g.realm.tools.has('fist'),'continue to the original human-scale opening')
 })
})
