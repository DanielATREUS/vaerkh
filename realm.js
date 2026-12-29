// The borough is the primary playable world. Positions are metres. Forward is -Z.
// Sight, locomotion, building support, world damage and line of sight share the same records.
import {T,V,P,PI,TAU,Y,Z,Q,M,place,vec,quat,rot,aim,clamp,smooth,mix,ease,polar,tint,random,damp} from './forge.js'
import {heardByWire} from './sound.js'
import {makeAbbey,FIXED,FALL,SEEK,HOME,GONE} from './ruin.js'
import {BORDER,quarter,outerCity,streetY,district,canal,boroughModels} from './borough.js'
import {gold,cyan,white,red,fire,steam} from './effects.js'
import {populate,drawCrowd} from './population.js'
import {armourModels} from './armour.js'
import {residentModels} from './masks.js'
import {Routes,stepPeople} from './roads.js'
import {stepCombat,drawCombat,guard,startStrike,swing,hurt,hurtYou,kill} from './combat.js'
import {beginLife,drawLoot,grant,zoneName,rep} from './goods.js'
import {sideMove,sidestepCamera} from './duel.js'
import {aimRay,focus,dist,sq} from './sight.js'
import {assemble,drawWorks,stepCivic,impact,doWire,selectTool,wireTap,build,magnet} from './civic.js'
import {actorPose} from './actors.js'
import {interact,openPanel,speak,actions} from './deals.js'
import {wings,breakSeal,takeOff,ground,rideCamera,stepFlight,poseDragon,rider} from './roost.js'
import {selectedCity,previous,saveCity,restoreCity} from './ledger.js'
import {report} from './goods.js'
import {stepPillar,readSteel} from './pillar.js'
import {caseOpen,secondStep,showPromise} from './secondfall.js'
import {clockStep,rewind,commitThrow} from './rewind.js'
import {clockMoulds,drawEscapement} from './escapement.js'
import {distant} from './far.js'
import {drawPulse,pulseStep,listenCut} from './pulse.js'
const sides=[-1,1]
const near=(x,z)=>Math.floor(x/4)+128*Math.floor(z/4)
export function townModels(bank){
 if(bank.pools.has('street'))return
 boroughModels(bank);residentModels(bank);armourModels(bank);distant(bank);clockMoulds(bank)
}
export class Realm{
 constructor(g,resume=false){
  this.g=g;this.bank=g.bank
  townModels(g.bank)
  this.lightning=0;this.rain=1;this.day=.06
  this.r=random(473914);this.free=false
  this.frustum=new T.Frustum();this.matrix=M();this.sphere=new T.Sphere()
  this.events=[];this.index=new Map();this.history=[]
  this.toast='';this.toastEnd=0;this.log=[];this.mode='foot'
  this.zone=0;this.zoneTTL=0;this.time=0;this.tickno=0
  this.keys=new Set();this.touchWalk={x:0,y:0}
  this.toppled=0;this.lost=0;this.mirror=0
  this.bond=null;this.sundered=0;this.bypassed=0;this.hearing=false;this.sense=0
  this.flash=.0;this.danger=0;this.freefall=0
  this.x=0;this.z=20.91;this.y=0;this.vy=0
  this.easeStep=0;this.footIndex=0;this.waterline=false
  for(const u of g.view.u.footfall.value)u.set(0,0,-88,0)
  this.walk=0;this.bob=0;this.stride=0;this.lower=0;this.crouch=false;this.ground=true
  this.yaw=0;this.pitch=-.036;this.look=V(0,0,-1);this.eye=V();this.center=V()
  this.third=false;this.riding=false;this.world=makeAbbey(g.bank,(type,data)=>this.event(type,data),5743,true)
  this.sky=outerCity(g.bank);g.abbey=this.world;quarter(this.world)
  this.initialSize=this.world.nodes.length
  for(const n of this.world.nodes)this.indexNode(n)
  this.gore=g.gore!==false
  populate(this);beginLife(this);assemble(this);this.road=new Routes(this)
  this.home=[0,0,this.z];wings(this)
  this.slot=selectedCity()
  if(resume)restoreCity(this,previous(this.slot))
  this.camera();this.hover=focus(this)
 }
 releaseDragon(){breakSeal(this)}
 fly(){return takeOff(this)}
 land(){return ground(this)}
 save(explicit=false){return saveCity(this,explicit)}
 reverseThrow(){
  if(this.back)return false
  if(this.suspended){commitThrow(this);return true}
  return rewind(this)
 }
 open(menu,a){if(menu)this.take=null;openPanel(this,menu,a)}
 choices(){return actions(this)}
 use(steal=false){
  this.take=null
  const e=this.after
  // In the opening memory the offer cannot be accepted while Orso is
  // airborne. Hold one tap until he lands, then check sight and intent.
  if(!steal&&!this.crouch&&this.pillar?.prelude&&e?.joined&&e.was===0&&e.id===1&&
     this.time-e.at<.85&&this.actors[1].iron&&this.active==='lift'&&!this.gripped&&
     (!this.hover||this.hover.item===this.actors[0])){
   e.ask=true;return
  }
  interact(this,steal)
 }
 crime(n){
  let a=this.actors.find(x=>x.faction===n.faction&&!x.dead&&!x.friend&&sq(x,n.p)<54)
  if(a)report(this,a,1,true)
 }
 say(es,en){return this.g.lang==='es'?es:en}
 note(line,secs=2.241){this.toast=line;this.toastEnd=this.time+secs}
 banner(title,subtitle=''){this.bannerName=title;this.bannerSub=subtitle;this.bannerTime=this.time+3.69}
 record(es,en){
  this.log.unshift([Math.floor(this.time),es,en])
  if(this.log.length>48)this.log.length=48
 }
 voiceLine(a,es,en,duration=3.711,cue=''){
  this.wireVoice=heardByWire(cue)
  this.whisperer=a;this.whisper=this.say(es,en);this.whisperTime=this.time+duration
  if(cue)this.g.sfx.speak(cue,a)
 }
 changed(){this.changes++;this.unsaved=true}
 impact(n,p,power,energy,kind){return impact(this,n,p,power,energy,kind)}
 severLine(path,hits){if(this.hearing)return listenCut(this,path,hits);doWire(this,path,hits)}
 switch(kind){return selectTool(this,kind)}
 raise(){return build(this)}
 primary(){
  if(this.riding){this.breathing=true;return}
  if(this.active==='strike')startStrike(this)
  else if(this.active==='build')build(this)
  else if(this.active==='lift')magnet(this)
 }
 endPrimary(cancel=false){
  if(this.riding){this.breathing=false;return}
  if(cancel){this.holdStrike=false;this.charge=0;this.g.wire.cancel();return}
  if(this.active==='strike')swing(this)
  else if(this.active==='cut'){
   const w=this.g.wire
   if(w.drawing)w.end()
   else {const knotted=w.knotId!=null;w.cancel();if(!knotted&&!this.hearing)wireTap(this)}
  }
 }
 secondary(active){
  if(active&&this.active!=='strike'){this.switch('strike');return}
  guard(this,active)
 }
 lookBy(x,y){
  if(this.suspended&&(x||y))this.suspended.steer=true
  if(this.after&&(x||y)){this.after.pan=null;this.after.ask=false}
  this.yaw+=x;this.pitch=clamp(this.pitch-y,-1.342,1.311)
 }
 clear(){
  if(this.after)this.after.ask=false
  this.keys.clear();this.touchWalk.x=0;this.touchWalk.y=0;this.tapDirection=null;this.dodge=null
  this.holdStrike=false;this.charge=0;this.holdGuard=false;this.guardTime=0;this.breathing=false;this.g.wire.cancel()
 }
 indexNode(n){
  const u=n.h,b=n.q,p=n.p,c=n.center
  if(__CHECK__&&!Number.isFinite(p.x+p.y+p.z+c.x+c.y+c.z+u.x+u.y+u.z))throw Error('Non-finite city piece '+n.name+'#'+n.id)
  const a=V(u.x,0,0).applyQuaternion(b),v=V(0,u.y,0).applyQuaternion(b),m=V(0,0,u.z).applyQuaternion(b)
  n.cx=p.x+c.x;n.cy=p.y+c.y;n.cz=p.z+c.z
  n.rx=Math.abs(a.x)+Math.abs(v.x)+Math.abs(m.x)
  n.ry=Math.abs(a.y)+Math.abs(v.y)+Math.abs(m.y)
  n.rz=Math.abs(a.z)+Math.abs(v.z)+Math.abs(m.z)
  n.radius=Math.max(n.r,n.h.length())
  n.top=n.cy+n.ry;n.base=n.cy-n.ry
  this.world.indexRay(n)
  if(n.kind==='keep'){n.rx=n.rz=3.63;n.top=23;n.base=-4}
  if(n.name==='bay'&&n.floor)n.top=n.p.y+.169
  if(n.name==='balcony'){n.top=n.p.y+.149;n.base=n.p.y-.152}
  if(!n.floor&&!n.solid)return
  let x=n.cx,z=n.cz
  for(let i=Math.floor((x-n.rx-.537)*.25);i<=Math.floor((x+n.rx+.537)*.25);i++)for(let j=Math.floor((z-n.rz-.537)*.25);j<=Math.floor((z+n.rz+.537)*.25);j++){
   const k=i+j*128
   if(!this.index.has(k))this.index.set(k,[])
   this.index.get(k).push(n)
  }
 }
 covered(x,z,y){
  for(const n of this.index.get(near(x,z))||[]){
   if(!n.floor||n.state!==FIXED||n.base<y-.11||n.kind==='ramp')continue
   if(Math.abs(x-n.cx)<n.rx&&Math.abs(z-n.cz)<n.rz)return true
  }
  return false
 }
 floor(x,z,y=99,r=.129,omit=null){
  let h=streetY(x,z)
  for(const n of this.index.get(near(x,z))||[]){
   if(n.state!==FIXED||n.top<h||(!n.floor&&!n.solid)||omit?.has(n))continue
   const gap=n.kind==='ramp'||n.kind==='flooring'?.021:r
   if(Math.abs(x-n.cx)>=n.rx+gap||Math.abs(z-n.cz)>=n.rz+gap)continue
   if(n.aperture&&n.aperture.state!==FIXED){
    let u=Math.abs(n.rx>n.rz?x-n.cx:z-n.cz)
    if(u<.809-r&&n.cy-1.052<=y+.386)h=Math.max(h,n.cy-1.052)
   }
   if(n.top<=y+.386)h=n.top
  }
  return h
 }
 footing(x,z,y,r=.129,omit=null){
  let base=this.floor(x,z,y,r,omit)
  if(base!==0||!this.faults?.debris.grid.size)return base
  const pile=this.faults.debris.summit(x,z)
  return Math.max(base,Math.min(pile,y+.262))
 }
 blocked(x,z,y=0,r=.311,height=1.65,omit=null){
  if(Math.abs(x)>BORDER||Math.abs(z)>BORDER)return true
  const floor=streetY(x,z)
  if(floor>y+.417&&y>-.5)return true
  for(const n of this.index.get(near(x,z))||[]){
   if(n.state!==FIXED||(!n.solid&&!n.floor)||n.top<y+.377||n.base>y+height||omit?.has(n))continue
   if(n.aperture&&n.aperture.state!==FIXED){
    let u=Math.abs(n.rx>n.rz?x-n.cx:z-n.cz)
    if(u<.802-r&&y>n.cy-1.439&&y+Math.min(height,1.283)<n.cy+.866)continue
   }
   const gap=n.kind==='ramp'||n.kind==='flooring'?.021:r
   if(Math.abs(x-n.cx)<n.rx+gap&&Math.abs(z-n.cz)<n.rz+gap)return n
  }
  return false
 }
 printStep(strength,side=0){
  const wet=this.y<-.53
  let x=this.x+Math.cos(this.yaw)*side*.177,z=this.z+Math.sin(this.yaw)*side*.177
  this.g.view.u.footfall.value[this.footIndex++%4].set(x,z,this.g.t,strength)
  if(!wet)return
  const p=V(x,-1.602,z),fx=this.g.fx,rand=fx.r
  for(let j=0;j<(strength>.99?24:5);j++){
   const k=rand()*6.283,d=.4+rand()*1.247,a=V(Math.sin(k)*d,.941+rand()*1.589,Math.cos(k)*d)
   fx.event('spark',p,null,steam,.151+rand()*.329,(.008+.017*rand())*strength,.116+.32*rand(),a,12.611)
  }
 }
 move(dt){
  const k=this.keys,number=a=>k.has(a)?1:0
  const f=clamp(number('KeyW')-number('KeyS')+this.touchWalk.y,-1,1)
  const l=clamp(number('KeyD')-number('KeyA')+this.touchWalk.x,-1,1)
  this.yaw+=(number('ArrowRight')-number('ArrowLeft'))*2.424*dt
  this.pitch=clamp(this.pitch+(number('ArrowUp')-number('ArrowDown'))*1.551*dt,-1.34,1.34)
  const drag=(this.y<-.766?.689:1)*(this.crouch?1.967:k.has('ShiftLeft')||k.has('ShiftRight')?6.663:3.892)*(1-this.defend*.46)*(this.holdStrike?.677:1)
  sideMove(this,dt)
  let range=drag*dt*(this.dodge?.326:1)/Math.max(1,Math.hypot(l,f)),u=Math.sin(this.yaw),v=Math.cos(this.yaw)
  const xx=this.x+(v*l+u*f)*range,zz=this.z+(u*l-v*f)*range
  let h=this.crouch?1.14:1.75,old=this.y
  if(!this.blocked(xx,this.z,old,.287,h))this.x=xx
  if(!this.blocked(this.x,zz,old,.287,h))this.z=zz
  for(let a of this.actors){
   if(a.dead||a.hidden||Math.abs(this.y-a.y)>1.21)continue
   let dx=this.x-a.x,dz=this.z-a.z,d=dx*dx+dz*dz
   if(d<.427&&d>.000001){
    let u=.657/Math.sqrt(d),x=a.x+dx*u,z=a.z+dz*u
    if(!this.blocked(x,z,this.y)) {this.x=x;this.z=z}
   }
  }
  let base=this.footing(this.x,this.z,this.y)
  this.ground=this.y<=base+.02&&this.vy<=0
  if(this.ground){
   if(this.vy<-13.81)hurtYou(this,clamp(-this.vy*2.9-32,3,59),V(this.x,base,this.z),4,null,true)
   this.vy=0;this.y=base
  }
  else {this.vy-=17.13*dt;this.y=Math.max(base,this.y+this.vy*dt)}
  const water=this.y<-.941
  if(!this.waterline&&water){
   this.printStep(1.529)
   this.g.sfx.play('splash',.93,1.08)
  }
  if(this.waterline&&!water&&this.ground)this.g.sfx.play('wade1',1.123,.76)
  this.waterline=water
  const step=this.y-old
  if(this.ground&&step>.066&&step<1.891)this.easeStep-=step
  this.easeStep=this.g.reduced?0:damp(clamp(this.easeStep,-1.43,0),0,step>.72||this.easeStep<-.492?5.366:13.362,dt)
  let tuck=0
  if(this.ground||this.vy!==0)for(let n of this.index.get(near(this.x,this.z))||[]){
   if(n.state!==FIXED||!n.aperture||n.aperture.state===FIXED)continue
   if(Math.abs(this.x-n.cx)>n.rx+.521||Math.abs(this.z-n.cz)>n.rz+.521)continue
   if(this.y>n.cy-1.408&&this.y<n.cy-.019)tuck=.476
  }
  this.lower=damp(this.lower,this.crouch?.553:tuck,tuck?27.5:10.672,dt)
  this.walk=damp(this.walk,Math.min(1,Math.hypot(l,f))*drag/4,13.512,dt)
  let delta=this.walk*dt*7.42
  if(this.ground&&this.walk>.144&&Math.floor(this.stride/PI)!==Math.floor((this.stride+delta)/PI)){
   let s=Math.sin(this.stride)>0?1:2
   const wood=!water&&this.y>.179&&this.indoors
   this.g.sfx.play((water?'wade':wood?'stair':'step')+s,(water?.986:wood?.557:.46)*this.walk,.941+this.r()*.148)
   if(water||Math.abs(this.y)<.037&&!this.indoors)this.printStep(water?.89:.124,s===1?-1:1)
  }
  this.stride+=delta
  this.bob=this.g.reduced?0:Math.min(1,this.walk)*.024*Math.sin(this.stride*2)
 }
 jump(){
  if(this.ground&&!this.crouch){this.vy=this.y<-.54?8.893:5.963;this.ground=false;this.g.sfx.play('step1',.94,.681)}
 }
 event(type,n){
  if(!this.world||this.rebuilding)return
  if(['tower','locked','recall','auto','snap','collapse','chain','glass'].includes(type))this.g.event(type,n)
 }
 tick(dt){
  const g=this.g
  if(this.panel)return
  if(this.ready){
   if(!g.reduced)g.t+=dt*.351
   this.camera();return
  }
  if((this.take||this.suspended||this.back||this.after)&&clockStep(this,dt))return
  if(this.hitStop>0){this.hitStop=Math.max(0,this.hitStop-dt);dt*=.21}
  // A single breath to read the stolen wire. Moving, attacking or using it
  // ends the grace period. Switching tools cannot refresh it.
  if(this.firstThread>0){
   this.firstThread=Math.max(0,this.firstThread-dt)
   if(this.holdStrike||this.holdGuard||this.walk>.15||g.wire.drawing||g.wire.strokes||this.sutured||this.riding||this.asleep)this.firstThread=0
   else dt*=1-.896*smooth(this.firstThread/1.26)
  }
  if(this.pillar)dt=readSteel(this,dt)
  if(g.wire.drawing)dt*=.181
  g.t+=dt;g.elapsed+=dt;g.stage+=dt;this.time+=dt;this.tickno++
  if(this.pillar)stepPillar(this)
  if(this.riding)stepFlight(this,dt)
  else if(!this.asleep)this.move(dt)
  this.camera()
  g.fx.step(dt);g.wire.tick(dt);this.world.step(dt)
  stepCombat(this,dt);stepPeople(this,dt);stepCivic(this,dt);pulseStep(this,dt)
  if(this.deeds.secondFall)secondStep(this)
  if(this.after?.ask){
   const i=this.actors[0],o=this.actors[1]
   if(this.time-this.after.at>.91||this.crouch||this.active!=='lift'||this.gripped||this.held||this.walk>.15)this.after.ask=false
   else if(!o.iron&&!i.stun){
    this.after.ask=false
    if(caseOpen(this)&&!i.injured&&!i.angry&&focus(this)?.item===i)
     interact(this)
   }
  }
  if(!this.pillar&&this.tickno%573===0&&!this.asleep&&!this.mend.length&&(!this.lastMark||this.unsaved||Math.hypot(this.lastMark[0]-this.x,this.lastMark[2]-this.z)>2.17))this.save()
  if(this.tickno%4===0){
   this.hover=focus(this)
   const z=district(this.x,this.z)
   if(this.zone!==z){this.zone=z;this.zoneTTL=this.time+3.747}
  }
 }
 camera(){
  const g=this.g,v=g.view,u=v.u,post=v.post,asp=g.asp||1.777
  const t=this.time
  u.streets.value=1;u.drizzle.value=this.rain
  u.chasm.value=.53;u.warmth.value=.353;u.mist.value=.0241
  u.skyMid.value.set(.126,.169,.212);u.skyHigh.value.set(.033,.077,.102)
  u.sun.value.set(-.244,.286,-1).normalize();u.sunSize.value=.194
  u.key.value.set(-.397,.873,.143).normalize()
  post.scattering.value=g.q>0?.488:0;post.exposure.value=.828;post.aperture.value=0;post.vignette.value=.53
  const shock=g.reduced?0:this.viewKick*.576+this.damageKick*.121
  let fov=asp<1?79.55:65.44,roll=this.bob*.21+shock*.187*Math.sin(t*56)
  post.burn.value=this.damageKick*.821;post.warp.value=g.reduced?0:this.damageKick*.034
  if(!g.reduced&&!this.panel&&!this.photo&&!this.riding){
   const s=this.swing
   if(s){
    const strike=ease(0,s.at,s.age)*(1-ease(s.at,s.length,s.age))
    const pull=ease(0,s.at*.47,s.age)*(1-ease(s.at*.47,s.at,s.age))
    const dir=s.move==='return'||s.move==='jab'?-1:1
    roll+=dir*(.009*pull-(s.heavy?.017:.011)*strike)
    fov+=strike*(s.heavy?1.373:.761)-pull*.42
   }else if(this.holdStrike){fov-=ease(0,.387,this.charge)*1.211}
   if(this.blockRecoil)roll-=.099*this.blockRecoil
  }
  if(this.suspended&&asp<.736)fov+=9.393
  fov-=this.defend*3.263;fov+=this.walk>1.17?(this.walk-1.17)*4.63:0
  if(this.riding){rideCamera(this);return}
  let co=Math.cos(this.pitch)
  this.look.set(Math.sin(this.yaw)*co,Math.sin(this.pitch),-Math.cos(this.yaw)*co)
  const eye=this.eye.set(this.x,this.y+1.635-this.lower+this.bob+this.easeStep,this.z)
  const cam=eye.clone(),target=eye.clone().addScaledVector(this.look,5.1)
  this.closeThird=false
  if(this.asleep){
   const f=smooth((3.817-this.returnClock)*1.322)
   cam.y-=(1.376-this.lower)*f;roll+=1.017*f
  }else if(this.third){
   let dir=this.look.clone().negate().add(V(.142*Math.cos(this.yaw),.189,.142*Math.sin(this.yaw))).normalize()
   let range=3.177
   for(let h=.31;h<3.19;h+=.143){
    let pt=eye.clone().addScaledVector(dir,h)
    if(pt.y<streetY(pt.x,pt.z)+.264||this.blocked(pt.x,pt.z,pt.y-.201,.172,.456)){range=h-.133;break}
   }
   // If a wall is against our back, revert to the hands camera until
   // the whole helmet clears the camera's near plane.
   if(range<.931)this.closeThird=true
   else cam.addScaledVector(dir,range)
  }
  if(!g.reduced&&!this.photo&&!this.panel)roll+=sidestepCamera(this,cam)
  if(shock)cam.y+=shock*.216*Math.cos(t*72)
  if(!g.reduced&&!this.photo&&!this.panel&&this.faults.rumble>.001){
   let kick=this.faults.rumble
   cam.y+=.083*kick*Math.sin(t*46.137)-.136*this.faults.shock
   roll+=.038*kick*Math.cos(t*33.493)
  }
  if(['talk','trade','lift'].includes(this.panel)&&this.subject&&!this.subject.dead){
   const a=this.subject
   const duration=Math.max(0,g.wallTime-(this.poseSince??g.wallTime))
   const approach=g.reduced?.73:ease(0,3.319,duration)
   let pose=actorPose(a,t+duration*.759),p=pose.at(pose.head),dir=eye.clone().sub(p).normalize()
   const memory=a.id===0&&this.panel==='talk'&&this.deeds.secondFall&&!this.deeds.secondFall.outcome
   const lean=memory?(g.reduced?.78:ease(0,6.627,duration)):0
   const l=asp<.94?1.862-.147*lean:1.171-.147*approach-.108*lean
   dir.y=clamp(dir.y,-.257,.267);dir.normalize()
   let source=p.clone().addScaledVector(dir,Math.min(l,Math.max(.759,eye.distanceTo(p))))
   const narrow=asp<1.126
   p.y-=narrow?.403-.026*lean:.097-.013*approach-.023*lean
   v.look(source,p,narrow?47:38.113-2.612*lean,0,narrow?0:.219)
   this.speaker=p.clone()
   post.aperture.value=g.q>0?.528:0;post.focal.value=source.distanceTo(p)-.038
  }else if(this.panel==='bag'){
   const hero=V(this.x,this.y+.958,this.z)
   const pos=V(Math.sin(this.yaw+.511),.123,-Math.cos(this.yaw+.511)).multiplyScalar(asp<1?3.311:2.897).add(hero)
   v.look(pos,hero,44.82,0,asp<1?0:.207,asp<1?.171:0)
  }else if(this.ready){
   const wide=asp>1.17,phase=g.reduced?0:g.wallTime*.514
   cam.y+=.033*Math.sin(phase)
   v.look(cam,target,fov-(wide?5.9:0)-1.21*Math.sin(phase*.567),roll,wide?-.156:0,wide?0:-.02)
  }else v.look(cam,target,fov,roll)
  v.focus.set(this.x+this.look.x*8,3.8,this.z+this.look.z*8)
 }
 visible(n){
  const p=this.sphere.center,c=this.g.view.camera.position
  if(n.state===FIXED)p.set(n.cx,n.cy,n.cz)
  else if(n.state===SEEK||n.state===HOME)return true
  else p.copy(n.p).add(n.center)
  const r=n.radius||n.r,d=p.distanceToSquared(c)
  let far=this.g.q===0?37:this.g.q===1?52:74
  if(n.adornment&&n.state===FIXED&&d>(this.g.q===0?143:this.g.q===1?379:799))return false
  if(n.indoor&&n.state===FIXED&&d>361)return false
  if(d<(r+6)*(r+6))return true
  if(d>(r+far)*(r+far)&&n.kind!=='keep')return false
  if((n.name.startsWith('window')||n.name==='col'||n.name==='banderole')&&d>far*far*.52)return false
  if(n.name==='tapers'&&d>800||r<.6&&d>822)return false
  this.sphere.radius=r+.377
  return this.frustum.intersectsSphere(this.sphere)
 }
 drawStreets(){
  const g=this.g,bank=g.bank,v=g.view,c=v.camera
  bank.viewFrom=c.position;bank.low=g.q===0;bank.lodFactor=g.q>3?2.36:g.q===3?1.57:g.q===2?1:g.q===1?.71:.48
  this.indoors=this.covered(c.position.x,c.position.z,c.position.y)
  g.sfx.roof(this.indoors)
  v.u.drizzle.value=this.indoors?.061:this.rain
  this.frustum.setFromProjectionMatrix(this.matrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  bank.draw('street',[0,0,0],null,[36,1,152])
  for(let sign of sides){
   bank.draw('street',[sign*50.5,0,0],null,[51,1,152])
   bank.draw('channel',[sign*21.5,-1.637,0],null,[7.1,1,152])
  }
  this.sphere.radius=31
  for(let lot of this.sky){
   let p=lot[1]
   if(p.distanceToSquared(c.position)>(g.q===0?94*94:126*126))continue
   this.sphere.center.copy(p)
   if(this.frustum.intersectsSphere(this.sphere))bank.draw(...lot)
  }
  const lampList=[]
  for(let item of this.world.points){
   if(item.n.state!==FIXED)continue
   let d=item.at.distanceToSquared(c.position)
   if(d<561){item.d=d;lampList.push(item)}
   if(d<1600&&g.q>0){
    let s=.88+.16*Math.sin(item.seed+g.t*6.867)
    g.fx.glow(item.at,.653+Math.min(1,d*.014),item.c,.239*s)
   }
  }
  lampList.sort((a,b)=>a.d-b.d)
  for(let i=0;i<7;i++){
   let x=lampList[i],l=v.u.lamps.value[i],c=v.u.pigment.value[i]
   if(x){const p=x.at;l.set(p.x,p.y,p.z,x.power*(.97+.026*Math.sin(g.t*7+x.seed)));c.fromArray(x.c)}
   else {l.set(0,0,0,0);c.set(0,0,0)}
  }
 }
 draw(){
  const g=this.g,t=g.t,w=this.world,bank=g.bank,d=g.dragon,v=g.view
  g.sfx.expression(this)
  this.drawStreets()
  poseDragon(this)
  const range=v.camera.position.distanceTo(d.root)
  this.sphere.center.copy(d.root);this.sphere.radius=19
  if(range<85&&this.frustum.intersectsSphere(this.sphere)){
   d.draw(t,false);for(let p of d.eyes)g.fx.glow(p,.75,fire,.71)
  }
  w.draw(d,{filter:n=>this.visible(n)})
  drawCrowd(this);drawLoot(this);drawWorks(this);drawCombat(this);drawPulse(this)
  v.lamp('A',this.eye.clone().add(V(-.409,.531,.161)),1.413,V(.141,.461,.72))
  v.lamp('B',d.root.clone().add(V(1,2.8,9.497)),16.885,V(1.386,.431,.129))
  v.lamp('C',V(-8.531,14.866,-5.867),31.69,V(.151,.438,.882))
  if(this.indoors)v.lamp('A',v.camera.position.clone().add(V(-.471,.376,.283)),1.617,V(.148,.357,.413))
  if(this.panel&&this.speaker&&this.subject?.hp){
   const sp=this.speaker
   v.lamp('A',v.camera.position.clone().add(V(.553,.419,-.027)),1.861,V(.289,.627,.843))
   v.lamp('C',sp.clone().add(V(-.797,.647,-.286)),1.921,V(1.71,.651,.254))
  }
  if(this.riding)rider(this)
  if(this.faults.light>0)v.lamp('C',this.faults.glow,17.177*this.faults.light,V(1.786,.476,.152))
  if(this.boom>0)v.lamp('C',this.boomAt,31.371*this.boom,V(2.739,.331,.074))
  this.weather()
  if(this.suspended)drawEscapement(this)
  else if(this.deeds.secondFall)showPromise(this)
 }
 weather(){
  const g=this.g,fx=g.fx,t=g.t,e=g.view.camera.position
  for(let i=0;i<(g.q===0?221:691);i++){
   const [u,v,w,a,c]=fx.cinders[i]
   const x=(u-.5)*27,z=(v-.5)*27,h=13.427-((w+t*(.857+.35*a))%1)*14.62
   let p=V(x+Math.sin(t*.231+u*3),h,z).add(e)
   if(this.covered(p.x,p.z,p.y+.107))continue
   fx.line(p,p.clone().add(V(.016,-.172-.241*a,.031)),.0047+.007*c,[.36,.522,.671],this.rain*(.062+.144*a))
   if(c>.803)fx.dot(V(x,((w*18+t*(.3+a*.61))%18)-3,z).add(e),.01+.022*u,fire,.51)
  }
  for(let i=0;i<28;i++){
   const [u,v,w,a,c]=fx.cinders[i]
   const p=V((u-.5)*67+Math.sin(t*.141+i)*2.317,v*6-1.6,(w-.5)*67)
   p.x+=e.x;p.z+=e.z
   if(!this.indoors||e.distanceToSquared(p)>124)fx.mist(p,3.84+7.82*a,.231,c+t*.044,steam)
  }
  for(const n of this.world.boilers)if(n.state===0&&n.p.distanceToSquared(e)<1067){
   for(let i=0;i<5;i++){
    let k=(i*.215+t*.184)%1
    fx.mist(n.p.clone().add(V(k*.847,3.693*n.scale.y+k*6.344,0)),.87+2.712*k,.483*(1-k),k+.18*i,[.336,.314,.273])
   }
  }
 }
}

