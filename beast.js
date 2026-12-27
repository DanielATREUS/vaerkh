// Elia, the bell dragon. Z points out of the snout. The two sides share a scale pattern, not a reflected mesh.
import {T,V,Q,M,PI,TAU,X,Y,Z,P,place,vec,rot,quat,pose,aim,clamp,smooth,mix,ease,polar,tint,random,geometry} from './forge.js'
import {skull,mandible,collar,chest,talon,spindle,finger,carpal,membrane} from './anatomy.js'
import {wingSkin,growSkin} from './wing.js'
const sides=[-1,1]
export function pane(b,style=0){
 // One lancet per socket, including its leadwork and both faces. Identical meshes survive disassembly.
 const shade=[tint(0x213845,.78,.26,.131),tint(0x263e49,.79,.24,.207),tint(0x225064,.71,.18,.226)][style]
 const shape=[[-.45,.9],[.45,.9],[.435,-.255],[.32,-.633],[0,-1.055],[-.32,-.633],[-.435,-.255]]
 b.plate(shape,0,.109,shade,.043,P.edge)
 for(let j=0;j<shape.length;j++)b.rod([...shape[j],0],[...shape[(j+1)%shape.length],0],.047,P.gold,5)
 b.rod([0,.963,0],[0,-1.051,0],.034,P.brass,5)
 for(let s of sides){
  b.tube([[s*.42,.211,.026],[s*.239,-.239,.034],[0,-.721,.039]],.03,P.edge,4,4)
  b.tube([[s*.42,.624,.026],[s*.276,.249,.056],[.012,.024,.064]],.033,P.brass,4,5)
  for(let k=0;k<2;k++)b.rod([.02*s,-.22+k*.71,.066],[s*.42,.09+k*.71,.055],.017,style===2?P.pale:P.turq,4)
 }
 b.ring([0,.397,.056],.239,.037,P.brass,null,12,4)
 b.disc([0,.397,.036],.12,.17,style===1?P.slit:P.aqua,4)
 b.node([0,0,-.071],[0,PI,0],1,k=>{
  let skin=tint(0x1e2b34,.516,.284,-9)
  k.plate([[-.361,.838],[.289,.744],[.366,.18],[.238,-.444],[.04,-.938],[-.271,-.54],[-.385,.261]],0,.056,skin,.028,P.iron)
  k.tube([[.027,.834,.053],[.073,.416,.047],[-.048,-.18,.058],[.077,-.891,.014]],.035,P.iron,8,5,.008)
  for(let s of sides){
   for(let j=0;j<3;j++){
    let y=.64-j*.46,z=style*.49+j*2.88
    k.tube([[.02*s,y,.089],[s*.21,y-.18,.073],[s*(.371-.051*j),y-.479+.137*Math.sin(z),.042]],j?.021:.023,j?P.iron:P.brass,4,4,.006)
   }
  }
 })
 b.plate([[0,-.959],[.109,-.641],[0,-.18],[-.109,-.641]],.071,.048,style===1?P.gold:P.turq,.029,P.gold)
}
export function dragonModels(bank){
 bank.define('crown',2,skull);bank.define('jaw',2,mandible);bank.define('collar',58,collar);bank.define('thorax',2,chest)
 bank.define('claw',8,talon);bank.define('piston',112,spindle)
 for(let i=0;i<3;i++)bank.define('pane'+i,90,b=>pane(b,i))
 for(let i=0;i<2;i++)bank.define('skin'+i,1,wingSkin())
 bank.define('wingtip',48,finger)
 bank.define('stream',164,b=>b.disc([0,0,.5],1,1,P.bronze,6))
 bank.define('antenna',84,b=>b.disc([0,0,.5],1,1,membrane,7))
 bank.define('wingjoint',36,carpal)
}
export function shaft(bank,name,a,b,w,fx){
 let d=V().subVectors(b,a)
 if(d.lengthSq()<.00001)return
 let n=d.length()
 bank.draw(name,a,Q().setFromUnitVectors(Z,d.divideScalar(n)),[w,w,n],fx)
}


