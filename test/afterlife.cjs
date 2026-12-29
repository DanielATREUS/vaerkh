const args=process.argv.slice(2),label=args[0],w=+(args[1]||1440),h=+(args[2]||810)
require('./city.cjs').start(async(page,shot)=>{
 await require('./fork.cjs')(page)
 const showShot=n=>shot(label?label+'-'+n:null)
 await page.evaluate(([w,h])=>{
  window.refresh=()=>{window.r=g.realm;window.a=r.actors;window.o=a[1];window.i=a[0];window.city=r.world;show()}
  window.key='vaerkh.salt.v3'
  window.slot=k=>k===0?key:key+'.city'+k
  window.read=k=>localStorage.getItem(slot(k))
  window.active=()=>localStorage.getItem(key+'.active')
  window.caption=s=>document.querySelector(s)?.innerText||''
  fresh(2);step(1.71);r.ore=39;check(r.save(),'original life saved')
  window.original=read(0)
  window.act=outcome=>{
   opening({reduced:true});ui.touch=w<1100;ui.lang=g.lang=w<500?'en':'es';ui.draw()
   advance(82,6);reverse();drag(0,1);advance(92,9);step(2.83);show()
   r.use();show();ui.town.handle('choice',outcome==='blood'?0:1);step(.49);show()
   check(r.deeds.secondFall.outcome===outcome,'ready to keep '+outcome)
   ui.pause(true);show()
  }
  act('blood')
  check(r.slot===null&&!read(1)&&!read(2)&&original===read(0),'pause does not create any guest save')
  check(!!document.querySelector('[data-do=adoptLife]'),'finished memory offers an explicit transfer')
 },[w,h])
 await showShot('pause')
 await page.evaluate(()=>{
  ui.go('adoptLife');show()
  check(ui.modal==='destiny'&&document.querySelectorAll('[data-do=keepLife]').length===2,'two empty choices')
  check(!document.querySelector('[data-do=resetSlot]')&&!document.querySelector('[data-do=fork]'),'existing lives are read-only in a memory')
 })
 await showShot('free')
 await page.evaluate(()=>{
  ui.go('keepLife',0)
  check(ui.cannotSave&&ui.modal==='destiny'&&read(0)===original&&!read(1),'an occupied target refuses even a direct action')
  localStorage.setItem(slot(1),'later-version')
  ui.go('keepLife',1)
  check(ui.modal==='destiny'&&read(1)==='later-version'&&document.querySelectorAll('[data-do=keepLife]').length===1,'a new or unknown record in another tab blocks the operation')
  localStorage.removeItem(slot(1))
  ui.go('back');ui.pause(false);show()
  check(!ui.modal&&!g.paused&&!read(1)&&r.pillar,'cancel returns to an uncommitted memory')
  ui.town.handle('store')
  check(ui.modal==='destiny'&&g.paused&&!read(1),'K offers a slot without writing')
  const write=Storage.prototype.setItem
  try{
   Storage.prototype.setItem=function(n,v){if(n===key+'.active')throw Error('quota');return write.call(this,n,v)}
   ui.go('keepLife',1)
  }finally{Storage.prototype.setItem=write}
  check(ui.modal==='destiny'&&ui.cannotSave&&!read(1)&&r.slot===null&&original===read(0),'quota failure rolls back only the attempted save')
  ui.go('keepLife',1);refresh()
  check(active()==='1'&&!g.paused&&!r.pillar&&r.slot===1&&read(0)===original&&read(1),'adopted in the second slot without restarting')
  check(r.actors[1].friend&&r.actors[1].follow&&r.self.hp===82,'the pledge and blood price stay in the street')
  check(!JSON.parse(read(1)).area.pillar,'no guest flag saved')
 })
 await showShot('open')
 await page.evaluate(()=>{
  // Load before a single step passes, including a promise made mid-repair.
  ui.enter('realm',true);refresh()
  check(r.slot===1&&r.deeds.secondFall.outcome==='blood'&&o.follow&&o.friend&&!o.angry,'the oath survived a reload')
  step(3.21);show()
  check(r.world.dwellings[1].owner===1&&!r.world.dwellings[1].pulse.state&&r.repaired===1&&r.self.hp===82,'the restored residence and the cost survive')
  check(r.save(),'ordinary autosaves now work')
  window.pact=read(1)
  act('iron')
  check(read(1)===pact,'replaying another path protects the pact')
  ui.go('adoptLife');ui.go('keepLife',2);refresh()
  check(active()==='2'&&r.self.source[1]===1&&o.plate[1]===0&&o.grudge&&read(1)===pact,'the stolen piece and its former owner enter a third life')
  ui.enter('realm',true);refresh()
  check(r.slot===2&&r.deeds.secondFall.outcome==='iron'&&o.angry&&!o.friend&&r.world.dwellings[1].pulse.state,'a hostile collector wakes in the unrepaired ruins')
  ui.pause(true);ui.go('futures');show()
  check(/juramento|oath/i.test(caption('.lives'))&&/robada|stolen/i.test(caption('.lives')),'both endings are distinct in other lives')
 })
 await showShot('worlds')
 await page.evaluate(()=>{
  ui.go('back');ui.pause(false)
  const before=Object.values(localStorage).sort()
  act('blood');ui.go('adoptLife');show()
  check(!document.querySelector('[data-do=keepLife]')&&!document.querySelector('[data-do=resetSlot]'),'no room means no overwrite action')
  ui.go('keepLife',4);ui.go('keepLife',NaN)
  check(r.pillar&&r.slot===null&&ui.cannotSave&&JSON.stringify(before)===JSON.stringify(Object.values(localStorage).sort()),'invalid or full destinations leave all records alone')
 })
 await showShot('full')
},[w,h]).catch(e=>{console.error(e);process.exit(1)})
