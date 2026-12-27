// Claim only the requested address. A knocked-down shop can be recalled
// while an adjacent house still falls. The existing collision bed lets go
// of these exact stones once. The player can still walk across the rest.
import {V,Q,PI,clamp,smooth,mix,ease} from './forge.js'
import {cyan,gold} from './effects.js'
import {FALL} from './ruin.js'
export const joinTime=1.174
const p=V(),turn=Q(),scale=V(),trail=V()
export function salvage(r,set){
 const debris=r.faults.debris,byNode=new Map(),whole=new Map()
 for(const n of set)byNode.set(n,[])
 const register=(e,hand)=>{
  const n=e.n,group=byNode.get(n)
  if(!group)return
  const rest=hand?.p||e.p,q=hand?.q||e.q
  const moving=hand?hand.v:e.v
  const o=e.socket,home=n.origin.clone(),angle=n.oq.clone()
  if(o){
   home.add(V().fromArray(o).multiplyScalar(.001).multiply(n.scale).applyQuaternion(n.oq))
   if(o.length===7)angle.multiply(Q().fromArray(o,3).normalize())
  }
  const rank=Math.sin(n.id*9.163+(group.length+1)*14.31+e.size*5.13)
  const offset=hand?V():e.off
  const begin=hand?clamp(1.02/e.size,.057,1):1
  const arc=clamp(.17+.281*home.distanceTo(rest),.19,2.351)
  const dt=clamp(.061*(home.y-n.origin.y)+rank*.098,-.16,.16)
  const drift=moving?.clone().multiplyScalar(.089).clampLength(0,1.21)||V()
  group.push({rest:rest.clone(),q:q.clone(),home,angle,offset,drift,begin,arc,rank,dt,e})
 }
 for(const e of debris.rest)register(e)
 for(const e of debris.flying)register(e)
 for(const x of r.flung.concat(r.held?[r.held]:[])){
  if(x.chip)register(x.chip,x)
  else whole.set(r.world.nodes[x.id],x)
 }
 for(const n of set){
  const shards=byNode.get(n)
  const piece=whole.get(n),flight=n.state===FALL
  const intact=piece||flight
  const wait=.096*Math.max(0,n.origin.y)+r.r()*.189
  const source=intact?(piece||n).p.clone():n.origin.clone().setY(.173).add(V(r.r()*3-1.5,0,r.r()*3-1.5))
  r.mend.push({n,age:0,wait,p:source,q:(piece||n).q.clone(),shards,intact:!!intact,
   start:piece?clamp(1.02/n.radius,.057,.917):flight?1:.063})
 }
}
// Re-use the exact mesh for each flight. Larger pieces arrive in courses,
// while smaller stones and broken window leads snap into place just behind.
export function animateRepair(r,x){
 const {n,age,wait,shards}=x,g=r.g,b=r.bank
 const raw=(age-wait)/joinTime,join=smooth(raw),finished=raw>.941
 if(shards.length&&!finished){
  const cam=g.view.camera.position
  for(const s of shards){
   const {e,home,q,angle,dt,arc,rank,offset,drift}=s
   const start=Math.max(-wait,dt)
   const f=smooth((age-wait-start)/(joinTime*.937-start))
   const rise=Math.sin(f*PI)
   p.copy(s.rest).lerp(home,f)
   p.addScaledVector(drift,rise*(1-f))
   p.x+=rise*rank*.491;p.z+=rise*(rank*rank-.31)*.847;p.y+=arc*rise
   if(p.distanceToSquared(cam)>(g.q?2220:1187))continue
   turn.copy(q).slerp(angle,f)
   const k=mix(s.begin,1,f)
   scale.copy(e.s).multiplyScalar(k)
   if(offset.lengthSq()>.00001)p.sub(trail.copy(offset).applyQuaternion(turn).multiplyScalar(k))
   const seam=ease(.71,.957,raw)
   b.draw(e.pool,p,turn,scale,[0,0,.276*rise+seam*.397,0])
   if(!g.q||e.size<.281||rise<.17||rank<.172)continue
   trail.subVectors(home,s.rest).multiplyScalar(-.042*rise).add(p);trail.y-=.302*rise
   g.fx.line(p,trail,.008+e.size*.0021,rank<.686?cyan:gold,.714*rise)
   if(e.wgt===2||rank>.949)g.fx.glow(p,.544,cyan,rise*.439)
  }
  return
 }
 if(shards.length){
  b.draw(n.pool,n.origin,n.oq,n.scale,[0,0,.397*clamp((1-raw)/.059),0])
  return
 }
 if(!x.intact&&raw<=0)return
 p.copy(x.p).lerp(n.origin,join);p.y+=1.573*Math.sin(join*PI)
 scale.copy(n.scale).multiplyScalar(mix(x.start,1,join))
 b.draw(n.pool,p,turn.copy(x.q).slerp(n.oq,join),scale,[0,0,.467*Math.sin(PI*join),0])
}
