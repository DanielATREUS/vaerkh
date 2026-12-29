const {start}=require('./city.cjs')
const args=process.argv.slice(2),label=args[0]||'vow',width=+(args[1]||1440),height=+(args[2]||810),lg=args[3]||'es'
start(async (page,shot)=>{
 await require('./fork.cjs')(page)
 const showShot=n=>shot(args.includes('--shots')?label+'-'+n:null)
 for(let branch of ['blood','iron']){
  await page.evaluate(([width,lg])=>{
   opening();ui.lang=g.lang=lg;ui.touch=width<1000;ui.draw()
   g.sfx.capture=true;g.sfx.notes=[]
   window.storage=JSON.stringify(localStorage)
   advance(82,6);reverse();drag(0,1)
   advance(92,9)
   check(r.deeds.secondFall?.heard&&g.sfx.notes.some(n=>n.name==='twice'&&n.track==='second'),'Iria remembers the discarded collapse')
   say('lives',r.hover?.item?.name,o.hp,Math.hypot(i.x-r.x,i.z-r.z),r.actionLine,r.ore,r.self.hp,r.self.plate[1],o.plate[1])
  },[width,lg])
  if(branch==='blood')await showShot('heard')
  await page.evaluate(()=>{
   step(2.83);show()
   check(r.hover?.item===i,'Iria can be reached from the opening view')
   r.use();show()
   say('panel',r.panel,g.sfx.line?.name,r.choices().map(x=>[x.id,!!x.disabled]).slice(0,6))
   check(r.panel==='talk'&&r.subject===i&&g.sfx.line?.name==='stopped','specific dialogue over usual trade')
   window.picks=r.choices()
   check(!picks[0].disabled&&!picks[1].disabled&&picks[0].id==='returnBlood'&&picks[1].id==='tearIron','both options are open')
   window.before={hp:r.self.hp,ore:r.ore,plate:o.plate[1],stun:o.stun,houses:r.repaired}
  })
  if(branch==='blood')await showShot('talk')
  await page.evaluate(branch=>{
   ui.town.handle('choice',branch==='blood'?0:1);step(.49);show()
   check(!r.panel&&r.deeds.secondFall?.outcome===branch,'the '+branch+' decision enters the city')
   if(branch==='blood'){
    check(r.self.hp===before.hp-26&&r.ore===before.ore-5&&r.repaired===1&&r.mend.length>5,'blood and scrap purchase a real reconstruction')
    check(o.friend&&!o.angry&&!o.grudge&&o.forgive&&o.hp===o.max&&o.stun===0,'Orso is free and friendly')
    check(r.wanted[1]===0&&r.heat[1]===0&&r.wanted[0]>0,'Orso withdraws only his own complaint')
   }else{
    check(r.self.source[1]===1&&r.self.plate[1]===before.plate&&!o.plate[1]&&o.exposed&&o.grudge,'actual damaged plate changes hands')
    check(r.repaired===before.houses&&r.self.hp===before.hp&&g.sfx.notes.some(n=>n.name==='run'),'theft has a different cost and response')
   }
  },branch)
  await showShot(branch+'-path')
  await page.evaluate(branch=>{
   advance(branch==='blood'?63:144,12)
   say('status',branch,r.deeds.secondFall,g.sfx.notes.filter(x=>x.dialogue).map(x=>x.name),o.angry,Math.hypot(r.x-o.x,r.z-o.z),b.pulse.state,r.mend.length)
  },branch)
  await showShot(branch+'-after')
  await page.evaluate(branch=>{
   step(3.361);show()
   check(g.sfx.notes.some(x=>x.name===(branch==='blood'?'vow':'recognise')),'spoken consequence for '+branch)
   if(branch==='blood')check(!b.pulse.state&&o.friend&&!o.angry&&r.mend.length===0&&!r.asleep&&r.self.hp===before.hp-26,'the second heart works again')
   else check(o.seen&&o.known&&o.angry&&b.pulse.state!==0,'Orso remembers the thief and the glass is still broken')
   check(!r.save()&&JSON.stringify(localStorage)===storage,'the '+branch+' route never saves over the live world')
  },branch)
 }
 for(let earlier of [true,false]){
  await page.evaluate(earlier=>{
   opening({previousFine:earlier,reduced:true})
   advance(71,6);reverse();drag(0,1);advance(49,6)
   const x=r.deeds.secondFall
   check(earlier?!x?.watch&&r.wanted[1]>=7:!!x?.hearing,earlier?'a prior warrant prevents a stay':'eligible bystanders wait for testimony')
   if(!earlier){
    r.crimes++;step(.1);show()
    check(x.lapsed&&!x.hearing,'a fresh crime interrupts the hearing')
   }
   const due=r.wanted[1]
   r.open('talk',i)
   const blood=r.choices().find(p=>p.id==='returnBlood')
   check(blood&&!blood.disabled,'a donation remains possible despite another charge')
   const hp=r.self.hp
   blood.fn()
   check(x.outcome==='blood'&&r.self.hp===hp-26&&due>0&&r.wanted[1]===due,'a payment to Orso cannot clear '+(earlier?'older charges':'a new crime'))
  },earlier)
 }
},[width,height]).catch(e=>{console.error(e);process.exit(1)})
