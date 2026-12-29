import {PI,TAU,V,clamp} from './forge.js'
import {grant,label,partName,armourMax,factionName,zoneName,fitPlate,removePlate,putLoot,identity,report,rep,soften,heal} from './goods.js'
import {aimRay,focus} from './sight.js'
import {tapStep} from './duel.js'
import {plans,selectTool,wireTap} from './civic.js'
import {openPanel,finishPanel,actions} from './deals.js'
import {previous,saveCity,canKeep} from './ledger.js'
import {sites} from './cartography.js'
const el=x=>document.getElementById(x)
export class HandsOn{
 constructor(ui){
  this.ui=ui;this.g=ui.g;this.canvas=ui.canvas
  this.contacts=new Map();this.pressed=new Map();this.stick=null;this.rows=[];this.fallback=false
  this.manual=__CHECK__&&new URLSearchParams(location.search).has('qa')
  this.bind()
 }
 get r(){return this.g.realm}
 get active(){return this.r&&!this.g.photo&&!this.g.paused&&!this.ui.modal}
 get locked(){return document.pointerLockElement===this.canvas}
 get freeWire(){return this.r?.hearing||this.r?.pillar&&this.r.active==='cut'}
 get data(){return previous()}
 lock(){
  if(this.freeWire){this.unlock();return}
  if(!this.active||this.r.panel||this.ui.touch||this.locked||this.manual)return
  if(!this.canvas.requestPointerLock){this.fallback=true;return}
  try{
   const task=this.canvas.requestPointerLock()
   task?.catch?.(()=>{this.fallback=true})
  }catch{this.fallback=true}
 }
 unlock(){
  if(this.locked){
   this.releasing=true;document.exitPointerLock?.()
  }
 }
 clear(){
  this.r?.clear()
  this.pulsePointer=null
  this.contacts.clear();this.pressed.clear();this.stick=null;this.left=null;this.right=null
  this.ui.ui.classList.remove('riposte','mounted','sketch','warnSteel','timeFold','timeRunning')
  this.display=''
 }
 attach(){
  const r=this.r
  if(!r)return
  this.fallback=false
  // Expiry isn't a user gesture, so pointer lock may be unavailable.
  // Discard the unfinished drag and keep the first new click playable.
  r.clockReleased=()=>{
   this.clear()
   if(!this.locked&&!this.ui.touch)this.fallback=true
  }
  r.panelChanged=panel=>{
   if(panel){this.unlock();this.rows=[]}
   this.clear();this.ui.draw()
   if(!panel){this.lock();r.camera();r.hover=focus(r)}
  }
  this.lock()
 }
 refresh(){
  this.clear()
  if(!this.active)this.unlock()
  else if(!this.r.panel)this.lock()
 }
 togglePhoto(){
  if(!this.r||this.g.paused||this.ui.modal||this.r.panel||this.r.suspended)return
  this.g.togglePhoto()
  this.r.photo=this.g.photo;this.ui.clean=false;this.clear()
  this.ui.draw();this.refresh()
 }
 handle(k,i=-1){
  const r=this.r,g=this.g,ui=this.ui
  if(!this.active||r.asleep)return
  g.sfx.unlock()
  if(k==='rewind'){
   if(!r.reverseThrow())return
   this.clear();this.ui.draw()
   if(r.suspended)this.unlock()
   else this.lock()
   return
  }
  if(r.suspended)return
  if(k!=='primary'&&k!=='defend'&&k!=='jump')g.sfx.play('tick',.451,1.27)
  if(k==='leave'){r.open();return}
  if(k==='choice'){
   const entry=this.rows[i]
   if(!entry||entry.disabled)return
   entry.fn()
   ui.draw();return
  }
  if(k==='spot'){
   const [x,z,title]=sites(r)[i]
   r.pin={x,z,title};r.changed();r.open()
   r.note(r.say('Marca','Pin')+'  ·  '+title);return
  }
  if(k==='unpin'){r.pin=null;r.changed();ui.draw();return}
  if(['tools','map','journal','bag'].includes(k)){
   r.open(r.panel===k?'':k)
   return
  }
  if(r.panel)return
  switch(k){
   case 'strike':case 'cut':case 'build':case 'lift':case 'listen':
    if(!r.switch(k))r.note(r.say('Aún no tienes esa herramienta','You don’t have that tool yet'))
    else this.lock()
    break
   case 'use':r.use();break
   case 'heal':heal(r);break
   case 'steal':r.use(true);break
   case 'view':
    if(!r.riding){r.third=!r.third;r.changed();r.note(r.third?r.say('Tercera persona','Third person'):r.say('Primera persona','First person'),1.061)}break
   case 'sneak':
    if(!r.riding){r.crouch=!r.crouch;r.changed()}break
   case 'jump':if(!r.riding)r.jump();break
   case 'ride':if(r.riding)r.land();else if(r.free)r.fly();else r.note(r.say('Las alas de Elia siguen encadenadas','Elia’s wings are still chained'));break
   case 'cycle':r.plan=(r.plan+(i<0?1:plans.length-1))%plans.length;break
   case 'turn':if(r.active==='build')r.turn=(r.turn+1)%4;else if(r.active==='cut')r.seamAngle=r.seamAngle?0:PI*.5;else if(r.world.panes.some(n=>n.state===1))r.world.recall(true);break
   case 'wiretap':if(r.active==='cut')wireTap(r);break
   case 'store':if(canKeep(r)){ui.go('adoptLife');return}if(!r.save(true)&&!r.pillar)r.note(r.say('No se pudo guardar','Save failed'));break
   case 'photo':this.togglePhoto();return
  }
 }
 // Discrete taps and the keyboard go through the same projected stroke,
 // visibility check and wire length budget as a freehand drag.
 joinMarks(from,to){
  const r=this.r,s=r?.suspended,w=this.g.wire
  if(!s||r.back||from==null||to==null||from===to||!r.hearing)return false
  const p=r.hooks?.find(h=>h.a.id===from),q=r.hooks?.find(h=>h.a.id===to)
  if(!p||!q||Math.hypot(p.x-q.x,p.y-q.y)>1.824)return false
  w.begin(p.x/this.g.asp,p.y)
  w.extend(q.x/this.g.asp,q.y)
  w.end()
  if((r.sutured||0)<=s.start)return false
  this.handle('rewind')
  return true
 }
 keyDown(e){
  const g=this.g,r=this.r
  if(!r||e.altKey||e.ctrlKey||e.metaKey)return false
  if(e.code==='Escape'){
   if(!e.repeat){
    if(this.ui.modal)this.ui.go('back')
    else if(g.photo)this.togglePhoto()
    else if(r.panel)r.open()
    else if(this.ui.g.paused)this.ui.pause(false)
    else this.ui.pause(true)
   }
   e.preventDefault();return true
  }
  if(this.ui.modal)return false
  if(g.photo){
   if(e.code==='KeyP'&&!e.repeat)this.togglePhoto()
   else if(e.code==='KeyH'&&!e.repeat)this.ui.go('clean')
   else if(e.code==='KeyS'&&!e.repeat)this.ui.snapshot()
   return true
  }
  if(g.paused){
   if(e.code==='Enter'&&e.target.tagName!=='BUTTON'&&!e.repeat)this.ui.pause(false)
   return true
  }
  if(e.target.tagName==='INPUT')return false
  if(r.panel&&e.target.tagName==='BUTTON'&&(e.code==='Enter'||e.code==='Space'))return true
  if(!['F11','F12','Tab'].includes(e.code))e.preventDefault()
  if(e.repeat)return true
  this.g.sfx.unlock()
  const num=e.code.startsWith('Digit')?+e.code.slice(5):0
  if(r.panel){
   if(r.panel==='tools'&&(num>0||['KeyG','KeyH','KeyM'].includes(e.code))){
    const i=this.rows.findIndex(row=>row.tag===(num?String(num):e.code.slice(3)))
    if(i>=0)this.handle('choice',i)
    else if(e.code==='KeyM')this.handle('map')
   }
   else if(num>0)this.handle('choice',num-1)
   else if(e.code==='KeyE'||e.code==='Backspace')r.open()
   else if(e.code==='KeyM')this.handle('map')
   else if(e.code==='KeyJ')this.handle('journal')
   else if(e.code==='KeyI')this.handle('bag')
   else if(e.code==='KeyQ')this.handle('tools')
   return true
  }
  if(r.asleep)return true
  if(e.code==='Digit6'||e.code==='Numpad6'){this.handle('rewind');return true}
  if(r.suspended&&!e.code.startsWith('Arrow')){
   const p=r.suspended
   if(e.code==='KeyF'&&!r.back&&!this.g.wire.down&&p.mark==null)this.joinMarks(p.before,p.id)
   return true
  }
  r.keys.add(e.code)
  if(['KeyA','KeyD','KeyS'].includes(e.code))tapStep(r,e.code==='KeyS'?0:e.code==='KeyD'?1:-1)
  if(e.code==='KeyF'){
   if(r.active==='cut')wireTap(r)
   else r.primary()
  }else if(e.code==='KeyX'||e.code==='KeyZ'){const free=this.freeWire;r.secondary(true);if(free)this.lock()}
  else if(e.code==='KeyP')this.togglePhoto()
  else if(e.code==='F1'){this.ui.pause(true)}
  else if(e.code==='KeyL')this.ui.go('sound')
  else if(e.code==='KeyB'&&r.active==='build')this.handle('cycle')
  else if(e.code==='KeyR'&&r.riding){}
  else if(e.code==='KeyK')this.handle('store')
  else if(num>0&&num<=5)this.handle(['','strike','cut','lift','build','listen'][num])
  else{
   const k={Space:'jump',KeyC:'sneak',KeyE:'use',KeyT:'steal',KeyQ:'tools',KeyV:'view',KeyH:'heal',KeyI:'bag',KeyM:'map',KeyJ:'journal',KeyG:'ride',KeyB:'build',KeyR:'turn'}[e.code]
   if(k)this.handle(k)
  }
  return true
 }
 keyUp(e){
  if(!this.r)return false
  this.r.keys.delete(e.code)
  if(!this.active||this.r.panel)return true
  if(e.code==='KeyF'&&this.r.active!=='cut')this.r.endPrimary()
  if(e.code==='KeyX'||e.code==='KeyZ')this.r.secondary(false)
  return true
 }
 touchWalk(e){
  if(!this.stick||!el('townStick'))return
  const p=el('townStick').getBoundingClientRect(),rx=e.clientX-p.x-p.width/2,ry=e.clientY-p.y-p.height/2
  let len=Math.max(Math.hypot(rx,ry),p.width*.36)
  const r=this.r
  r.touchWalk.x=rx/len;r.touchWalk.y=-ry/len
  if(!this.stick.step&&Math.hypot(rx,ry)>p.width*.264&&(Math.abs(rx)>Math.abs(ry)||ry>0)){
   this.stick.step=true
   tapStep(r,Math.abs(ry)>Math.abs(rx)?0:rx<0?-1:1)
  }
  const k=p.width*.317
  el('townKnob').style.transform='translate('+rx/len*k+'px,'+ry/len*k+'px)'
 }
 mouseDown(e){
  const r=this.r,g=this.g,ui=this.ui
  if(!this.active||r.panel||r.asleep||r.back)return
  if(e.pointerType==='touch'&&!ui.touch){ui.touch=true;ui.draw()}
  e.preventDefault();g.sfx.unlock()
  if(!this.locked){try{this.canvas.setPointerCapture?.(e.pointerId)}catch{}}
  const touch=e.pointerType==='touch'
  let pt={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,button:e.button,touch,cut:false}
  if(e.button===2){
   if(r.suspended){this.handle('rewind');return}
   const free=this.freeWire
   this.right=pt.id;r.secondary(true);if(free)this.lock();return
  }
  if(e.button!==0&&e.button!==1)return
  this.contacts.set(pt.id,pt)
  if(r.active==='cut'&&!r.riding&&this.contacts.size===1&&e.button===0){
   const x=this.locked?0:2*e.clientX/g.w-1,y=this.locked?0:1-2*e.clientY/g.h
   Object.assign(pt,{sx:x,sy:y,cut:true})
   g.wire.begin(x,y)
  }else if(touch){
   if(this.contacts.size>1)for(let p of this.contacts.values())if(p.cut){p.cut=false;g.wire.cancel()}
  }else{
   if(!this.locked&&!this.fallback&&!this.manual){this.lock();pt.onlyLock=true;return}
   if(e.button===0&&this.locked){this.left=e.pointerId;r.primary()}
  }
 }
 mouseMove(e){
  if(!this.active||this.r.panel||this.r.asleep||this.r.back)return
  const r=this.r,g=this.g,pt=this.contacts.get(e.pointerId)
  // Listening uses an absolute point on the visible canvas. Other tools
  // retain first-person relative aiming. A middle drag can still turn.
  this.pulsePointer=r.hearing&&!this.locked&&e.pointerType!=='touch'
   ?{x:(2*e.clientX-g.w)/g.h,y:1-2*e.clientY/g.h}:null
  let dx=this.locked?e.movementX:pt?e.clientX-pt.x:0
  let dy=this.locked?e.movementY:pt?e.clientY-pt.y:0
  if(!Number.isFinite(dx)||!Number.isFinite(dy))return
  if(pt){pt.x=e.clientX;pt.y=e.clientY;pt.dx+=dx;pt.dy+=dy}
  if(pt?.cut){
   let x=this.locked?pt.dx/g.w*2:2*pt.x/g.w-1
   let y=this.locked?-pt.dy/g.h*2:1-2*pt.y/g.h
   g.wire.extend(clamp(x,-1,1),clamp(y,-1,1))
   return
  }
  if(pt||this.locked){
   const speed=pt?.touch?.00611:this.locked?.00224:.00561
   r.lookBy(dx*speed,dy*speed*.951)
  }
 }
 up(e){
  const r=this.r,g=this.g
  if(!r||g.photo)return false
  const which=e.pointerId,cancel=e.type==='pointercancel'
  const held=this.pressed.get(which)
  if(held){
   if(held==='primary')r.endPrimary(cancel)
   else if(held==='defend')r.secondary(false)
   else if(held==='jump')r.keys.delete('Space')
   else if(held==='sneak')r.keys.delete('KeyC')
   this.pressed.delete(which);return true
  }
  if(this.stick?.id===which){
   this.stick=null;r.touchWalk.x=r.touchWalk.y=0
   if(el('townKnob'))el('townKnob').style.transform=''
   return true
  }
  if(this.right===which){this.right=null;r.secondary(false)}
  const pt=this.contacts.get(which)
  if(pt){
   if(pt.cut||this.left===which){
    const before=r.suspended
    if(before&&!r.back&&!cancel&&pt.cut&&!g.wire.drawing){
     const id=g.wire.knotId
     if(id!=null&&before.mark!=null&&before.mark!==id&&this.joinMarks(before.mark,id))return true
     before.mark=before.mark===id?null:id
     before.steer=true
     before.attempt=id==null?before.time+.911:0
     if(id!=null)g.sfx.play('tick',.556,1.215)
    }
    r.endPrimary(cancel)
    if(before&&!r.back&&(r.sutured||0)>before.start){this.handle('rewind');return true}
   }
   else if(!pt.onlyLock&&!pt.touch&&!cancel&&Math.hypot(pt.dx,pt.dy)<7&&pt.button===0){r.primary();r.endPrimary()}
   this.contacts.delete(which)
  }
  if(this.left===which)this.left=null
  return true
 }
 bind(){
  const c=this.canvas,ui=this.ui,g=this.g
  document.addEventListener('pointerlockchange',()=>{
   if(this.locked){this.fallback=false;this.releasing=false;if(this.freeWire)this.unlock();return}
   const shouldPause=!this.releasing&&this.active&&!this.r?.panel&&!this.ui.touch
   this.releasing=false
   if(shouldPause){this.fallback=true;ui.pause(true)}
  })
  document.addEventListener('pointerlockerror',()=>{if(this.r)this.fallback=true})
  c.addEventListener('pointerdown',e=>this.mouseDown(e))
  c.addEventListener('pointermove',e=>this.mouseMove(e))
  ui.ui.addEventListener('pointerdown',e=>{
   const r=this.r
   if(!this.active||r.panel||r.suspended)return
   const target=e.target.closest('[data-r]'),held=target?.dataset.r
   if(e.target.closest('#townStick')){
    this.stick={id:e.pointerId};el('townStick').setPointerCapture(e.pointerId);this.touchWalk(e);e.preventDefault()
   }else if(['primary','defend','jump','sneak'].includes(held)){
    e.preventDefault();this.pressed.set(e.pointerId,held);target.setPointerCapture(e.pointerId)
    if(held==='primary')r.primary()
    if(held==='defend')r.secondary(true)
    if(held==='jump'||held==='sneak'){
     if(r.riding)r.keys.add(held==='jump'?'Space':'KeyC')
     else this.handle(held)
    }
   }
  })
  ui.ui.addEventListener('pointermove',e=>{if(e.pointerId===this.stick?.id)this.touchWalk(e)})
  ui.ui.addEventListener('click',e=>{
   if(!this.active||this.r.back)return
   const spot=e.target.closest('[data-spot]'),node=e.target.closest('[data-r]')
   if(spot){this.handle('spot',+spot.dataset.spot);return}
   const map=e.target.closest('#wardMap')
   if(map){
    let pt=map.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;pt=pt.matrixTransform(map.getScreenCTM().inverse())
    this.r.pin={x:clamp(pt.x,-69,69),z:clamp(pt.y,-69,69),title:this.r.say('Marca','Pin')}
    this.r.changed();this.r.open();return
   }
   if(!node)return
   const k=node.dataset.r
   if(!['defend','primary','jump','sneak'].includes(k))this.handle(k,Number(node.dataset.i??-1))
  })
  c.addEventListener('wheel',e=>{
   if(!this.active||this.r.panel)return
   if(this.r.active==='build')this.handle('cycle',e.deltaY>0?-1:1)
   e.preventDefault()
  },{passive:false})
  window.addEventListener('pagehide',()=>{if(this.r&&!this.r.rebuilding)this.r.save()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&this.r)this.r.save()})
 }
}