export const PANES=40
export class Dragon {
 constructor(bank){
  this.bank=bank
  this.root=V(0,8.9,-13.6);this.q=Q();this.scale=1
  this.open=[.18,.18];this.flight=0;this.jaw=.08;this.yaw=-.28;this.pitch=.1
  this.soul=0;this.bond=null;this.pose=0;this.t=0;this.explode=0;this.free=false
  this.sockets=Array.from({length:2},()=>Array.from({length:PANES},()=>({p:V(),q:Q(),s:V()})))
  this.head=V();this.mouth=V();this.eyes=[V(),V()];this.saddle=V()
 }
 at(a){return vec(a).multiplyScalar(this.scale).applyQuaternion(this.q).add(this.root)}
 orient(q){return this.q.clone().multiply(q)}
 show(name,p,q=Q(),s=1,fx=this.fx){
  let a=this.scale
  this.bank.draw(name,this.at(p),this.orient(q),typeof s==='number'?s*a:vec(s).multiplyScalar(a),fx)
 }
 line(name,a,b,w,fx=this.fx){
  shaft(this.bank,name,this.at(a),this.at(b),w*this.scale,fx)
 }
 draw(time,allPanes=false){
  let t=this.t=time, e=this.explode,f=this.flight
  let fx=this.fx=[0,this.soul,0,this.shroud?-1:0]
  const wave=Math.sin(t*1.72)
  this.show('thorax',[0,0,0])
  this.saddle=this.at([0,2.13,-.877])
  // Arc length sampling keeps the plates in contact along the S-shaped spine.
  let neck=new T.CatmullRomCurve3([
   V(0,.66,1.58),
   V(.33*Math.sin(.71*t),2.51-f*1.37,2.59),
   V(.583*Math.cos(.74*t)+.64,3.349-f*2.166,4.28),
   V(.49+Math.sin(.86*t)*.77,3.07+.301*wave-f*2.02,6.18+f*.42)
  ])
  let a=neck.getPointAt(1)
  for(let i=0;i<7;i++){
   let k=i/7,p=neck.getPointAt(k),z=neck.getTangentAt(k)
   p.z+=e*2.95*k
   this.show('collar',p,Q().setFromUnitVectors(Z,z),[1.37-.27*k,1.37-.27*k,1.14])
  }
  let h=rot(this.pitch+.041*wave,this.yaw+.119*Math.sin(.91*t),.062*Math.sin(.67*t))
  a.z+=e*4.76;a.y+=e*.38
  this.head=this.at(a)
  this.show('crown',a,h)
  if(this.shroud)this.show('thorns',a,h)
  let jawPivot=V(0,-.347,-.316),open=h.clone().multiply(rot(.011+this.jaw*.488+.012*Math.sin(2.9*t),0,0))
  let jawAt=jawPivot.clone().applyQuaternion(h).add(a).sub(jawPivot.clone().applyQuaternion(open))
  jawAt.y-=1.52*e
  this.show('jaw',jawAt,open)
  this.mouth=this.at(place(a,h,[0,-.707-.866*this.jaw,2.978]))
  for(let i=0;i<2;i++)this.eyes[i]=this.at(place(a,h,[sides[i]*1.303,.539,.567]))
  let tail=new T.CatmullRomCurve3([V(0,.05,-3.381),V(-1.747+Math.sin(t*.943),-1.071,-6.7),V(-4.46+Math.sin(t*.61)*1.6,-1.401+.692*wave,-9.62),V(-7.3+Math.sin(.8*t)*2.344,.803+.84*wave,-12.297),V(-7.409+3.1*Math.sin(.752*t),3.761+.89*Math.sin(.653*t),-14.631)])
  for(let j=0;j<16;j++){
   let k=j/16,tan=tail.getTangentAt(k),p=tail.getPointAt(k)
   let r=Q().setFromUnitVectors(Z,tan.negate())
   p.z-=e*4*k;this.show('collar',p,r,[1.083-.876*k,1.083-.876*k,1.096-.368*k])
  }
  this.show('wingtip',tail.getPointAt(1).add(V(0,0,-4*e)),Q().setFromUnitVectors(Z,tail.getTangentAt(1)),1.28)
  for(let i=0;i<2;i++){
   let s=sides[i]
   for(let j=0;j<2;j++){
    let shoulder=V(s*1.46,-.46,j?-2.76:1.04)
    let elbow=V(s*(2.76+e*1.3),-1.763+.31*wave+.63*f,(j?-4.46:-.26)-.88*f)
    let ankle=V(s*(1.942+e*1.96),-3.1+.225*wave+.91*f,(j?-3.31:1.654)-2.46*f)
    this.line('piston',shoulder,elbow,2.56)
    this.line('piston',elbow,ankle,2.05)
    this.line('stream',elbow.clone().add(V(0,-.27,0)),ankle,.062)
    this.show('claw',ankle,rot(.37+.54*f,.18*s,.21*s),1.083)
   }
   this.wing(i,allPanes)
  }
 }
 wing(index,allPanes){
  let s=sides[index],t=this.t,f=this.flight,o=this.open[index],e=this.explode
  const freq=f>0?3.16:1.26,beat=Math.sin(t*freq+.057*index),stretch=.16+.84*o
  function bone(u,v){
   // The humerus rises before the carpus. On the upstroke the long digits lag and flex.
   let reach=(1.824+15.475*u*stretch)
   let joint=Math.sin(Math.min(u*2.7,1)*PI)
   let stroke=Math.sin(t*freq-1.446*u-.347*v+.076*index)
   let sail=Math.sin(u*PI),rib=Math.pow(Math.abs(Math.sin(u*5*PI)),.711)
   let x=reach+v*(1.304*u-.783)-.44*joint+.231*sail-.531*v*sail
   x-=Math.abs(stroke)*u*.59*f
   let y=1.469+Math.sin(u*2.83)*5.938+.314*u+.873*joint+.52*sail
   y+=(.847+f*3.822)*stroke*u+sail*.632*beat
   let z=.473+1.061*joint-u*u*5.339-(1.-o)*8.55*u
   let tip=1.-.83*smooth((u-.849)/.183)
   let width=(3.657+sail*5.613-1.973*rib)*tip
   let chord=(3.31+(2.31+2.807*f)*sail-1.47*rib)*(.783+.397*f)
   y-=v*width*(1-.513*f)
   z-=v*chord*tip+.379*Math.sin(PI*v)*(1+rib)
   y+=(.48+f*.23)*Math.sin(PI*v)*(1.-rib*.38)
   y-=(1.-o)*u*9.137+f*(2.03+u*3.091)
   return V(s*(x+e*u*4.5+e*1.37),y+e*(.5-v)*4.12,z)
  }
  growSkin(this,index,bone,allPanes)
  let a=bone(0,0),b=bone(.21,0),c=bone(.5,0),d=bone(.8,0),tip=bone(1,0)
  let elbow=V(s*2.84,1.37+1.63*o,-1.44)
  this.line('piston',a,b,3.291);this.line('piston',b,c,2.68);this.line('piston',c,d,1.778);this.line('piston',d,tip,1.211)
  this.line('piston',V(s*1.37,.757,.114),elbowTarget(a,b),2.92)
  function elbowTarget(a,b){return a.clone().lerp(b,.47)}
  this.line('piston',elbow,b,1.22);this.line('antenna',a,elbow,.132)
  for(let j=0;j<=5;j++){
   let u=j/5,top=bone(u,0),mid=bone(u,.54),base=bone(u,1)
   this.line('piston',top,mid,1.256);this.line('piston',mid,base,.944)
   this.show('wingjoint',top,rot(0,-s*.196,t*.2*(j%2?1:-1)),j===0?1.54:j===3?1.15:.789)
   this.show('wingtip',base,aim(mid,base),.733)
   if(j===3||j===1)this.show('wingtip',top,aim(top,top.clone().add(V(s*.77,1.46,-.9))),1.221)
  }
  for(let j=0;j<10;j++){
   let u=j/10
   this.line('antenna',bone(u,0),bone(u+.1,0),.19)
   this.line('stream',bone(u,.034),bone(u+.1,.034),.062)
   if(o>.45)this.line('stream',bone(u,1),bone(u+.1,1),.031)
  }
  this.show('wingtip',tip,aim(d,tip),1.173)
  for(let j=0;j<PANES;j++){
   let col=j%10,row=(j/10)|0,u=(col+.5)/10,v=(row+.5)/4
   let at=bone(u,v),dx=bone(u+.05,v).sub(bone(u-.05,v)).multiplyScalar(s)
   let dy=bone(u,v-.125).sub(bone(u,v+.125))
   let dz=V().crossVectors(dx,dy).normalize()
   let w=dx.length(),h=dy.length()
   dy.normalize();dx.crossVectors(dy,dz).normalize()
   let socket=this.sockets[index][j]
   socket.p.copy(this.at(at))
   socket.q.copy(this.q).multiply(Q().setFromRotationMatrix(M().makeBasis(dx,dy,dz)))
   socket.s.set(w*1.138,h*.604,.923).multiplyScalar(this.scale)
   if(allPanes&&!this.share)this.bank.draw('pane'+j%3,socket.p,socket.q,socket.s,[0,.184,0,-2])
  }
 }
}

