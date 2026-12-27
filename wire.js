// The Keeper draws a hot monofilament across the sightline. Each sampled span is
// independent, so a curved stroke can part different towers at different angles.
import {T,V,PI,TAU,rot,clamp,smooth,mix,ease} from './forge.js'
import {Fragments} from './fracture.js'
import {fire,gold,white,cyan,red} from './effects.js'
const clockwise=v=>new T.Vector2(v.y,-v.x)
const pt=(x,y)=>new T.Vector2(x,y)
const ndc=(p,asp)=>pt(p.x/asp,p.y)
function makePlane(c,a,b,asp){
 const A=V(a.x/asp,a.y,.5).unproject(c).sub(c.position).normalize()
 const B=V(b.x/asp,b.y,.5).unproject(c).sub(c.position).normalize()
 return V().crossVectors(A,B).normalize()
}
function segment(p,a,b){
 const v=b.clone().sub(a)
 const u=clamp(p.clone().sub(a).dot(v)/Math.max(1e-8,v.lengthSq()))
 return a.clone().addScaledVector(v,u).distanceTo(p)
}
// The camera-plane test alone has infinite extent. Separating axes of the projected
// oriented box clip both stroke endpoints, including cases with very long lintels.
function spansHull(c,center,n,asp,segment,margin){
 const dots=[]
 for(let i=0;i<8;i++){
  const p=V((i&1?1:-1)*n.h.x,(i&2?1:-1)*n.h.y,(i&4?1:-1)*n.h.z)
  p.applyQuaternion(n.q).add(center).project(c)
  dots.push(pt(p.x*asp,p.y))
 }
 function separated(a,b){
  const x=b.y-a.y,y=a.x-b.x
  const proj=p=>p.x*x+p.y*y,slop=margin*Math.hypot(x,y)
  const l=proj(segment.a),r=proj(segment.b)
  let lo=Infinity,hi=-Infinity
  for(const d of dots){const v=proj(d);lo=Math.min(lo,v);hi=Math.max(hi,v)}
  return Math.min(l,r)>hi+slop||Math.max(l,r)<lo-slop
 }
 if(separated(segment.a,segment.b))return false
 for(let k of [1,2,4])for(let i=0;i<8;i++)if(!(i&k)&&separated(dots[i],dots[i+k]))return false
 return true
}
import {hooked} from './sutures.js'
function hitset(g,path,background=false){
 const world=background?g.district:g.flying?g.currentGate:g.abbey,c=g.view.camera,eye=c.position,asp=g.asp
 const focal=1/Math.tan(c.fov*PI/360),forward=c.getWorldDirection(V())
 const mask=[]
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i]
  if(a.distanceToSquared(b)<1e-7)continue
  mask.push({normal:makePlane(c,a,b,asp),a,b})
 }
 let hits=[]
 const project=pos=>{let s=g.project(pos);return pt(s.x*asp,s.y)}
 if(world)for(let n of world.nodes){
  if(g.canStrike&&n.kind!=='oath')continue
  if(n.state!==0||n.ignore||n.shielded||(n.kind==='deck'&&!g.echo)||n.kind==='pact')continue
  let center=n.p.clone().add(n.center).add(world.worldOffset)
  let eyeDelta=center.clone().sub(eye),depth=eyeDelta.length()
  if(depth<((g.echo||g.realm)?.43:6)||depth>148||eyeDelta.dot(forward)<.37)continue
  let screen=project(center),nearest=Infinity,plane=null
  let fuzz=n.kind==='oath'?.027*depth/focal+.42:n.anchor?.032*depth/focal+.246:.025
  const projected=(n.r+fuzz)*focal/depth*1.41
  for(const s of mask){
   if(segment(screen,s.a,s.b)>projected)continue
   const gap=Math.abs(eyeDelta.dot(s.normal))
   if(gap>n.r+fuzz||gap>=nearest)continue
   let local=s.normal.clone().applyQuaternion(n.q.clone().invert())
   let span=Math.abs(local.x)*n.h.x+Math.abs(local.y)*n.h.y+Math.abs(local.z)*n.h.z
   if(gap>span+fuzz||!spansHull(c,center,n,asp,s,fuzz*focal/depth))continue
   nearest=gap;plane=s
  }
  if(plane)hits.push({n,normal:plane.normal,center,rank:(n.anchor?9:0)+n.r/(depth*.084)-nearest*.529+center.z*.036})
 }
 if(!background)for(let d of g.fliers)if(d.hp>0){
  let p=project(d.p)
  if(mask.some(s=>segment(p,s.a,s.b)<.043+focal/eye.distanceTo(d.p)))hits.push({drone:d,center:d.p,rank:9})
 }
 if(!background&&!hits.length&&g.district)return hitset(g,path,true)
 hits.sort((a,b)=>b.rank-a.rank)
 if(background)hits.splice(9)
 return {hits,eye,world}
}
export class Wire {
 constructor(g){
  this.g=g;this.parts=new Fragments(g.bank);this.reset()
 }
 reset(){
  this.parts.sweep(0,true);this.parts.pairs=this.parts.caps=0
  this.strokes=0;this.slain=0;this.last=null;this.cd=0;this.dwell=0;this.fade=0
  this.cancel()
 }
 cancel(){
  this.knotId=null;this.down=false;this.drawing=false;this.path=[];this.length=0;this.wait=0;this.solid=false
 }
 begin(x,y){
  this.cancel()
  const g=this.g
  if(g.echo&&g.echo.frame===g.echo.limit){g.echo.label='echoFull';return}
  this.path=[pt(x*g.asp,y)];this.down=true;this.wait=.216;this.latched=this.cd<.025&&!g.volley
  if(g.realm?.hearing&&this.latched)this.knotId=hooked(g.realm,this.path[0])?.a.id??null
 }
 extend(x,y){
  if(!this.down||!this.latched||this.solid)return
  let g=this.g,path=this.path,b=pt(x*g.asp,y),a=path.at(-1),d=a.distanceTo(b)
  if(d<(this.drawing?.010:.045))return
  let left=(g.echo?3.62:g.hard?1.39:1.824)-this.length
  if(left<=.008||path.length>=72)return
  if(d>left)b.lerpVectors(a,b,left/d)
  this.length+=Math.min(left,d)
  if(!this.drawing){
   this.drawing=true;this.wait=0;this.dwell=0;g.input.tap=false
   g.sfx.play('spring',.714,.739)
  }
  const last=path[path.length-2]
  if(last&&a.distanceTo(last)<.385&&a.clone().sub(last).normalize().dot(b.clone().sub(a).normalize())>.986)path.pop()
  path.push(b)
 }
 end(cancel=false){
  if(!this.down)return
  let g=this.g
  if(!cancel&&g.canAct){
   if(this.drawing&&this.length>.055)this.release(this.path)
   else if(g.echo)g.echo.label='echoDrag'
   else if(!this.solid&&this.wait>0&&!g.realm)g.input.tap=true
  }
  this.cancel()
 }
 tick(dt){
  const g=this.g
  this.parts.sweep(g.t)
  this.cd=Math.max(0,this.cd-dt);this.fade=Math.max(0,this.fade-dt)
  if(!g.canAct){this.cancel();return}
  if(!this.down)return
  if(this.drawing){
   this.dwell+=dt
   if(this.dwell>2.36)this.end()
  }else if(!g.realm&&!this.solid&&(this.wait-=dt)<=0){this.solid=true;g.input.tap=true}
 }
 // Drives the film using the same camera rays, force rules and cut budget as play.
 direct(waypoints){
  if(this.cd>0)return
  let g=this.g,path=waypoints.map(p=>{let v=g.project(p);return pt(v.x*g.asp,v.y)})
  this.release(path)
 }
 release(path){
  const g=this.g,{hits,eye,world}=g.realm?.hearing?{hits:[],eye:g.view.camera.position.clone(),world:g.realm.world}:hitset(g,path)
  if(g.realm&&g.realm.severLine(path,hits)===false)return
  if(g.echo&&!hits.length){g.echo.label='echoMiss';return}
  if(g.echo&&!g.echo.branch())return
  this.strokes++;this.cd=g.echo?0:g.hard?1.18:.764;this.fade=.581;this.last=path.map(p=>p.clone())
  const fx=g.fx,rolling=g.flying,depth=rolling?Math.max(13,eye.z-(world?.worldOffset.z||-28)):eye.z+7
  const anchors=hits.filter(h=>h.n?.anchor)
  g.sfx.play('dash',.895,1.121)
  if(hits.length)g.sfx.play('chain',1.148,1.403,(path[0].x+path.at(-1).x)*.41)
  const trace=[]
  const ray=s=>{let v=V(s.x/g.asp,s.y,.5).unproject(g.view.camera).sub(eye).normalize()
   if(g.echo||g.realm){
    let target=hits.find(item=>item.n)?.center||g.echo?.look||eye.clone().addScaledVector(g.realm.look,3.813)
    return eye.clone().addScaledVector(v,eye.distanceTo(target))
   }
   return eye.clone().addScaledVector(v,depth/Math.max(.18,-v.z))}
  for(let i=1;i<path.length;i++){
   let a=ray(path[i-1]),b=ray(path[i])
   if(g.echo){if(i===1)trace.push(a);trace.push(b)}
   fx.trace(a,b,white,.046,.289,1.87);fx.trace(a,b,fire,.316,.48,1.061)
   const m=clamp(Math.round(a.distanceTo(b)*1.17),1,24)
   for(let j=0;j<m;j++)fx.burst(a.clone().lerp(b,j/m),gold,2,.48)
  }
  let made=0,broken=0
  const budget=g.q===0?4:g.q===1?8:14
  const before=world?.broken||0,hearts=g.realm?.sundered
  for(let item of hits){
   let {n,drone,center,normal}=item
   if(drone){g.killDrone(drone);continue}
   if(n.state!==0)continue
   const heavy=world.boss
   const damage=g.echo||g.realm?n.max+1:n.anchor?(n.kind==='heart'?(g.hard?5:7):heavy?(g.hard?13:17):g.hard?n.max*.559:n.max+1):13
   n.hit=.954;n.hp-=damage
   if(n.hp>0){
    fx.burst(center,fire,13,.83);continue
   }
   let at=center.clone().sub(world.worldOffset)
   if(!heavy&&made<budget&&n.r>.32&&this.parts.slice(n,normal,eye,world.worldOffset,g.t))made++
   world.drop(n,at,1.22,true);n.delay=0;broken++
   n.v.addScaledVector(normal,n.id%2===0?1.71:-1.71)
   if(broken<26||n.anchor)fx.burst(center,n.pane>=0?cyan:gold,n.anchor?27:4,.94)
  }
  if(world&&broken){
   const location=hits.find(e=>e.n)?.center.clone().sub(world.worldOffset)||V()
   world.solve(location,1.224)
   if(rolling&&!world.district)g.checkGate(world)
   if(g.realm&&hearts===g.realm.sundered)g.realm.note(g.realm.say('Piezas desprendidas','Detached pieces')+'  '+(world.broken-before),1.424)
   this.slain+=world.broken-before
   g.score(37*broken+(made*32)+Math.max(0,anchors.length-1)*435,true)
   g.blastAt.copy(location).add(world.worldOffset);g.blastLight=26
  }
  if(hits.length){
   fx.shakeUp(.156);fx.warp=.147;g.slow=.191
   g.keeper.recoil=1;g.feedback=.216
   if(g.echo)g.echo.commit({type:'cut',hit:hits.slice(0,13).map(item=>item.center.clone()),trace})
  }
 }
 draw(j,u){
  const g=this.g,w=g.w,h=g.h
  let path=this.drawing?this.path:this.last
  if(!path||path.length<2||(!this.drawing&&(this.fade<=0||g.echo&&!g.echo.running)))return
  j.save()
  const k=this.drawing?1:Math.pow(this.fade/.581,2),a=path[0],z=path.at(-1)
  j.globalAlpha=clamp(k)
  const xy=p=>[(w+p.x*h)/2,(1-p.y)*h/2]
  j.lineCap='round';j.lineJoin='round'
  let trace=(width,colour,fray)=>{
   j.lineWidth=width*u;j.strokeStyle=colour
   j.beginPath();j.moveTo(...xy(a))
   for(let i=1;i<path.length;i++){
    let p=path[i-1],q=path[i]
    const axis=clockwise(q.clone().sub(p).normalize())
    let steps=Math.ceil(p.distanceTo(q)*21)
    for(let n=1;n<steps;n++){
     let f=n/steps,r=Math.sin(f*PI)*Math.sin(f*6+g.t*14+i*2)*fray
     let s=p.clone().lerp(q,f).addScaledVector(axis,r)
     j.lineTo(...xy(s))
    }
    j.lineTo(...xy(q))
   }
   j.stroke()
  }
  j.shadowBlur=22*u;j.shadowColor='#f4410d'
  trace(6.7,'#ff401470',0);trace(1.31,'#ff7b32',.014)
  j.shadowBlur=9*u;j.shadowColor='#ffdc96'
  trace(1.66,'#fff5cd',0);trace(.77,'#ecd3a1',-.019)
  j.fillStyle='#ffecbd'
  for(let p of [a,z]){
   const [x,y]=xy(p);j.beginPath();j.moveTo(x,y-8*u);j.lineTo(x+3*u,y);j.lineTo(x,y+8*u);j.lineTo(x-3*u,y);j.fill()
  }
  if(this.drawing){
   let [x,y]=xy(z)
   j.beginPath();j.arc(x,y,18*u,-PI/2,-PI/2+TAU*(1-this.length/(g.echo?3.62:g.hard?1.39:1.824)))
   j.strokeStyle='#ffbf73';j.lineWidth=2*u;j.stroke()
  }
  j.restore()
 }
}

