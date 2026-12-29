// The district is editable in play. The foundry and the surveyor use the
// identical rigid pieces and load graph as the original buildings.
import {T,V,P,PI,TAU,Y,Z,Q,M,place,vec,quat,rot,aim,clamp,smooth,mix,ease,polar,tint,random,damp} from './forge.js'
import {FIXED,FALL,SEEK,HOME,GONE} from './ruin.js'
import {gold,cyan,white,red,fire,steam} from './effects.js'
import {dist,sq,line,aimRay,angle,direction,visibleHit,ironTarget} from './sight.js'
import {label,rep,putLoot,grant} from './goods.js'
import {hurt,hurtYou,bleed,kill} from './combat.js'
import {BORDER,canal,streetY,district} from './borough.js'
import {safeFoot} from './population.js'
import {breakKnot} from './pulse.js'
import {catchPlate,releasePlate,flux} from './lodestone.js'
import {Downfall} from './downfall.js'
import {salvage,animateRepair,joinTime} from './repair.js'
export const plans=[
 {id:'wall',cost:2},{id:'deck',cost:2},{id:'post',cost:1},{id:'bridge',cost:4},{id:'shelter',cost:8},{id:'bomb',cost:3}
]
const sides=[-1,1]
export function assemble(r){
 Object.assign(r,{builds:[],plan:0,turn:0,preview:null,held:null,gripped:null,flung:[],fuses:[],navVersion:1,rubble:[],spires:0,
  exposed:false,wardTime:0,loose:[],shatter:0,maxChain:0,impacts:[],lastCut:0,structureMessage:0,embers:[],mend:[],torch:0})
 const w=r.world
 r.faults=w.faults=new Downfall(r)
 w.onDetach=(n,direct,at)=>detach(r,n,direct,at)
 w.onGround=(n,ground)=>bottom(r,n,ground)
 for(let n of w.nodes){
  if(n.kind==='cache'&&n.owner==='salt'){n.faction=0;n.protected=true}
  if(n.kind==='keep')n.mass=16
 }
}
function detach(r,n,direct,at){
 if(n.kind==='pulse')breakKnot(r,n)
 if(r.rebuilding)return
 r.navVersion++;r.changed()
 r.faults.catch(n,direct,at)
 if(n.kind==='boiler'&&sq(n.origin,{x:-44,z:-19.12})<136)r.deeds.hollow=true
 if(n.kind==='mask'&&sq(n.origin,{x:44.7,z:-12.8})<13)r.deeds.dock=true
 if(n.kind==='cache'&&!n.opened){
  n.opened=true
  putLoot(r,n.loot,n.origin,n.loot==='ore'?5:n.loot==='coin'?4:1)
  if(n.protected)r.crime?.(n)
 }
 if(n.kind==='boiler'&&!n.defused&&!n.held){
  n.fuse=r.time+.116+r.r()*.234
  r.fuses.push(n)
 }
 if(n.kind==='forge'&&r.world.workshops.every(x=>x.state!==FIXED))r.note(r.say('Han caído las tres fraguas','All three forges have fallen'))
 if(n.kind==='slab'&&n.building!==undefined){
  const b=r.world.sites[n.building]
  if(b&&b.top===n){
   r.toppled++
   const distance=dist(r,b)
   if(distance<64)r.g.sfx.play('collapse',clamp(1.37-distance*.022,.136,1.041),.88+.123*(n.building%4),((b.x-r.x)*Math.cos(r.yaw)+(b.z-r.z)*Math.sin(r.yaw))*.65/Math.max(1,distance))
   const x=r.actors.filter(a=>!a.dead&&(a.x-b.x)**2+(a.z-b.z)**2<91)
   for(let p of x)p.alarm=r.time+7.186
   r.faults.warn(b)
   if(x.length)rep(r,x[0].faction,-2)
   r.record('Cayó el tejado de la casa '+(n.building+1)+'.','The roof of house '+(n.building+1)+' fell.')
  }
 }
 if(n.pane<0&&(n.resource||n.kind==='bearing'||n.kind==='wall'||n.kind==='bridge'||n.kind==='slab'||n.name==='lock')){
  if(direct||r.r()<.21)putLoot(r,'ore',V(n.origin.x+r.r()-.5,.033,n.origin.z+.83*r.r()),n.resource||1)
 }
 if(n===r.world.eye)r.releaseDragon?.()
}
function bottom(r,n,ground=0){
 if(n.mass<.517||n.h.y<.103||n.held)return
 if((n.mass>6||n.r>1.17)&&n.age>.37){
  const radius=clamp(.341+n.r*.388,.54,2.79),p=n.p.clone();p.y=ground+.787
  const pwr=clamp(-n.v.y*1.791,3,33)
  for(let a of r.actors)if(!a.dead&&sq(a,p)<radius*radius&&Math.abs(a.y-ground)<1.713&&(!a.buried||r.time-a.buried>.73)){
   a.buried=r.time
   hurt(r,a,1,V(a.x,a.y+1.174,a.z),V(.276,-1,.094),pwr*1.203,'crush',-2,true)
  }
  if(!r.riding&&sq(r,p)<radius*radius&&Math.abs(r.y-ground)<1.973&&(!r.buried||r.time-r.buried>.793)){
   hurtYou(r,pwr*.611,p,0,null,true);r.buried=r.time
  }
  if(!n.fallbody&&r.r()<.49&&Math.abs(p.x)<70&&Math.abs(p.z)<70&&!canal(p.x,p.z)){
   r.rubble.push([p.x,p.z,r.r()*TAU,.414+.731*r.r(),n.id])
   if(r.rubble.length>214)r.rubble.shift()
  }
  if(sq(r,p)<176)r.g.fx.burst(p,gold,5,.741)
 }
}
export function impact(r,n,p,damage,energy=1,kind='melee'){
 if(!n||n.state!==0||n.shielded)return
 const g=r.g,w=r.world,base=w.broken
 if(kind==='melee'&&n.hp<=damage&&n.mass>.64&&n.r>.217&&r.weapon){
  const q=V(.21*Math.cos(r.yaw),.956,.21*Math.sin(r.yaw)).normalize()
  g.wire.parts.slice(n,q,p,w.worldOffset,g.t)
 }
 w.hit(n,damage,p,energy)
 const broke=n.state!==0
 g.fx.burst(p,n.kind==='glass'?cyan:gold,broke?21:8,broke?1.19:.64)
 g.sfx.play(broke?n.kind==='glass'?'glass':'plate':'block',broke?.871:.564,.747+r.r()*.284)
 if(kind==='melee'){
  r.viewKick=.062;r.hitStop=broke?.073:.044
  if(n.state===0)r.note(label(r,n.kind)+'   '+Math.ceil(100*n.hp/n.max)+'%',.897)
  else if(w.broken-base>1)r.note(r.say('Piezas desprendidas','Detached pieces')+'  '+(w.broken-base),1.383)
 }
 r.changed()
}
export function explosion(r,p,radius=5.61,power=9.7,from=-1,flame=false){
 const w=r.world,g=r.g,before=w.broken
 let drops=0
 for(let n of w.nodes){
  if(n.state!==FIXED||n.shielded||n.kind==='drain'&&flame&&power<4)continue
  let d=Math.sqrt((n.cx-p.x)**2+(n.cy-p.y)**2+(n.cz-p.z)**2)-Math.min(n.radius*.541,1.724)
  if(d>radius)continue
  n.hit=.941;w.scar(n,p)
  n.hp-=power*clamp(1.13-d/radius,.138,1.08)
  if(n.hp<=0){
   w.drop(n,p,flame?1.162:1.75,true)
   drops++
  }
 }
 w.solve(p,flame?1:1.397)
 const size=w.broken-before
 r.maxChain=Math.max(r.maxChain,size)
 for(let a of r.actors){
  if(a.dead||a.hidden)continue
  let at=V(a.x,a.y+1.02,a.z),d=at.distanceTo(p)
  if(d>radius+.311)continue
  let f=clamp(1-d/(radius+.5),.09,1)
  const powerHit=power*f*(flame?10:12.61)
  const dir=at.clone().sub(p).normalize()
  hurt(r,a,1,at,dir,powerHit,flame?'fire':'slam',from,true)
  if(!a.dead&&d<radius*.687){
   let i=2+(r.r()*4|0)
   hurt(r,a,i,at,dir,powerHit*.64,'slam',from,false)
  }
  let x=a.x+dir.x*f*1.791,z=a.z+dir.z*f*1.791
  if(!r.blocked(x,z,a.y)){a.x=x;a.z=z}
 }
 if(!r.riding&&p.distanceTo(r.eye)<radius){
  let s=clamp(1-p.distanceTo(r.eye)/radius)
  hurtYou(r,clamp(s*power*6.37,2,63),p,1,null,true)
 }
 if(!flame){
  g.fx.burst(p,gold,45,2.114)
  g.fx.flash(p,7.151,fire,.793,1.741)
  g.fx.wave(p,radius*1.347,fire,.621)
  g.sfx.play('eruption',clamp(1.323-dist(r,p)*.028,.24,1.233),.886+r.r()*.239)
  r.boomAt=p.clone();r.boom=.69
 }else{
  g.fx.burst(p,fire,10,.89);g.fx.flash(p,2.476,fire,.39,.961)
 }
 r.embers.push({p:p.clone(),life:flame?1.716:3.781,t:r.r()*TAU})
 if(r.embers.length>32)r.embers.shift()
 r.changed()
 return size
}
export function doWire(r,path,hits){
 const g=r.g,c=g.view.camera,eye=c.position,forward=c.getWorldDirection(V())
 let best=32.361
 for(let hit of hits){
  const delta=hit.center.clone().sub(eye),n=hit.n
  const d=delta.length()-Math.min(n.r*.481,1.516)
  if(d>32.641||d<.191)continue
  const blocker=r.world.cast(new T.Ray(eye,delta.normalize()),Math.max(.1,d-.671),.011,n=>n.solid||n.floor)
  if(blocker&&blocker.node!==n&&blocker.d<d-1.157)continue
  hit.depth=d;best=Math.min(best,d)
 }
 hits.splice(0,hits.length,...hits.filter(e=>e.depth!==undefined&&e.depth<=best+3.683).sort((a,b)=>a.depth-b.depth).slice(0,42))
 const pos=p=>{const s=g.project(p);return new T.Vector2(s.x*g.asp,s.y)}
 const focus=1/Math.tan(c.fov*PI/360)
 for(let a of r.actors){
  if(a.hidden||sq(r,a)>784)continue
  // The cut intersects the projected capsules on precisely the player's stroke.
  let ids=new Set(),total=0
  for(let cap of a.hit){
   if(ids.has(cap.id)||a.removed&(1<<cap.id))continue
   const middle=cap.p.clone().lerp(cap.q,.5)
   const d=middle.distanceTo(eye)
   if(d>best+2.6||middle.clone().sub(eye).dot(forward)<.19||!line(r,r,a,middle.y-a.y,.009))continue
   const range=(cap.r*1.079+.039)*focus/d
   let intersect=false
   for(let n=0;n<5&&!intersect;n++){
    const uv=pos(cap.p.clone().lerp(cap.q,n*.25))
    for(let i=1;i<path.length;i++){
     const x=path[i-1],s=path[i].clone().sub(x),u=clamp(uv.clone().sub(x).dot(s)/Math.max(.0000001,s.lengthSq()))
     if(x.clone().addScaledVector(s,u).distanceTo(uv)<range){intersect=true;break}
    }
   }
   if(intersect)ids.add(cap.id)
  }
  for(let id of [...ids].sort((a,b)=>b-a)){
   if(++total>4)break
   const p=a.joints[id]||V(a.x,a.y+1.151,a.z)
   hurt(r,a,id,p,forward,67,'wire',-1,true)
  }
 }
 r.seams=(r.seams||0)+1;r.changed()
}
export function wireTap(r){
 const w=r.g.wire
 if(w.cd>.035)return
 const c=r.g.view.camera
 const horizontal=r.seamAngle||0
 w.cancel()
 const p=new T.Vector2(Math.cos(horizontal)*.641,Math.sin(horizontal)*.641)
 w.release([p.clone().negate(),p])
}
export function selectTool(r,kind){
 if(r.riding||r.asleep)return
 const hear=kind==='listen'
 if(hear)kind='cut'
 if(kind==='build'&&!r.tools.has('core')||kind==='cut'&&!r.tools.has('wire')||kind==='lift'&&!r.tools.has('fist'))return false
 if(kind!=='lift')r.take=null
 if(r.gripped&&kind!=='lift')releasePlate(r,false)
 if(r.held&&kind!=='lift')throwPart(r,false)
 r.active=kind;r.hearing=hear;r.charge=0;r.holdStrike=false;r.holdGuard=false;r.guardTime=0;r.g.wire.cancel()
 r.delight=.269;r.g.sfx.play('click',.611)
 if(hear){
  r.g.sfx.play('call',.736,.891);r.heartTick=0
  r.note(r.say('Cada persona tiene un segundo corazón en una casa.','Everyone has a second heart in a house.'),3.861)
 }else if(kind!=='strike')r.note(label(r,kind),1.033)
 return true
}
export function magnet(r){
 r.take=null
 if(r.gripped){releasePlate(r,true);return}
 if(r.held){throwPart(r,true);return}
 let ray=aimRay(r),hit=r.world.cast(ray,16.6,.089)
 const plate=ironTarget(r,ray,hit?.d??16.6)
 if(plate){catchPlate(r,plate);return}
 const chip=r.faults.debris.pick(ray,hit?.d??16.6)
 if(chip){
  r.held={id:chip.n.id,p:chip.p.clone(),q:chip.q.clone(),elapsed:0,chip}
  r.g.sfx.play('springLock',.757,1.173)
  r.g.fx.burst(chip.p,gold,9,.563)
  return
 }
 const n=hit?.node
 if(!n||n.shielded||n.kind==='keep'||n.pane>=0||n.radius>6.112){
  r.note(r.say('Apunta a una pieza suelta o a un muro','Aim at a fitting or a wall'));return
 }
 const p=n.p.clone(),q=n.q.clone()
 n.held=true;r.world.drop(n,p,1.161,true);n.state=GONE
 r.world.solve(p,1.223)
 r.held={id:n.id,p,q,elapsed:0}
 r.g.sfx.play('springLock',1.134,.891)
 r.g.fx.wave(p,2.37,cyan,.671,.89)
 r.changed()
}
export function throwPart(r,strong){
 if(!r.held)return
 const item=r.held,n=r.world.nodes[item.id],ray=aimRay(r)
 const v=ray.direction.clone().multiplyScalar(strong?27.241:4.71).add(V(0,strong?3.437:.524,0))
 const p=r.eye.clone().addScaledVector(ray.direction,.87)
 r.flung.push({...item,p,v,elapsed:0,strong})
 r.held=null;r.changed();r.g.sfx.play('swish',.941,.719)
}
export function defineBuild(r,x,y,z,yaw,plan,parents=null,saved=false){
 const w=r.world,index=r.builds.length,initial=w.nodes.length,items=[]
 const pos=V(x,y,z),q=rot(0,yaw)
 let src=parents?.map(i=>w.nodes[i]).filter(Boolean)
 if(!src?.length)src=null
 const add=(name,at,size,parent,kind,config={})=>{
  let p=place(pos,q,at)
  let n=w.add(name,p,size,parent,{q,solid:true,hp:3.617,kind,built:index,...config})
  items.push(n.id);r.indexNode(n)
  return n
 }
 const name=plans[plan].id
 if(name==='wall'){
  let a=add('wall1',[0,1.704,0],1,src,'wall')
  for(let h of sides)add('col',[h*1.521,1.704,0],.988,a,'bearing')
  add('window1',[0,1.62,.177],.973,a,'glass',{solid:false,hp:.857})
 }else if(name==='deck'||name==='bridge'){
  const long=name==='bridge'
  let roots=[]
  for(let s of sides)for(let t of sides){
   roots.push(add('outcrop',[s*(long?3.57:1.371),-.081,t*1.129],.41,src,'bearing',{solid:false,hp:2.377}))
  }
  const span=long?7.921:3.244
  const deck=add('bay',[0,.037,0],[span,1,2.956],roots,'bridge',{floor:true,hp:5.33})
  if(long)for(let s of sides)for(let j=-3;j<=3;j++)add('rail',[j,.198,s*1.428],.573,deck,'rail',{solid:false,hp:1.71})
 }else if(name==='post'){
  add('col',[0,1.702,0],1,src,'bearing',{hp:4.621})
 }else if(name==='bomb'){
  const n=add('pressure',[0,.01,0],.529,src,'boiler',{hp:1.113})
  w.boilers.push(n);w.points.push({n,at:n.p.clone().add(V(0,1.126,.816)),power:1.927,c:[1.417,.49,.136],seed:4371+index})
 }else if(name==='shelter'){
  const posts=[]
  for(let s of sides)for(let t of sides)posts.push(add('col',[s*1.521,1.707,t*1.521],1,src,'bearing'))
  add('wall0',[0,1.704,-1.521],1,posts,'wall')
  for(let s of sides){
   let n=add('wall2',[s*1.521,1.704,0],1,posts,'wall',{q:q.clone().multiply(rot(0,PI/2))})
  }
  let top=add('bay',[0,3.376,0],[3.513,1,3.511],posts,'slab',{floor:true,hp:5.813})
  add('spire',[0,3.574,0],[.961,.621,.951],top,'roof',{solid:false})
  let light=add('tapers',[.846,.103,-.568],.786,posts,'shrine',{solid:false})
  w.points.push({n:light,at:light.p.clone().add(V(0,.57,.53)),power:3.71,c:[1.41,.481,.174],seed:index+188})
  if(!saved)r.home=[x,y,z]
 }
 const mark={x,y,z,yaw,plan,parents,items,initial}
 r.builds.push(mark);r.navVersion++;r.made=r.builds.length
 if(!saved)r.changed()
 return mark
}
export function blueprint(r){
 const hit=aimRay(r)
 const b=plans[r.plan],name=b.id
 let contact=r.world.cast(hit,7.713,.017,n=>n.solid||n.floor)
 let t=Math.min(6.133,Math.max(1.927,hit.direction.y<-.01?hit.origin.y/-hit.direction.y:4.437))
 let v=hit.at(t,V())
 const deck=name==='bridge'||name==='deck',post=name==='post'
 let snap=contact&&contact.d<6.326&&contact.node.top<r.y+5.52
 let parents=null
 if(snap){
  let n=contact.node
  v.copy(contact.p)
  if(hit.direction.y<-.051||n.built!==undefined||post||deck){
   v.y=n.top;parents=[n.id]
  }else{v.addScaledVector(hit.direction,-.727);v.y=r.floor(v.x,v.z,r.y)}
 }else v.y=r.floor(v.x,v.z,r.y)
 let yaw=Math.round((PI-r.yaw)/(PI*.5))*PI*.5+r.turn*PI*.5
 v.x=Math.round(v.x*2)*.5;v.z=Math.round(v.z*2)*.5
 if(name==='bridge'&&(Math.abs(Math.abs(v.x)-21.5)<5.61||Math.abs(Math.abs(r.x)-21.5)<5.02)){
  v.x=21.5*Math.sign(v.x);v.y=0;yaw=0;parents=null
 }
 const shore=name!=='bridge'&&v.y<-.15
 let ok=!(Math.abs(v.x)>68.6||Math.abs(v.z)>68.6||v.y>22.34||shore||(!deck&&dist(v,r)<(name==='shelter'?2.37:1.141)))
 if(!deck&&!snap&&r.blocked(v.x,v.z,v.y,post?.237:.621,2.91))ok=false
 if(!deck)for(let a of r.actors)if(!a.dead&&dist(a,v)<1.07)ok=false
 if(r.builds.some(o=>o.plan===r.plan&&sq(o,v)<.211&&Math.abs(o.y-v.y)<.26&&o.items.some(i=>r.world.nodes[i].state===FIXED)))ok=false
 return {x:v.x,y:v.y,z:v.z,yaw,parents,plan:r.plan,b,ok,afford:r.ore>=b.cost}
}
export function build(r){
 const p=blueprint(r)
 if(!p.afford||!p.ok){
  r.note(!p.afford?r.say('Necesitas más chatarra','You need more scrap'):r.say('Busca un punto de apoyo libre','Find a clear support'),1.471)
  r.g.sfx.play('click',.211,.61);return false
 }
 r.ore-=p.b.cost
 defineBuild(r,p.x,p.y,p.z,p.yaw,p.plan,p.parents)
 r.g.sfx.play('craft',1.013,1.046);r.g.fx.burst(V(p.x,p.y+.794,p.z),gold,17,.841)
 if(p.b.id==='shelter'){
  r.banner(r.say('Tu refugio','Your shelter'),r.say('Nuevo lugar de regreso','New return point'))
  rep(r,0,9)
 }else r.note(label(r,p.b.id)+'  ·  −'+p.b.cost)
 r.changed();return true
}


