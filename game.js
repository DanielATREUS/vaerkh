// The same fixed-step simulation drives play, the attract film and deterministic test runs.
import {T,V,Q,M,PI,TAU,Y,Z,P,place,vec,rot,pose,aim,clamp,smooth,mix,ease,damp,polar,tint,random,Bank} from './forge.js'
import {Renderer} from './render.js'
import {Effects,cyan,gold,fire,white,blue,red,amber,steam} from './effects.js'
import {Dragon,dragonModels,PANES,shaft} from './beast.js'
import {City,cityModels} from './city.js'
import {keeperModels,Keeper} from './keeper.js'
import {makeAbbey,FIXED,FALL,SEEK,HOME,GONE} from './ruin.js'
import {gateModels,makeGate,gateMotion} from './gates.js'
import {shroudModels,makeShroud,stepShroud,showShroud,launchGlass,stepGlass,showGlass} from './shroud.js'
import {movePact,paintPact,lensPact} from './pact.js'
import {District} from './district.js'
import {armWatch} from './wardens.js'
import {Realm} from './realm.js'
import {photograph,backFrame} from './backspin.js'
import {Wire} from './wire.js'
import {Echo} from './echo.js'
import {Soundstage} from './sound.js'

const sides=[-1,1]
const nzero=V()
export const STEP=1/90
export function inputState(){return {x:0,y:0,turn:0,lift:0,fire:false,tap:false,pulse:false,dash:false,snap:false,hasPointer:false,focus:0}}
export class Game{
 constructor(canvas){
  let view=this.view=new Renderer(canvas),bank=this.bank=new Bank(view.world,view.material)
  cityModels(bank);dragonModels(bank);keeperModels(bank);gateModels(bank);shroudModels(bank)
  this.dragon=new Dragon(bank);this.keeper=new Keeper(bank);this.city=new City(bank)
  this.sfx=new Soundstage();this.fx=new Effects(view);this.wire=new Wire(this)
  this.ray=new T.Raycaster();this.input=inputState();this.q=2
  this.paused=false;this.reduced=false;this.lang='en';this.w=1280;this.h=720
  this.menuPan={x:0,y:0};this.start('menu')
 }
 resize(w,h,q=2,dpr=1){
  this.w=w;this.h=h;this.q=q;this.asp=w/h;this.view.size(w,h,q,dpr)
 }
 start(mode='game',hard=false){
  this.sfx.hush()
  this.realm=null;this.view.u.streets.value=0;this.view.post.listening.value=0;this.dragon.free=false
  this.mode=mode;this.hard=hard;this.demo=mode==='demo';this.pact=null;this.dragon.share=false;this.echo=null;this.inPlay=mode==='game'||mode==='echo'||mode==='realm'||this.demo
  this.phase='siege';this.paused=false;this.ended=false;this.photo=false;this.freeze=false;this.result=''
  this.t=0;this.elapsed=0;this.stage=0;this.wallTime=0;this.endClock=0
  this.wire.reset();this.wire.parts.keep=false;this.vary=random(271828);this.fx.reset();this.camZoom=1;this.sfx.times={}
  this.keeper.p.set(-2.436,1.14,8.36);this.keeper.q.copy(rot(0,PI,0))
  Object.assign(this.keeper,{ride:0,speed:0,recoil:0,stride:0,scale:.951,explode:0,flash:0})
  Object.assign(this.dragon,{flight:0,scale:1,explode:0,jaw:.1,soul:0,pitch:.116,yaw:-.15,open:[.19,.19]})
  this.dragon.q.identity();this.dragon.root.set(0,8.167,-13.6)
  this.px=-2.436;this.py=5.1;this.vx=0;this.vy=0;this.z=8.36
  this.hp=this.maxHP=hard?4:6;this.invuln=0;this.shield=0;this.pulseCD=0;this.dashCD=0;this.dash=0;this.pulseAge=9
  this.rapid=0;this.lastFire=-4;this.pressure=0;this.hits=0;this.shots=0;this.taken=0;this.points=0;this.combo=0;this.streak=0;this.lastKill=-5
  this.parries=0;this.dronesDown=0;this.cleared=0;this.allRecovered=false;this.nShards=0;this.release=0;this.breach=0
  this.aimPoint=V(0,4.7,-8);this.aimScreen=new T.Vector2();this.aimHit=null;this.lastImpact=null;this.retarget=0
  this.feedback=0;this.notice='';this.noticeUntil=0;this.subnote=0;this.noticeArg=''
  this.attackIndex=0;this.fliers=[];this.danger=[];this.nextAttack=hard?2.45:4.08;this.nextDrone=hard?2.81:5.926;this.droneId=0
  this.blastLight=0;this.blastAt=V();this.lastRebuild=-1;this.heat=0;this.slow=0;this.photoCamera=null
  this.abbey=makeAbbey(this.bank,(type,data)=>this.event(type,data))
  this.district=null;this.cityRuin=0
  if(this.inPlay&&mode!=='realm')this.district=new District(this.bank,this.city,false,(type,data)=>this.event(type,data,this.district))
  this.gates=[];this.volley=null;this.rank='';this.speed=hard?14.09:11.77;this.rideTime=0;this.exits=0;this.gateLoss=0
  this.inspect={subject:0,yaw:.91,pitch:.161,dist:1,explode:0,explodeTarget:0,active:true,display:0,time:0}
  if(mode==='realm'){this.phase='realm';this.realm=new Realm(this,hard);this.hard=false;this.sfx.music('play')}
  if(mode==='echo')this.echo=new Echo(this)
  this.cine={time:0,fired:0,stage:0}
  this.cameraA=V();this.cameraB=V()
  this.sfx.suspend(false)
  if(mode==='game'||mode==='demo')this.sfx.music('play')
  else if(mode==='menu'||mode==='lab'||mode==='echo')this.sfx.music('menu')
  this.input.turn=this.input.lift=0;this.input.fire=this.input.tap=this.input.dash=this.input.pulse=false
  this.input.focus=0
  this.camera(0)
 }
 get recovered(){return this.abbey.recovered[0]+this.abbey.recovered[1]}
 get locksLeft(){return this.abbey.locks.filter(n=>n.kind==='anchor'&&n.state===FIXED).length}
 get targets(){
  if(this.phase==='siege')return this.abbey.locks.filter(n=>n.state===FIXED&&!n.shielded)
  if(this.phase==='flight')return this.currentGate?.seals.filter(n=>n.state===FIXED&&!n.shielded)||[]
  return []
 }
 get currentGate(){return this.gates.find(g=>!g.passed&&!g.smashed&&(g.boss?g.engaged:g.worldOffset.z>-67)&&g.worldOffset.z<-2.27)}
 get hunt(){let g=this.gates[2];return this.phase==='flight'&&g?.unveiled&&!g.smashed?g:null}
 get canStrike(){return this.hunt?.weak&&!this.volley}
 get agent(){return this.phase==='flight'?this.dragon.root:this.keeper.center}
 get canAct(){return this.inPlay&&!this.paused&&!this.ended&&!this.photo&&(this.phase==='siege'||this.phase==='flight'||this.phase==='realm')}
 get flying(){return this.phase==='flight'||this.phase==='endflight'||this.phase==='pact'}
 get inDemo(){return this.demo}
 notify(key,time=1.57,arg=''){
  this.notice=key;this.noticeUntil=this.t+time;this.noticeArg=arg
 }
 project(p){return p.clone().project(this.view.camera)}
 positionOf(n){
  let p=n.p.clone()
  if(this.phase==='flight'){
   let g=this.gates.find(k=>k.seals.includes(n));if(g)p.add(g.worldOffset)
  }
  if(n.anchor)p.z+=n.kind==='heart'?.964:n.kind==='gate'||n.kind==='pact'?1.31:.921
  return p
 }
 score(n,collect=false){
  if(collect){
   this.streak=this.t-this.lastKill<2.8?Math.min(this.streak+1,8):1
   this.combo=Math.max(this.combo,this.streak);this.lastKill=this.t
  }
  this.points+=Math.round(n*(1+Math.max(0,this.streak-1)*.142))
 }
 event(type,n,gate=null){
  if(this.echo?.rebuilding)return
  let a=this.sfx,fx=this.fx
  let p=n?.p?.clone();if(p&&gate)p.add(gate.worldOffset)
  let pan=clamp((p?.x||0)*.05,-.76,.76)
  if(type==='district'){
   let at=p.clone().add(n.center)
   at.y=clamp(at.y,-2,19);a.play('quake',.791,1.171,pan);fx.burst(at,gold,37,2.184)
  }else if(type==='guard'){
   fx.burst(p,gold,37,1.17);this.score(350,true);a.play('chain',.848,1.422,pan)
  }else if(type==='collapse'){
   fx.burst(p,gold,Math.min(65,13+n.count),1.61)
   a.play('quake',.83,1.06,pan);fx.shakeUp(.129);this.score(n.count*3)
  }else if(type==='snap'){
   fx.wave(p,4.63,fire);fx.burst(p,fire,44,1.691);fx.shakeUp(.21)
   this.blastAt.copy(p);this.blastLight=36;this.slow=.123
   a.play('chain',1.22,n.kind==='anchor'?1.09:.817,pan)
   this.score(n.kind==='anchor'?260:470,true)
  }else if(type==='tower'){
   a.play('bell',1.2,n.side===0?.89:1.108,pan)
   this.notify('tower',2.52,n.side);this.score(590,true)
  }else if(type==='chain'||type==='glass')a.play(type,.59,1.044,pan)
  else if(type==='recall'||type==='auto'){
   if(type==='recall'||this.t-this.lastRebuild>1.3){a.play('call',.92,.963);this.lastRebuild=this.t}
  }else if(type==='locked'){
   if(this.abbey.recovered[n.side]===PANES){
    let healed=this.hp<this.maxHP
    a.play('chime',1.22,n.side===0?1:1.191,n.side===0?-.42:.42)
    this.score(670,true);this.hp=Math.min(this.maxHP,this.hp+1)
    this.notify(healed?'restored':'restoredFull',1.74,n.side)
   }
  }
 }
 shotRay(){
  let input=this.input
  this.aimScreen.set(input.x,input.y)
  this.ray.setFromCamera(this.aimScreen,this.view.camera)
  return this.ray.ray
 }
 pick(ray){
  let flight=this.phase==='flight'
  let world=flight?this.currentGate:this.abbey
  let selected=null
  if(world){
   // An aimed shot always takes precedence over small trim protruding in front of a load bolt.
   let reach=flight?152:66
   for(let n of world.locks)if(n.state===FIXED&&!n.shielded){
    let p=this.positionOf(n),d=Math.sqrt(ray.distanceSqToPoint(p))
    let margin=n.kind==='anchor'?1.19:n.kind==='heart'?2.535:Math.max(n.scale.x*1.14,.058*ray.origin.distanceTo(p))
    if(d<margin&&(!selected||d<selected.error)){
     selected={node:n,world,p:ray.closestPointToPoint(p,V()),local:p.clone().sub(world.worldOffset),d:p.distanceTo(ray.origin),error:d}
    }
   }
   if(!selected){
    let hit=world.cast(ray,reach,flight?.086:.015)
    if(hit)selected={...hit,world}
   }
  }
  for(let enemy of this.fliers){
   if(enemy.hp<=0)continue
   let d=ray.origin.distanceTo(enemy.p)
   if(ray.distanceSqToPoint(enemy.p)<Math.pow(Math.max(.866,d*.041),2)&&d<(selected?.d||1e3)){
    selected={enemy,p:enemy.p.clone(),d}
   }
  }
  if(!selected&&this.district&&(!flight?ray.distanceToPoint(this.dragon.head)>2.233:true)){
   const hit=this.district.cast(ray,111,.043)
   if(hit)selected={...hit,world:this.district}
  }
  return selected
 }
 aim(dt){
  let input=this.input
  if(input.snap||input.focus>0){
   let options=this.targets
   if(!options.length)options=this.fliers.filter(e=>e.hp>0)
   if(this.canStrike)options=[this.hunt.hearth]
   if(options.length){
    let p=options[input.focus>0?(input.focus-1)%options.length:0]
    let screen=this.project(this.positionOf(p))
    input.x=screen.x;input.y=screen.y
   }
  }
  let ray=this.shotRay()
  this.aimHit=this.pick(ray)
  if(this.aimHit)this.aimPoint.copy(this.aimHit.p)
  else {
   const d=(this.flying?-74:-12)-ray.origin.z
   ray.at(clamp(d/Math.min(-.01,ray.direction.z),8,168),this.aimPoint)
  }
 }
 fire(){
  let fx=this.fx,target=this.aimHit,flight=this.phase==='flight',r=this.vary
  let p=this.aimPoint.clone(),m=flight?this.dragon.mouth:this.keeper.muzzle
  this.rapid=flight?.098:.163;this.lastFire=this.t;this.shots++;this.keeper.recoil=1
  let pan=clamp(p.x*.054,-.67,.67)
  let hot=flight?gold:cyan
  if(!flight)this.sfx.play('shot',.686,.89+r()*.19,.152*this.px)
  else this.sfx.play('breath',.679,1.16,.228*pan)
  if(flight){
   fx.plume(m,p,1.173)
   fx.trace(m,p,fire,.123,.123,.458)
  }else fx.trace(m,p,hot,.078,.128,1.18)
  fx.flash(m,flight?3.11:.486,hot,.172,1.123);fx.shakeUp(flight?.031:.014)
  if(!target){
   if(!flight&&this.ray.ray.distanceToPoint(this.dragon.head)<2.133){
    fx.burst(this.dragon.head.clone().add(V(0,.27,1.83)),cyan,9,.78)
    if(this.t>this.noticeUntil)this.notify('friend',1.63)
   }
   return
  }
  this.hits++;this.feedback=.175;this.lastImpact=p
  this.blastAt.copy(p);this.blastLight=flight?29:9
  fx.burst(p,flight?gold:cyan,flight?13:7,flight?1.007:.722)
  if(target.enemy){
   let drone=target.enemy;drone.hp-=flight?2:1;drone.flash=1
   if(drone.hp<=0)this.killDrone(drone)
   return
  }
  let n=target.node
  if(n.shielded){
   this.hits--
   if(n.kind==='pact'){if(this.t>this.noticeUntil)this.notify(this.canStrike?'launch':'wingsEnemy',1.479);return}
   this.sfx.play('clang',.94,1.789,pan);fx.wave(p,3.83,red,.464)
   if(this.t>this.noticeUntil-.48)this.notify(target.world.boss?this.canStrike?'launch':'wingsEnemy':this.locksLeft?'shielded':'calling',1.893)
   return
  }
  this.sfx.play(n.anchor?'clang':'tick',n.anchor?.498:.47,1.46+r()*.27,pan)
  let num=target.world.hit(n,flight?1.51:1.019,target.local,flight?1.658:1.028,flight?3.06:.735)
  if(num)this.score(Math.min(86,15*num))
  if(flight&&!target.world.district)this.checkGate(target.world)
 }
 killDrone(d){
  d.hp=0;this.dronesDown++
  this.fx.burst(d.p,gold,26,1.23);this.fx.wave(d.p,2.77,gold,.42)
  this.sfx.play('glass',.68,.78,d.side*.43);this.score(215,true)
 }
 pulse(){
  if(this.pulseCD>0)return
  let fx=this.fx,center=this.agent.clone()
  this.pulseCD=this.hard?3.689:2.739;this.shield=.829;this.pulseAge=0
  if(this.canStrike){launchGlass(this,this.hunt);return}
  let n=this.phase==='siege'?this.abbey.recall():0
  this.sfx.play(n?'call':'spring',1.03,1.134)
  fx.wave(center,12.67,cyan,.89,1.83);fx.wave(center,6,white,.49,.79)
  fx.burst(center,cyan,29,.814);fx.warp=.293
  for(let d of this.fliers)if(d.hp>0&&d.p.distanceTo(center)<(this.flying?24:12))this.killDrone(d)
  if(n>0){this.score(52+n*3);this.notify('recalling',1.6,n)}
 }
 evade(){
  if(this.dashCD>0)return
  let vx=this.input.turn
  this.dash=.197;this.dashCD=1.012;this.invuln=Math.max(this.invuln,.31)
  this.direction=vx?Math.sign(vx):this.px>0?-1:1
  this.sfx.play('dash',.671,1.26);this.fx.burst(this.agent,cyan,17,.834)
 }
 damage(p,dir=1,crash=false){
  if(!crash&&this.shield>0){
   this.parries++;this.score(this.pulseAge<.439?425:235,true)
   this.sfx.play('chime',1,1.369);this.fx.wave(this.agent,6.41,cyan,.52,1.47)
   this.fx.burst(this.agent,cyan,39,1.24);this.fx.trace(this.agent,p,white,.198,.298,2.3)
   this.notify('parry',1.21)
   this.pulseCD=Math.min(this.pulseCD,.71)
   const enemy=this.fliers.find(f=>f.p.distanceTo(p)<1.17&&f.hp>0)
   if(enemy)this.killDrone(enemy)
   return
  }
  if(this.invuln>0&&!crash)return
  this.hp=Math.max(0,this.hp-(crash?this.hard?this.maxHP:2:1));this.taken++
  this.invuln=1.082;this.sfx.play('hurt',1.037,.987,dir*.4)
  this.fx.hit=.816;this.fx.shakeUp(.21);this.fx.burst(this.agent,fire,23,.682)
  this.keeper.flash=.77;this.streak=0;this.notify(crash?'crash':'hit',1.219)
  if(this.hp<=0)this.finish(false)
 }


