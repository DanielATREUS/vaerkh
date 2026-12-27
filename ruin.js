// A deterministic load graph and breakable rigid pieces. Coordinates stay in world space during recall.
import {T,V,Q,M,PI,TAU,Y,Z,P,place,vec,rot,quat,pose,aim,clamp,smooth,mix,ease,polar,tint,random} from './forge.js'
import {causeway} from './causeway.js'
import {watch} from './wardens.js'
import {penance} from './vault.js'
import {mourner} from './effigy.js'
import {drawCut} from './fracture.js'
import {PANES} from './beast.js'
export const FIXED=0,FALL=1,SEEK=2,HOME=3,GONE=4
const half=V(.5,.5,.5),sides=[-1,1]
const noop=()=>{}
function asVec(a){return typeof a==='number'?V(a,a,a):vec(a)}
const aRay=new T.Ray(),hitP=V(),inv=Q(),box=new T.Box3()
const defaultFx=[0,0,0,0]
export class Structure {
 constructor(bank,seed,emit=noop){
  this.bank=bank;this.emit=emit;this.rand=random(seed);this.nodes=[];this.roots=[];this.dirty=false
  this.locks=[];this.panes=[];this.recovered=[0,0];this.fallen=[false,false];this.broken=0;this.joints=0
  this.queue=[];this.revision=0;this.moving=[];this.elapsed=0;this.base=-5.4;this.life=0
  this.worldOffset=V();this.stationary=true
 }
 add(name,pos,s=1,supports=null,config={}){
  const pool=this.bank.pools.get(name),q=quat(config.q),p=vec(pos),scale=asVec(s)
  const bb=pool.geo.boundingBox,h=bb.getSize(V()).multiply(scale).multiplyScalar(.5)
  let center=bb.getCenter(V()).multiply(scale).applyQuaternion(q)
  const hp=config.hp??1
  const n={id:this.nodes.length,name,pool,p,q,scale,origin:p.clone(),oq:q.clone(),children:[],support:[],h,center,
   r:Math.min(11,h.length()),hp,max:hp,v:V(),w:V(),state:FIXED,age:0,stamp:0,hit:0,side:-1,pane:-1,anchor:false,
   mass:clamp(h.x*h.y*h.z*8,.08,16),spin:0,kind:'stone',heat:0,...config}
  n.q=q
  this.nodes.push(n)
  if(supports===null)this.roots.push(n)
  else this.attach(n,supports)
  if(n.anchor)this.locks.push(n)
  if(n.pane>=0)this.panes.push(n)
  return n
 }
 attach(child,parents){
  for(const p of (Array.isArray(parents)?parents:[parents])){
   if(p&&!child.support.includes(p)){p.children.push(child);child.support.push(p);this.joints++}
  }
 }
 bar(name,a,b,w,parents,c={}){
  a=vec(a);b=vec(b)
  return this.add(name,a,[w,w,a.distanceTo(b)],parents,{q:aim(a,b),...c})
 }
 chain(a,b,from,side,slack=.62){
  let count=Math.max(2,Math.floor(a.distanceTo(b)/.457)),last=from
  let look=aim([0,0,0],V().subVectors(b,a)).multiply(rot(PI/2))
  for(let i=0;i<count;i++){
   let f=(i+.5)/count,p=a.clone().lerp(b,f)
   p.y-=slack*4*f*(1-f)
   last=this.add('link',p,[.741,1.128,.801],last,{q:look.clone().multiply(rot(0,i%2?PI*.49:.151,0)),side,kind:'chain'})
  }
  return last
 }
 // A piece stands when at least one path reaches a footing. Checks are batched per impact.
 solve(origin,energy=1){
  if(!this.dirty)return 0
  this.dirty=false
  let mark=++this.revision,open=this.queue;open.length=0
  for(let r of this.roots)if(r.state===FIXED){r.stamp=mark;open.push(r)}
  for(let i=0;i<open.length;i++)for(let n of open[i].children){
   if(n.stamp!==mark&&n.state===FIXED){n.stamp=mark;open.push(n)}
  }
  let collapse=0
  for(let n of this.nodes)if(n.state===FIXED&&n.stamp!==mark){this.drop(n,origin,energy,false);collapse++}
  if(collapse>6)this.emit('collapse',{p:origin,count:collapse})
  for(let i=0;i<2;i++)if(this.tops&&!this.fallen[i]&&this.tops[i].state!==FIXED){
    this.fallen[i]=true
    // Sawing through the lintel itself is a valid shortcut. Losing that weight
    // rips out both tensioned plugs. Flush this new batch before the next tick.
    for(let n of this.locks)if(n.kind==='anchor'&&n.side===i&&n.state===FIXED)this.drop(n,origin,energy*.927,true)
    this.emit('tower',{p:this.tops[i].p.clone(),side:i})
  }
  return collapse+(this.dirty?this.solve(origin,energy):0)
 }
 drop(n,at,energy,direct){
  if(!n||n.state!==FIXED)return
  let r=this.rand
  n.state=FALL;n.age=0;this.broken++;this.moving.push(n)
  let d=V().subVectors(n.p,at),rad=d.length()
  if(rad<.01)d.set(r()-.5,r(),.4+r())
  d.normalize()
  let power=energy*(direct?5.74:2.86)/(1+.095*rad)
  let sway=(n.side===0?-1:n.side===1?1:0)
  n.v.set((r()-.5)*3.08+sway*(.61+Math.max(0,n.p.y)*.093),r()*1.97-.246,(r()-.35)*3.177)
   .addScaledVector(d,power).multiplyScalar(1.13/Math.pow(n.mass,.107))
  n.w.set(r()-.5,r()-.5,r()-.5).multiplyScalar((direct?7.46:4.7)/(1+n.mass*.17))
  if(n.motion)n.v.addScaledVector(n.motion,.74)
  if(n.kind==='mask'&&!this.stationary){
   n.v.y-=12.11;n.v.x+=14.646;n.v.z-=7.24
   n.w.z=1.14;n.w.x=.31
  }
  n.w.z-=sway*.46;n.drag=r()*.29+.27
  n.hit=direct?1:.21;n.delay=direct?0:Math.min(.347,.023*rad)*(.81+.37*r())
  if(n.pane>=0)n.hover=.61+1.23*r()
  if(n.anchor||n.kind==='chain'||n.pane>=0){
   if(n.anchor)this.emit('snap',n)
   else if(direct)this.emit(n.pane>=0?'glass':'chain',n)
  }
  if(direct)this.dirty=true
  if(this.city)this.onDetach?.(n,direct,at)
  if(n.owner&&direct){
   const guard=n.owner
   if(n===guard.helm||n===guard.torso){
    if(guard.waist.state===FIXED)this.drop(guard.waist,at,energy*.773,true)
    this.emit('guard',n)
   }
  }
 }
 scar(n,at){
  if(!this.city||n.pane>=0||n.shielded||n.anchor||n.kind==='pulse'||n.name==='thread')return
  // Project broad cuts onto the actual bounds, not the centre of the structure.
  const local=at.clone().sub(n.p).sub(n.center).applyQuaternion(inv.copy(n.q).invert())
  local.clamp(hitP.copy(n.h).negate(),n.h)
  n.scar=local.add(hitP.copy(n.center).applyQuaternion(inv))
 }
 hit(n,power,at,energy=1,blast=0){
  if(!n||n.state!==FIXED||n.shielded)return 0
  const before=this.broken;n.hp-=power;n.hit=.97
  this.scar(n,at)
  if(n.hp<=0)this.drop(n,at,energy,true)
  if(blast>0){
   for(let other of this.nodes){
    if(n===other||other.shielded||other.state!==FIXED)continue
    let dist=other.p.distanceTo(at)-Math.min(other.r*.51,1.03)
    if(dist>blast)continue
    other.hit=.76;other.hp-=power*(other.anchor?.166:.79)*clamp(1-dist/blast,.17,1)
    if(other.hp<=0)this.drop(other,at,energy,true)
   }
  }
  this.solve(at,energy)
  return this.broken-before
 }
 // In town every targetable fixed piece has a stable rest transform. Include
 // thin ornaments and glass here even when walkers can pass through them.
 // Movement during collapse makes a piece untargetable until full repair.
 indexRay(n){
  if(!this.rayGrid){this.rayGrid=new Map();this.castID=0;this.targets=[]}
  const i=Math.floor((n.cx-n.rx)*.25),j=Math.floor((n.cz-n.rz)*.25)
  const u=Math.floor((n.cx+n.rx)*.25),v=Math.floor((n.cz+n.rz)*.25)
  for(let z=j;z<=v;z++)for(let x=i;x<=u;x++){
   const k=x+128*z
   if(!this.rayGrid.has(k))this.rayGrid.set(k,[])
   this.rayGrid.get(k).push(n)
  }
  n.lastRay=0
 }
 along(ray,range,inflation){
  if(!this.rayGrid||range>20||this.worldOffset.lengthSq())return this.nodes
  const p=ray.origin,t=ray.direction
  // The projection of an oriented cube can increase by sqrt(3) per
  // unit of local padding. Anchors also have a small catch radius.
  const pad=(inflation+.121)*1.733
  const x=p.x+range*t.x,z=p.z+range*t.z
  const i=Math.floor((Math.min(p.x,x)-pad)*.25),j=Math.floor((Math.min(p.z,z)-pad)*.25)
  const u=Math.floor((Math.max(p.x,x)+pad)*.25),v=Math.floor((Math.max(p.z,z)+pad)*.25)
  const out=this.targets,id=++this.castID
  out.length=0
  for(let b=j;b<=v;b++)for(let a=i;a<=u;a++){
   const group=this.rayGrid.get(a+128*b)
   if(group)for(let n of group)if(n.lastRay!==id){n.lastRay=id;out.push(n)}
  }
  return out
 }
 // Cast against oriented bounds in world space with a small margin for hot bolts.
 cast(ray,range=Infinity,inflation=0,accept=null){
  let best=null,near=range
  let testRay=aRay
  for(let n of this.along(ray,range,inflation)){
   if(n.state!==FIXED||n.ignore||(accept&&!accept(n)))continue
   hitP.copy(n.p).add(n.center).add(this.worldOffset)
   let extra=inflation+(n.anchor?.12:0),r=n.r+extra
   if(ray.distanceSqToPoint(hitP)>r*r)continue
   inv.copy(n.q).invert()
   testRay.origin.subVectors(ray.origin,hitP).applyQuaternion(inv)
   testRay.direction.copy(ray.direction).applyQuaternion(inv)
   box.max.copy(n.h).addScalar(extra)
   box.min.copy(box.max).negate()
   if(!testRay.intersectBox(box,hitP))continue
   if(n.aperture&&Math.abs(hitP.x)<.803-extra&&hitP.y> -1.063+extra&&hitP.y<.796-extra)continue
   let d=testRay.origin.distanceTo(hitP)
   if(d<near||best&&d===near&&n.id<best.id){best=n;near=d}
  }
  return best?{node:best,d:near,p:ray.at(near,V()),local:ray.at(near,V()).sub(this.worldOffset)}:null
 }
 call(n,fast){
  if(n.state!==FALL||n.pane<0)return
  n.state=SEEK;n.age=0;n.start=n.p.clone();n.fromQ=n.q.clone()
  n.delay=(n.pane%10)*.038+(n.pane/10|0)*.087+this.rand()*.219
  n.duration=fast?1.163:1.817
  let side=n.side*2-1
  n.bend=V(side*(1.533+this.rand()*2.236),3.591+this.rand()*3.227,1.7+this.rand()*5.833)
 }
 recall(fast=true){
  let count=0
  for(let n of this.panes)if(n.state===FALL){this.call(n,fast);count++}
  if(count)this.emit('recall',{count})
  return count
 }
 step(dt,auto=true){
  this.elapsed+=dt
  if(this.city)this.faults?.tick(dt)
  for(let n of this.nodes)if(n.hit>0)n.hit=Math.max(0,n.hit-4.3*dt)
  let recalled=0
  for(let n of this.moving){
   if(n.state>=HOME||n.fallbody)continue
   n.age+=dt
   if(n.age<n.delay)continue
   let t=n.age-n.delay
   if(n.state===SEEK){
    if(t>=n.duration){
     n.state=HOME;this.recovered[n.side]++
     this.emit('locked',n)
    }
    continue
   }
   if(n.pane>=0){
    // Wards buoy detached leadlight just above the furnace until the bell calls it back.
    n.v.y+=(-11.6+clamp((n.hover+1.95-n.p.y)*7,0,56))*dt
    n.v.y*=Math.exp(-dt*(n.p.y<4?2.54:.534))
    n.v.x*=Math.exp(-1.22*dt);n.v.z*=Math.exp(-.91*dt)
    if(auto&&t>(this.fallen[n.side]?2.42:5.21)){this.call(n,false);recalled++;continue}
   }else{
    n.v.y-=(this.stationary?17.9:this.boss?9.46:6.173)*dt;n.v.multiplyScalar(Math.exp(-n.drag*dt))
    if(n.p.y<this.base&&this.stationary){
     if(this.city&&n.v.y<-6&&!n.impacted){n.impacted=true;this.onGround?.(n)}
     n.p.y=this.base
     if(n.v.y<0)n.v.y*=-.226
     n.v.x*=.8;n.v.z*=.78;n.w.multiplyScalar(.62)
     if(Math.abs(n.v.y)<.25)n.v.y=0
    }
    if(t>5.1||n.p.y<-36){n.state=GONE;continue}
   }
   n.p.addScaledVector(n.v,dt)
   n.q.premultiply(rot(n.w.x*dt,n.w.y*dt,n.w.z*dt)).normalize()
  }
  if(this.city&&this.moving.length>72&&this.moving.some(n=>n.state>=HOME))this.moving=this.moving.filter(n=>n.state<HOME)
  if(recalled>=1)this.emit('auto',{count:recalled})
 }
 draw(dragon=null,options={}){
  let bank=this.bank,off=this.worldOffset
  for(let n of options.subset||this.nodes){
   if(n.state===GONE)continue
   let q=n.q,s=n.scale,p=n.p,fx=defaultFx
   if(n.state===SEEK||n.state===HOME){
    if(!dragon)continue
    let slot=dragon.sockets[n.side][n.pane]
    if(n.state===HOME){p=slot.p;q=slot.q;s=slot.s;fx=[0,.184,0,-2]}
    else{
     let k=clamp((n.age-n.delay)/n.duration),u=smooth(k),a=Math.sin(PI*u)
     p=n.p.copy(n.start).lerp(slot.p,u).addScaledVector(n.bend,a)
     q=n.q.copy(n.fromQ).slerp(slot.q,u).multiply(rot(0,TAU*u*(n.pane%2?1:-1),0))
     s=n.scale.clone().lerp(slot.s,u)
     fx=[0,k*.46,.488*a,0]
    }
   }else{
    let blink=n.anchor&&!n.shielded?.018+.017*Math.cos(this.elapsed*6.46+n.id*.58):0
    if(n.shielded)fx=[n.hit*.22,0,.027,.91]
    else if(n.hit||blink||n.heat||n.pane>=0||n.kind==='chain')fx=[n.hit+blink+n.heat,0,n.pane>=0&&n.state===FALL?.42:0,n.pane>=0?.31:0]
    if(n.spin&&n.state===FIXED)q=q.clone().multiply(rot(0,0,this.elapsed*n.spin))
    if(n.state===FALL&&n.pane<0&&n.age>4.11)s=n.scale.clone().multiplyScalar(Math.max(.003,1-smooth(n.age-4.11)))
    if(!this.stationary)p=p.clone().add(off)
   }
   if(options.filter&&!options.filter(n))continue
   if(this.city&&n.scar){
    const value=32+2*Math.round(14*clamp(1-n.hp/n.max))+Math.min(1,n.hit)
    fx=[n.scar.x,n.scar.y,n.scar.z,-value]
   }else if(n.fallbody&&n.hit)fx=[n.hit*.126,0,0,0]
   if(n.iron)fx=[n.hit,0,0,-1]
   if(this.boss&&n===this.hearth&&this.weak)fx=[n.hit,.911,.58,0]
   if(n.split&&n.state===FALL)drawCut(bank,n,p,q,s)
   else bank.draw(n.pool,p,q,s,fx)
  }
 }
}
const either=(l,j)=>l.filter((a,i)=>Math.abs(i-j)<=1)
export function makeAbbey(bank,emit,seed=5743,town=false){
 let w=new Structure(bank,seed,emit)
 let r=w.rand
 w.tops=[];w.spines=[];w.idols=[]
 const add=(...args)=>w.add(...args)
 const block=()=> 'block'+(r()*4|0)
 // The two load paths in each belfry share the cornice. Removing either alone makes the other critical.
 for(let side=0;side<2;side++){
  let sign=side*2-1,x=sign*9.34,z=-10.95
  let feet=[]
  for(let col=0;col<4;col++){
   let xx=x+(col-1.5)*1.294,last=null
   for(let j=0;j<5;j++)last=add(block(),[xx,-4.75+1.5*j,z],[1.294,1.5,3.279],last,{side,hp:3})
   feet.push(last)
  }
  let locks=[]
  for(let a=0;a<2;a++){
   let s=sides[a],xx=x+s*1.329
   let footing=add('rib',[xx,2.1,z],[2.671,.37,3.7],feet.slice(a*2,a*2+2),{side,hp:3})
   let pin=add('lock',[xx,3.479,z+1.635],[1.003,1.178,.964],footing,{side,anchor:true,kind:'anchor',hp:6})
   locks.push(pin)
   add('pier',[xx,3.469,z-.48],[1.41,1.346,2.331],pin,{side,hp:3})
   for(let j of sides)w.bar('tube',[xx+s*.264,2.221,z+j*.615],[xx+s*.62,4.59,z+j*.695],.168,pin,{side})
  }
  let beam=add('rib',[x,4.851,z],[5.731,.766,3.657],locks,{side,hp:10})
  w.tops.push(beam)
  let last=[beam,beam,beam,beam]
  let frame=[]
  for(let row=0;row<4;row++){
   let y=6.064+row*1.718
   let posts=[]
   for(let col=0;col<4;col++){
    let xx=x+(col%2?1:-1)*2.399,zz=z+(col<2?1.49:-1.49)
    let post=add('pier',[xx,y,zz],[1.04,.953,1.083],last[col],{side,hp:2.6})
    posts.push(post)
    if(row===0||row===3)add('needle',[xx,y+.767,zz],.388,post,{side})
   }
   if(row===0)w.spines.push(posts[sign===1?0:1])
   frame.push(posts)
   for(let j=0;j<10;j++){
    let i=row*10+j,d=i%3,front=j<5,xx=x+(j%5-2)*.859,zz=z+(front?1.577:-1.574)
    let parent=front?posts.slice(0,2):posts.slice(2,4)
    add('pane'+d,[xx,y,zz],[.932,.884,.914],parent,{side,pane:i,kind:'pane',q:front?[0,0,PI]:[0,PI,PI]})
   }
   for(let j of sides){
    let xx=x+j*2.39
    for(let k=0;k<2;k++)add('pier',[xx,y,z-.56+1.12*k],[.62,.927,1.27],posts[j===1?1:0],{side,q:[0,j*PI/2,0]})
   }
   last=posts
  }
  for(let j of sides){
   for(let k=0;k<2;k++)add('arch',[x+j*1.22,12.41,z+(k?1.51:-1.51)],[1.214,1.32,.834],last,{side})
  }
  let header=add('rib',[x,13.43,z],[5.872,.72,3.903],last,{side,hp:4})
  let platform=add('rib',[x,13.89,z],[5.226,.34,3.582],header,{side,hp:3})
  add('bell',[x,11.833,z],1.27,header,{side,kind:'bell',hp:2})
  add('spire',[x,14.536,z],[1.771,2.978,1.776],platform,{side,hp:3})
  for(let s of sides)for(let k of sides)add('spire',[x+s*2.334,14.44,z+k*1.479],.829,platform,{side,hp:1.6})
  for(let j=0;j<2;j++){
   let p=add('wheel',[x,8.739,z+(j?1.858:1.7)],j?1.474:1.817,frame[1].slice(0,2),{side,spin:j?.127:-.09,hp:2})
   if(j===1)add('bell',[x,8.816,z+2.013],.963,p,{side})
  }
  for(let j=0;j<3;j++)w.bar('tube',[x+sign*(2.5+.327*j),1.68,z-.81],[x+sign*(2.5+.327*j),8.43-j*1.363,z-.81],.226,frame[0][sign>0?1:0],{side})
  w.chain(V(x-sign*2.496,7.653,z+1.71),V(sign*1.298,8.28,-11.33),w.spines[side],side,1.19)
  w.chain(V(x-sign*2.449,11.954,z+1.71),V(sign*2.123,10.049,-12.848),frame[3][sign>0?0:1],side,.67)
 }
 // Rose gate. Its charged eye is fed by both belfries.
 let posts=[]
 for(let j=0;j<6;j++){
  let x=(j-2.5)*1.73,z=-12.17
  let last=null
  for(let k=0;k<4;k++)last=add(block(),[x,k*1.586-4.819,z],[1.752,1.586,3.887],last,{hp:3})
  posts.push(last)
 }
 let bed=add('rib',[0,.969,-11.97],[10.981,.69,4.623],posts,{hp:8})
 let keep=w.keystone=add('night',[0,3.664,-11.633],[6.461,4.866,3.648],null,{hp:12,shielded:true})
 w.eye=add('rose',[0,4.749,-8.886],2.362,keep,{anchor:true,hp:13,kind:'heart',shielded:true})
 add('wheel',[0,4.75,-9.323],2.686,w.eye,{spin:-.126,hp:3,ignore:true})
 add('wheel',[0,4.75,-9.134],2.272,w.eye,{spin:.18,hp:3,ignore:true})
 for(let s of sides){
  let base=add('rib',[s*3.514,1.39,-9.97],[1.421,.453,1.81],bed,{hp:3})
  for(let j=0;j<2;j++)base=add('pier',[s*3.514,j*2.091+2.63,-9.97],[1.87,1.128,2.117],base,{hp:2})
  add('spire',[s*3.514,5.596,-9.97],[.849,.961,.849],base,{hp:2})
  for(let j=0;j<4;j++)add('pier',[s*(4.42+j*.863),1.122,-11.453],[1.27,1.85,1.933],bed,{hp:2})
  add('arch',[s*5.61,3.249,-11.43],[1.713,1.177,1.519],bed,{hp:2})
  for(let j=0;j<3;j++){
   let x=s*(4.284+j*.627)
   w.bar('tube',[x,1.176,-10.622],[x,5.276-.49*j,-10.622],.237,bed)
  }
  w.chain(V(s*1.984,4.841,-8.287),V(s*7.565,3.516,-9.416),w.tops[s===1?1:0],s===1?1:0,.454)
 }
 w.drawbridge=[]
 if(!town)for(let j=-4;j<=4;j++)for(let i=0;i<3;i++){
  let plank=add('plank',[j*2,1.045,5.646+i*2],1,null,{hp:2.24,kind:'deck'})
  w.drawbridge.push(plank)
  if(!i){
   let post=add('rail',[j*2,.992,4.68],.81,plank,{kind:'rail'})
   if(j<4)w.bar('tube',[j*2,1.796,4.68],[(j+1)*2,1.796,4.68],.054,post,{kind:'rail'})
  }
 }
 // Flying buttresses, pipes and breakable peripheral structures.
 for(let s of sides){
  for(let i=0;i<4;i++){
   let x=s*(13.836+3.161*i),z=-10.806-i*1.41,h=3.703
   let last=null
   for(let k=0;k<5;k++)last=add('pier',[x,k*2.41-6.553,z],[2.044,1.312,2.651],last,{hp:2.24})
   add('arch',[x-s*1.504,h,z],[1.571,1.535,1.329],last,{hp:2})
   add('spire',[x,4.237,z],[.76,.772+i*.44,.769],last,{hp:2})
   if(i<3)w.bar('tube',[x,2.312,z],[x+s*3.164,2.312,z-1.407],.211,last)
  }
 }
 for(let side of [0,1])mourner(w,side)
 penance(w)
 if(!town){watch(w);causeway(w)}
 return w
}

