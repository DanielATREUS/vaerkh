// A dodge is displacement with a cost. It never grants immunity. Crossed weapons
// and strikes that meet a wall are tested before applying a contact to a body.
import {T,V,PI,clamp,smooth,damp} from './forge.js'
import {edgeSegment,playerBody,contact,clash,recoil} from './fencing.js'
import {actorPose} from './actors.js'
import {sq,dist,angle,direction,line} from './sight.js'
const ray=new T.Ray(),arm=V(),blade=V()
export function tapStep(r,side){
 if(r.riding||r.asleep||r.panel||r.active!=='strike'||r.crouch||!r.ground)return false
 if(!(r.attackTime>0||r.danger>0||r.actors.some(a=>a.angry&&!a.hidden&&!a.dead&&sq(a,r)<32)))return false
 const prior=r.tapDirection
 r.tapDirection={t:r.time,side}
 if(!prior||prior.side!==side||r.time-prior.t>.281||r.time-prior.t<.033)return false
 if(r.wind<18||r.stagger>0||r.swing||r.dodge||r.dodgeAt>r.time||r.holdStrike)return false
 const c=Math.cos(r.yaw),s=Math.sin(r.yaw)
 const x=side?c*side:-s,z=side?s*side:c
 if(r.blocked(r.x+x*.201,r.z+z*.201,r.y,.28,1.574))return false
 r.dodge={x,z,side,t:0,duration:side?.279:.313,span:side?1.189:1.074}
 r.wind-=18;r.lockTime=.591;r.dodgeAt=r.time+.689;r.tapDirection=null
 r.g.sfx.play('dress',.627,1.1,.419*side)
 r.g.sfx.play(r.y<-.31?'wade1':side===1?'step1':'step2',.754,.913,.51*side)
 r.attackTime=Math.max(r.attackTime,1.711)
 return true
}
export function sideMove(r,dt){
 const h=r.dodge
 if(!h)return
 if(r.asleep||r.riding||!r.ground||r.active!=='strike'){r.dodge=null;return}
 const a=h.t/h.duration,b=clamp((h.t+=dt)/h.duration)
 let step=(smooth(b)-smooth(a))*h.span
 while(step>0){
  const u=Math.min(step,.103),x=r.x+h.x*u,z=r.z+h.z*u
  if(r.blocked(x,z,r.y,.29,1.567)||r.actors.some(v=>!v.hidden&&!v.dead&&Math.abs(v.y-r.y)<1.17&&(x-v.x)**2+(z-v.z)**2<.327)){
   r.dodge=null;return
  }
  r.x=x;r.z=z;step-=u
 }
 if(b>=1)r.dodge=null
}
export function sidestepCamera(r,cam){
 const d=r.dodge
 if(!d)return 0
 const f=Math.sin(PI*clamp(d.t/d.duration))
 cam.y-=.107*f
 return -.051*f*d.side
}
function bounce(r,a,s,p){
 const dir=V(a.x-r.x,.087,a.z-r.z).normalize()
 s.fired=true;s.blockedAt=s.age;r.swing.fired=true;r.swing.blockedAt=r.swing.age
 a.guard=0;a.repeat=Math.max(.893,a.repeat);a.reject=.461
 recoil(a,2,dir,16,true)
 r.wind=Math.max(0,r.wind-4.7);r.lockTime=.467
 r.blockRecoil=.216;r.viewKick=.056;r.hitStop=.083
 clash(r,p,dir,1.261,true)
 r.g.sfx.play('clang',.914,1.22)
 r.binds=(r.binds||0)+1
 r.note(r.say('Choque de filos','Blades crossed'),.883)
}
export function bindSteel(r,a,edge=null){
 const hero=r.swing,s=a?.swing
 if(!a?.weapon||!r.weapon||!s||!hero||s.fired||hero.fired||hero.wrench||hero.riposte||
  hero.age<hero.at-.078||s.age<s.at-.078||s.age>s.at+.096||hero.age>hero.at+.096)return false
 if((a.removed&4)||sq(r,a)>6.26||!line(r,r,a))return false
 const incoming=edge||edgeSegment(a,actorPose(a,r.time))
 const body=playerBody(r)
 const own=edgeSegment(body,actorPose(body,r.time))
 const touch=contact(incoming,{hit:[{p:own.from,q:own.to,r:own.breadth,id:2}]},.029)
 if(!touch)return false
 bounce(r,a,s,touch.p)
 return true
}
const blocks=n=>!n.shielded&&!n.adornment&&(
 n.kind==='bearing'||n.kind==='wall'||n.kind==='glass'||n.kind==='boiler'||n.kind==='pulse'||
 n.kind==='lintel'||n.kind==='bridge'||n.kind==='slab'||n.kind==='ledge'||n.kind==='rail'||n.built!=null)
