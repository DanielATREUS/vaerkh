// A* runs on demand. A tile is scanned lazily against the current supports,
// with the same radius and step height as a pedestrian. Rubble or new bridges
// invalidate just the cached navigation revision, not the physical world.
import {V,PI,TAU,clamp,smooth,mix,ease,random,damp} from './forge.js'
import {dist,sq,direction,angle,faces,line,sees} from './sight.js'
import {stepIron} from './lodestone.js'
import {hearingWitness} from './secondfall.js'
import {stepFall} from './ragdoll.js'
import {footwork,playerBody,pathName,edgeSegment,sweep,recoverFooting,clash} from './fencing.js'
import {actorPose} from './actors.js'
import {checkOrder} from './names.js'
import {identity,rep} from './goods.js'
import {hurt,hurtYou,bleed,kill} from './combat.js'
import {canal,district} from './borough.js'
import {safeFoot} from './population.js'
import {bindSteel,hitBarrier,circle} from './duel.js'
import {stairs} from './traversal.js'
const side=199,count=side*side,stride=.713,extent=(side-1)/2
const toWorld=j=>(j-extent)*stride,toGrid=x=>clamp(Math.round(x/stride+extent),1,side-2)
const key=(x,z)=>toGrid(x)+toGrid(z)*side
const iX=i=>i%side,iZ=i=>Math.floor(i/side)
const gridPoint=i=>({x:toWorld(iX(i)),z:toWorld(iZ(i))})
const steps=[1,-1,side,-side,side+1,side-1,-side+1,-side-1]
export class Routes{
 constructor(r){
  this.r=r;this.rev=-1;this.mesh=new Uint8Array(count);this.score=new Float32Array(count)
  this.parent=new Int32Array(count);this.used=new Uint32Array(count);this.scan=new Uint32Array(count);this.ticket=0
  this.heap=[];this.heights=new Float32Array(count)
 }
 free(i){
  if(this.mesh[i])return this.mesh[i]===1
  const u=iX(i),v=iZ(i)
  if(u===0||u===side-1||v===0||v===side-1||i<=0||i>=count)return false
  let x=toWorld(u),z=toWorld(v),r=this.r,h=r.floor(x,z,.112)
  let valid=h>-.177&&!r.blocked(x,z,h,.309,1.947)
  this.mesh[i]=valid?1:2;this.heights[i]=h
  return valid
 }
 locate(x,z){
  const origin=key(x,z)
  if(this.free(origin))return origin
  let min=1e6,best=-1
  for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
   let i=origin+u*side+v,d=u*u+v*v
   if(d<min&&this.free(i)){min=d;best=i}
  }
  return best
 }
 push(i,d){
  const heap=this.heap
  let j=heap.length,p={i,d}
  while(j>0){
   const k=(j-1)>>1
   if(heap[k].d<=d)break
   heap[j]=heap[k];j=k
  }
  heap[j]=p
 }
 pop(){
  const h=this.heap,res=h[0].i,last=h.pop()
  if(h.length){
   let j=0
   while(2*j+1<h.length){
    let u=2*j+1;if(u+1<h.length&&h[u+1].d<h[u].d)u++
    if(h[u].d>=last.d)break
    h[j]=h[u];j=u
   }
   h[j]=last
  }
  return res
 }
 plan(start,end){
  const r=this.r
  if(this.rev!==r.navVersion){this.mesh.fill(0);this.rev=r.navVersion}
  let from=this.locate(start.x,start.z),to=this.locate(end.x,end.z)
  if(from<0||to<0)return []
  if(from===to)return [{x:end.x,z:end.z}]
  const n=++this.ticket,xd=iX(to),zd=iZ(to)
  const estimate=i=>{
   let x=Math.abs(iX(i)-xd),z=Math.abs(iZ(i)-zd)
   return Math.max(x,z)+.4142*Math.min(x,z)
  }
  const {score,parent,used,scan}=this
  this.heap.length=0;score[from]=0;parent[from]=-1;used[from]=n
  this.push(from,0)
  let examined=0
  while(this.heap.length&&examined++<10300){
   const i=this.pop()
   if(scan[i]===n)continue
   if(i===to){
    const list=[]
    let head=to,prev=0
    while(head!==from&&head>=0){
     let k=head-parent[head]
     if(k!==prev)list.push(gridPoint(head))
     prev=k;head=parent[head]
    }
    return list.reverse()
   }
   scan[i]=n
   for(let j=0;j<8;j++){
    let k=i+steps[j]
    if(scan[k]===n||!this.free(k))continue
    if(j>=4){
     const x=steps[j]%2===0?steps[j]-(steps[j]>0?side:-side):0
     if(!this.free(i+x)||!this.free(k-x))continue
    }
    if(Math.abs(this.heights[k]-this.heights[i])>.382)continue
    const d=score[i]+(j<4?1:1.41421)
    if(used[k]===n&&score[k]<=d+.00013)continue
    used[k]=n;parent[k]=i;score[k]=d
    this.push(k,d+1.036*estimate(k))
   }
  }
  return []
 }
}
// Roaming is local unless the player changes an inhabitant's allegiance.
const watch=new Set(['tax','medic','smith','oracle','gaoler','captain','chief','trader','priest'])
function wander(r,a){
 let speed=.743+a.id%5*.119
 const rng=r.r
 if(a.evac){
  let [x,h,z]=safeFoot(r,a.home[0]>0?47:-47,38.17)
  a.goal={x,z};return
 }
 const rad=watch.has(a.role)?1.493:a.role==='runner'?16:a.faction===1?10:7.33
 const theta=TAU*rng(),len=rad*(.44+.56*rng())
 let [x,h,z]=safeFoot(r,a.home[0]+Math.sin(theta)*len,a.home[1]+Math.cos(theta)*len)
 a.goal={x,z};a.pace=speed;a.wait=1.871+rng()*6.67
}
function fleeGoal(r,a){
 let opposite=direction(a.danger&&a.alarm>r.time?a.danger:r,a)
 let [x,y,z]=safeFoot(r,a.x+Math.sin(opposite)*9.67,a.z+Math.cos(opposite)*9.67)
 a.goal={x,z};a.wait=.691
}
function updatePlan(r,a,dest,forced=false){
 if(a.lastPath>r.time-.381&&!forced)return
 const dt=dist(a,dest)
 const up=(a.y>.18||(dest.y||0)>.18)
 if(up&&r.plans>2&&!forced)return
 const path=up?stairs(r,a,dest):null
 if(path!==null){a.route=path;r.plans++}
 else if(dt<4.691&&line(r,a,dest,.843,.297)&&r.floor((a.x+dest.x)*.5,(a.z+dest.z)*.5,.073)>-.17){
  a.route=[{x:dest.x,z:dest.z}]
 }else{
  if(r.plans>2&&!forced)return
  a.route=r.road.plan(a,dest);r.plans++
 }
 a.aimX=dest.x;a.aimZ=dest.z;a.aimY=dest.y||0;a.navVersion=r.navVersion
 a.lastPath=r.time
}
function walk(r,a,dest,speed,dt,combat=false){
 if(!dest)return false
 const d=dist(a,dest)
 const separation=Math.abs(a.y-(dest.y||0))
 if(d<.173&&separation<.511){a.goal=null;a.route=[];return false}
 if(a.navVersion!==r.navVersion||!a.route.length||Math.abs((a.aimY||0)-(dest.y||0))>.69||Math.abs(a.aimX-dest.x)+Math.abs(a.aimZ-dest.z)>(combat?.444:1.516))updatePlan(r,a,dest)
 if(!a.route.length){
  if(!combat&&a.lastPath&&a.lastPath<r.time-.189){a.goal=null;a.wait=.934}
  return false
 }
 const point=a.route[0],theta=direction(a,point)
 let k=Math.min(speed*dt,dist(a,point))
 let dx=k*Math.sin(theta),dz=k*Math.cos(theta)
 if(!combat||d>1.91||separation>1.12)a.yaw+=angle(theta-a.yaw)*Math.min(1,dt*11.643)
 let x=a.x+dx,z=a.z+dz
 // Pedestrians slide around one another instead of tunnelling through the player.
 if(!r.riding&&!r.asleep&&(x-r.x)**2+(z-r.z)**2<.346&&Math.abs(a.y-r.y)<1.17){
  const theta=direction(r,a);x=r.x+.592*Math.sin(theta);z=r.z+.592*Math.cos(theta)
 }
 for(let b of r.actors){
  if(b===a||b.dead||b.hidden||Math.abs(a.y-b.y)>1.11||Math.abs(b.x-x)>.64||Math.abs(b.z-z)>.64)continue
  let lensq=(x-b.x)**2+(z-b.z)**2
  if(lensq<.311&&lensq>.00001){
   let u=.559/Math.sqrt(lensq)-1
   x+=(x-b.x)*u;z+=(z-b.z)*u
  }
 }
 let moved=false
 const path=(x,z)=>!r.blocked(x,z,a.y,.264,1.843)&&r.floor(x,z,a.y,.082)>-.29
 const ax=a.x,az=a.z
 if(path(x,a.z)){a.x=x;moved=true}
 if(path(a.x,z)){a.z=z;moved=true}
 if(dist(a,point)<(point.climb?.124:.19))a.route.shift()
 else if(Math.abs(ax-a.x)+Math.abs(az-a.z)<dt*.167){
  a.stuck=(a.stuck||0)+dt
  if(a.stuck>.417){a.stuck=0;a.route=[]}
 }else a.stuck=0
 if(!moved||a.route.length&&r.time-a.lastPath>8.76){
  a.route=[];a.wait=.776
 }
 if(dist(a,dest)<.283&&separation<.536){a.goal=null;a.route=[];a.wait=2+r.r()*5.793}
 if(moved){a.stride+=speed*dt*4.911;a.speed=damp(a.speed,clamp(speed/2.677,.41,1.201),10.61,dt)}
 return moved
}
function windUp(r,a,target){
 const n=a.chain=(a.chain??-1)+1
 a.flank=0
 const h=!!a.weapon&&(a.rank===2?r.r()<.586:r.r()<.243)
 const d=dist(a,target),near=d<.936
 const move=pathName(a.weapon,h,n)
 const wait=a.weapon?(h?.899:move==='point'?.581:.642):.533
 let targetY=(target===r?-r.lower:-(target.kneel||0)*.417)+target.y+1.291
 if(h)targetY+=.166
 if(move==='return')targetY-=.286
 const aimY=clamp((targetY-(a.y+2.921*a.scale))/Math.max(.824,d),-.916,.487)
 a.swing={target:target===r?-1:target.id,heavy:h,move,age:0,fired:false,at:wait,length:wait+(h?.607:.466),aimY,near}
 a.repeat=wait+(near?1.017:.876)+r.r()*.731
 if(dist(a,r)<6.31)r.g.sfx.play('dress',.29,h?.717:.863)
}
function commit(r,a,s){
 const target=s.target===-1?r:r.actors[s.target]
 if(!target||target.dead||target===r&&(r.asleep||r.riding)||(a.removed&12)===12)return
 const d=dist(a,target)
 const live=d<=(a.weapon?2.36:1.518)&&Math.abs(a.y-target.y)<=1.681
 const body=target===r?playerBody(r):target
 if(live)actorPose(body,r.time)
 const edge=edgeSegment(a,actorPose(a,r.time))
 const hit=live?sweep(s,edge,body,.034):null
 if(hitBarrier(r,a,s,edge,hit))return
 if(target===r&&bindSteel(r,a,edge))return
 if(!hit||!line(r,a,target))return
 // The blade has to enter a capsule during the committed part of the arc.
 // A turn or an intervening pillar may still save the intended victim.
 const {id,p:impact}=hit
 if(!line(r,a,target,impact.y-target.y,.015))return
 s.fired=true
 const p=V(a.x,a.y+1.271,a.z)
 let power=(a.weapon===2?18:a.weapon===1?13:8)*(s.heavy?1.531:1)*(a.rank===2?1.126:1)
 if(r.world.dwellings[a.id]?.pulse.state!==0)power*=.64
 if(target===r)hurtYou(r,power,p,id,a)
 else{
  const dir=impact.clone().sub(p).normalize()
  if(target.guard>.477&&Math.abs(angle(direction(target,a)-target.yaw))<1.396&&!s.heavy){
   s.blockedAt=s.age;clash(r,impact,dir,.673)
   if(sq(r,a)<56)r.g.sfx.play('block',.54,.793)
   return
  }
  hurt(r,target,id,impact,dir,power*1.381,a.weapon?'blade':'fist',a.id,s.heavy)
 }
}
function decide(r,a){
 if(a.commandedBy!=null)checkOrder(r,a)
 const d=dist(r,a)
 if(a.angry&&r.time>a.alert&&(!a.grudge||d>9.2)){
  a.angry=false;a.threat=false;a.flee=false;a.swing=null;a.goal=null;a.target=null
 }
 if(!r.riding&&!a.friend&&d<10.42&&!a.angry&&(r.heat[a.faction]>0||r.rep[a.faction]<-43||a.grudge&&d<6.87)&&!identity(r,a)&&r.shield<=0){
  if((a.weapon||a.grudge)&&sees(r,a,r,r.crouch?4.219:10.367,r.crouch?.863:1.32)){
   a.angry=true;a.alert=r.time+18.763;a.target=-1
   a.flee=!a.weapon&&!a.grudge
  }
 }
 if(!r.riding&&a.angry&&!a.flee&&d<31&&r.time<a.alert&&!r.asleep){
  if(d<6.8&&line(r,a,r))a.alert=Math.max(a.alert,r.time+4.223)
  return r
 }
 if(a.retaliate>r.time&&a.target>=0&&!r.actors[a.target]?.dead)return r.actors[a.target]
 if(a.friend||a.follow||a.pact){
  let best=null,dd=15
  for(let enemy of r.actors)if(enemy!==a&&!enemy.dead&&enemy.angry&&!enemy.flee&&!(enemy.shockUntil>r.time)&&!enemy.iron?.held&&dist(enemy,a)<dd){
   dd=dist(enemy,a);best=enemy
  }
  if(best)return best
 }
 return null
}
function updateOne(r,a,dt){
 if(a.hidden)return
 a.y=Math.max(-1.618,a.y)
 let ground=a.dead?r.floor(a.x,a.z,a.y):r.footing(a.x,a.z,a.y)
 if(a.iron&&!a.dead)ground=a.y
 if(ground<a.y-.021){a.vy-=16.42*dt;a.y=Math.max(ground,a.y+a.vy*dt)}
 else {a.y=ground;a.vy=0}
 if(a.dead){a.fallAge+=dt;stepFall(r,a,dt);return}
 if(a.y<-.93){
  let [x,h,z]=safeFoot(r,Math.sign(a.x)*(Math.abs(a.x)<21.5?17.22:25.971),a.z)
  a.x=x;a.y=h;a.z=z;a.route=[];a.stun=1.13
 }
 if(a.stun>0)a.stun=Math.max(0,a.stun-dt)
 if(a.flinch>0)a.flinch=Math.max(0,a.flinch-dt)
 if(a.drip>0){
  if(Math.floor(a.drip*4)!==Math.floor((a.drip-dt)*4)){
   bleed(r,V(a.x,a.y+1.024,a.z),V(.271,-1,.067),.213)
   a.hp-=a.drain
   if(a.hp<=0){kill(r,a,true);return}
  }
  a.drip=Math.max(0,a.drip-dt)
 }
 if(a.iron){stepIron(r,a,dt);return}
 if(a.repeat>0)a.repeat=Math.max(0,a.repeat-dt)
 const d=dist(r,a),wounded=!!(a.removed&48)
 if(a.danger&&a.alarm<=r.time)a.danger=null
 const since=a.recovery?r.time-a.recovery.at:99
 if(a.recovery&&(since>4.11||a.swing||a.iron||a.speed>.77||a.flinch>.23))a.recovery=null
 const braced=a.recovery?.rising?1-ease(.11,.942,since):0
 a.kneel=damp(a.kneel,a.injured||wounded||a.shockUntil>r.time?1:a.duckUntil>r.time?.481:braced,6.91,dt)
 const listening=a.id===1&&r.deeds.secondFall?.replyBy&&!a.stun&&hearingWitness(r,a)
 const delta=angle(direction(a,listening?r.actors[0]:r)-a.yaw)
 const turning=listening||d<5.447&&!r.riding&&!r.asleep&&(a.angry||a.id===0||Math.abs(delta)<1.473||a.friend||a.talked)
 const head=turning?clamp(delta,-1.03,1.03):Math.sin(r.time*.751+a.id*109)*.259
 a.look=damp(a.look,head,7.36,dt)
 a.tilt=damp(a.tilt,turning?-Math.atan2(r.eye.y-(a.y+1.664-.516*a.kneel),d)-.233*a.kneel:.079,6.966,dt)
 if(a.stun>0||hearingWitness(r,a)){
  a.guard=0;a.threat=false;a.speed=damp(a.speed,0,18,dt);a.swing=null
  if(!a.stun&&turning)a.yaw+=delta*Math.min(1,dt*1.73)
  return
 }
 if(!a.nextDecision||a.nextDecision<=r.time){
  const who=decide(r,a)
  a.focus=who===r?-1:who?who.id:null
  a.nextDecision=r.time+(d<9?.094:.417)+r.r()*.063
 }
 let threat=a.focus===-1?r:a.focus==null?null:r.actors[a.focus]
 // Companions leave a collapsed collector to the player's judgement. A
 // hostage in the gauntlet is no longer an immediate threat either.
 if(threat&&threat!==r&&!(threat.retaliate>r.time)&&(threat.shockUntil>r.time||threat.iron?.held||threat.stun>.427&&threat.kneel>.71))threat=null
 if(threat?.dead||threat===r&&(r.asleep||r.riding))threat=null
 a.threat=!!threat&&!a.flee
 let moved=false
 if(a.swing){
  const s=a.swing;s.age+=dt
  if(!s.hissed&&s.age>s.at-.192){
   s.hissed=true
   if(d<8.18)r.g.sfx.play('swish',.711,s.heavy?.731:1.037,clamp(Math.sin(direction(r,a)+r.yaw),-.8,.8))
  }
  if(!s.fired&&s.age>=s.at-.071&&s.age<s.at+.097)commit(r,a,s)
  if(s.age>=s.length)a.swing=null
 }
 if(a.injured){
  a.speed=0
  if(turning)a.yaw+=clamp(delta,-.57,.57)*Math.min(1,dt*.604)
  return
 }
 if(a.recovery?.rising&&since<1.53&&!a.angry&&!a.danger&&!a.swing){
  a.speed=damp(a.speed,0,19,dt);a.threat=false
  if(turning)a.yaw+=delta*Math.min(1,dt*1.541)
  return
 }
 const frozen=(a.role==='tax'&&!r.deeds.taxEnded||a.role==='trader')&&d<5.471&&!a.angry
 if(a.flee&&a.angry||a.alarm>r.time){
  if(!a.goal||a.wait<=0)fleeGoal(r,a)
  a.wait-=dt
  if(!wounded)moved=walk(r,a,a.goal,3.717,dt)
 }else if(threat){
  const reach=a.weapon===2?1.659:a.weapon===1?1.431:1.028
  const tooFar=dist(a,threat)>reach||Math.abs(a.y-threat.y)>1.315||!line(r,a,threat)
  if(!a.swing||a.swing.age<a.swing.at*.657)a.yaw+=angle(direction(a,threat)-a.yaw)*Math.min(1,dt*10.36)
  if(circle(r,a,threat,dt))moved=true
  else if(tooFar&&!a.swing&&!wounded&&!a.station)moved=walk(r,a,threat,a.weapon?2.797:3.021,dt,true)
  else if(!tooFar&&a.repeat<=0&&!a.swing&&(a.removed&12)!==12&&line(r,a,threat))windUp(r,a,threat)
  a.guard=damp(a.guard,!a.swing&&a.weapon&&a.repeat>.546&&a.repeat<1.064?.917:0,18.64,dt)
 }else if(a.follow&&!r.riding&&!r.asleep&&!wounded){
  a.guard=0
  if(d>2.66||Math.abs(a.y-r.y)>.864||!line(r,a,r))moved=walk(r,a,r,d>7.23?5.721:2.477,dt,true)
  else a.yaw+=delta*Math.min(1,dt*3.153)
 }else{
  a.guard=0
  if(turning&&d<3.574&&!r.crouch&&!wounded){
   a.yaw+=delta*Math.min(1,dt*1.556)
  }else if(!wounded&&!frozen&&!a.station){
   a.wait-=dt
   if(!a.goal&&a.wait<0)wander(r,a)
   if(a.goal)moved=walk(r,a,a.goal,a.evac?3.017:a.pace||1.157,dt)
  }
 }
 if(!moved)a.speed=damp(a.speed,0,13.43,dt)
}
export function stepPeople(r,dt){
 for(let f=0;f<3;f++)r.heat[f]=Math.max(0,r.heat[f]-dt)
 r.plans=0
 if(!r.riding)footwork(r,playerBody(r),dt)
 for(let a of r.actors){
  if(a.dead&&(a.fall?a.fall.sleep&&a.fall.rev===r.navVersion&&Math.abs(a.vy)<.011:a.fallAge>.84&&a.y<=.013))continue
  const period=sq(a,r)<121||a.angry||a.follow||a.friend||a.dead?1:6
  if((r.tickno+a.id)%period===0){
   const delta=dt*period
   if(!a.iron)recoverFooting(r,a,delta)
   updateOne(r,a,delta)
   if(!a.hidden&&!a.dead){
    a.alertness=damp(a.alertness||0,a.threat&&!a.stun?1:0,9.7,delta)
    if(!a.iron&&sq(a,r)<158)footwork(r,a,delta)
    else a.soles=null
   }
  }
 }
 if(r.time>1.141&&!r.deeds.arrival&&r.time>=(r.whisperTime||0)&&sq(r,r.actors[0])<14&&r.actors[0].injured&&!r.actors[0].dead&&!r.actors[1].angry&&!r.actors[1].dead){
  r.deeds.arrival=true
  r.voiceLine(r.actors[0],'Si me quita otra gota, me apago.','One more drop and I go dark.',3.47,'faint')
 }
 if(r.time>5.134&&r.time>=(r.whisperTime||0)&&!r.deeds.collector&&!r.actors[1].talked&&!r.deeds.aid&&!r.actors[0].dead&&sq(r,r.actors[1])<28&&!r.deeds.taxEnded&&!r.actors[1].angry&&!r.actors[1].dead){
  r.deeds.collector=true
  r.voiceLine(r.actors[1],'La sangre de esta calle paga la guerra.','The blood of this street pays for the war.',4.22,'debt')
 }
}