 spawnDrone(side){
  const flight=this.phase==='flight',k=this.droneId++,r=this.vary
  let d={id:k,age:0,side,flight,hp:this.hard?4:3,p:V(),flash:0,offset:r()*6.2,attack:1.817+r()*.943,started:false,dist:flight?44:22}
  this.fliers.push(d)
 }
 charge(source,drone=null){
  let flight=this.phase==='flight',goal=this.agent.clone()
  let d={age:0,flight,source:source.clone(),drone,goal,life:this.hard?1.124:1.746,tracking:this.hard?.418:.481,resolved:false}
  this.danger.push(d);this.sfx.play('alert',.745,drone?1.253:.938,clamp(source.x/17,-.82,.82))
 }
 drones(dt){
  let f=this.phase==='flight'
  if(this.stage>this.nextDrone&&!this.hunt&&!this.volley){
   this.spawnDrone(this.droneId%2===0?1:-1)
   if(this.hard&&this.droneId%3===0)this.spawnDrone(-1)
   this.nextDrone+=this.hard?3.246:f?4.391:5.736
  }
  if(!f&&this.stage>this.nextAttack){
   armWatch(this)
   this.nextAttack+=this.hard?3.041:4.421
  }
  for(let d of this.fliers){
   if(d.hp<=0)continue
   d.age+=dt;d.flash=Math.max(0,d.flash-dt*4.52)
   let a=d.age,s=d.side,t=a+d.offset
   if(f){
    d.p.set(s*(9.523+5.183*Math.cos(a*1.336)),6+4.6*Math.sin(t*1.162),-40+a*6.418)
    if(a>7.385)d.hp=0
   }else{
    d.p.set(s*(5.361+Math.cos(t*1.41)*1.458+13*(1-ease(0,1.31,a))+19*ease(5.43,7.365,a)),7.75+1.927*Math.cos(t*1.139),-3.87+1.33*Math.sin(t*.795))
    if(a>7.535)d.hp=0
   }
   if(a>d.attack&&!d.started&&d.hp>0){
    d.started=true;this.charge(d.p,d)
   }
  }
  this.fliers=this.fliers.filter(e=>e.hp>0)
  for(let d of this.danger){
   d.age+=dt
   if(d.drone)d.source.copy(d.drone.p)
   if(d.guard){
    if(!d.guard.armed()){d.dead=true;continue}
    d.source.copy(d.guard.unit.muzzle)
   }
   if(d.fromShroud&&this.hunt)d.source.copy(this.hunt.rig.mouth).add(this.hunt.worldOffset)
   if(d.drone?.hp<=0){d.dead=true;continue}
   if(d.age<d.tracking)d.goal.copy(this.agent)
   if(d.age>=d.life&&!d.resolved){
    d.resolved=true;if(d.guard)d.guard.unit.recoil=1;let p=d.goal,q=d.source
    if(d.fromShroud)this.fx.plume(q,p,2.082,true)
    this.fx.trace(q,p,fire,d.fromShroud?.551:.229,.327,1.573);this.fx.burst(p,fire,32,1.127)
    let dist=f?Math.hypot(p.x-this.px,p.y-this.py):Math.abs(p.x-this.px)
    if(dist<(f?2.54:1.113))this.damage(q,Math.sign(q.x))
    else{this.score(95);this.sfx.play('dash',.338,.837)}
    if(!f){
     let nearest=null,best=Infinity
     for(let piece of this.abbey.drawbridge)if(piece.state===FIXED){
      let d=piece.p.distanceToSquared(p);if(d<best){best=d;nearest=piece}
     }
     if(nearest&&best<10.76)this.abbey.hit(nearest,3.55,p,1.423,1.147)
    }
   }
  }
  this.danger=this.danger.filter(d=>d.age<d.life+.231&&!d.dead)
 }
 announceState(){
  let w=this.abbey
  if(!this.allRecovered&&this.recovered===2*PANES){
   this.allRecovered=true;w.eye.shielded=false
   this.fx.wave(w.eye.p.clone().add(V(0,0,1.38)),6.941,cyan,.83)
   this.sfx.play('bell',1.31,1.278);this.notify('core',2.73);this.score(832)
  }
  if(w.eye.state!==FIXED&&this.allRecovered){
   // The final catch releases all remaining architectural roots. The bridge lasts until the jump.
   let p=w.eye.origin
   for(let n of w.roots)if(n.state===FIXED&&n.kind!=='deck')w.drop(n,p,1.601,true)
   w.solve(p,1.536)
   this.change('emerge')
  }
 }
 checkGate(g){
  if(g.smashed||!g.seals.every(n=>n.state!==FIXED))return
  g.smashed=true;this.cleared++
  this.score(1150,true);this.sfx.play('bell',1.133,1+.12*g.which)
  this.notify('gate',1.717,this.cleared);this.fx.warp=.291
  if(this.hp<this.maxHP&&!this.hard)this.hp++
 }
 flightStep(dt){
  this.rideTime+=dt
  stepGlass(this,dt)
  for(let g of this.gates){
   if(g.boss){stepShroud(this,g,dt);continue}
   gateMotion(g,this.rideTime,this.speed)
   let z=g.worldOffset.z
   if(z<-142||z>32)continue
   g.step(dt)
   if(!g.passed&&z>=-2.27){
    this.exits++;g.passed=true
    if(!g.smashed){
     let hit=g.nodes.some(n=>{
      if(n.state!==FIXED||n.ignore)return false
      let x=Math.abs(n.p.x+g.worldOffset.x-this.px),y=Math.abs(n.p.y+g.worldOffset.y-this.py)
      return x<Math.min(n.h.x,3.31)+.863&&y<Math.min(n.h.y,3.51)+.764
     })
     if(hit){this.gateLoss++;this.damage(g.worldOffset,1,true)}
     else{this.score(330);this.notify('threaded',1.48)}
     for(let n of g.roots)g.drop(n,V(this.px,this.py,0),2.141,true)
     g.solve(V(this.px,this.py,0),1.281)
    }
    this.sfx.play('wing',1.143,.784)
   }
  }
  if(this.ended)return
  if(this.exits===3&&this.gates[2].worldOffset.z>12.776){
   if(this.cleared===3||this.exits-this.gateLoss===3||(!this.hard&&this.hp>0))this.change('endflight')
   else this.finish(false)
  }
 }
 change(phase){
  this.wire.cancel();this.phase=phase;this.stage=0;this.noticeUntil=0;this.danger=[];this.fliers=[];this.shield=0;this.retarget=0
  this.dash=0;this.rapid=0;this.input.focus=0
  if(phase==='emerge'){
   this.jumpOrigin=this.keeper.p.clone();this.jumpAim=this.aimPoint.clone()
   this.fx.shakeUp(.274);this.fx.warp=.57;this.sfx.play('roar',1.1,.894)
   this.sfx.play('quake',.94,.88)
   this.command=false;this.px=0;this.vx=0;this.py=5.1;this.vy=0
  }
  if(phase==='flight'){
   this.cityRuin+=this.district?.broken||0
   this.district=new District(this.bank,this.city,true,(type,data)=>this.event(type,data,this.district))
   this.gates=[0,1,2].map(which=>{
    if(which===2){
     let shroud=makeShroud(this.bank,(event,n)=>this.event(event,n,shroud),this.hard)
     return shroud
    }
    let g=makeGate(this.bank,(event,n)=>this.event(event,n,g),which,this.hard)
    gateMotion(g,0,this.speed);return g
   })
   this.nextDrone=2.92;this.sfx.music('ride');this.sfx.play('wings',1.08)
   this.hp=Math.min(this.maxHP,this.hp+(this.hard?0:1))
   this.pulseCD=0;this.notify('sky',2.497);this.flashTransition=.27
  }
  if(phase==='endflight'){
   this.sfx.play('roar',1.064,1.139);this.sfx.play('chime',1.03);this.fx.warp=.423
   this.passX=this.px;this.passY=this.py;this.vx=this.vy=0
  }
 }
 finish(win){
  if(this.ended)return
  this.wire.cancel();this.ended=true;this.result=win?'win':'loss';this.endClock=0
  this.sfx.play(win?'bell':'clang',1.3,win?1.148:.664)
  if(win){
   this.score(this.hp*285+Math.max(0,Math.floor((116-this.elapsed)*38)))
   this.rank=this.cleared===3&&this.taken===0?'S':this.cleared===3?'A':this.cleared>=2?'B':'C'
  }else this.rank='—'
  this.input.fire=false;this.input.tap=false
 }
 move(dt){
  let f=this.flying,stick=this.input,max=f?12.96:6.16
  let vel=clamp(stick.turn,-1,1)*(f?10.37:5.759),vertical=clamp(stick.lift,-1,1)
  this.vx=damp(this.vx,vel,f?6.14:11.35,dt)
  if(this.dash>0)this.vx=this.direction*(f?24.75:14.11)
  let nx=clamp(this.px+this.vx*dt,-max,max)
  if(nx===this.px&&Math.abs(nx)===max)this.vx=0
  this.px=nx
  if(!f){
   this.z=clamp(this.z-vertical*dt*3.1,7.23,9.518)
   let k=this.keeper
   k.speed=clamp(this.vx/6,-1,1);k.stride+=dt*(2.73*Math.abs(this.vx)+4*Math.abs(vertical))
   let ground=this.abbey.drawbridge.some(n=>n.state===FIXED&&Math.abs(n.p.x-this.px)<1.02&&Math.abs(n.p.z-this.z)<1.061)
   k.p.set(this.px,damp(k.p.y,ground?1.118:1.29+.046*Math.sin(this.t*7.54),12,dt),this.z)
   this.hover=!ground
  }else{
   this.vy=damp(this.vy,vertical*7.81,5.759,dt)
   this.py=clamp(this.py+this.vy*dt,-.79,12.41)
  }
 }
 tick(dt){
  if(this.paused||this.photo)return
  this.wallTime+=dt
  if(this.ended){this.endClock+=dt;this.t+=.247*dt;this.fx.step(dt*.52);return}
  if(this.mode==='lab'){
   let i=this.inspect
   if(i.active){
    i.time+=dt
    if(i.subject===3){
     i.explodeTarget=clamp(i.explodeTarget+dt*48/380)
     if(i.explodeTarget>=1)i.active=false
    }else i.yaw+=dt*(this.reduced?0:.124)
   }
   i.explode=damp(i.explode,i.explodeTarget,6.17,dt)
   this.t+=dt;return
  }
  if(this.mode==='menu'){
   this.t+=dt*(this.reduced?.11:1)
   this.menuPan.x=damp(this.menuPan.x,this.input.x,3.127,dt);this.menuPan.y=damp(this.menuPan.y,this.input.y,3.127,dt)
   return
  }
  if(this.realm){this.realm.tick(dt);return}
  if(this.echo){this.echo.tick(dt);return}
  this.wire.tick(dt)
  if(this.demo)this.direct()
  this.slow=Math.max(0,this.slow-dt)
  const rate=this.wire.drawing?.119:this.slow>0&&!this.reduced?.539:1
  this.elapsed+=dt
  dt*=rate
  this.t+=dt;this.stage+=dt
  for(let key of ['invuln','shield','pulseCD','dashCD','dash','rapid','feedback','flashTransition'])if(this[key]>0)this[key]=Math.max(0,this[key]-dt)
  this.keeper.recoil=damp(this.keeper.recoil,0,15,dt);this.keeper.flash=damp(this.keeper.flash,0,5.461,dt)
  this.pulseAge+=dt;this.blastLight*=Math.exp(-dt*9.34);this.fx.step(dt)
  if(this.canAct){
   if(this.input.pulse)this.pulse()
   if(this.input.dash)this.evade()
   this.move(dt)
   this.aim(dt)
   if(!this.wire.drawing&&!(this.wire.down&&this.wire.wait>0)&&(this.input.fire||this.input.tap)&&this.rapid<=0&&!this.volley&&!(this.input.snap&&(!this.aimHit||this.canStrike||(!this.targets.length&&!this.aimHit?.enemy))))this.fire()
   this.drones(dt)
  }
  this.input.dash=this.input.pulse=this.input.tap=false
  if(this.ended)return
  this.district?.update(dt,this.flying?this.rideTime*this.speed:0)
  switch(this.phase){
   case 'siege':
    this.abbey.step(dt);this.abbey.poseGuards(this.agent);this.announceState();break
   case 'emerge':
    this.abbey.step(dt)
    if(this.stage>1.91&&!this.command){
     this.command=true;this.sfx.play('call',.841,.944);this.sfx.play('wings',1.34,.759)
     for(let p of this.abbey.drawbridge)this.abbey.drop(p,this.jumpOrigin,1.56,true)
     this.abbey.solve(this.jumpOrigin,1.21)
     this.fx.burst(this.jumpOrigin,cyan,52,1.852)
    }
    if(this.stage>=6.28)this.change('flight')
    break
   case 'flight':this.flightStep(dt);break
   case 'pact':movePact(this,dt);break
   case 'endflight':
    this.rideTime+=dt
    this.px=this.passX*(1-ease(0,3.29,this.stage));this.py=mix(this.passY,8.666,ease(0,4,this.stage))
    if(this.stage>5.04)this.finish(true)
    break
  }
 }


