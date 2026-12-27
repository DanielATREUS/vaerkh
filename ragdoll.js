// Fifteen inertial points in street metres. The torso is braced, the neck
// and pelvis have a little give, and limbs keep the lengths they had at death.
// Only bodies in motion are stepped. A changing floor invalidates sleep.
import {V,Q,M,Y,Z,X,PI,clamp,smooth,mix,ease,rot,vec,place} from './forge.js'
const sides=[0,1]
const indices=[1,1,0,1,1,2,3,2,3,1,1,4,5,4,5]
const radii=[.144,.171,.124,.101,.101,.071,.071,.064,.064,.105,.105,.087,.087,.079,.079]
const mass=[10,16,5.1,3.8,3.8,2.4,2.4,1.3,1.3,5.5,5.5,4.2,4.2,2.3,2.3]
const abs=Math.abs
const valid=arr=>Array.isArray(arr)&&arr.length===45&&arr.every(x=>Number.isFinite(x)&&abs(x)<140000)
const get=(a,i)=>!(a.removed&(1<<indices[i]))
function points(p){
 const m=p.limbs
 return [p.hip,p.torso,p.head,...['shoulder','elbow','grip','root','knee','foot'].flatMap(k=>m.map(x=>x[k]))].map(p.at)
}
function rig(a,p){
 const node=p.map((v,i)=>({p:v,prev:v.clone(),inv:1/(mass[i]*(a.plate[indices[i]]?1.26:1)),r:radii[i]+(a.plate[indices[i]]?.021:0),ground:false}))
 const links=[]
 const link=(i,j,stiff=1,lo=null,hi=null)=>{
  const t=clamp(p[i].distanceTo(p[j]),.037,1.77)
  const part=(1<<indices[i])|(1<<indices[j])
  const w=node[i].inv/(node[i].inv+node[j].inv)
  links.push({i,j,stiff,min:lo??t,max:hi??t,w,part})
 }
 link(0,1);link(1,2);link(0,2,.81,null,null)
 link(3,4);link(9,10)
 for(let j of sides){
  link(1,3+j);link(0,3+j);link(2,3+j,.842)
  link(0,9+j);link(1,9+j,.921)
  link(9+j,3+j,.742);link(9+j,4-j,.553)
  link(3+j,5+j);link(5+j,7+j)
  link(9+j,11+j);link(11+j,13+j)
  link(3+j,7+j,.81,.192,.611)
  link(9+j,13+j,.891,.347,.889)
  // Soft volumes stop arms and knees folding up inside the trunk.
  link(0,5+j,.616,.284,1.031);link(1,5+j,.762,.287,.739)
  link(1,7+j,.63,.286,1.077);link(0,7+j,.72,.24,1.137)
  link(1,11+j,.936,.519,.977);link(0,13+j,.91,.429,1.039)
  link(11+j,13+(1-j),.753,.133,1.572)
  link(0,11+j,.72,.378,.581)
 }
 link(11,12,.732,.163,.829);link(13,14,.536,.162,1.209)
 link(5,6,.623,.249,1.34);link(7,8,.525,.112,1.547)
 return {node,links,time:0,sleep:false,rev:-1,hush:0,thump:false}
}
export function beginFall(a,pose){
 const fall=a.fall=rig(a,points(pose))
 const z=Math.cos(a.yaw),x=Math.sin(a.yaw)
 const n=(a.id*73+11)%17/16-.5
 let hx=a.reelX||0,hz=a.reelZ||0
 if(hx*hx+hz*hz<.047){
  const pitch=a.id%4?-.803:.756
  hx=x*pitch+z*n;hz=z*pitch-x*n
 }
 const a1=a.flinchId
 for(let i=0;i<15;i++){
  const t=fall.node[i],bias=indices[i]===a1?.346:0
  const high=i<9?i===0?.37:1:.174
  const active=get(a,i)
  const kick=(.127+.734*high+bias)*.723
  let vx=hx*kick+n*high*.419*z,vz=hz*kick-n*high*.419*x,vy=(a.vy||0)+.017
  const side=i%2?-1:1
  if(i>=11&&i<13){vx+=x*.913+side*.191;vz+=z*.913;vy-=.249}
  if(i===5||i===6||i===7||i===8){
   vx+=side*z*.633+x*.18;vz-=side*x*.633-z*.183;vy+=n*.63
  }
  if(active)t.prev.addScaledVector(V(vx,vy,vz),-1/90)
 }
 a.soles=null;a.reelX=0;a.reelZ=0
}
export function fold(a){
 if(!a.dead||!a.fall)return null
 return a.fall.node.flatMap(({p})=>[Math.round(p.x*1000),Math.round(p.y*1000),Math.round(p.z*1000)])
}
export function unfold(a,rest,prior){
 if(!a.dead)return
 // A previous release stored only the navigation root and the fallen pose.
 // Reuse it as the starting skeleton without replaying the killing blow.
 if(!valid(rest)){
  if(prior){a.fall=rig(a,points(prior));a.fall.time=1.98;a.fall.thump=true}
  return
 }
 const p=Array.from({length:15},(_,j)=>V(...rest.slice(3*j,3*j+3)).multiplyScalar(.001))
 if(p.some(u=>u.distanceToSquared(p[0])>5.33)||Math.hypot(p[0].x-a.x,p[0].z-a.z)>.713)return
 a.fall=rig(a,p);a.fall.time=1.98;a.fall.thump=true
}

