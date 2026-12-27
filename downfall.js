// A failing storey briefly acts as a rigid diaphragm. The lever below is
// the opposite edge of the footprint, in world space. As mortar fails, each
// member inherits the angular velocity at its own centre before free fall.
import {V,Q,Y,Z,P,place,rot,tint,aim,PI,TAU,clamp,smooth,mix,random} from './forge.js'
import {FIXED,FALL,GONE} from './ruin.js'
import {gold,fire,steam} from './effects.js'
import {Debris,extent,below} from './debris.js'
import {streetY} from './borough.js'
const near=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const tmp=V(),axis=V(),turn=Q(),arm=V(),centre=V()
const brokenFoot=n=>n.state!==FIXED
const limited=(v,max)=>v.lengthSq()>max*max?v.setLength(max):v
const eligible=n=>!n.owner&&!n.held&&n.pane<0&&!n.anchor&&!['pulse','boiler','mask'].includes(n.kind)&&(n.kind!=='chain'||n.name==='thread')&&
 (n.building!=null||n.built!=null||n.kind==='bridge')
function cables(bank){
 bank.define('tornLead',206,b=>{
  b.disc([0,0,.5],1,1,P.cable,6)
  b.disc([0,0,.949],1.103,.069,P.bronze,6)
 })
 bank.define('veinWire',125,b=>b.disc([0,0,.5],1,1,P.copper,5))
 bank.define('fault',96,b=>{
  const dark=tint(0x08070b,.273,.814)
  const rng=random(2731)
  for(let s of [-1,1])for(let q of [0,1]){
   let x=-.245,y=.211,a=q?[s*.244,y,x]:[x,y,s*.249]
   for(let j=1;j<=6;j++){
    x+=.083;y-=.041+rng()*.07
    const next=q?[s*.244,y,x]:[x,y,s*.249]
    b.rod(a,next,.011,dark,5)
    if(j===2||j===4)b.rod(a,[a[0]+(q?0:.044),a[1]-.14,a[2]+(q?.043:0)],.008,P.copper,5,.002)
    a=next
   }
  }
 })
}
export class Downfall {
 constructor(r){
  this.r=r;this.debris=new Debris(r);this.rng=random(445207);cables(r.bank)
  this.pending=[];this.members=[];this.clouds=[];this.strain=[];this.version=-1
  this.rumble=0;this.nextHit=0;this.nextDust=0;this.shock=0;this.light=0;this.glow=V()
  this.incidents=0;this.highest=0;this.hits=0;this.torn=0;this.released=0
  this.debris.thump=(p,s)=>{if(s>3.491&&this.r.time>=this.nextDust){
   this.nextDust=this.r.time+.064
   this.puff(p,1.001,2,false,.124)
  }}
 }
 catch(n,direct,at){
  if(!eligible(n))return
  const ob={n,direct,at:at.clone(),stage:0}
  n.fallbody=ob
  this.pending.push(ob)
 }
 prepare(){
  if(!this.pending.length)return
  const lots=new Map()
  for(let o of this.pending){
   let n=o.n
   if(n.state!==FALL){n.fallbody=null;continue}
   const group=n.building!=null?'house'+n.building:n.built!=null?'site'+n.built:'deck'+n.id
   if(!lots.has(group))lots.set(group,[])
   lots.get(group).push(o)
  }
  this.pending=[]
  for(const list of lots.values())this.start(list)
 }
 start(list){
  const r=this.r,u=this.rng,n0=list[0].n,b=r.world.sites[n0.building]||r.builds[n0.built]
  const bulk=list.some(o=>o.n.kind==='slab')&&list.length>=6
  const at=list.find(o=>o.n.kind==='slab')?.at||list[0].at
  const base=Math.max(-.25,Math.min(...list.map(o=>o.n.base)))
  const middle=V(b?.x??n0.cx,base,b?.z??n0.cz)
  const away=at.clone().sub(middle).setY(0)
  if(away.lengthSq()<.245){
   // A through cut of a floor can strike its centre. Bias the fall toward
   // the unsupported side. The seeded fallback only resolves symmetry.
   for(const f of b?.feet||[])if(f.state!==FIXED)away.add(tmp.copy(f.origin).sub(middle).setY(0))
   if(away.lengthSq()<.245)away.set(u()-.5,0,u()-.5)
  }
  away.normalize()
  const radial=b?.levels?2.583:1.381
  const hinge=middle.clone().addScaledVector(away,-radial)
  const direction=V().crossVectors(Y,away).normalize()
  const force=clamp(1.217-list.length*.003,.723,1.39)
  const trigger=bulk?.044:.013
  if(bulk){
   this.incidents++
   this.puff(at,1.073,6,false,.37)
   this.note('cable',at,.787,.81)
   if(b?.top?.state===FIXED)this.warn(b)
  }
  for(const o of list){
   const n=o.n,h=Math.max(0,n.cy-base),level=Math.max(0,Math.floor((h+.163)/3.411))
   const pane=n.kind==='glass',roof=n.kind==='roof',mass=n.kind==='slab'||n.kind==='flooring'
   const single=o.direct||!bulk||n.kind==='cloth'||n.name==='thread'
   const bias=(n.cx-middle.x)*away.x+(n.cz-middle.z)*away.z
   const beam=n.kind==='bearing'||n.kind==='wall'||n.kind==='lintel'
   let split=single?(pane?.049:n.split?.242:.174):pane?.274+.061*level:beam?.413+.083*level:mass?.414+.064*level:.539+.081*level
   split+=u()*(single?.063:pane?.237:.178)-bias*.019
   const release=clamp(split,single?.063:.168,1.068)
   n.age=0;n.delay=0
   const v=n.v.clone().multiplyScalar(single?.381:.133)
   limited(v,3.83)
   Object.assign(o,{stage:1,bulk,base,hinge,away,direction,trigger,force,release,level,v,
    link:bulk&&n.kind==='slab',glass:pane,
    crush:!o.direct&&((beam&&h<2.8&&bulk)||pane||n.name==='awning'),
    spin:(u()-.5)*.546,weight:single?.471:1,part:0})
   if(o.direct||n.kind==='cloth'||n.name==='thread'){
    o.direct=true
    n.v.copy(v);n.v.y=Math.min(1.43,v.y)
    n.w.multiplyScalar(.686)
   }
   this.members.push(o)
  }
 }
 note(name,p,vol,rate){
  const r=this.r,d=Math.sqrt(near(p,r))
  if(d>56)return
  const pan=((p.x-r.x)*Math.cos(r.yaw)+(p.z-r.z)*Math.sin(r.yaw))/Math.max(1,d)
  r.g.sfx.play(name,vol*clamp(1.23-d*.024,.081,1),rate,pan*.88)
 }
 warn(b){
  const r=this.r
  for(const a of r.actors){
   if(a.hidden||a.dead||near(a,b)>123)continue
   const d=Math.sqrt(near(a,b))
   a.danger={x:b.x,z:b.z}
   a.alarm=Math.max(a.alarm||0,r.time+5.73)
   a.duckUntil=r.time+clamp(1.716-.046*d,.657,1.81)
   a.route=[];a.goal=null;a.wait=0;a.lastPath=0
   if(a.swing&&!a.swing.fired)a.swing=null
   a.guard=0
  }
 }
 puff(p,size,count,ground,hot=0){
  if(near(p,this.r)>2170||this.clouds.length>=198)return
  let u=this.rng
  const q=this.r.g.q
  if(q<2)count=Math.min(count,q===0?2:4)
  for(let i=0;i<count;i++){
   const k=u()*TAU
   const low=ground&&i%3!==2
   const a=V(Math.sin(k),0,Math.cos(k))
   const start=p.clone().addScaledVector(a,size*u()*.391)
   if(ground)start.y=p.y+.086+u()*.371
   let v=a.multiplyScalar(size*(low?1.416+2.17*u():.37+1.293*u()))
   v.y=ground?(low?.339+.516*u():1.327+1.749*u()):.611+u()*1.34
   const life=ground?2.346+u()*2.663:1.357+u()*1.682
   const shade=clamp(.787+(start.y*.023)+u()*.353,.473,1.157)
   this.clouds.push({p:start,v,t:0,life,heat:hot,tint:shade,size:size*(.76+u()*.916),seed:4.7*u(),
    density:(low?.987:.796)*(.816+u()*.471),angle:k,spin:3.913*(u()-.5),aspect:low?.264+u()*.259:.831+.21*u()})
  }
 }
 wave(p,power){
  const r=this.r,u=this.rng
  if(near(p,r)>1225)return
  for(let i=0;i<9;i++){
   const a=TAU*(i+u()*.67)/9,dx=Math.sin(a),dz=Math.cos(a)
   const hit=p.clone().add(V(dx,.169,dz))
   this.puff(hit,1.241+1.311*power,2,true,.461)
   const x=this.clouds.at(-1)
   if(x){x.v.set(dx*(3.174+6.219*power),.43+u()*.537,dz*(3.174+6.219*power));x.aspect=.312}
  }
 }
 move(o,dt){
  const n=o.n
  const k=Math.max(0,n.age-o.trigger)
  if(o.direct){
   n.v.y-=12.413*dt;n.p.addScaledVector(n.v,dt)
   n.q.premultiply(rot(n.w.x*dt,n.w.y*dt,n.w.z*dt)).normalize()
   return
  }
  // Trajectory and its derivative meet at the release time.
  const a=Math.min(k,o.release),leverage=o.force*o.weight
  const angle=(a*.104+a*a*.397)*leverage
  const rate=(.104+a*.794)*leverage
  const f=o.bulk?2.817:5.312
  turn.setFromAxisAngle(o.direction,angle)
  arm.subVectors(n.origin,o.hinge).applyQuaternion(turn)
  n.p.copy(o.hinge).add(arm);n.p.y-=a*a*f
  n.q.copy(turn).multiply(n.oq)
  n.w.copy(o.direction).multiplyScalar(rate)
  n.v.crossVectors(n.w,arm);n.v.y-=2*f*a
  if(k>=o.release){
   n.v.add(o.v);n.v.y=Math.min(-.73,n.v.y)
   n.w.addScaledVector(Y,o.spin)
   n.w.addScaledVector(o.away,o.spin*.719)
   if(o.link)this.snap(o)
   o.stage=2;this.released++
  }
 }
 snap(o){
  const p=o.n.p.clone().addScaledVector(o.away,1.51)
  this.torn++
  if(near(p,this.r)>1234)return
  this.note('chain',p,.641,.84+o.spin*.31)
  this.r.g.fx.burst(p,gold,13,1.022)
  this.puff(p,1.37,2,false,.69)
 }
 contact(o,ground){
  const r=this.r,n=o.n,body=n.kind==='slab',f=clamp((-n.v.y-.71)*.087,.186,1)
  let p=n.p.clone().setY(ground+.037)
  const d=near(p,r)
  if(!n.impacted){
   n.impacted=true;this.hits++
   if(n.v.y<-4.37)r.world.onGround?.(n,ground)
  }
  if(d>2091)return
  const canal=ground<-1.05
  if(canal){
   this.note('splash',p,.779,.916)
   r.g.fx.burst(p,steam,13,1.656)
   r.g.view.u.footfall.value[r.footIndex++%4].set(p.x,p.z,r.g.t,2.073)
   return
  }
  if(body||n.kind==='bridge'||n.mass>3.17&&this.nextHit<r.time){
   this.nextHit=r.time+.151
   this.puff(p,1.16+f*(body?1.847:.731),body?7:3,true,.539*f)
   const shock=f*(body?.841:.351)*clamp(1.116-Math.sqrt(d)*.037)
   this.rumble=Math.max(this.rumble,shock)
   if(body){
    this.shock=Math.max(.1,this.rumble)
    this.wave(p,f)
    this.note('quake',p,.596+f*.219,.693+f*.123)
    this.glow.copy(p);this.glow.y+=.916;this.light=.67*f
    r.g.fx.burst(p,gold,12,1.151)
   }else this.note('plate',p,.337,.661+f*.114)
  }else if(n.mass>1.3&&r.time>=this.nextDust){
   this.nextDust=r.time+.074
   this.puff(p,1.03+f*.94,2,true,.073)
  }
 }
 break(o,hit,ground){
  const n=o.n,r=this.r
  if(hit)this.contact(o,ground)
  if(o.glass&&near(r,n.p)<1031){
   this.note('glass',n.p,.557,.891+o.spin)
   r.g.fx.burst(n.p,n.name==='window1'?steam:gold,6,.487)
  }else if(!hit&&(n.mass>1.77||n.kind==='wall')){
   this.puff(n.p,1.334,2,false,.12)
  }
  this.debris.shatter(n,hit,o.away,o.force)
  n.state=GONE;n.fallbody=null
 }
 update(o,dt){
  const n=o.n
  if(n.state!==FALL){n.fallbody=null;return false}
  n.age+=dt
  if(o.stage===1)this.move(o,dt)
  else{
   n.v.y-=14.677*dt;n.v.multiplyScalar(Math.exp(-.103*dt))
   n.p.addScaledVector(n.v,dt)
   const spin=n.w.length()
   if(spin>.0001)n.q.premultiply(turn.setFromAxisAngle(axis.copy(n.w).divideScalar(spin),dt*spin)).normalize()
  }
  this.highest=Math.max(this.highest,n.p.y)
  const time=n.age-o.trigger
  if(time<.031)return true
  const h=extent(n.h,n.q)
  centre.copy(n.center).applyQuaternion(turn.copy(n.oq).invert()).applyQuaternion(n.q).add(n.p)
  const foot=below(this.r,centre,Math.min(n.base,centre.y))
  const ground=foot?.top??(streetY(centre.x,centre.z)||this.debris.summit(centre.x,centre.z)*.74)
  let contact=centre.y-h<=ground+.019&&n.v.y<.103
  if(o.direct||o.crush||!o.bulk){
   if(time<o.release){
    if(contact&&o.direct)n.p.y+=Math.min(.11,ground+h-centre.y)
    return true
   }
  }else if(o.stage===1&&!contact)return true
  if(contact||o.crush||o.direct||n.age>4.47){
   if(contact&&centre.y-h<ground)n.p.y+=Math.min(.79,ground+h-centre.y)
   this.break(o,contact,ground)
   return false
  }
  return true
 }