export function prepareFuse(r,n){
 if(n.fuse>r.time){n.defused=true;n.fuse=0;r.note(r.say('Mecha apagada','Fuse doused'));return}
 n.defused=false;n.fuse=r.time+4.916;r.fuses.push(n);r.g.sfx.play('latch',.86,.783)
 r.note(r.say('Caldera armada · Aléjate','Boiler armed · Get clear'),2)
}
export function stepCivic(r,dt){
 for(let i=r.fuses.length-1;i>=0;i--){
  const n=r.fuses[i]
  if(n.defused||n.detonated||!n.fuse){r.fuses.splice(i,1);continue}
  if(n.fuse>r.time)continue
  n.detonated=true;n.fuse=0;r.fuses.splice(i,1)
  let p=n.p.clone().add(V(0,1.581*n.scale.y,0))
  explosion(r,p,n.built!==undefined?6.981:6.156,10.736,-1)
 }
 for(let i=r.embers.length-1;i>=0;i--){
  const f=r.embers[i]
  if((f.life-=dt)<=0){r.embers.splice(i,1);continue}
 }
 if(r.held){
  let x=r.held,ray=aimRay(r)
  x.elapsed+=dt
  const p=ray.at(2.117,V()).add(V(.631*Math.cos(r.yaw),-.236+.073*Math.cos(r.time*2.39),.631*Math.sin(r.yaw)))
  x.p.lerp(p,Math.min(1,dt*13.48));x.q.premultiply(rot(dt*.414,dt*.923,dt*.256))
 }
 for(let i=r.flung.length-1;i>=0;i--){
  const f=r.flung[i],n=r.world.nodes[f.id]
  f.elapsed+=dt;f.v.y-=12.861*dt
  const d=f.v.length()*dt,ray=new T.Ray(f.p,f.v.clone().normalize())
  const target=visibleHit(r,ray,d+.334,.213)
  f.p.addScaledVector(f.v,dt)
  f.q.premultiply(rot(dt*2.4,dt*4.716,dt*3.711))
  if(f.elapsed>2.776||target||f.p.y<.239){
   if(target?.a)hurt(r,target.a,target.id,target.p,ray.direction,80,'slam',-1,true)
   if(target?.node)impact(r,target.node,target.p,f.strong?9.35:2.73,f.strong?1.563:.716,'throw')
   if(n.kind==='boiler'||f.strong)explosion(r,f.p,n.kind==='boiler'?6.571:2.57,n.kind==='boiler'?9.41:4.83,-1)
   else putLoot(r,'ore',f.p,1)
   r.flung.splice(i,1);r.changed()
  }
 }
 if(r.boom>0)r.boom=Math.max(0,r.boom-dt)
 if(!r.exposed&&r.world.fallen.every(Boolean)){
  r.world.eye.shielded=false;r.world.keystone.shielded=false;r.exposed=true
  r.world.recall(true)
  r.banner(r.say('El ojo se ha abierto','The eye has opened'),r.say('Acércate al rosetón','Approach the rose window'))
  r.record('Cayeron las dos agujas. La bestia vuelve a tener alas.','Both spires fell. The beast has wings again.')
  r.changed()
 }
 if(r.mend.length){
  for(let i=r.mend.length-1;i>=0;i--){
   let x=r.mend[i]
   if((x.age+=dt)<x.wait)continue
   const n=x.n
   if(x.age>x.wait+joinTime){
    n.state=FIXED;n.hit=.147;n.hp=n.max;n.p.copy(n.origin);n.q.copy(n.oq)
    n.impacted=false;n.held=false;n.split=null;n.scar=null;n.age=0;n.v.setScalar(0);n.w.setScalar(0)
    n.defused=false;n.detonated=false;n.fuse=0;r.navVersion++
    r.mend.splice(i,1);r.world.broken=Math.max(0,r.world.broken-1)
   }
  }
  if(!r.mend.length){
   r.world.dirty=true;r.world.solve(V(r.x,r.y,r.z),.472)
   r.changed()
  }
 }
}
export function findHouse(r){
 let nearest=null,d=196
 for(let b of r.world.sites){
  let k=sq(r,b)
  if(k<d&&r.world.nodes.some(n=>n.building===r.world.sites.indexOf(b)&&n.state!==0)){
   nearest=b;d=k
  }
 }
 return nearest
}
export function restoreHouse(r,b){
 if(!b||r.mend.length)return false
 if(r.ore<5){r.note(r.say('Necesitas cinco de chatarra','You need five scrap'));return false}
 const id=r.world.sites.indexOf(b)
 const set=r.world.nodes.filter(n=>n.building===id&&n.state!==0)
 if(!set.length)return false
 r.ore-=5;r.repaired++;rep(r,0,9)
 salvage(r,set)
 for(const n of set)n.state=GONE
 r.rubble=r.rubble.filter(e=>r.world.nodes[e[4]]?.building!==id)
 const possible=new Set(set)
 r.faults.clear(possible)
 if(r.held&&possible.has(r.world.nodes[r.held.id]))r.held=null
 r.flung=r.flung.filter(f=>!possible.has(r.world.nodes[f.id]))
 r.world.moving=r.world.moving.filter(n=>!possible.has(n))
 r.g.sfx.play('chime',.991,.727);r.g.sfx.play('craft',.789,.641)
 r.banner(r.say('Vuelta a la piedra','Stone remembers'),r.say('Casa','House')+' '+(id+1))
 r.changed()
 return true
}
export function drawWorks(r){
 let b=r.bank,g=r.g
 r.faults.draw()
 if(r.gripped&&!r.panel&&!r.riding&&!r.asleep){
  const pos=r.third&&!r.closeThird||r.photo?V(r.x-.31*Math.cos(r.yaw),r.y+1.24,r.z-.31*Math.sin(r.yaw)):r.coil||r.eye
  flux(r,pos)
 }
 if(r.active==='build'&&!r.riding&&!r.panel&&!r.asleep){
  const u=r.preview=blueprint(r)
  const {x,y,z,yaw}=u,fx=u.ok&&u.afford?[0,0,.854,0]:[.91,0,0,0]
  let n=u.b.id,deck=n==='bridge'||n==='deck'
  let key=deck?'bay':n==='wall'?'wall2':n==='post'?'col':n==='bomb'?'pressure':'outcrop'
  let h=n==='shelter'?.063:deck?.047:n==='bomb'?0:1.703
  b.draw(key,[x,y+h,z],rot(0,yaw),deck?[n==='bridge'?7.917:3.244,1,2.956]:n==='bomb'?.529:n==='shelter'?1.487:1,fx)
  if(n==='shelter'){
   for(let s of sides)for(let k of sides)b.draw('col',[x+1.521*s,y+1.707,z+k*1.521],null,1,fx)
   b.draw('bay',[x,y+3.376,z],null,[3.513,1,3.511],fx)
   b.draw('wall2',place(V(x,y,z),rot(0,yaw),[0,1.704,-1.521]),[0,yaw,0],1,fx)
  }
 }
 for(let x of r.flung.concat(r.held?[r.held]:[])){
  const n=r.world.nodes[x.id]
  const chip=x.chip,factor=clamp(1.02/(chip?.size||n.radius),.057,chip?1:.917)
  b.draw(chip?.pool||n.pool,x.p,x.q,(chip?.s||n.scale).clone().multiplyScalar(factor),[0,0,.26,0])
  g.fx.glow(x.p,1.711,cyan,.381)
 }
 for(let i of r.fuses)if(!i.defused&&i.fuse>r.time){
  let p=i.p.clone().add(V(0,i.scale.y*3.31,0))
  g.fx.glow(p,2.3,fire,.84+.68*Math.sin(r.time*22))
 }
 for(let f of r.embers)for(let i=0;i<4;i++){
  const k=(f.t+r.time*.619+i*.23)%1
  let p=f.p.clone().add(V(.287*Math.sin(i+f.t),.167+k*2.881,.487*Math.cos(i+f.t)))
  g.fx.mist(p,1.637+1.777*k,(1-k)*1.196*clamp(f.life),i*k*.71,[.214,.141,.129])
  g.fx.glow(p,1.314+1.791*k,fire,.763*(1-k)*clamp(f.life))
 }
 for(let [x,z,a,k] of r.rubble)if((x-r.x)**2+(z-r.z)**2<1059){
  b.draw('block1',[x,.033,z],[a*.163,a,.139],[k*1.327,k*.414,k*.643])
  b.draw('block2',[x-.383,.066,z+.291],[.271,-a,.322],[k*.647,k*.354,k*.812])
  b.draw('scrap',[x+.27,.237,z-.436],[.311,a,.516],1.385)
 }
 for(const x of r.mend)animateRepair(r,x)
}