function floorContact(r,n){
 const {p,prev,r:radius}=n
 // Only collide with a surface that lay beneath this point on the preceding
 // step. This works under balconies as well as on the top of a staircase.
 const floor=r.floor(p.x,p.z,Math.max(p.y,prev.y)-radius-.298,.034)
 if(p.y<floor+radius){
  const v=p.y-prev.y
  p.y=floor+radius
  prev.y=p.y+Math.min(0,v)*.116
  const drag=n.ground?.472:.241
  prev.x=mix(prev.x,p.x,drag);prev.z=mix(prev.z,p.z,drag)
  n.ground=true
 }else n.ground=false
}
const delta=V()
export function stepFall(r,a,dt){
 const f=a.fall
 if(!f||f.sleep&&f.rev===r.navVersion)return
 if(f.rev!==r.navVersion){f.sleep=false;f.hush=0;f.rev=r.navVersion}
 const {node,links}=f
 const h=Math.min(.026,dt)
 f.time+=h
 for(let i=0;i<15;i++){
  const n=node[i],v=n.p,prev=n.prev
  if(!get(a,i)){v.copy(node[0].p);prev.copy(v);continue}
  delta.subVectors(v,prev).multiplyScalar(.9932).clampLength(0,14*h)
  prev.copy(v);v.add(delta);v.y-=13.731*h*h
  // Slide along solid walls. Avoid an old snag when the character was standing
  // with a shoulder already against a wall at the instant they were hit.
  if(r.blocked(v.x,v.z,v.y-.103,n.r,.207)&&!r.blocked(prev.x,prev.z,prev.y-.103,n.r,.207)){
   v.x=prev.x;v.z=prev.z
  }
 }
 const passes=f.time<1.42?6:4
 for(let iter=0;iter<passes;iter++){
  for(const link of links){
   if(link.part&a.removed)continue
   const x=node[link.i].p,y=node[link.j].p
   const d=delta.subVectors(y,x).length()
   if(d<1e-6||d>=link.min&&d<=link.max)continue
   const ratio=(d-clamp(d,link.min,link.max))/d*link.stiff
   x.addScaledVector(delta,ratio*link.w);y.addScaledVector(delta,-ratio*(1-link.w))
  }
  if(iter===1||iter===passes-1)for(let i=0;i<15;i++)if(get(a,i))floorContact(r,node[i])
 }
 let largest=0
 for(let i=0;i<15;i++)if(get(a,i))largest=Math.max(largest,node[i].p.distanceToSquared(node[i].prev))
 if(!f.thump&&(node[1].ground||node[0].ground)){
  const d=Math.hypot(a.x-r.x,a.z-r.z)
  if(d<13.7)r.g.sfx.play(a.plate[1]?'plate':'body',.81/(1+d*.119),a.plate[1]?.737:.811,Math.sin(r.yaw+Math.atan2(a.x-r.x,a.z-r.z)))
  f.thump=true
 }
 a.x=node[0].p.x;a.z=node[0].p.z
 if(largest<.0000088&&node.some(n=>n.ground))f.hush+=h
 else f.hush=0
 if(f.hush>.237||f.time>5.04&&largest<.000061&&node[0].ground){
  f.sleep=true;for(const n of node)n.prev.copy(n.p)
 }
}
function basis(x,y){
 x.normalize()
 const z=V().crossVectors(x,y).normalize()
 if(z.lengthSq()<.5)return Q()
 return Q().setFromRotationMatrix(M().makeBasis(x,V().crossVectors(z,x).normalize(),z))
}
export function fallenPose(a,t){
 const s=a.scale,base=V(a.x,a.y,a.z),f=a.fall
 const loc=f.node.map(n=>n.p.clone().sub(base).divideScalar(s))
 const [hip,torso,head]=loc,axis=torso.clone().sub(hip)
 const torsoQ=basis(loc[4].clone().sub(loc[3]),axis)
 const waistQ=basis(loc[10].clone().sub(loc[9]),axis)
 const slump=ease(.122,.877,f.time)
 const headQ=basis(loc[4].clone().sub(loc[3]),head.clone().sub(torso)).multiply(rot(.067+.149*slump,(a.id%2?-.49:.36)*slump,.079))
 const off=u=>place(torso,torsoQ,u)
 const at=u=>vec(u).multiplyScalar(s).add(base)
 const limbs=[]
 const hit=a.hit;hit.length=0
 const mark=(id,p,q,w,first=true)=>{
  if(first)a.joints[id]=at(p)
  if(!(a.removed&(1<<id)))hit.push({id,p:at(p),q:at(q),r:w*s})
 }
 mark(0,place(head,headQ,[0,-.093,0]),place(head,headQ,[0,.111,0]),a.plate[0]?.309:.257)
 mark(1,hip,off([0,.134,0]),a.plate[1]?.469:.413)
 for(let j of sides){
  const id=j+2,leg=j+4,sign=j*2-1
  const shoulder=loc[3+j],elbow=loc[5+j],grip=loc[7+j],root=loc[9+j],knee=loc[11+j],foot=loc[13+j]
  mark(id,shoulder,elbow,a.plate[id]?.272:.178);mark(id,elbow,grip,.174,false)
  mark(leg,root,knee,.211);mark(leg,knee,foot,.181,false)
  const bootQ=Q().setFromUnitVectors(Y,knee.clone().sub(foot).normalize()).multiply(rot(.153,.237*sign,0))
  const blade=rot(PI*.5,a.yaw+sign*1.164,.008)
  limbs.push({id,leg,sign,root,foot,knee,shoulder,elbow,grip,blade,sword:j===0&&!!a.weapon,bootQ})
 }
 return {s,at,frame:Q(),torsoQ,waistQ,headQ,head,hip,torso,off,limbs,t,action:{lead:-1}}
}