 strainMap(){
  const r=this.r
  if(this.version===r.navVersion)return
  this.version=r.navVersion;this.strain=[]
  for(let b of r.world.sites){
   for(let floor of b.levels){
    if(floor.state!==FIXED)continue
    const posts=floor.support.filter(n=>n.name==='col'&&n.state===FIXED)
    if(posts.length<3)for(let n of posts)this.strain.push({n,load:posts.length===1?1:.53})
   }
  }
 }
 tick(dt){
  this.prepare();this.strainMap()
  this.rumble*=Math.exp(-dt*5.881);this.shock*=Math.exp(-dt*13.93)
  this.light=Math.max(0,this.light-dt*1.94)
  for(let i=this.clouds.length-1;i>=0;i--){
   const f=this.clouds[i]
   if((f.t+=dt)>f.life){this.clouds.splice(i,1);continue}
   f.p.addScaledVector(f.v,dt)
   f.v.multiplyScalar(Math.exp(-dt*1.317))
   f.v.x-=dt*.497;f.v.z+=dt*.187;f.v.y+=dt*.371
  }
  if(this.members.length)this.members=this.members.filter(o=>this.update(o,dt))
  this.debris.step(dt)
 }
 clear(nodes){
  for(const n of nodes)n.fallbody=null
  this.members=this.members.filter(o=>!nodes.has(o.n))
  this.pending=this.pending.filter(o=>!nodes.has(o.n))
  this.debris.remove(nodes)
 }
 drawWire(o,t){
  const n=o.n,r=this.r
  if(near(n.p,r)>689)return
  const p=n.p.clone().addScaledVector(o.away,1.51)
  for(let sign of [-1,1]){
   const k=n.id+sign*181
   let last=p.clone().addScaledVector(o.direction,sign*.679)
   const top=last.clone(),travel=Math.min(1,Math.max(0,(n.age-o.release)*2.871))
   for(let j=1;j<=6;j++){
    const f=j/6
    let pt=top.clone().addScaledVector(o.direction,f*.791*sign)
    pt.addScaledVector(o.away,.361+f*.711+Math.sin(k+t*8.371+f*7.83)*f*.154)
    pt.y+=Math.max(-pt.y+.011,-.06-(1.353+sign*.318)*f+.531*f*travel*Math.cos(k+t*6.37))
    const dist=last.distanceTo(pt),size=sign>0?.025:.014
    if(dist>.012)r.bank.draw(sign>0?'tornLead':'veinWire',last,aim(last,pt),[size,size,dist])
    last=pt
   }
   if(travel<.86)r.g.fx.glow(last,.36,gold,clamp((.59+.47*Math.sin(k+t*47))*(1-travel)))
  }
 }
 draw(){
  const r=this.r,g=r.g,b=r.bank,t=r.time
  this.debris.draw()
  g.fx.dust.submit(this.clouds,g.view.camera,g.q)
  for(let o of this.members)if(o.link)this.drawWire(o,t)
  for(const {n,load} of this.strain){
   if(n.state!==FIXED||near(r,n.origin)>344)continue
   const c=n.p.clone().add(V(0,.813,0))
   b.draw('fault',c,n.q,1)
   if(load===1)b.draw('fault',n.p.clone().add(V(0,-.911,0)),n.q.clone().multiply(rot(0,PI)),1.024)
   const phase=(t*.811+n.id*.614)%1
   const pt=place(n.p,n.q,[.201,.721,.328])
   if(phase<.233){
    const s=1-phase/.233
    g.fx.glow(pt,.499,gold,s*load)
    g.fx.line(pt,pt.clone().add(V(.086,-.27,.039)),.036,fire,s)
   }
   for(let j=0;j<4;j++){
    const f=(phase+j*.25)%1
    const p=pt.clone().add(V(.187*f,-2.523*f*f,.337*f))
    g.fx.mist(p,.198+f*.59,.321*(1-f)*load,f+j,[.433,.361,.271])
    if(load===1)g.fx.dot(p,.013,gold,1-f)
   }
  }
 }
 pack(){
  const write=o=>{
   const n=o.n
   return [n.id,o.direct?1:0,o.at.toArray(),o.stage,n.age,n.p.toArray(),n.q.toArray(),n.v.toArray(),n.w.toArray(),
    o.bulk?1:0,o.hinge?.toArray(),o.away?.toArray(),o.force,o.release,o.level,o.spin,o.crush?1:0,o.v?.toArray()]
  }
  return {seed:this.rng.state(),pieces:this.debris.pack(),bodies:this.members.concat(this.pending).map(write)}
 }
 unpack(data,map){
  if(!data)return
  const w=this.r.world
  if(data.seed!=null)this.rng.restore(data.seed)
  this.debris.unpack(data.pieces,map)
  for(const a of data.bodies||[]){
   const n=w.nodes[map(a[0])]
   if(!n||n.state!==GONE||!eligible(n))continue
   n.state=FALL;n.age=a[4];n.p.fromArray(a[5]);n.q.fromArray(a[6])
   n.v.fromArray(a[7]);n.w.fromArray(a[8]);n.delay=0;w.moving.push(n)
   const o=n.fallbody={n,direct:!!a[1],at:V().fromArray(a[2]),stage:a[3]}
   if(!o.stage){this.pending.push(o);continue}
   const bulk=!!a[9],away=V().fromArray(a[11])
   Object.assign(o,{bulk,hinge:V().fromArray(a[10]),away,direction:V().crossVectors(Y,away).normalize(),
    force:a[12],release:a[13],level:a[14],spin:a[15],crush:!!a[16],trigger:bulk?.044:.013,
    weight:o.direct||!bulk?.471:1,glass:n.kind==='glass',link:bulk&&n.kind==='slab',v:a[17]?V().fromArray(a[17]):V()})
   this.members.push(o)
  }
 }
}

