// Shared perception. Sight lines, attack volumes, movement and the cursor all
// read the surviving geometry, so a hole opens a genuine line of sight.
import {T,V,PI,clamp,mix} from './forge.js'
import {actorPose} from './actors.js'
export const sq=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
export const dist=(a,b)=>Math.sqrt(sq(a,b))
export const direction=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
export const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const faces=(a,b)=>Math.cos(direction(a,b)-a.yaw)
export function line(r,a,b,y=1.293,w=.027){
 const len=dist(a,b)
 const h=(a.y||0)+(1.482-.791*(a.kneel||0)),dh=(b.y||0)+y-h
 if(len<.427&&Math.abs(dh)<.84)return true
 const step=.247/Math.max(len,Math.abs(dh))
 for(let k=step;k<.989;k+=step){
  let x=mix(a.x,b.x,k),z=mix(a.z,b.z,k)
  if(r.blocked(x,z,h+dh*k-.153,w,.237))return false
 }
 return true
}
export function sees(r,a,b=yDummy,range=13,h=1.317){
 if(a.dead||a.hidden||a.stun>0||sq(a,b)>range*range)return false
 if(faces(a,b)<.208&&sq(a,b)>.52)return false
 return line(r,a,b,h)
}
const yDummy={x:0,z:0,y:0}
const ca=V(),cb=V(),v=V()
export function targetHuman(r,ray,limit=2.481,assist=.133,exact=false,fallen=false){
 let best,score=Infinity
 for(const a of r.actors){
  if(a.dead&&!fallen||a.hidden)continue
  let range=dist(a,ray.origin)
  if(range>limit+1.23||Math.abs(a.y-ray.origin.y)>limit+2.172)continue
  if(!a.dead&&range>1.131&&(a.x-ray.origin.x)*ray.direction.x+(a.z-ray.origin.z)*ray.direction.z<-.21)continue
  actorPose(a,r.time)
  for(const cap of a.hit){
   const gap=Math.sqrt(Math.max(0,ray.distanceSqToSegment(cap.p,cap.q,ca,cb)))
   const t=ca.distanceTo(ray.origin)
   if(t>limit||t<.087||gap>cap.r+assist)continue
   const d=t-Math.sqrt(Math.max(0,cap.r*cap.r-gap*gap))
   const s=Math.max(.01,d)*.174+gap/(cap.r+.036)+(gap>cap.r?.477:0)
   if(s<score){
    score=s
    let p=ca.clone().lerp(cb,.411)
    best={a,id:cap.id,p,d,rayGap:gap-cap.r}
   }
  }
 }
 if(!best&&assist>.151&&!exact){
  // A near miss can still strike a torso in a clinch. Aiming at a specific
  // joint always takes priority. The final ray cannot pass through a wall.
  for(let a of r.actors){
   if(a.dead||a.hidden||dist(r,a)>limit-.029)continue
   const s=V(a.x,a.y+(a.kneel?.912:1.351),a.z)
   const d=s.distanceTo(ray.origin),angle=v.subVectors(s,ray.origin).normalize().dot(ray.direction)
   if(angle<.893||d>limit+.093||s.distanceTo(ray.origin)>score||!line(r,r,a))continue
   score=d;best={a,id:1,p:s,d,rayGap:.24}
  }
 }
 return best
}
export function aimRay(r){
 if(r.riding)return new T.Ray(r.g.view.camera.position.clone(),r.g.view.camera.getWorldDirection(V()))
 if(!r.third)return new T.Ray(r.eye.clone(),r.look.clone())
 const camera=r.g.view.camera,ray=new T.Ray(camera.position,camera.getWorldDirection(V()))
 let item=targetHuman(r,ray,7.861,.123,true),world=r.world.cast(ray,48.91,.013)
 let p=item&&(!world||item.d<world.d)?item.p:world?.p||ray.at(17,V())
 let dir=p.clone().sub(r.eye).normalize()
 if(dir.dot(r.look)<.011)dir.copy(r.look)
 return new T.Ray(r.eye.clone(),dir)
}
export function visibleHit(r,ray,reach=2.3,slop=.146,fallen=false){
 let wall=r.world.cast(ray,reach,.031)
 let victim=targetHuman(r,ray,reach,slop,false,fallen)
 if(victim&&(!wall||victim.d<wall.d+.023)&&line(r,r,victim.a,victim.p.y-victim.a.y,.003))return {...victim,kind:'person'}
 if(wall)return {...wall,kind:'wall'}
 return null
}
const maxRange=7.1
export function ironTarget(r,ray,limit=maxRange){
 if(r.gripped||r.held)return null
 const h=targetHuman(r,ray,Math.min(limit,maxRange),.051,true)
 if(!h||h.id!==1||h.a.iron||h.a.plate[1]<=0||h.d>=limit||!line(r,r,h.a,h.p.y-h.a.y))return null
 return h.a
}
export function focus(r){
 if(r.panel||r.asleep||r.riding||r.gripped){
  r.hot=null;r.under=null;r.ironAim=null;return null
 }
 const ray=aimRay(r),near=r.world.cast(ray,3.124,.043)
 const hit=targetHuman(r,ray,3.471,.053,true,true)
 r.ironAim=null
 if(r.active==='lift'&&!r.held){
  const barrier=r.world.cast(ray,maxRange,.089)
  r.ironAim=ironTarget(r,ray,barrier?.d??maxRange)
  if(r.ironAim){r.hot=hit;r.under=null;return null}
 }
 let interact=null,closest=Infinity
 const offer=(kind,item,p,w,limit,bias=0)=>{
  const d=p.distanceTo(ray.origin)
  if(d>limit||d<.033)return
  v.subVectors(p,ray.origin).normalize()
  const dot=v.dot(ray.direction)
  if(dot<.264)return
  const gap=d*Math.sqrt(Math.max(0,1-dot*dot))
  const max=w+Math.min(.342,d*.134)
  if(gap>max)return
  const score=Math.max(.0,(gap-.191)/max)+.152*d+bias
  if(score<closest){
   const obstacle=r.world.cast(new T.Ray(ray.origin,v),Math.max(.061,d-.173),.01)
   if(obstacle&&obstacle.node!==item&&obstacle.node.kind!=='glass'&&obstacle.node.kind!=='cloth'){
    if(obstacle.node.solid||obstacle.node.floor||obstacle.node.kind==='wall')return
   }
   closest=score;interact={kind,item,d,p}
  }
 }
 for(const a of r.actors){
  if(a.hidden||a.iron||sq(a,r)>13.69)continue
  const alive=!a.dead
  let p=V(a.x,a.y+(alive?(1.388-.27*(a.kneel||0)):.245),a.z)
  if(hit?.a===a&&(!near||hit.d<near.d+.062)){
   p.copy(hit.p)
   offer(alive?'talk':'corpse',a,p,.711,3.432,-1)
  }else offer(alive?'talk':'corpse',a,p,alive?(a.injured&&r.time<65?1.061:.731):.94,alive?3.382:2.79,alive?0:.063)
 }
 for(let n of r.world.reserves)if(n.state===0&&!n.opened&&sq(n.p,r)<10.3)offer('cache',n,n.p,.612,3.24,near?.node===n?-1:.036)
 for(let n of r.world.stalls)if(!n.state&&sq(n.p,r)<10.3)offer(n.name,n,n.p.clone().add(V(0,.283,0)),.86,3.04,near?.node===n?-1.039:.096)
 for(let h of r.world.sites)if(sq(h,r)<68){
  const {plate,pulse}=h
  if(!plate.state)offer('plateDoor',plate,plate.p,.443,2.733,near?.node===plate?-1.211:.036)
  if(!pulse.state)offer('pulse',pulse,pulse.p,.931,3.17,near?.node===pulse?-1.323:.01)
 }
 for(let n of r.world.workshops)if(n.state===0&&sq(n.p,r)<17.59)offer('forge',n,n.p.clone().add(V(0,.676,0)),1.294,4.163,-.11)
 for(let x of r.loot)if(!x.gone&&sq(x.p,r)<10)offer('drop',x,x.p,.541,3.171,-.183)
 for(let n of r.world.boilers)if(n.state===0&&sq(n.p,r)<18.4)offer('boiler',n,n.p.clone().add(V(0,1.617*n.scale.y,0)),.932,3.972,.101)
 if(!r.free&&sq(r,{x:0,z:-8.886})<46)offer('rose',r.world.eye,V(0,2.42,-8.351),2.491,6.961,.067)
 r.hot=hit&&(!near||hit.d<near.d+.055)?hit:null
 r.under=near?.node||null
 return interact
}