 // A camera choreographed from the same world positions as the interactive view.
 camera(dt){
  const v=this.view,u=v.u,post=v.post,asp=this.asp||1.778
  let t=this.t,a=this.stage
  v.focus.set(0,6,-6)
  u.skyMid.value.set(.026,.046,.069);u.skyHigh.value.set(.003,.012,.023)
  u.chasm.value=0;post.scattering.value=0
  u.studio.value=0;u.museum.value=0;u.warmth.value=1;u.mist.value=.028
  u.key.value.set(.56,.85,-.44).normalize()
  u.sun.value.set(.194,.318,-1).normalize();u.sunSize.value=.167
  post.aperture.value=0;post.exposure.value=.721;post.vignette.value=.586
  const portrait=asp<.962
  if(this.photo&&this.photoCamera){
   let c=this.photoCamera,r=c.r,co=Math.cos(c.pitch)
   let p=c.look.clone().add(V(r*Math.sin(c.yaw)*co,r*Math.sin(c.pitch),r*Math.cos(c.yaw)*co))
   if(this.phase==='siege'){u.chasm.value=1;u.warmth.value=.091;u.skyMid.value.set(.071,.117,.146);u.key.value.set(-.446,.761,.517).normalize();u.mist.value=.0448;post.scattering.value=this.q>0?.733:0}
   v.look(p,c.look,c.fov,c.roll)
   post.focal.value=r;post.aperture.value=c.blur;post.exposure.value=.741*c.exposure;return
  }
  if(this.realm){this.realm.camera();return}
  if(this.mode==='menu'){
   let sh=Math.sin(t*.203),mx=this.reduced?0:this.menuPan.x,my=this.reduced?0:this.menuPan.y
   const x=10.432+.239*sh-.368*mx
   let pos=V(x,11.01+.311*my+.082*sh,.02+.406*mx-.226*sh)
   let look=V(.369,11.216,-6.721)
   let f=asp>=1.35?34.2:36+Math.max(0,1.35-asp)*20
   let shift=asp>1.3?-.094-.034*ease(1.33,2.1,asp):-.119
   if(portrait){
    pos.set(14.03+.418*mx,12.29,-4.76+.26*sh)
    look.set(.824,11.244,-7.162)
    f=clamp(50/asp,59,86)
    shift=0
   }
   v.look(pos,look,f,-.027,shift,portrait?.169:0)
   u.sun.value.set(-1,.381,-.657).normalize();u.sunSize.value=.161;u.mist.value=.053
   u.key.value.set(-.284,.831,.552).normalize();post.vignette.value=.641
   post.aperture.value=this.q>0?.437:0;post.focal.value=10.45;post.exposure.value=.728;u.warmth.value=.012
   return
  }
  if(this.mode==='lab'){
   let i=this.inspect,sub=i.subject
   let target=[V(.36,2.941,6.237+4.18*i.explode),V(0,3.126+.986*i.explode,0),V(0,.841,0),V(0,6.1,-9),V(.23,11.876,8.35)][sub]
   let r=[12.612,3.75,37.736,33.41,21.74][sub]*i.dist*(1+(sub===4?1.664:.193)*i.explode)
   r*=Math.max(1,(sub===2||sub===3?1.38:.839)/asp)
   let p=V(Math.sin(i.yaw)*Math.cos(i.pitch),Math.sin(i.pitch),Math.cos(i.yaw)*Math.cos(i.pitch)).multiplyScalar(r).add(target)
   v.look(p,target,[37,34,41.73,44,37.13][sub],0,asp>1.21?-.09:0,asp<1?.017:0)
   v.focus.copy(target)
   u.studio.value=sub===3?0:1;u.museum.value=sub===3?0:1;u.mist.value=sub===3?.021:.00267
   u.key.value.set(sub===1?-.876:-.283,sub===1?.52:.83,sub===1?.163:.514).normalize();u.sun.value.set(.3,.42,-.8).normalize()
   post.exposure.value=sub===1?.481:sub===4?.561:.748
   post.aperture.value=0
   return
  }
  let shake=this.reduced?0:this.fx.shake*(this.ended?.13:1)
  let dx=shake*Math.sin(t*112.04),dy=shake*Math.sin(t*146.4)
  const effective=Math.max(.31,asp)
  // Pull the camera back in portrait so all four anchors remain within the touchable region.
  const excess=Math.max(0,1.49/effective-1)
  const pull=Math.min(40,excess*9.336)
  let z=16.09+pull+this.z-8.37,cam=V(this.px*.453+dx,5.977+pull*.05+dy,z)
  let target=V(this.px*.041,6.91,-11.53),fov=47.633+clamp(excess*14.14,0,18.1),roll=0
  if(this.phase==='siege'){
   let s=smooth(a/1.94);if(this.reduced)s=1
   cam.y+=.397*(1-s);cam.z+=1.419*(1-s);cam.x-=.613*(1-s)
   let wide=ease(.943,1.584,asp)
   let shoulder=2.034+Math.min(1.37,.37*(this.z-7.231))
   cam.lerp(V(this.px*.876+shoulder+dx,4.538+dy+.18*(1-s),this.z+4.191-.34*(1-s)),wide)
   target.lerp(V(.083+this.px*.129,8.822,-10.318),wide)
   fov=mix(fov,56.293+2.271*(1-s),wide);roll=this.reduced?0:(-.033+.012*Math.sin(t*.44))*wide
   u.chasm.value=1;post.scattering.value=this.q>0?.733:0
   u.warmth.value=.091;u.sunSize.value=.083;u.sun.value.set(-.35,.973,-.641).normalize()
   u.skyMid.value.set(.071,.117,.146);u.skyHigh.value.set(.033,.073,.092)
   u.key.value.set(-.446,.761,.517).normalize()
   u.mist.value=.0448/(1+pull*.043)
   post.exposure.value=.781

   if(this.echo){this.echo.camera(v,asp);return}
   if(this.demo&&!this.reduced&&a<3.803){
    const c=Math.max(1,.943/asp)
    if(a<1.53){
     const u0=ease(-.56,2.1,a)
     cam.set(-2.123-u0*.954,3.124+.761*u0,-1.27+.79*u0)
     target.set(-4,3.996,-4.947);fov=(32+u0*3)*c;roll=.086-.078*u0
     u.key.value.set(-.581,.89,.212).normalize()
     post.aperture.value=this.q>0?.671:0;post.focal.value=cam.distanceTo(target)-.273
    }else{
     const u0=ease(1.33,4.103,a)
     cam.set(8.842-5.31*u0,10.663+.186*u0,-1.534+5.88*u0)
     target.set(1.418,10.813+.153*u0,-7.481);roll=-.067+.071*u0;fov=(35.68+3.03*u0)*c
     post.aperture.value=this.q>0?.572:0;post.focal.value=cam.distanceTo(target)-.224
    }
    fov=Math.min(fov,74)
   }else if(this.demo&&!this.reduced&&a>=5.89&&a<8.423){
    // Follow pane 6 from the falling bell to its unique socket on the left wing.
    const n=this.abbey.panes[6],s=ease(5.89,8.423,a)
    const p=n.state===HOME?this.dragon.sockets[0][6].p:n.p
    if(p){
     target.copy(p).lerp(V(-4.3,9.151,-11.83),s*.583)
     cam.copy(target).add(V(6.719+.676*s,1.311+s*1.153,8.142+6.84*s))
     fov=40+Math.max(0,1.083-asp)*17;roll=.071-.111*s
     post.aperture.value=this.q>0?.456:0;post.focal.value=cam.distanceTo(target)
    }
   }
  }else if(this.phase==='emerge'){
   let rise=ease(0,2.379,a),wrap=ease(1.44,6.315,a),al=wrap*(PI+.085)
   let r=mix(24.68,19.28,wrap)+pull*.79
   let center=V(0,10.204+ease(1,5,a)*4.154,-9.41+ease(1.423,5.16,a)*4.1)
   cam.lerp(V(Math.sin(al)*r,5.533+rise*3.11+wrap*10.4,center.z+Math.cos(al)*r),rise)
   target.lerp(center,rise)
   fov=mix(fov,46.6+excess*9.31,rise);roll=Math.sin(al)*.079
   u.mist.value=.022;post.exposure.value=.85;u.chasm.value=1-wrap;post.scattering.value=this.q>0?.537:0
   u.warmth.value=.091+.872*rise;u.skyMid.value.lerp(V(.071,.117,.146),1-rise)
  }else if(this.phase==='pact'){
   lensPact(this,asp);return
  }else if(this.phase==='flight'){
   let z=15.782+Math.min(11,pull*.35)
   cam.set(this.px*.924-dx,7.163+this.py*.913+dy,z)
   target.set(this.px*.749+this.vx*.12,3.39+this.py*.597,-24.667)
   fov=56.366+excess*7.7;roll=-this.vx*.0023
   u.mist.value=.0112;u.sun.value.set(-.291,.221,-1).normalize()
   const dawn=ease(4.63,31.12,a)
   u.sunSize.value=.097+.109*dawn;u.warmth.value=.217+.773*dawn
   u.skyMid.value.lerp(V(.048,.094,.116),1-dawn)
   post.scattering.value=this.q>0?.42:0
   post.exposure.value=.957
   v.focus.set(this.px,6,-16)
  }else{
   let k=ease(0,4.981,a),al=k*2.507,rad=16.183+4.37*k+pull*.5
   cam.set(Math.sin(al)*rad,12.77-4.768*k,Math.cos(al)*rad)
   target.set(0,6.654+.49*k,0)
   fov=49.317+excess*7;roll=.046*Math.sin(al);u.mist.value=.0147
   u.sun.value.set(-.544,.249,.843).normalize();u.sunSize.value=.218;post.exposure.value=.98
  }
  v.look(cam,target,fov,roll)
 }
 // No time travel in the simulation. The camera can freeze the instant and look around it without mutating state.
 togglePhoto(){
  if(!this.inPlay||this.paused||this.ended)return
  if(this.photo){this.photo=false;this.sfx.suspend(false);this.camera(0);return}
  let c=this.view.camera,target=this.realm?(this.realm.riding?this.dragon.root.clone():this.realm.eye.clone().addScaledVector(this.realm.look,3.7)):this.flying?this.dragon.root.clone():this.phase==='emerge'?this.dragon.root.clone():V(0,7,-8)
  const v=c.position.clone().sub(target)
  this.photoCamera={look:target,r:v.length(),yaw:Math.atan2(v.x,v.z),pitch:Math.asin(v.y/v.length()),fov:c.fov,roll:0,blur:0,exposure:1,clean:false}
  this.wire.cancel();this.photo=true;this.input.fire=false;this.sfx.suspend(true)
 }
 paintActors(){
  let d=this.dragon,k=this.keeper,fx=this.fx,t=this.t,view=this.view,a=this.stage
  let awake=this.mode==='menu',act=this.phase
  if(this.realm){this.realm.draw();return}
  if(this.mode==='lab'){this.lab();return}
  k.idle=0;d.bond=null
  if(this.district)this.district.render(this.q===0)
  else this.city.draw(0,0,this.q===0)
  if(awake){
   d.root.set(.1,8.12+.061*Math.cos(t*.591),-13.6)
   d.q.identity();d.flight=0;d.scale=1;d.pitch=.217+.034*Math.sin(t*.623)
   d.yaw=.04+.039*Math.sin(t*.413);d.jaw=.052+.029*(1+Math.sin(.718*t))
   d.open=[.318,.474];d.soul=0
   d.draw(1.04+.56*Math.sin(t*.291),false)
   view.lamp('A',V(6.41,12.58,-4.06),11.38,V(.39,.642,.737))
   view.lamp('B',d.mouth,.274,V(1.31,.453,.137))
   view.lamp('C',V(-2.31,15.14,-9),16.7,V(.57,.766,.996))
   for(let j=0;j<30;j++)fx.mist(V(-3+4.936*Math.cos(j*.73+t*.053),7.011+10.641*Math.cos(j*.611),-14.257+9.84*Math.cos(j*.42)),3.53+6.46*Math.abs(Math.sin(j*.47)),.262,t*.041+j*.19,[.064,.128,.15])
   for(let p of d.eyes)fx.glow(p,.489,[2.764,.719,.061],.071)
   for(let j=0;j<27;j++){
    let k=(j/27+.316*t)%1
    let at=d.mouth.clone().add(V((j%2?1:-1)*(.684+1.341*k)+Math.sin(4*j+k)*k,.681+.416*k+Math.cos(j*2.7)*k,.081+3.377*k))
    fx.mist(at,.274+1.57*k,.129*Math.sin(PI*k)*(.63+.45*Math.sin(t*1.72)),.41*j+t*.07,[.183,.219,.24])
   }
   fx.scene(t,1,0,this.q===0)
   return
  }
  d.explode=0;k.explode=0
  if(act==='siege'||act==='emerge'){
   const climb=act==='emerge'
   let rise=climb?ease(.25,5.17,a):0,wrap=climb?ease(2.07,5.96,a):0
   d.flight=climb?rise:0;d.scale=.973
   d.root.set(Math.sin(t*.695)*.279,8.173+.234*Math.sin(t*1.482)+rise*5.264,-13.6+rise*8.597)
   d.q.copy(rot(-rise*.262,rise*.116,.028*Math.sin(.82*t)))
   d.yaw=.136*Math.sin(t*.711)+.043*this.px+(climb?-.579:.518)
   d.pitch=.264+.157*Math.sin(t*.686)-rise*.431
   d.jaw=climb?.168+.607*Math.sin(PI*ease(.137,3.78,a)):.117+.121*(1+Math.sin(t*1.141))
   for(let side of [0,1]){
    let w=this.abbey
    let flying=w.panes.filter(n=>n.side===side&&n.state===SEEK).length
    d.open[side]=climb?1:.148+.852*clamp(w.recovered[side]/40+flying/40*.796+(w.fallen[side]?.107:0))
   }
   d.soul=.257*ease(38,80,this.recovered)
   d.bond=this.abbey.panes;d.draw(t,false);this.abbey.draw(d)
   if(climb){
    k.p.copy(this.jumpOrigin).lerp(d.saddle,wrap);k.p.y+=Math.sin(wrap*PI)*6.86
    k.q.copy(rot(0,PI*(1-wrap),.412*Math.sin(PI*wrap))).premultiply(d.q)
    k.ride=wrap;k.speed=0;k.idle=wrap;k.scale=mix(.852,.685,wrap)
    if(wrap>.01&&wrap<.92){
     let q=k.p.clone().add(V(0,1.74,0))
     fx.line(q,d.saddle,.046,cyan,.856);fx.glow(q,1.84,cyan,.65)
    }
   }else{
    k.scale=.852
    k.q.copy(rot(0,PI,0));k.ride=0
   }
   if(!this.echo)k.draw(t,climb?d.head:this.aimPoint)
   if(this.echo)view.lamp('A',V(2.94,15,-.43),9.46,V(.28,.65,.722))
   else view.lamp('A',k.center.clone().add(V(.396,1.46,1.293)),2.166,V(.087,.566,.772))
   view.lamp('B',d.head.clone().add(V(1.52,2.091,2.856)),12.937,V(1.419,.587,.276))
   view.lamp('C',this.blastLight>.69?this.blastAt:V(-11.433,14.91,-4.367),Math.max(this.blastLight,17.95),this.blastLight>.69?V(.07,.87,1.1):V(.17,.448,.76))
   if(!climb&&!this.echo&&this.hover){
    fx.line(k.p,k.p.clone().add(V(0,-2.61,0)),.39,cyan,1.04)
    fx.glow(k.p,.62,cyan,1.15)
   }
   for(let n of this.abbey.panes)if(n.state===SEEK){
    let k=clamp((n.age-n.delay)/n.duration)
    if(k>0&&k<1){
     let at=V().subVectors(n.p,n.start).normalize()
     fx.line(n.p,n.p.clone().addScaledVector(at,-1.373),.093,cyan,.77)
     fx.glow(n.p,1.164,cyan,.22)
    }
   }
  }else if(this.pact){
   paintPact(this)
  }else{
   let end=act==='endflight'
   d.scale=end?mix(.481,.622,ease(0,2.1,a)):.481;d.flight=1;d.soul=.26;d.open=[1,1]
   d.root.set(this.px,this.py+.271*Math.sin(t*3.327),0)
   d.q.copy(rot(.012+this.vy*.019,PI-this.vx*.0184,this.vx*.0226+.026*Math.sin(t*.893)))
   d.pitch=-.081+.067*Math.sin(t);d.yaw=.06*Math.sin(t*.733)
   d.jaw=this.t-this.lastFire<.27?.741:.149
   d.draw(t,!this.volley)
   showGlass(this)
   k.p.copy(d.saddle);k.q.copy(d.q);k.ride=1;k.speed=0;k.scale=d.scale*.73;k.idle=1
   k.draw(t,d.head)
   if(!end)for(let g of this.gates){
    let z=g.worldOffset.z
    if(z<-144||z>19.11)continue
    g.draw()
    if(g.boss)showShroud(this,g)
   }
   view.lamp('A',k.center.clone().add(V(1,3,2)),8.97,V(.15,.55,.69))
   view.lamp('B',d.mouth,3.99,V(.96,.241,.077))
   view.lamp('C',this.blastAt,this.blastLight,V(1.67,.411,.077))
  }
  for(let p of d.eyes)fx.glow(p,.791,red,.438)
  if(this.shield>0&&!this.volley){
   let at=this.agent,r=this.flying?5.139:2.147
   fx.ring(at,r,cyan,.611*clamp(this.shield));fx.glow(at,r*1.76,cyan,.18*clamp(this.shield))
   for(let j=0;j<18;j++){
    const a=TAU*j/18+.611*t,co=Math.cos(a),si=Math.sin(a)
    const p=V(co*r*.73,r*.56*si,.417*Math.cos(a*4)).add(at)
    const tip=p.clone().add(V(co*.07*r,si*.08*r,-.143))
    fx.line(p,tip,.027,white,.7*clamp(this.shield))
   }
  }
  if(this.t-this.lastFire<.133)fx.glow(this.flying?d.mouth:k.muzzle,.626,cyan,1)
  for(let drone of this.fliers){
   let p=drone.p
   this.bank.draw('harrier',p,rot(.21,.117*Math.sin(t),.27*Math.cos(4.899*t+drone.id)),this.flying?1.391:.859,[drone.flash,0,0,0])
   fx.glow(p.clone().add(V(0,0,1.164)),.956,red,.761)
  }
  for(let attack of this.danger)if(!attack.resolved&&!this.ended){
   let u=attack.age/attack.life,target=attack.goal,src=attack.source
   let size=this.flying?2.651:1.291
   fx.line(src,target,.024+.047*u,red,.459+u*.571)
   fx.glow(src,1.47+u,fire,.417+u*1.13)
   fx.ring(target,size*(1.477-u*.721),red,.624+.13*Math.sin(t*23))
   fx.glow(target,size,red,.46*u)
  }
  fx.scene(t,this.flying?2:0,this.rideTime*this.speed,this.q===0)
 }


