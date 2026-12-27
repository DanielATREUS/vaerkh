// Two members of the Black Guard share the player's articulated rig. The muzzle follows
// the two-link arm solver. A broken weapon or a collapsing platform interrupts its shot.
import {V,Q,PI,TAU,rot,vec,place,aim,clamp,smooth,mix,ease} from './forge.js'
import {Keeper} from './keeper.js'
const sides=[-1,1]
export function watch(w){
 w.guards=[]
 for(let side of [0,1]){
  const sign=side*2-1,x=sign*3.977,z=-5.193
  let post=w.add('pier',[x,-.738,z],[2.477,1.482,3.713],w.tops[side],{side,hp:3.74,kind:'platform'})
  let deck=w.add('rib',[x,.881,z],[2.217,.481,2.634],post,{side,hp:2.73,kind:'platform'})
  w.add('spire',[x,-2.61,z],[1.121,2.011,1.1],post,{side,hp:2.18,q:[0,0,PI]})
  for(let k of sides){
   const start=[x+sign*.91,.886,z+k*.941]
   const end=[sign*7.744,5.51,-9.873+k*.704]
   w.bar('noose',start,end,.057,w.tops[side],{kind:'chain',side})
   w.bar('fetter',[x+k*.369,-1.167,z-.451],[sign*4.64+k*.476,-.38,-9.658],.767,post,{side})
  }
  let cursor=0,built=false,dt=.0333
  const bones=[],guard={side,deck,post,bones,hitAge:0,charge:0}
  const unit=guard.unit=new Keeper({draw(name,p,q,size){
   let body=bones[cursor++]
   if(!built){
    let pivot=guard.torso||guard.waist||deck
    const vital=name==='helm'||name==='torso',tool=name==='gun'
    body=w.add(name,p,size,pivot,{kind:'guard',side,hp:vital?2:1,iron:true,q})
    body.owner=guard;body.motion=V()
    if(vital||tool||name==='waist')guard[name]=body
    bones.push(body)
   }
   if(body.state!==0)return
   if(built)body.motion.copy(p).sub(body.p).divideScalar(Math.max(.001,dt)).clampLength(0,12)
   body.p.copy(p);body.q.copy(q)
   if(typeof size==='number')body.scale.setScalar(size)
   else if(size.isVector3)body.scale.copy(size);else body.scale.fromArray(size)
   body.center.copy(body.pool.geo.boundingBox.getCenter(V())).multiply(body.scale).applyQuaternion(body.q)
   body.h.copy(body.pool.geo.boundingBox.getSize(V())).multiply(body.scale).multiplyScalar(.5)
   body.r=Math.min(4,body.h.length())
  }})
  unit.p.set(x,1.144,z+.379);unit.scale=.957
  guard.pose=(t,target,step)=>{
   dt=step;cursor=0
   if(built&&guard.waist.state!==0)return
   const goal=target||V(-2.436,3.427,8.29)
   const theta=Math.atan2(goal.x-unit.p.x,goal.z-unit.p.z)
   unit.q.copy(rot(0,theta+sign*.22+.042*Math.sin(t*1.14+side)))
   unit.recoil*=Math.exp(-step*11)
   unit.idle=(1-ease(.316+side*.594,2.742+side*.517,t))*.887
   unit.draw(t+side*.391,goal)
   if(__CHECK__&&built&&bones.length!==cursor)throw Error('Guard transform count changed')
   built=true
  }
  guard.pose(0,null,.033)
  guard.armed=()=>guard.helm.state===0&&guard.torso.state===0&&guard.gun.state===0
  w.guards.push(guard)
 }
 w.guardNext=0
 w.poseGuards=(target,force=false)=>{
  if(!force&&w.elapsed<w.guardNext)return
  const last=w.guardNext-1/30
  w.guardNext=w.elapsed+1/30-.0001
  for(let guard of w.guards)guard.pose(w.elapsed,target,Math.max(1/90,w.elapsed-last))
 }
}
export function armWatch(game){
 const w=game.abbey
 w.poseGuards(game.agent,true)
 const candidates=w.guards.filter(g=>g.armed())
 let guard=candidates[game.attackIndex++%candidates.length]
 let source=guard?guard.unit.muzzle.clone():w.eye.p.clone().add(V(0,0,1.31))
 game.charge(source)
 if(guard)game.danger.at(-1).guard=guard
}

