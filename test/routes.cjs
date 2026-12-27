require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  window.choose=id=>{let b=r.choices().find(x=>x.id===id);if(!b||b.disabled)throw Error('Missing choice '+id+' / '+r.choices().map(x=>x.id).join(','));b.fn()}
  window.cutNode=n=>{r.camera();let p=n.p.clone().add(n.center);const s=p.clone().sub(r.eye).normalize(),u=V(0,1,0).cross(s).normalize();g.wire.direct([p.clone().addScaledVector(u,-1.23),p.clone().addScaledVector(u,1.23)])}
  step(1.62);r.use();check(r.subject===a[0],'Iria on approach')
 })
 await shot('dr0')
 await shot('dr1',()=>{choose('save');check(r.weapons[1]&&r.tools.has('wire')&&!a[0].injured&&r.vials===0,'give blood, take knife & wire');step(1.13)})
 await shot('dr2',()=>{pose(1,18.792);aimAt(1,0);r.use();check(r.subject===a[1],'talk to Orso')})
 await shot('dr3',()=>{r.open();r.crouch=true;pose(1.217,16.01,Math.PI,-.177);aimAt(1);r.use(true);say(r.panel,r.subject?.name,r.theftAlert,r.eyeWitness);choose('part0');check(r.self.plate[0]>0&&!a[1].plate[0],'steal helm');step(.97);lookAt(V(1,1.651,16.932))})
 await shot('dr4',()=>{r.third=true;r.pitch=-.041;step(.67)})
 await shot('dr5',()=>{
  r.save();ui.enter('menu');g.start('realm',true);window.r=g.realm;window.a=r.actors;window.w=r.world;check(r.self.plate[0]===42&&!a[0].injured&&r.tools.has('wire')&&a[1].plate[0]===0,'save and restore')
  fresh();grant('wire');r.switch('cut');pose(-9.13,-2.14,0,.316)
 })
 await shot('dr6',()=>{
  for(let n of w.locks.filter(n=>n.kind==='anchor'&&n.side===0)){
   if(n.state===0){cutNode(n);step(.951);say('cut',n.id,n.state,w.broken,g.locksLeft)}
  }
 })
 await shot('dr7',()=>{
  pose(9.34,-2.127,0,.314)
  for(let n of w.locks.filter(n=>n.kind==='anchor'&&n.side===1)){
   if(n.state===0){cutNode(n);step(.952);say('cut',n.id,n.state,w.broken,g.locksLeft)}
  }
  pose(0,-2.23,0,.423);step(2.17);say('wings',w.fallen,g.recovered,r.exposed,w.broken)
 })
 await shot('dr8',()=>{
  pose(0,-5.27,0,.411);lookAt(w.eye.p);cutNode(w.eye);step(3.21);say('free',r.free,w.eye.state,w.eye.hp,g.recovered,r.air.mode);check(r.free,'free Elia')
 })
 await shot('dr9',()=>{if(!r.free)return;r.fly();step(1.942);say('flying',r.riding,r.air.p.toArray())})
 await shot('dr10',()=>{if(!r.riding)return;r.keys.add('KeyW');r.yaw=1.957;r.pitch=-.43;step(1.391);r.breathing=true;step(.916);say('blast',r.scorches,w.broken,r.air.p.toArray())})
 await shot('dr11',()=>{if(!r.riding)return;r.land();step(.481);say('land',r.x,r.y,r.z,r.riding)})
 await page.evaluate(()=>{
  fresh();const b=w.sites[1];const old=w.broken
  const p=b.feet[1].p.clone()
  for(let n of b.feet.slice(0,3))r.impact(n,n.p.clone(),9)
  check(b.top.state===0,'redundant load paths')
  r.impact(b.feet[3],b.feet[3].p.clone(),9)
  check(b.top.state!==0,'structural collapse')
  say('pieces',w.broken-old,r.toppled);step(5.422)
  grant('core');grant('ore',100);pose(-5.4,16.4,-1.66,.08)
  const restored=qa.edifice.restoreHouse(r,b);step(3.161)
  check(restored&&b.top.state===0,'rebuild roof');
  pose(15.333,29,Math.PI*.5,-.211)
  r.switch('build');r.plan=3;let loc=qa.edifice.blueprint(r)
  say('bridge',loc)
  check(r.raise()&&r.floor(21.5,29,.13)>-.13,'built bridge')
  r.keys.add('KeyW');step(3.19);r.keys.clear();say('walked',r.x,r.z,r.y)
  check(r.x>25,'crossed canal');r.save()
  g.start('realm',true);window.r=g.realm;window.w=r.world;window.a=r.actors
  check(r.builds.length===1&&r.floor(21.5,29,.13)>-.1,'bridge persisted')
 })
}).catch(e=>{console.error(e);process.exit(1)})