 chooseModel(sub){
  let i=this.inspect
  Object.assign(i,{subject:sub,dist:1,explode:0,explodeTarget:0,time:0,yaw:[.939,-.523,.321,.171,-.933][sub],pitch:[.133,.148,.176,.115,.013][sub],active:true})
  if(sub===4){
   this.statuary=makeShroud(this.bank,()=>{},false)
   this.statuary.worldOffset.set(0,0,0)
   this.statuary.seals[0].shielded=this.statuary.seals[1].shielded=false
   this.statuary.engaged=true
  }
  if(sub===3){
   this.study=makeAbbey(this.bank);this.study.frame=-1;this.study.n=0;this.study.row=0
   i.active=false
  }
  this.camera(0)
 }
 // Scrubbing the anatomy of ruin re-simulates from a known seed. No frame sequence is stored.
 scrubStudy(value){
  const step=Math.round(380*value)
  if(step<this.study.frame){this.study=makeAbbey(this.bank);this.study.frame=-1}
  let w=this.study
  if(step===w.frame)return
  for(let n=w.frame+1;n<=step;n++){
   if(n===6||n===34||n===104||n===138){
    let target=w.locks[[6,34,104,138].indexOf(n)]
    w.hit(target,7,target.p.clone(),1.42,.45)
   }
   if(n===93||n===203)w.recall(false)
   w.step(1/48,false)
  }
  w.frame=step
 }
 lab(){
  let d=this.dragon,k=this.keeper,i=this.inspect,t=i.time,view=this.view,fx=this.fx,e=i.explode
  d.bond=null
  if(i.subject===4){
   const w=this.statuary
   w.battle=t*.23
   w.jaw=.479+.321*Math.sin(t*.691);w.pose(t*.676+.79,1,1/90)
   let r=w.rig
   w.draw()
   showShroud(this,w)
   view.lamp('A',V(-4,15,12),11.42,V(.091,.33,.447))
   view.lamp('B',r.mouth,.381,V(1.931,.156,.131))
   view.lamp('C',V(2.71,13.4,6.81),12.287,V(1.33,.146,.069))
   return
  }
  if(i.subject===1){
   k.p.set(0,0,0);k.q.copy(rot(0,.141,0));k.idle=1;k.explode=e;k.scale=1;k.ride=0
   k.draw(t,V(.949,1.917,12))
   view.lamp('A',V(-.82,4.26,.236),2.54,V(.173,.491,.612))
   view.lamp('B',V(.871,3.13,1.044),1,V(1.,.418,.192))
   view.lamp('C',V(.673,3.58,-.446),5.86,V(.11,.511,.612))
   for(let j=0;j<38;j++){let p=V(Math.sin(j*2.888)*1.614,3.491+Math.sin(7.11*j)*1.548,-1.34+.332*Math.cos(1.81*j));fx.glow(p,.21*Math.abs(Math.sin(.73*j)),j%5?[.173,.362,.49]:[.954,.384,.172],.394)}
   return
  }
  d.root.set(0,0,0);d.q.identity();d.flight=0;d.scale=1;d.pitch=.206;d.jaw=.071+.046*(1+Math.sin(t*1.345));d.yaw=.076
  d.open=[.984,.984];d.soul=0;d.explode=e
  if(i.subject===3){
   this.scrubStudy(i.explodeTarget)
   const w=this.study
   d.root.set(0,8.161,-13.6);d.explode=0
   for(let j of [0,1])d.open[j]=.183+.817*ease([84,191][j],[132,246][j],w.frame)
   d.bond=w.panes;d.draw(w.elapsed,false);w.draw(d);this.city.draw(0,0,this.q===0)
   view.lamp('A',V(-4,12,1),10.263,V(.119,.437,.627))
   view.lamp('B',V(-9,6,-6),7.51,V(1.631,.114,.046))
   view.lamp('C',V(8,8,-4),8.83,V(.14,.571,.772))
   let shard=w.panes[6],p=shard.state===HOME?d.sockets[shard.side][shard.pane].p:shard.p
   this.tracked=p.clone();fx.put(p, V(),1.31,5,cyan,.617,0)
   return
  }
  d.draw(t,true)
  view.lamp('A',V(6,5,-1),16.33,V(.119,.427,.58))
  view.lamp('B',d.mouth,.534,V(.97,.371,.12))
  view.lamp('C',V(-2.31,7.4,1),17.68,V(.652,.811,1.02))
  for(let a of d.eyes)fx.glow(a,.48,[2.78,.842,.091],.172)
 }
 // Demonstration input is expressed as actions, never edits to health, structural state or score.
 direct(){
  let i=this.input,f=this.phase==='flight',t=this.stage,aimAt=null
  i.fire=false;i.turn=i.lift=0
  if(this.phase==='siege'){
   const action=(id,at,points)=>{
    if(this.cine.fired===id&&t>=at&&this.wire.cd===0){
     this.wire.direct(points);this.cine.fired++
    }
   }
   action(0,4.964,[V(-6.19,3.95,-9.41),V(-12.42,2.79,-9.54)])
   action(1,9.258,[V(6.2,2.94,-9),V(12.4,4.22,-9)])
   if(this.allRecovered){
    action(2,13.43,[V(-3.4,5.3,-8),V(3.32,4.15,-8)])
    action(3,14.547,[V(-3.4,4.15,-8),V(3.31,5.3,-8)])
   }
   if(t>15.37)aimAt=this.targets[0]
   if(t>5.53&&t<6.852)i.turn=.813
   if(t>8.336&&t<9.09)i.turn=-.736
   if(t>12.542&&t<13.331)i.turn=.667
  }else if(f){
   i.turn=.427*Math.cos(t*1.083);i.lift=.375*Math.sin(t*.936)
   let gate=this.currentGate
   if(gate&&!gate.boss&&gate.worldOffset.z>-(gate.which?24.75:18.1)&&!gate.slash&&this.wire.cd===0){
    gate.slash=true
    const off=gate.worldOffset
    this.wire.direct((gate.which?[V(-10.131,8.76,1.13),V(1.481,4.944,1.13),V(9.34,2.339,1.13)]:[V(-7.363,2.461,1.18),V(5.891,8.213,1.18)]).map(p=>p.add(off)))
   }
   if(gate&&(gate.boss?gate.worldOffset.z>-43:gate.slash))aimAt=this.targets[0]
   if(!aimAt)aimAt=this.fliers[0]
  }
  if(aimAt&&aimAt.state!==FALL){
   let a=this.project(this.positionOf(aimAt))
   i.x=a.x;i.y=a.y;i.fire=true
  }
  if(this.pulseCD<=0){
   if(this.canStrike&&this.hunt.battle>this.hunt.openTime+1.794)i.pulse=true
   else if(!this.canStrike&&this.danger.some(d=>d.life-d.age<.278&&!d.resolved))i.pulse=true
   else if(!f&&this.abbey.panes.filter(n=>n.state===FALL&&n.age>.697).length>=24)i.pulse=true
  }
  if(this.pulseCD>.1&&this.danger.some(d=>d.life-d.age<.219&&!d.resolved)&&Math.abs(this.vx)<3.6&&this.shield<=0)i.dash=true
 }
 render(){
  this.view.post.reversal.value=0
  if(this.realm?.back&&backFrame(this))return
  this.camera(0)
  this.bank.begin();this.fx.begin()
  this.paintActors()
  this.fx.draw()
  this.fx.close();this.bank.close()
  if(this.reduced)this.view.post.warp.value=0
  this.view.post.sever.value=this.wire.drawing?.93:Math.pow(this.wire.fade/.581,2)*.53
  if(this.realm?.take)photograph(this.realm)
  this.view.draw(this.t)
 }
 info(){
  return {mode:this.mode,phase:this.phase,t:+this.t.toFixed(2),stage:+this.stage.toFixed(2),elapsed:+this.elapsed.toFixed(3),
   hp:this.hp,anchors:this.locksLeft,recovered:this.recovered,panes:this.abbey.panes.reduce((c,n)=>(c[n.state]++,c),[0,0,0,0,0]),
   city:(this.district?.broken||0)+this.cityRuin,districtSize:this.district?.nodes.length,fractured:this.abbey.broken,joints:this.abbey.joints,bodies:this.abbey.nodes.length,gates:this.cleared,passed:this.exits,parries:this.parries,
   gateHP:this.gates.map(g=>g.seals.map(n=>Math.max(0,+n.hp.toFixed(1)))),
   cuts:this.wire.strokes,splits:this.wire.parts.pairs,caps:this.wire.parts.caps,shots:this.shots,hits:this.hits,loss:this.taken,points:this.points,rank:this.rank,result:this.result,pact:this.pact?.parts.filter(n=>n.donate).length||0,
   tris:this.bank.tris,calls:this.view.r.info.render.calls,models:this.bank.pieces,notice:this.notice,ready:this.sfx.ready,audioError:this.sfx.error}
 }
}

