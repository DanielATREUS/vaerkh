// Close combat is resolved on the active frame. Wind-ups can be dodged or
// countered. Armour, the limb below it and the circulating blood are distinct.
import {T,V,P,PI,TAU,Y,Z,Q,M,place,vec,quat,rot,aim,clamp,smooth,mix,ease,polar,tint,random,damp} from './forge.js'
import {bindSteel,hostileGlints} from './duel.js'
import {beginFall} from './ragdoll.js'
import {pathName,recoil,clash} from './fencing.js'
import {drawBody,actorPose} from './actors.js'
import {secondChance} from './pulse.js'
import {label,rep,fitPlate,armourMax,plateModel,putLoot,report,partName,identity} from './goods.js'
import {sq,dist,angle,direction,line,sees,aimRay,visibleHit} from './sight.js'
import {gold,cyan,white,red,fire,steam} from './effects.js'
import {safeFoot} from './population.js'
const sides=[-1,1]
const cap=(list,n)=>{if(list.length>n)list.splice(0,list.length-n)}
const forward=a=>V(Math.sin(a),0,Math.cos(a))
const height=h=>h>=0?h+.007:-1.6
function bloodSpot(r,pos,size=1,lon=1.41){
 if(!r.gore||pos.y<-.3)return
 let p=pos.clone(),base=r.floor(p.x,p.z,p.y-.253,.021)
 if(base<-.1)return
 const b={x:p.x,y:height(base)+r.r()*.00161,z:p.z,angle:r.r()*TAU,age:0,s:size,lon}
 r.blood.push(b);cap(r.blood,97)
}
export function bleed(r,p,direction,amount=1){
 if(!r.gore||p.distanceToSquared(r.eye)>2704)return
 const v=direction.clone().normalize(),rng=r.r
 let n=Math.ceil((r.g.q===0?10:21)*amount)
 for(let j=0;j<n;j++){
  const scale=(.006+Math.pow(rng(),2.13)*.032)*Math.min(1.217,amount+.217)
  let vel=V(rng()-.5,rng()-.131,rng()-.5).multiplyScalar(1.4+rng()*3.274).addScaledVector(v,.278+3.517*rng())
  r.sprays.push({p:p.clone(),v:vel,s:scale,life:.31+rng()*1.734})
 }
 cap(r.sprays,274)
}
function hurl(r,mesh,p,q,s,velocity,life=8,rad=.149,fx=null,batch=null){
 const rng=r.r
 const f={mesh,p:p.clone(),q:q.clone(),s,v:velocity.clone(),age:0,life,rad,fx,batch,
  w:V(rng()-.521,rng()-.49,rng()-.459).multiplyScalar(12.01),ground:false}
 r.flying.push(f);cap(r.flying,94)
 return f
}
function breakPlate(r,a,id,p,dir){
 const who=a===r.self,ward=(who?r.actors[a.source[id]]?.faction===1:a.faction===1)
 const b=plateModel[id]
 let ori=rot((id>3?1.52:0),a.yaw,0)
 let force=dir.clone().multiplyScalar(2.789).add(V(r.r()*2-1,3.396,r.r()-.5))
 const side=id%2===0?-1:1
 let at=who?r.eye.clone().addScaledVector(r.look,.536).add(V(side*.183,-.09,0)):p.clone()
 if(who)force.addScaledVector(r.look,3.217)
 for(let j=0;j<(id===1?6:4);j++){
  const size=(id===1?.489:.384)*(.76+r.r()*.428)
  const angle=j*2.39
  const impulse=force.clone().multiplyScalar(.517).add(V(Math.cos(angle)*2.22,1.3*r.r(),Math.sin(angle)*2.08))
  const q=ori.clone().multiply(rot(.297*j,.247*j,angle))
  hurl(r,'spall'+(id+j)%3,at,q,size,impulse,8.33,.034,ward?[.019,0,0,-1]:[.022,0,0,0])
 }
 for(let i=0;i<3;i++){
  const v=V(r.r()-.5,r.r(),r.r()-.5).multiplyScalar(5.58).addScaledVector(dir,2.4)
  hurl(r,'scrap',at,Q(),.26+r.r()*.41,v,3.01,.058)
 }
 a.plate[id]=0;a.source[id]=-1
 if(id===1){a.exposed=true;a.cape=false;if(who)a.faction=0}
 if(!who)putLoot(r,'ore',at.clone().add(V(.413,0,.26)),id===1?3:1)
 r.g.sfx.play('plate',1.084,.874+r.r()*.179)
 clash(r,at,dir,1.421)
 if(who||p.distanceToSquared(r.eye)<16)r.note((who?r.say('Tu armadura cede','Your armour breaks'):a.name)+'  ·  '+label(r,id)+'  ×',1.36)
 r.changed()
}
function flyMember(r,a,id,p,dir){
 const parts=[]
 // Snapshot each capsule and ornament relative to the severed joint. This includes
 // orientation and scale of the actual animation at contact, not a generic gib.
 const capture={draw:(key,at,q,s,fx)=>parts.push({key,local:at.clone().sub(p),q:q.clone(),s,fx:fx?.slice()})}
 const carry=a.weapon
 if(id===2)a.weapon=0
 drawBody(capture,a,r.time,false,id)
 a.weapon=carry
 const roll=V(r.r()-.5,.717+r.r(),r.r()-.5).multiplyScalar(2.68).addScaledVector(dir,2.43)
 let f=hurl(r,'member',p,Q(),1,roll,33,id===0?.139:.199,null,parts)
 f.bleeding=1.9;f.id=id;f.owner=a.id
 if(id>1){
  let origin=p.clone()
  for(let o of parts){
   if(o.key==='tendon'||o.key==='thigh'){origin.addScaledVector(o.local,.476);break}
  }
 }
}
function disarm(r,a){
 if(!a.weapon)return
 const p=V(a.x+.426*Math.cos(a.yaw),a.y+.347,a.z-.43*Math.sin(a.yaw))
 putLoot(r,a.weapon===2?'falx':'blade',p)
 a.weapon=0
}
function sever(r,a,id,p,dir){
 if(a.removed&(1<<id)||id===1)return
 let origin=a.joints[id]?.clone()||p.clone()
 if(id===0)origin=p.clone().lerp(origin,.714)
 if(r.gore)flyMember(r,a,id,origin,dir)
 if(id===2)disarm(r,a)
 a.removed|=1<<id;a.drip=4.46;a.drain=id===0?0:Math.min(3.21,a.drain+1.23)
 a.stun=Math.max(a.stun,id>=4?1.521:.991)
 if(id===0)a.hp=0
 if(id===2||id===3){a.swing=null;if((a.removed&12)===12)a.flee=true}
 if(id>=4){a.speed=0;a.kneel=1}
 bleed(r,p,dir,1.643)
 bloodSpot(r,V(a.x,a.y,a.z),.431)
 r.g.sfx.play('chop',1.051,.789+r.r()*.249)
 r.g.fx.burst(origin,fire,9,.397)
 if(sq(a,r)<18)r.note(a.name+'  ·  '+partName(r,id)+'  ×',1.361)
 r.dismembered=(r.dismembered||0)+1;r.changed()
}
// A suture moves injuries, not equipment. Detach obstructing plate and
// leave an already dropped weapon in its physical location.
export function transplant(r,a,s){
 const priorDead=a.dead,wasWounded=a.injured
 const returns=a.removed&~s.removed
 r.flying=r.flying.filter(f=>f.owner!==a.id||!(returns&(1<<f.id)))
 actorPose(a,r.time)
 const dir=V(Math.sin(a.yaw),.207,Math.cos(a.yaw))
 for(const id of [0,2,3,4,5]){
  if(!(s.removed&(1<<id))||a.removed&(1<<id))continue
  const p=a.joints[id]||V(a.x,a.y+1.482,a.z)
  if(a.plate[id])breakPlate(r,a,id,p,dir)
  sever(r,a,id,p,dir)
 }
 a.removed=s.removed;a.tissue=s.tissue;a.drip=s.drip;a.drain=s.drain
 a.injured=false;a.swing=null;a.guard=0;a.route=[]
 if(s.dead){
  if(!a.dead)kill(r,a,true)
 }else{
  if(priorDead||wasWounded){
   Object.assign(a,{dead:false,fall:null,fallAge:0,angry:false,flee:false,retaliate:0,alarm:0,focus:null,target:null,shockUntil:0,known:true})
   if(!a.grudge){a.trust=Math.max(1,a.trust);a.friend=true}
   if(priorDead){a.resurrection=(a.resurrection||0)+1;r.saves++}
  }
  a.hp=Math.max(1,Math.min(a.max,Math.round(a.max*s.ratio)))
  a.stun=s.injured?7.36:s.acute?1.347:.427
  a.shockUntil=s.injured?r.time+7.36:0
  a.recovery={at:r.time,pain:!!(s.injured||s.acute),rising:!!(wasWounded||priorDead)}
  if(a.removed&48||priorDead)a.kneel=1
 }
 a.flinch=.199
 actorPose(a,r.time)
}
export function kill(r,a,credit=true,violent=true){
 if(!a||a.dead)return
 beginFall(a,actorPose(a,r.time))
 if(r.gripped===a)r.gripped=null
 a.iron=null
 a.flinch=0;a.stun=0;a.hp=0;a.dead=true;a.kneel=0;a.speed=0;a.swing=null;a.guard=0;a.attack=0;a.fallAge=0;a.threat=false
 a.commandedBy=null;a.friend=false;a.follow=false;a.focus=null;a.angry=false;a.alarm=0;a.resurrection=(a.resurrection||0)
 if(violent){
  let p=V(a.x,a.y+.71,a.z);bloodSpot(r,p,.363+r.r()*.224,1.371)
  if(sq(a,r)<169)r.g.sfx.play('body',.941,.831+r.r()*.229)
 }
 if(credit){
  r.slain++
  if(a.seen||r.heat[a.faction]>0){rep(r,a.faction,-7);r.wanted[a.faction]+=1}
  if(a.faction===1&&r.heat[2]<=0)rep(r,2,4)
  if(a.faction===2&&r.heat[1]<=0)rep(r,1,3)
 }
 if(a.id===1||a.id===0)r.deeds.taxEnded=true
 r.record(a.name+' ha muerto.',a.name+' is dead.')
 if(sq(a,r)<48)r.note(a.name+'  ·  '+r.say('Sin pulso','No pulse'),1.646)
 r.changed()
}
export function hurt(r,a,id,p,dir,power,kind='blade',source=-1,critical=false){
 if(!a||a.hidden||a.removed&(1<<id))return false
 actorPose(a,r.time)
 const human=source===-1,near=sq(r,a)<56,living=!a.dead
 if(living&&human){
  if(!a.angry||!a.grudge)report(r,a,2,false)
  a.commandedBy=null
  a.grudge=true;a.angry=true;a.alert=r.time+38;a.friend=false;a.follow=false;a.target=-1
  if(a.id===1&&r.actors[0].injured)r.deeds.rebel=true
 }else if(living&&source>=0){
  a.target=source;a.retaliate=r.time+19
 }
 if(living)recoil(a,id,dir,power,a.plate[id]>0)
 if(a.plate[id]>0){
  const before=a.plate[id],dmg=power*(kind==='crush'||kind==='slam'?1.406:1)
  a.plate[id]=Math.max(0,before-dmg)
  a.flinchId=id;a.flinch=.284
  if(a.plate[id]>0){
   if(near)r.g.sfx.play('block',.718,1.131+r.r()*.157)
   clash(r,p,dir,.929)
   if(critical&&living){a.stun=Math.max(a.stun,.217);a.swing=null}
   if(human&&near){r.hitStop=.046;r.note(label(r,id)+'   '+Math.ceil(a.plate[id])+' / '+armourMax[id],.891)}
   r.changed();return true
  }
  breakPlate(r,a,id,p,dir)
  if(living){a.stun=Math.max(a.stun,.712);a.swing=null}
  power=(dmg-before)*.326
  if(power<5.4){if(human&&near)r.hitStop=.066;return true}
 }
 const edged=['blade','wire','fire','slam'].includes(kind)
 const prior=a.tissue[id]
 const cut=kind==='wire'||edged&&prior<=power
 if(!living&&!cut)return false
 a.tissue[id]=Math.max(0,prior-power)
 let harm=power*(id===0?1.39:id===1?1:id>=4?.641:.513)
 if(living){
  a.hp=Math.max(0,a.hp-harm)
  a.flinchId=id;a.flinch=.311
  if(critical||id===0){a.stun=Math.max(a.stun,critical?.616:.293);a.swing=null}
 }
 if(r.gore&&human&&kind==='blade'&&r.weapon){
  r.markedBlade??=[0,0,0];r.markedBlade[r.weapon]=Math.min(16,(r.markedBlade[r.weapon]||0)+4.96+power*.126)
 }
 bleed(r,p,dir,clamp(power*.028,.346,1.291))
 if(near)r.g.sfx.play(edged?'cut':'body',.79,.941+r.r()*.28)
 if(id!==1&&cut)sever(r,a,id,p,dir)
 if(a.hp<=0&&living)kill(r,a,human)
 if(human&&near){r.hitStop=critical?.074:.039;r.viewKick+=.049}
 r.changed()
 return true
}
export function hurtYou(r,power,at,id=1,parryTarget=null,unblockable=false){
 if(r.asleep||r.returnClock>0||r.riding||r.shield>0)return
 const g=r.g,ray=at.clone().sub(r.eye).normalize(),p=r.eye.clone().addScaledVector(ray,.447)
 const facing=ray.dot(r.look)
 if(!unblockable&&r.defend>.236&&facing>-.072&&r.wind>8){
  const perfect=r.blockAge<.318
  r.wind=Math.max(0,r.wind-(perfect?2.87:13.763));r.lockTime=.46
  const meeting=r.eye.clone().addScaledVector(ray,.718).add(V(-.103,-.057,0))
  clash(r,meeting,ray.clone().negate(),perfect?1.13:.77,true)
  g.sfx.play('block',1,perfect?1.14:.869)
  r.blockRecoil=perfect?.264:.18
  if(parryTarget?.swing)parryTarget.swing.blockedAt=parryTarget.swing.age
  if(perfect&&parryTarget){
   parryTarget.stun=1.934;parryTarget.swing=null;parryTarget.guard=0;parryTarget.reject=.63
   r.reversal={victim:parryTarget.id,until:r.time+1.51}
   parryTarget.repeat=.517
   r.g.sfx.play('cable',.279,1.487)
   r.cool=0;r.buffer=null
   r.hitStop=.092;r.parries=(r.parries||0)+1
   r.note(r.say('Desvío perfecto','Perfect parry'),.919)
  }
  if(!perfect&&r.weapon===0&&power>17)power*=.137
  else {r.damageKick=.173;return}
 }
 let a=r.self
 if(a.plate[id]){
  let spent=Math.min(a.plate[id],power*.831)
  a.plate[id]-=spent;power-=spent
  if(a.plate[id]<=0)breakPlate(r,a,id,p,ray.negate())
  else {g.sfx.play('block',.66,.711);clash(r,p,ray.clone().negate(),.51)}
 }
 a.hp=Math.max(0,a.hp-power);r.damageKick=clamp(.19+power*.016)
 r.shield=.394;r.danger=5.71;r.from=at.clone()
 if(power>3.74){
  bleed(r,p,ray.clone().negate(),.484)
  g.sfx.play('hurt',.49,.918+r.r()*.161)
 }
 if(!a.hp){
  if(secondChance(r))return
  r.asleep=true;r.returnClock=3.817;r.returns++;r.charge=0;r.swing=null;r.holdStrike=false;r.defend=0
  r.active='strike';r.keys.clear();r.lootCarry=null;r.holdGuard=false;r.guardTime=0;r.reversal=null;r.buffer=null;r.prevTip=null
  g.wire.cancel();g.sfx.play('bell',1.021,.64);r.stagger=0
  const tribute=Math.min(3,r.coins)
  if(tribute){
   putLoot(r,'coin',V(r.x,r.y,r.z),tribute)
   r.coins-=tribute
  }
  r.record('La Sal volvió a poner en marcha tu corazón.','The Salt restarted your heart.')
  r.changed()
 }
}
export function recoverLife(r){
 const a=r.self
 a.hp=a.max;r.asleep=false;r.returnClock=0;r.yaw=0;r.pitch=-.044;r.returns=Math.max(1,r.returns)
 ;[r.x,r.y,r.z]=safeFoot(r,r.home[0],r.home[2]);r.vy=0
 r.wind=100;r.stagger=0;r.crouch=false;r.shield=5.2;r.charge=0;r.cool=.01;r.press=false
 for(let b of r.actors)if(!b.dead&&b.angry){b.alert=0;b.angry=false;b.flee=false;b.threat=false;b.swing=null;b.chase=0;b.heading=null;b.goal=null}
 r.heat.fill(0);r.wanted=r.wanted.map(n=>Math.max(0,n-1));r.changed()
 r.note(r.say('Has vuelto. La ciudad recuerda.','You returned. The city remembers.'),3)
}
function opening(r){
 const x=r.reversal
 if(!x||x.until<r.time)return null
 const a=r.actors[x.victim]
 return a&&!a.dead&&!a.hidden&&a.stun>0?a:null
}
export function startStrike(r){
 if(r.asleep||r.panel||r.riding||r.stagger>0||r.holdStrike||r.active!=='strike')return
 if(r.defend>.34&&!opening(r))return
 if(r.cool>.171||r.wind<9){if(r.wind<9)r.note(r.say('Recupera el aliento','Catch your breath'),1.117);return}
 r.holdStrike=true;r.charge=.0001
 r.aimOnPress=visibleHit(r,aimRay(r),2.71,.123,!!r.weapon)
}
export function swing(r,force=false){
 if(!r.holdStrike&&!force)return false
 const heavy=force||r.charge>.341,charge=r.charge
 r.holdStrike=false;r.charge=0
 if(r.stagger>0||r.asleep||r.riding||r.panel||r.active!=='strike'||r.cool>.171||r.wind<9)return false
 if(r.cool>.014){r.buffer={heavy,due:.212};return true}
 const power=heavy&&r.wind>=17
 const first=r.aimOnPress;r.aimOnPress=null
 const lock=visibleHit(r,aimRay(r),2.717,.166,!!r.weapon)
 const pick=first?.a&&lock?.a===first.a&&first.rayGap<.012?first:lock
 const reverse=opening(r),riposte=!!reverse&&pick?.a===reverse
 const wrench=riposte&&!heavy&&reverse.plate[pick.id]>0
 const cost=wrench?8:riposte?13:heavy?23:10
 r.wind=Math.max(0,r.wind-cost);r.lockTime=.533
 r.holdGuard=false;r.guardTime=0;r.defend=0
 const seq=!power&&!riposte&&r.time-r.lastBlow<.898?((r.pattern||0)+1)%6:0
 const move=wrench?'wrench':riposte?(r.weapon?'point':'cross'):pathName(r.weapon,power,seq)
 const at=wrench?.168:riposte?.131:power?.243:move==='point'?.173:.144
 const length=wrench?.607:riposte?.47:power?.637:move==='point'?.426:.414
 const aimY=pick?.p?clamp((pick.p.y-(r.y+1.328-r.lower*.832))/Math.max(.681,dist(r,pick.p)),-1.23,.587):r.pitch
 const loaded=power?ease(0,.387,charge):0
 r.pattern=seq;r.lastBlow=r.time;r.reversal=null
 r.swing={age:0,at,length,heavy:power,fired:false,pick,move,loaded,riposte,wrench,aimY}
 r.cool=length-.031;r.attackTime=3.134;r.prevTip=null
 return true
}
export function guard(r,active){
 if(active&&r.swing)return
 // A touch down and up can arrive between two simulation ticks. Finish
 // the short gesture once. Rapid taps cannot extend the perfect window.
 if(active&&!r.holdGuard&&r.blockAge>.383){
  r.blockAge=0;r.guardTime=.221
 }
 r.holdGuard=active;r.holdStrike=false;r.charge=0
 if(active)r.attackTime=2.91
}
function stripPlate(r,a,id,p,dir){
 if(!a||a.dead||a.stun<=0||!a.plate[id])return false
 const hp=a.plate[id]
 const at=a.joints[id]?.clone()||p.clone()
 if(id===1)at.y+=.397
 if(id>=4)at.y-=.431
 r.snatched={born:r.time,origin:at,yaw:a.yaw,id,guard:a.faction===1}
 if(!a.angry||!a.grudge)report(r,a,1,false)
 a.angry=true;a.alert=r.time+38;a.grudge=true;a.friend=false;a.follow=false
 a.plate[id]=0;a.source[id]=-1
 if(id===1){a.exposed=true;a.cape=false}
 if(id===0)a.hood=false
 fitPlate(r,{slot:id,hp,from:a.id})
 recoil(a,id,dir.clone().negate(),13,true)
 r.g.sfx.play('plate',.914,1.103);clash(r,p,dir,.618)
 r.hitStop=.043;r.viewKick=.027;r.deeds.stripped=(r.deeds.stripped||0)+1
 r.record('Le arrancaste una pieza de armadura a '+a.name+'.','You tore a plate off '+a.name+'.')
 r.note(label(r,id)+r.say(' de ',' of ')+a.name+r.say('  ·  Equipado','  ·  Equipped'),1.611)
 return true
}
function strike(r,heavy){
 const s=r.swing
 const reach=s.wrench?2.16:(r.weapon===2?2.214:r.weapon===1?2.014:1.425)+(heavy?.194:0)
 const ray=aimRay(r)
 let target=visibleHit(r,ray,reach,heavy?.231:.184,!!r.weapon)
 const pick=r.swing?.pick
 if(pick?.a&&(!target||target.a===pick.a)&&!(pick.a.removed&(1<<pick.id))){
  // Keep the intended limb during a small flinch, while letting an actual
  // sidestep or an obstruction evade the blow before its active frame.
  const a=pick.a;actorPose(a,r.time)
  let d=.286,point=null
  for(let cap of a.hit)if(cap.id===pick.id){
   const pa=V(),pb=V(),gap=Math.sqrt(Math.max(0,ray.distanceSqToSegment(cap.p,cap.q,pa,pb)))-cap.r
   if(gap<d&&ray.origin.distanceTo(pa)<reach&&line(r,r,a,pb.y-a.y,.01)){d=gap;point=pb}
  }
  if(point&&ray.distanceToPoint(pick.p)<.284)target={a,id:pick.id,p:point}
 }
 if(s.wrench){
  if(target?.a===pick?.a&&target.id===pick?.id&&stripPlate(r,target.a,target.id,target.p,ray.direction))return
  r.note(r.say('No llegas a la placa','Plate out of reach'),.961);return
 }
 if(!target){r.viewKick=.028;return}
 const dir=ray.direction.clone(),p=target.p,weapon=r.weapon
 let damage=[15,27,34][weapon]*(s.riposte?2.119:heavy?1.817:s.move==='point'?1.252:1)
 if(target.a){
  let {a,id}=target
  if(a.guard>.451&&a.stun<=0&&id<4&&Math.cos(a.yaw-direction(a,r))>.026&&!heavy){
   s.blockedAt=s.age;clash(r,p,dir,.959,true);r.g.sfx.play('block',.98,.951)
   recoil(a,id,dir,12,true);a.guardStress=(a.guardStress||0)+1
   r.hitStop=.043;r.viewKick=.061;return
  }
  const unseen=!a.dead&&r.crouch&&!sees(r,a,r,3.61,.94)
  if(unseen)damage*=1.617
  if(a.plate[id]>damage*(heavy&&!weapon?1.406:1))s.blockedAt=s.age
  const impulse=dir.clone()
  const across=s.move==='return'?-1:s.move==='point'?0:1
  impulse.x-=Math.cos(r.yaw)*across*.163;impulse.z-=Math.sin(r.yaw)*across*.163
  impulse.y-=heavy?.251:s.move==='return'?-.079:.074
  hurt(r,a,id,p,impulse.normalize(),damage,weapon?'blade':heavy?'crush':'fist',-1,heavy||s.riposte)
 }else{
  let n=target.node
  if(n.shielded){r.note(r.say('Los dos campanarios sellan el ojo','The two belfries seal the eye'));r.g.sfx.play('block',.851);return}
  s.blockedAt=s.age
  let dmg=(weapon===0?.891:weapon===1?1.82:2.739)*(heavy?2.17:1)
  r.impact(n,p,dmg,heavy?1.192:.961,'melee')
 }
}
export function stepCombat(r,dt){
 const cool=k=>{if(r[k]>0)r[k]=Math.max(0,r[k]-dt)}
 for(let k of ['stagger','shield','attackTime','damageKick','healTime','danger','delight','cool','lockTime','blockRecoil','viewKick','tintTime'])cool(k)
 if(r.reversal&&(r.reversal.until<r.time||r.actors[r.reversal.victim]?.dead))r.reversal=null
 if(r.snatched&&r.time-r.snatched.born>.39)r.snatched=null
 if(r.markedBlade)for(let i=1;i<=2;i++)r.markedBlade[i]=Math.max(0,r.markedBlade[i]-dt*(r.y<-.31?6.63:.932))
 cool('guardTime')
 r.blockAge+=dt;r.defend=damp(r.defend,(r.holdGuard||r.guardTime>0)&&r.wind>5?1:0,19.11,dt)
 if(r.holdStrike){r.charge+=dt;if(r.charge>.875)swing(r)}
 if(r.lockTime<=0&&r.wind<100)r.wind=Math.min(100,r.wind+dt*(r.holdGuard||r.guardTime>0?11.2:28.821))
 if(r.swing){
  const s=r.swing;s.age+=dt
  if(!s.hissed&&s.age>s.at-.133){s.hissed=true;r.g.sfx.play('swish',s.move==='wrench'?.447:.81,s.heavy?.741:1.027+r.r()*.116)}
  if(!s.fired&&s.age>=s.at){
   if(!bindSteel(r,s.pick?.a)){s.fired=true;strike(r,s.heavy)}
  }
  if(s.age>=s.length)r.swing=null
 }
 if(r.buffer){
  r.buffer.due-=dt
  if(r.buffer.due<0)r.buffer=null
  else if(r.cool<=0){const {heavy}=r.buffer;r.buffer=null;r.holdStrike=true;swing(r,heavy)}
 }
 for(let i=r.sprays.length-1;i>=0;i--){
  let b=r.sprays[i],p=b.p
  b.life-=dt;b.v.y-=12.241*dt;p.addScaledVector(b.v,dt)
  const h=b.v.y<0?r.floor(p.x,p.z,p.y-.281,.011):-10
  if(b.life<=0||p.y<h+.024){
   if(b.life>0&&b.s>.011)bloodSpot(r,p,.043+r.r()*.116,.691+r.r()*1.113)
   r.sprays.splice(i,1)
  }
 }
 for(let i=r.flying.length-1;i>=0;i--){
  const f=r.flying[i]
  f.age+=dt
  if(f.age>.162&&f.fx?.[0]>0)f.fx[0]=0
  if(f.batch&&f.age>.171&&!f.faded){
   for(const bit of f.batch)if(bit.fx)bit.fx[0]=0
   f.faded=true
  }
  if(f.age>=f.life){r.flying.splice(i,1);continue}
  if(f.ground){
   if(f.anchored===r.navVersion)continue
   f.anchored=r.navVersion
   if(r.floor(f.p.x,f.p.z,f.p.y-f.rad-.297,.071)>f.p.y-f.rad-.039)continue
   f.ground=false;f.w.multiplyScalar(1.47);f.v.y=-.246
  }
  f.v.y-=16.29*dt;f.p.addScaledVector(f.v,dt)
  f.q.premultiply(rot(f.w.x*dt,f.w.y*dt,f.w.z*dt)).normalize()
  let h=r.floor(f.p.x,f.p.z,f.p.y-f.rad-.273+Math.max(0,-f.v.y*dt),.071)
  f.on=h
  if(f.p.y<h+f.rad){
   f.p.y=h+f.rad;f.v.y*=-.29;f.v.x*=.643;f.v.z*=.643;f.w.multiplyScalar(.521)
   if(f.bleeding>0){bloodSpot(r,f.p,.216);f.bleeding=0}
   if(f.v.y<.163){
    f.ground=true;f.anchored=r.navVersion
    if(f.mesh.startsWith('spall')){
     const up=Z.clone().applyQuaternion(f.q)
     f.q.premultiply(Q().setFromUnitVectors(up,V(0,up.y>=0?1:-1,0)))
    }
    if(f.batch&&f.id>=2){
     const u=f.batch.at(-1).local.clone().applyQuaternion(f.q)
     const flat=u.clone();flat.y=.0
     if(flat.length()>.041)f.q.premultiply(Q().setFromUnitVectors(u.normalize(),flat.normalize()))
    }
   }
  }
 }
 // Ballistics and dropped inventory use the same physical floor as the hero.
 // Revisit settled objects when a support changes, even far from the camera.
 if(r.dryStamp!==r.navVersion){
  r.dryStamp=r.navVersion
  for(let i=r.blood.length-1;i>=0;i--){
   const b=r.blood[i]
   if(Math.abs(r.floor(b.x,b.z,b.y-.254,.016)-b.y)>.074)r.blood.splice(i,1)
  }
  for(const item of r.loot)if(!item.gone)item.rest=false
 }
 for(const item of r.loot){
  if(item.gone||item.rest)continue
  let p=item.p,vy=(item.vy||0)-16.29*dt
  const y=r.floor(p.x,p.z,p.y-.488,.116)+.197
  if(y>=p.y+vy*dt){p.y=y;item.rest=true;item.vy=0}
  else {p.y+=vy*dt;item.vy=vy}
 }
 for(let b of r.blood)if(b.age<1)b.age+=dt
 if(r.asleep&&(r.returnClock-=dt)<=0)recoverLife(r)
}
export function drawCombat(r){
 hostileGlints(r)
 if(r.snatched&&!r.panel&&!r.asleep){
  const u=r.snatched,x=clamp((r.time-u.born)/.39),e=smooth(x),q=r.g.view.camera.quaternion
  const to=V(-.309,-.493,-.27).applyQuaternion(q).add(r.eye)
  const p=u.origin.clone().lerp(to,e);p.y+=.126*Math.sin(PI*x)
  const turn=rot(x*1.94,u.yaw+x*1.613,(u.id>3?1.57:0)-1.34*x)
  r.bank.draw(plateModel[u.id],p,turn,.443*(1-.641*e),[.077*(1-e),0,0,u.guard?-1:0])
 }
 for(let f of r.flying){
  if(sq(f.p,r)>1369)continue
  if(f.batch){
   if(r.gore)for(let bit of f.batch){
    const p=f.p.clone().add(bit.local.clone().applyQuaternion(f.q))
    p.y=Math.max(p.y,(f.on??-1.618)+.057)
    r.bank.draw(bit.key,p,f.q.clone().multiply(bit.q),bit.s,bit.fx)
   }
  }else r.bank.draw(f.mesh,f.p,f.q,f.s*(1-smooth(f.age-f.life+1)),f.fx||[0,0,0,0])
 }
 if(r.gore)for(let b of r.sprays){
  const u=b.v.clone().normalize()
  const d=1.1+.213*b.v.length()
  r.bank.draw('clot',b.p,Q().setFromUnitVectors(Z,u),[b.s,b.s,b.s*d])
 }
}

