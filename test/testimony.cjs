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
 // React at the edge of the first frame, rather than after a long read.
 // The camera is still moving and the collector has not hit the street.
 await page.evaluate(()=>{
  window.memory=(ticks=1,steer=false)=>{
   ui.lang=g.lang='es';ui.touch=false;g.reduced=false
   ui.enter('realm',false,'prelude')
   window.r=g.realm;window.a=r.actors;window.i=a[0];window.o=a[1]
   g.sfx.notes=[];ui.go('hurl');step(1.49);show();ui.town.handle('rewind')
   if(r.back)step(Math.ceil((r.back.length-r.back.age)*90)/90)
   if(r.back)step(1/90)
   step(ticks/90);show()
   const p=r.suspended
   if(steer)r.lookBy(.035,0)
   const f={code:'KeyF',target:document.body,preventDefault(){}}
   ui.town.keyDown(f);ui.town.keyUp(f)
   if(r.suspended||!r.after?.joined)throw Error('Missing link at '+ticks)
   return p
  }
  window.canAnswer=()=>r.panel==='talk'&&r.subject===i&&r.choices().filter(x=>!x.disabled&&['tearIron','returnBlood'].includes(x.id)).length===2
  const p=memory()
  step(1.46);show()
  check(Math.abs(r.yaw-p.to[0])<.001&&r.hover?.item===i,'immediate F finishes the camera move with Iria in reach')
  ui.town.handle('use')
  check(canAnswer(),'the first invitation opens Iria, never the tools')
  memory(47);step(46/90)
  check(!!o.iron&&r.deeds.secondFall&&r.hover?.item===i,'a brief airborne interval after the shock exists')
  ui.town.handle('use');step(.39);show()
  check(!o.iron&&canAnswer(),'a reply on impact waits for both choices to be actionable')
  memory(3);ui.town.handle('use');step(1.08);show()
  check(canAnswer(),'back-to-back F and E work without a second keypress')
  memory(8,true);const yaw=r.yaw
  step(1.1);check(r.yaw===yaw,'manual aim before the exchange always wins')
  memory(2);ui.town.handle('use');step(.083);r.lookBy(-1.3,0)
  const away=r.yaw
  step(1.3);show()
  check(r.yaw===away&&!r.panel&&r.hover?.item!==i,'turning away cancels both the move and any queued reply')
 })
 await page.evaluate(()=>{
  memory(4);step(8.81);show()
  const visible=(id,rx)=>{
   const el=document.getElementById(id)
   return el?.getBoundingClientRect().width>0&&rx.test(el.innerText)
  }
  check(visible('what',/esa casa era de ella/i)&&visible('whose',/orso/i),'his question is subtitled despite his hostility')
  step(7.59);show()
  check(visible('cityHint',/antes de que Orso ataque/i),'a quiet player sees a final warning before the truce ends')
  const x=r.deeds.secondFall
  check(x.hearing&&o.stun===0&&o.angry&&!o.swing&&r.self.hp===108&&r.hover?.item===i,'the recovered collector waits for an answer in the prelude')
  check(x.confessed&&g.sfx.notes.filter(n=>n.name==='residence').length===1,'Orso addresses Iria once if the player listens')
  ui.town.handle('use')
  check(canAnswer(),'a slow reply after Orso speaks still offers both consequences')
  r.choices().find(x=>x.id==='tearIron').fn();step(.4)
  check(x.outcome==='iron'&&!x.hearing&&o.grudge&&o.angry&&r.self.source[1]===1,'theft immediately ends the truce with a recovered collector')
  memory(34);step(8.92);r.switch('strike');step(.19)
  check(!r.deeds.secondFall.hearing,'drawing a weapon ends the extra time')
  memory();step(9.14);r.crimes++;step(.2)
  check(r.deeds.secondFall.lapsed&&!r.deeds.secondFall.hearing,'the prelude does not protect a new crime')
  memory();step(26.65)
  check(!r.deeds.secondFall.hearing&&(r.self.hp<108||o.swing||r.asleep),'silence has a limit and does not leave Orso defenceless')
 })
 // Exercise a live Web Audio bus as well as deterministic capture. A hostile
 // voice used to be cut by the sound engine even while a caption was due.
 await hearReply(page)
},[width,height]).catch(e=>{console.error(e);process.exit(1)})

async function hearReply(page){
 const assert=require('node:assert/strict')
 const p=new URL(page.url())
 p.search='?lang=es&rewind=1'
 await page.setViewportSize({width:1056,height:626})
 await page.addInitScript(monitorReply)
 await page.goto(p.href)
 const visible=(id,rx)=>page.locator(id).filter({hasText:rx}).waitFor({state:'visible',timeout:85000})
 await page.locator('[data-do=hurl]').click({timeout:60000})
 await visible('#rumour',/Iria/i)
 await page.keyboard.press('6')
 await visible('#cityHint',/pulsa F/i)
 await page.keyboard.press('f')
 await visible('#what',/esa casa era de ella/i)
 assert.match(await page.locator('#whose').innerText(),/Orso/i)
 console.log('PASS the live game shows the right speaker and the wire subtitle')
 await visible('#cityHint',/antes de que Orso ataque/i)
 await page.waitForFunction(()=>window.answered.ends>0,undefined,{timeout:10000})
 const a=await page.evaluate(()=>window.answered)
 console.log('Orso',a)
 assert.ok(a.starts===1&&a.ends===1&&!a.cut&&a.seconds>=3.7)
 console.log('PASS Orso finishes his line once without a stop')
 assert.ok(a.peak>.01&&a.tail>.005)
 console.log('PASS the browser decodes a non-silent ending')
 await page.keyboard.press('e')
 await visible('.speak',/arrancamos/i)
 const choices=page.locator('.decision')
 assert.match(await choices.nth(0).innerText(),/sangre/i)
 assert.match(await choices.nth(1).innerText(),/coraza/i)
 assert.ok(await choices.nth(0).isEnabled()&&await choices.nth(1).isEnabled())
 console.log('PASS both decisions are playable at the last warning')
}

function monitorReply(){
 // Observe the browser source without routing it to a second output.
 const prototype=AudioBufferSourceNode.prototype,play=prototype.start,stop=prototype.stop
 const heard=window.answered={starts:0,ends:0,cut:false,seconds:0,peak:0,tail:0}
 let current=null
 prototype.start=function(t,offset,duration){
  if(Math.abs(offset-14.124)<.0001&&Math.abs(duration-3.802)<.0001){
   current=this;heard.starts++
   const ctx=this.context,analyser=ctx.createAnalyser()
   analyser.fftSize=2048;this.connect(analyser)
   const frame=new Float32Array(analyser.fftSize)
   const scan=setInterval(()=>{
    analyser.getFloatTimeDomainData(frame)
    let peak=0
    for(const n of frame)peak=Math.max(peak,Math.abs(n))
    if(ctx.currentTime-t>2.35)heard.tail=Math.max(heard.tail,peak)
    heard.peak=Math.max(heard.peak,peak)
   },51)
   this.addEventListener('ended',()=>{
    clearInterval(scan)
    heard.ends++;heard.seconds=ctx.currentTime-t
    this.disconnect(analyser)
   },{once:true})
  }
  return Reflect.apply(play,this,arguments)
 }
 prototype.stop=function(){
  if(current===this)heard.cut=true
  return Reflect.apply(stop,this,arguments)
 }
}
