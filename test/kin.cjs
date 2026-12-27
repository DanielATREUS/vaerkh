require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  fresh(2);step(.782)
  window.choose=id=>{let b=r.choices().find(x=>x.id===id);if(!b||b.disabled)throw Error('Missing choice '+id+' / '+r.choices().map(x=>x.id+(x.disabled?'*':'')).join(','));b.fn();ui.draw()}
  window.approach=(i)=>{
   const n=a[i],u=n.yaw
   pose(n.x+Math.sin(u)*1.62,n.z+Math.cos(u)*1.62,0,0,n.y)
   aimAt(i,0);r.use()
   check(r.subject===n,'talk '+n.name)
  }
  window.reload=()=>{r.save();ui.enter('realm',true);window.r=g.realm;window.a=r.actors;window.w=r.world;show()}
  window.has=id=>!!r.choices().find(b=>b.id===id)
  const ids=new Map()
  for(let n of a){
   r.open('talk',n)
   const k=r.choices().find(x=>x.id==='kin')
   if(!k)throw Error('Missing '+n.name)
   k.fn();const target=a.find(y=>y.name===k.title.split(' ').pop())
   if(!target||target.id!==r.pin.tracking||!r.actionLine.includes(target.name))throw Error('Bad track '+n.name+' '+r.actionLine+' '+r.pin.tracking)
   ids.set(n.id,target.id)
  }
  check(ids.size===40&&a.every(n=>ids.get(ids.get(n.id))===n.id),'twenty reciprocal stories trace forty living citizens')
  fresh(2);step(.531);approach(3);choose('kin')
  check(r.pin.tracking===19&&r.actionLine.includes('Resso')&&has('escortKin'),'learn about Bruna’s brother')
 })
 await shot('kin0')
 await page.evaluate(()=>{
   choose('escortKin');check(a[3].follow&&a[3].friend,'Bruna follows to find Resso')
   const n=a[19];pose(n.x+.65,n.z-1.6,0,0,n.y);step(11.717)
   say([n.x,n.y,n.z],[a[3].x,a[3].y,a[3].z])
   approach(19)
   check(has('reunite'),'live reunion across the district')
 })
 await shot('kin1')
 await page.evaluate(()=>{
   const ore=r.ore;choose('reunite')
   check(r.ore===ore+12&&a[3].trust>=2&&a[19].trust>=2&&a[19].known&&a[3].known&&!r.pin,'reward once, two new witnesses')
   reload()
   for(let id of [3,19]){
    r.open('talk',a[id]);check(!has('reunite')&&!has('kin')&&!has('passForKin'),'no second claim on reload '+id)
   }
   r.open('');Object.assign(a[3],{x:r.x,z:r.z-2,y:r.y,yaw:0,stun:0})
   qa.goods.report(r,a[19],2)
   check(a[3].grudge&&a[3].seen&&!a[3].follow&&!a[3].friend,'ally leaves if they witness an attack against their kin')
   fresh(2);step(.711);r.imprint=19;r.echoes=[19]
   approach(3);check(has('passForKin'),'wear likeness to take the keepsake')
 })
 await shot('kin2')
 await page.evaluate(()=>{
   choose('passForKin');check(!a[3].seen&&!a[3].known&&r.ore===12&&r.crimes===1,'believable deception')
   reload();approach(3);check(!has('passForKin'),'same identity cannot be used twice')
   r.open('');Object.assign(a[19],{x:a[3].x-2.117,z:a[3].z,y:a[3].y})
   approach(3)
   check(a[3].known&&a[3].angry&&a[3].grudge&&r.rep[0]===-17,'meeting the real one exposes the fraud')
 })
 await shot('kin3')
 await page.evaluate(()=>{
   fresh(2);step(.411);qa.combat.kill(r,a[19]);approach(3);choose('kin')
   check(r.pin.hearth===19&&r.pin.x===w.dwellings[19].door.x,'track a dead relative by the house heart')
 })
})
