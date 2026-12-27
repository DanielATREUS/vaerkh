require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  fresh(2);step(.313);r.use();r.choices().find(x=>x.id==='save').fn()
  r.switch('listen');step(4.62);show()
  window.hook=id=>r.hooks.find(h=>h.a.id===id)
  window.stitch=(id,y,up=false)=>{
   const from=hook(id),to=hook(y)
   if(!from||!to)throw Error('No endpoints: '+[id,y]+' visible '+r.hooks.map(h=>h.a.name))
   const wire=g.wire
   wire.begin(from.x/g.asp,from.y);wire.extend(to.x/g.asp,to.y);show()
   say('preview',wire.knotId,wire.drawing,document.querySelector('#rumour')?.textContent)
   if(up)wire.end()
  }
  window.endpoints=()=>say('knots',r.hooks.map(h=>[h.a.id,h.a.name,h.x.toFixed(2),h.y.toFixed(2)]))
  endpoints()
  window.assertOne=()=>check(a.every(p=>{
   const b=w.dwellings[p.id];return b.owner===p.id&&b.feed.resident===p.id&&b.plate.resident===p.id&&b.pulse.resident===p.id
  })&&new Set(w.sites.map(b=>b.owner)).size===40,'forty unique ownership records')
  check(hook(0)&&hook(1),'Iria and Orso have visible anchors')
 })
 await shot('seam0')
 await shot('seam1',()=>{stitch(0,1);step(.476);check(g.wire.knotId===0,'grabbed Iria')})
 await shot('seam2',()=>{
   r.pin={hearth:0,x:0,z:0,title:'Iria'};r.bond=1
   let before=w.broken
   g.wire.end();step(.651)
   check(w.broken===before&&w.dwellings[0].houseId===21&&w.dwellings[1].houseId===1,'paired swap reassigned houses and spared walls')
   check(r.pin.x===w.dwellings[0].door.x&&r.bond===0,'marker and borrowed pulse follow correct targets')
   assertOne()
  })
 await shot('seam3',()=>{
  r.save();ui.enter('realm',true);window.r=g.realm;window.w=r.world;window.a=r.actors
  r.switch('listen');step(1.46);show()
  check(w.dwellings[0].houseId===21&&r.bond===0&&r.sutured===1,'saved heart links')
  assertOne()
  let b=w.dwellings[1]
  r.impact(b.pulse,b.pulse.p.clone(),9)
  check(a[1].stun>7&&!a[0].stun,'former home of Iria disables Orso now')
 })
 await shot('seam4',()=>{
  fresh(2);grant('wire');r.switch('listen');step(.563)
  qa.combat.kill(r,a[1]);step(1.311);show();endpoints()
  check(a[1].dead&&!a[0].dead,'one life before transfer')
  stitch(1,0);step(.611)
  check(document.querySelector('#rumour').textContent.includes('Iria morirá.'),'life cost visible before release')
 })
 await shot('seam5',()=>{
  g.wire.end();step(1.373)
  say('status',a[1].dead,a[0].dead,a[1].hp,a[0].hp,a[1].resurrection,r.sutured,r.exchanged)
  check(a[0].dead&&!a[1].dead&&a[1].hp>0&&a[1].resurrection===1&&r.exchanged===1,'one life, transferred')
  check(a[0].plate[0]===0&&a[1].plate[0]===42,'plate remained on original bodies')
  assertOne()
 })
 await page.evaluate(()=>{
  fresh(2);grant('wire');r.switch('listen');step(1.342)
  let p=a[2];p.plate[2]=0
  qa.combat.hurt(r,p,2,V(p.x,1.27,p.z),V(-1,0,0),45,'wire')
  p.stun=8;step(.338);show();endpoints()
  check((p.removed&4)&&!(a[1].removed&4),'first actor lost an arm')
  stitch(2,1,true);step(.791)
  check(!(p.removed&4)&&(a[1].removed&4)&&!a[1].weapon&&!a[1].plate[2],'arm returned, other actor disarmed')
  check(r.loot.find(x=>x.type==='falx'),'dropped weapon persisted')
  fresh(2);grant('wire');r.switch('listen');step(.633);show()
  const z=hook(0),wire=g.wire
  wire.begin(z.x/g.asp,z.y);wire.extend(.041,.918);wire.end()
  check(w.broken===0&&!r.sutured,'released outside cancels')
  window.show();stitch(0,1,true);step(.28)
  check(!a[0].injured&&a[0].hp===a[0].max&&a[1].hp<60&&a[1].stun>6,'save Iria at Orso’s expense')
 })
})