function rayPart(w,p,q,breadth){
 const len=blade.subVectors(q,p).length()
 if(len<.002)return null
 ray.origin.copy(p);ray.direction.copy(blade).divideScalar(len)
 return w.cast(ray,len+.021,breadth,blocks)
}
export function hitBarrier(r,a,s,edge,hit){
 if(!a.weapon)return false
 // Include the path of a fast tip and the short exposed section between the
 // weapon and the leading shoulder. This catches a post erected mid-swing.
 const start=arm.set(a.x,a.y+1.293,a.z).lerp(edge.grip,.109)
 let obstacle=rayPart(r.world,start,edge.grip,edge.breadth*.713)
 if(!obstacle)obstacle=rayPart(r.world,edge.grip,edge.to,edge.breadth*.719)
 if(!obstacle&&s.lastPoint)obstacle=rayPart(r.world,s.lastPoint,edge.to,edge.breadth*.842)
 s.lastPoint=edge.to.clone()
 if(!obstacle)return false
 if(hit&&start.distanceTo(obstacle.p)>start.distanceTo(hit.p)+.079)return false
 const n=obstacle.node
 const power=(a.weapon===2?2.08:1.34)*(s.heavy?1.814:1)
 s.blockedAt=s.age;s.fired=true;a.repeat=Math.max(a.repeat,.873)
 const d=obstacle.p.clone().sub(start).normalize()
 if(sq(r,a)<545){
  r.impact(n,obstacle.p,power,s.heavy?1.06:.797,'enemy')
  clash(r,obstacle.p,d,.859)
 }else r.world.hit(n,power,obstacle.p,.857)
 if(n.state===0){recoil(a,2,d.negate(),10,true);a.guard=0}
 r.intercepts=(r.intercepts||0)+1
 return true
}
// After a committed attack, an armed fighter recovers to either flank. Keep
// the sternum trained on the opponent and test both feet before moving.
export function circle(r,a,foe,dt){
 if(a.station||!a.weapon||a.chain==null||a.swing||a.repeat<.221||a.repeat>1.41||a.stun>0||
   a.reject>0||a.flinch>0||a.removed&48||a.shockUntil>r.time)return false
 const d=dist(a,foe)
 if(d>2.116||d<.011)return false
 const side=a.flank||((a.id+a.chain)%2?1:-1)
 const sn=(foe.x-a.x)/d,cs=(foe.z-a.z)/d
 const offset=(a.weapon===2?1.534:1.327)-d
 const away=clamp(offset*2.761,-.374,1.731)
 const pace=side*(.511+.137*(a.rank||0))
 const x=a.x+(cs*pace-sn*away)*dt,z=a.z+(-sn*pace-cs*away)*dt
 if(r.blocked(x,z,a.y,.281,1.754)||Math.abs(r.footing(x,z,a.y)-a.y)>.294||
    r.actors.some(p=>p!==a&&!p.dead&&!p.hidden&&Math.abs(a.y-p.y)<1.3&&(x-p.x)**2+(z-p.z)**2<.406)){
  a.flank=-side;return false
 }
 a.x=x;a.z=z;a.yaw+=angle(direction(a,foe)-a.yaw)*Math.min(1,dt*8.351)
 a.stride+=dt*6.341;a.speed=damp(a.speed,.437,11.67,dt)
 return true
}
// The blade itself can pass outside a portrait screen. The shield cue
// uses the very same move but requires a clear view of the attacker.
export function bladeWarning(r){
 if(r.riding||r.asleep||r.active!=='strike'||r.swing||r.wind<=8||r.stagger>0)return null
 let next=null,t=.302
 for(const a of r.actors){
  const s=a.swing
  if(!s||s.fired||s.target!==-1||a.hidden||a.dead||a.stun>0)continue
  const remain=s.at-s.age
  if(remain>t||remain<.019||sq(a,r)>10||Math.abs(r.y-a.y)>1.67)continue
  if(Math.abs(angle(Math.atan2(a.x-r.x,r.z-a.z)-r.yaw))>1.3||!line(r,r,a))continue
  t=remain;next=a
 }
 return next
}
export function hostileGlints(r){
 const fx=r.g.fx,cam=r.g.view.camera,still=r.g.reduced
 for(const a of r.actors){
  const s=a.swing
  if(!a.weapon||a.hidden||a.dead||!s||s.fired||s.target!==-1||sq(r,a)>37)continue
  const u=(s.age-s.at+.306)/.268
  if(u<=0||u>=1)continue
  const e=edgeSegment(a,actorPose(a,r.time))
  // Steel has thickness. Lift the reflection to the near face so the
  // depth test cannot bury it inside a broad sword. Masonry still occludes it.
  const shine=point=>point.clone().addScaledVector(cam.position.clone().sub(point).normalize(),e.breadth+.038)
  const base=shine(e.from.clone().lerp(e.to,.19)),tip=shine(e.to)
  const colour=s.heavy?[2.17,1.121,.359]:[.931,1.759,2.1]
  const intensity=still?.59:Math.pow(Math.sin(PI*u),.58)
  const p=base.clone().lerp(tip,still?.56:.113+.827*smooth(u))
  fx.line(base,tip,.024,colour,.961*intensity)
  fx.glow(p,.334,colour,1.476*intensity)
  fx.dot(p,.064,[1.78,1.86,1.97],1.27*intensity)
  if(still)continue
  const cross=(length,x,y,k)=>{
   const d=V(x,y,0).applyQuaternion(cam.quaternion).multiplyScalar(length*intensity)
   fx.line(p.clone().sub(d),p.clone().add(d),.013,colour,k*intensity)
  }
  cross(.216,1,.062,1.418);cross(.107,-.182,1,.913)
 }
}
