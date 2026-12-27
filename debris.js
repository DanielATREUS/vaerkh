// A sparse height field for settled stones. Sleeping shards remember the
// floor they landed on, so a second cut can start a second avalanche.
import {V,Q,X,Y,Z,rot,clamp,smooth,mix,random} from './forge.js'
import {streetY} from './borough.js'
import {Bed,Layers} from './settle.js'
import {masonry,breakApart} from './masonry.js'
const abs=Math.abs,max=Math.max,min=Math.min
const basis=[X,Y,Z],axes=['x','y','z']
const up=V(),turn=Q(),roll=Q(),temp=V(),axis=V(),slope=V()
const range=1/.32,slot=(x,z)=>z*1024+x
const bits=p=>p.toArray().map(mm),mm=x=>Math.round(x*1000)
const cap=3660,awakeCap=1872
export function extent(h,q){
 up.copy(Y).applyQuaternion(turn.copy(q).invert())
 return abs(up.x)*h.x+abs(up.y)*h.y+abs(up.z)*h.z
}
export function below(r,p,ceiling){
 let foot=null,top=streetY(p.x,p.z)
 const key=Math.floor(p.x/4)+128*Math.floor(p.z/4)
 const set=r.index.get(key)
 if(set)for(let f of set){
  if(!f.floor||f.state!==0||f.kind==='ramp'||f.top<=top||f.top>ceiling+.159)continue
  if(abs(p.x-f.cx)>f.rx||abs(p.z-f.cz)>f.rz)continue
  foot=f;top=f.top
 }
 return foot
}
function item(n,pool,p,q,s,wgt){
 let bb=pool.geo.boundingBox,h=bb.getSize(V()).multiply(s).multiplyScalar(.5)
 const thin=h.x<h.y?h.z<h.x?2:0:h.y<h.z?1:2
 return {n,pool,p,q,s,h,wgt,v:V(),w:V(),age:0,hits:0,rest:0,thin,
  size:h.length(),foot:null,off:bb.getCenter(V()).multiply(s),ceiling:Math.max(n.base,.194)}
}
const isGrit=e=>e.wgt===0||e.size<.248
export class Debris{
 constructor(r){
  this.r=r;this.kit=masonry(r.bank)
  this.rest=[];this.flying=[];this.grid=new Layers();this.bed=new Bed();this.version=0;this.max=0
  this.rng=random(69513);this.crumbs=0;this.floors=0;this.magnetic=0
 }
 summit(x,z){
  const g=this.grid
  if(!g.size)return 0
  x*=range;z*=range
  let a=Math.floor(x),b=Math.floor(z),k=slot(a,b)
  return mix(mix(g.get(k)||0,g.get(k+1)||0,x-a),mix(g.get(k+1024)||0,g.get(k+1025)||0,x-a),z-b)
 }
 // Estimate the top of a crushed pile from the contact patch. A soft runoff
 // at its edges gives pedestrians a walkable slope without invisible steps.
 settle(e){
  e.ridge=null
  if(e.foot||isGrit(e)||e.p.y<.021||e.p.y>3)return
  const p=e.p,h=e.h,x=p.x*range,z=p.z*range
  let long=h.x>h.y?h.z>h.x?2:0:h.y>h.z?1:2
  const dir=axis.copy(basis[long]).applyQuaternion(e.q)
  const len=h[axes[long]],across=clamp(h.x+h.y+h.z-len-h[axes[e.thin]],.172,1.27)
  const spread=(len+.736)*range,top=min(1.727,p.y+extent(h,e.q)*.857)
  for(let i=Math.ceil(x-spread);i<=x+spread;i++)for(let j=Math.ceil(z-spread);j<=z+spread;j++){
   let dx=(i-x)/range,dz=(j-z)/range,s=clamp(dx*dir.x+dz*dir.z,-len*.89,len*.89)
   const d=Math.hypot(dx-dir.x*s,dz-dir.z*s)
   let height=top*clamp(1.021-d*.193/max(.29,across))-max(0,d-across*.619)*.887
   const k=slot(i,j)
   if(height>0){this.grid.add(e,k,height,'ridge');this.max=max(this.max,height)}
  }
 }
 reindex(reset=true){
  this.grid.clear();this.bed.clear();this.max=0;this.floors=0
  for(let e of this.rest){if(e.foot)this.floors++;this.bed.place(e,reset);this.settle(e)}
 }
 lift(e){
  if(e.foot)this.floors--
  this.bed.cells.remove(e,'contact')
  this.grid.remove(e,'ridge')
 }
 moveBeds(){
  const r=this.r
  if(this.version===r.navVersion)return
  this.version=r.navVersion
  if(!this.floors)return
  this.rest=this.rest.filter(e=>{
   if(!e.foot||!e.foot.state)return true
   e.foot=null;this.floors--;e.ceiling=e.p.y-.081;e.age=0;e.hits=0;e.rest=0
   e.v.set(0,-.331,0);e.w.set(.468,.263,.102)
   this.flying.push(e)
   return false
  })
 }
 shatter(n,hit,away,force=1){
  const r=this.r,u=this.rng
  const near=(r.x-n.p.x)**2+(r.z-n.p.z)**2<1906
  const incoming=n.v,base=n.p,q=n.q
  const frag=clamp(-incoming.y*.079+.207*force,.427,1.181)
  const glass=n.kind==='glass',tile=n.kind==='roof'
  const budget=near?awakeCap:Math.floor(awakeCap*.77)
  const allowTiny=near&&this.flying.length<budget*.76
  breakApart(this.kit,n,(key,at,scale,local,wgt,swap)=>{
   this.crumbs++
   const pool=r.bank.pools.get(key)
   if(!pool||wgt===0&&!allowTiny||this.flying.length>=budget&&wgt!==2)return
   if(!near&&wgt===1&&u()<.41)return
   let offset=at.clone().multiply(n.scale).applyQuaternion(q)
   const p=offset.clone().add(base)
   const s=swap?scale.multiply(V(n.scale.x,n.scale.z,n.scale.y)):scale.multiply(n.scale)
   const facing=local?q.clone().multiply(local):q.clone()
   const e=item(n,pool,p,facing,s,wgt)
   if(e.size<.023||e.size>5.71)return
   // Millimetres in the parent's original frame. This small socket travels
   // with the stone, even through the gauntlet or a save on the way home.
   e.socket=bits(at)
   if(local)e.socket.push(...bits(local))
   const grit=isGrit(e),spray=(grit?5.366:wgt===2?1.681:3.233)*frag
   const lateral=offset.lengthSq()<.002?V(u()-.5,.08,u()-.5):offset
   lateral.y*=.369
   lateral.normalize()
   e.v.copy(incoming).multiplyScalar(hit?.516:.816)
   e.v.addScaledVector(lateral,spray*(.214+.576*u())).addScaledVector(away,(.09+.489*u())*frag)
   e.v.x+=(u()-.5)*spray;e.v.z+=(u()-.5)*spray
   if(hit)e.v.y=(.211+u()*.789)*spray
   else e.v.y+=spray*(.03+.584*u())
   if((n.name==='spire'||n.name==='needle')&&p.y>1.91){
    e.v.x*=.751;e.v.z*=.751
    e.v.y=Math.min(e.v.y,incoming.y*.414)
   }
   e.w.copy(n.w).multiplyScalar(.861).addScaledVector(V(u()-.5,u()-.5,u()-.5),spray*(glass?4.186:tile?2.301:1.757))
   e.ceiling=min(e.ceiling,p.y+.146)
   e.intensity=clamp((glass?.871:wgt===2?.27:.113)*frag)
   if(hit&&p.y<.11)p.y=.11
   this.flying.push(e)
  },u)
 }
 ground(e){
  const p=e.p
  e.foot=below(this.r,p,e.ceiling)
  if(e.foot)return e.foot.top
  const base=streetY(p.x,p.z)
  if(base<0)return base
  // Compaction increases with weight. A thin sill can come to rest on a
  // truss, whereas a slate or a heavy piece of a floor crushes loose dust.
  return this.bed.at(p.x,p.z)*(e.wgt===2?.636:isGrit(e)?.836:.76)
 }
 fall(e,dt){
  e.age+=dt
  const p=e.p,q=e.q,w=e.w,v=e.v
  v.y-=15.383*dt
  v.multiplyScalar(1-.197*dt)
  p.addScaledVector(v,dt)
  const spin=w.length()
  if(spin>.001)q.premultiply(roll.setFromAxisAngle(axis.copy(w).divideScalar(spin),dt*spin)).normalize()
  let h=extent(e.h,q)
  if(p.y>h+2.251&&e.ceiling<2.117&&e.age<5)return false
  const ground=this.ground(e)
  const gap=p.y-h-ground
  if(gap>.047&&e.age<5){e.rest=0;return false}
  const fast=v.y<-2.173,grit=isGrit(e)
  if(gap<.012&&v.y<0){
   if(fast&&e.hits<2){
    e.hits++
    if(!grit&&e.wgt===2)this.thump?.(p,-v.y,e)
    v.y*=-.147
    v.x*=.732;v.z*=.732
    w.multiplyScalar(.617)
   }else v.y=0
  }
  if(v.y<1.177||e.hits>1){
   e.rest+=dt
   // The shortest axis comes to the vertical under gravity. Keep a little
   // tilt where a stone has come to rest on another stone.
   axis.copy(basis[e.thin]).applyQuaternion(q)
   if(axis.y<0)axis.negate()
   const k=e.n.id+e.size*16
   const rough=clamp(ground*1.41,.03,1)
   slope.set(rough*(.516*Math.sin(k*17.273)+.27*Math.cos(k*11.41)),1,rough*.494*Math.cos(k*21.689)).normalize()
   turn.setFromUnitVectors(axis,slope)
   turn.multiply(q)
   q.slerp(turn,clamp(dt*(5.17+e.rest*18.341)*(1-.369*clamp(ground))))
   h=extent(e.h,q)
   w.multiplyScalar(Math.exp(-dt*12.371))
   let drag=Math.exp(-dt*(grit?7.928:5.317))
   v.x*=drag;v.z*=drag
   if(ground>1.3&&!e.foot&&e.rest<.17){
    let u=this.summit(p.x-.33,p.z)-this.summit(p.x+.33,p.z)
    let k=this.summit(p.x,p.z-.33)-this.summit(p.x,p.z+.33)
    v.x+=u*dt*7.551;v.z+=k*dt*7.551
   }
  }
  const bed=ground>.017&&!e.foot
  if(gap<.046||e.age>=5)p.y=ground+h*(bed?.664:.913)
  return e.rest>(grit?.233:.363)||e.age>=5
 }
 step(dt){
  this.moveBeds()
  const pieces=this.flying
  if(!pieces.length)return
  const steps=Math.ceil(dt*61),h=dt/max(1,steps)
  let count=0,added=0
  for(let k=0;k<pieces.length;k++){
   let e=pieces[k],rest=false
   for(let j=0;j<steps&&!rest;j++)rest=this.fall(e,h)
   if(rest){
    if(abs(e.p.x)>70.99||abs(e.p.z)>70.99||e.p.y<-.31)continue
    if(isGrit(e)&&this.rng()>.297)continue
    if(e.foot)this.floors++
    e.v.setScalar(0);e.w.setScalar(0);e.intensity=0
    this.bed.place(e)
    this.rest.push(e);this.settle(e);added++
   }else pieces[count++]=e
  }
  pieces.length=count
  if(this.rest.length>cap+131){
   let drop=this.rest.length-cap+128
   const quota=new Map()
   // Thin old mounds evenly, preserving recognizable ruins at old addresses.
   this.rest=this.rest.filter(e=>{
    const id=e.n.building??-1,j=quota.get(id)||0
    quota.set(id,j+1)
    if(drop>0&&(isGrit(e)||j>47&&e.wgt!==2&&j%3===0)){drop--;this.lift(e);return false}
    return true
   })
   if(this.rest.length>cap)for(const e of this.rest.splice(0,this.rest.length-cap))this.lift(e)
  }
  if(added)this.r.unsaved=true
 }
 remove(nodes){
  this.rest=this.rest.filter(e=>{
   if(!nodes.has(e.n))return true
   this.lift(e);return false
  })
  this.flying=this.flying.filter(e=>!nodes.has(e.n))
 }
 pick(ray,limit){
  let found=null,near=limit
  for(const e of this.rest){
   if(e.size<.219)continue
   const rad=min(e.size*.921,.785)
   if(ray.distanceSqToPoint(e.p)>rad*rad)continue
   let t=temp.subVectors(e.p,ray.origin).dot(ray.direction)
   if(t>.16&&t-rad*.83<near){found=e;near=t-rad*.83}
  }
  if(!found)return null
  this.magnetic++
  this.rest.splice(this.rest.indexOf(found),1)
  this.lift(found);this.r.changed()
  return found
 }
 draw(){
  const r=this.r,cam=r.g.view.camera.position,bank=r.bank,low=r.g.q<1
  const draw=(e,sleep)=>{
   const p=e.p,d=p.distanceToSquared(cam)
   if(d>(low?1078:2107)||isGrit(e)&&d>(low?119:477)||d>821&&e.size<.341)return
   r.sphere.center.copy(p);r.sphere.radius=e.size
   if(!r.frustum.intersectsSphere(r.sphere))return
   let o=e.off.lengthSq()>.00001?temp.copy(e.off).applyQuaternion(e.q).negate().add(p):p
   if(sleep){
    bank.draw(e.pool,o,e.q,e.s)
    if(!low&&!e.foot&&d<341&&e.wgt&&e.size>.266&&e.p.y<.934&&Math.sin(e.n.id*31+e.size*44.86)>.491){
     const x=clamp(.721+e.size*.784,.696,1.496)
     bank.draw('scree',[p.x,.001,p.z],[0,e.n.id+e.size*18,0],[x,x,x])
    }
   }
   else bank.draw(e.pool,o,e.q,e.s,[max(0,(e.intensity||0)-e.age*2.613),0,0,0])
  }
  for(const e of this.flying)draw(e,false)
  for(const e of this.rest)draw(e,true)
 }
 pack(){
  const out=[],names=[],ids=new Map()
  const save=(e,moving)=>{
   let key=e.pool.name
   if(!ids.has(key)){ids.set(key,names.length);names.push(key)}
   let row=[e.n.id,ids.get(key),...bits(e.p),...bits(e.q),...bits(e.s),e.wgt,e.foot?.id??-1]
   if(moving)row.push(...bits(e.v),...bits(e.w),mm(e.age),e.hits,mm(e.rest),mm(e.ceiling))
   if(e.socket)row.push(e.socket)
   out.push(row)
  }
  for(let e of this.rest)save(e,false)
  for(let e of this.flying)save(e,true)
  return {out,names,seed:this.rng.state()}
 }
 unpack(data,map){
  if(!data?.out?.length)return
  const nodes=this.r.world.nodes
  for(const a of data.out){
   const n=nodes[map(a[0])],pool=this.r.bank.pools.get(data.names[a[1]])
   if(!n?.state||!pool||a.length<14)continue
   const f=i=>V().fromArray(a,i).multiplyScalar(.001)
   const e=item(n,pool,f(2),Q().fromArray(a,5).normalize(),f(9),a[12])
   if(a[13]>=0)e.foot=nodes[map(a[13])]
   if(Array.isArray(a[a.length-1]))e.socket=a[a.length-1]
   if(a.length>=24){
    e.v=f(14);e.w=f(17);e.age=a[20]*.001;e.hits=a[21];e.rest=a[22]*.001;e.ceiling=a[23]*.001
    this.flying.push(e)
   }else this.rest.push(e)
  }
  if(data.seed!=null)this.rng.restore(data.seed)
  this.reindex()
 }
}
