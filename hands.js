// The gate of intercession. Two articulated hands close on the flight corridor.
// Each phalanx has its own mass and parent, so severing the proximal joint
// releases both distal bones, while hitting a nail only tears the nail off.
import {V,Q,PI,TAU,P,rot,vec,aim,clamp,smooth,mix,ease,tint,random,place} from './forge.js'
import {form,patch,ridge} from './anatomy.js'
const sides=[-1,1]
const alabaster=tint(0xb7af97,.296,.542,-.713),skin=tint(0x958276,.37,.571,-.71)
const stone=tint(0x484441,.514,.518,.032),jet=tint(0x1d1b19,.61,.387,-1),vein=tint(0x4f3026,.57,.42,-1)
const brass=tint(0xc29d69,.849,.398,-1),shroud=tint(0x2d1f24,.363,.674,-1)
const coals=tint(0x992013,.27,.54,1.276),ruby=tint(0xff3d1a,.34,.28,4.117)
const profile=form([
 [-.042,.034,.02,0],[.016,.498,.479,-.017],[.158,.697,.614,-.026],
 [.314,.626,.55,-.014],[.603,.547,.486,.03],[.837,.558,.478,.02],[.926,.613,.536,-.014],[.994,.431,.41,0],[1.028,.001,.004,0]
])
function digit(b){
 const point=(u,t,o=0)=>{
  let z=mix(-.042,1.028,t),[W,H,y]=profile(z)
  return V(Math.sin(u)*(W+o),Math.cos(u)*(H+o)+y,z)
 }
 patch(b,18,17,(u,t)=>point(u*TAU,t),(u,t)=>t<.209||t>.833?skin:alabaster)
 for(const a of [-2.26,-1.918,.319,.551,1.672]){
  const path=Array.from({length:11},(_,j)=>point(a+.121*Math.sin(j*.57+a),j/11,.027))
  b.tube(path,a>.337?.031:.047,a<0?vein:jet,12,5,.021)
 }
 for(let z of [.219,.296,.737,.819]){
  const [W,H,y]=profile(z)
  b.node([0,y,z],null,[W,H,.89],c=>{
   c.ring([0,0,0],1.017,.087,z<.53?jet:brass,null,18,5)
   c.ring([0,0,-.041],1.048,.036,brass,null,18,5)
  })
 }
 b.disc([0,0,.117],.424,1.439,jet,12,[0,PI/2,0])
 for(let s of sides){
  b.disc([s*.739,0,.117],.34,.116,stone,10,[0,PI/2,0])
  b.disc([s*.812,0,.117],.233,.051,brass,12,[0,PI/2,0])
  b.disc([s*.847,0,.117],.121,.056,jet,8,[0,PI/2,0])
 }
}
function needle(b){
 ridge(b,[[0,0,-.167],[0,-.066,.13],[0,-.013,.387],[0,.103,.681],[0,.42,1]], [.286,.487,.373,.211,.12,.001],jet,1.439,6)
 for(let s of sides){
  b.tube([[s*.317,-.111,-.02],[s*.346,-.138,.274],[s*.157,-.011,.527],[s*.041,.251,.84]],.042,brass,12,5,.004)
 }
}
function palm(b){
 b.orb([0,.31,0],[4.827,5.684,1.611],skin,26)
 b.orb([2.056,-.727,.856],[2.671,3.291,1.284],alabaster,20,[0,-.166,-.226])
 b.orb([-2.561,.37,.547],[2.261,3.748,1.113],alabaster,18,[0,.25,.201])
 for(let j=0;j<20;j++){
  const u=(j-9.5)/9.5,ang=Math.sin(j*3.13)
  let path=[[u*2.166,-6.715,.67],[u*2.476,-3.846,1.166],[u*4.046,-1.456,1.84],[u*3.48,1.281,1.662],[u*4.111,3.579,1.003],[u*4.172,4.041,.817]]
  b.tube(path,.067+.106*Math.abs(u),j%6===0?brass:j%3===0?vein:jet,17,6,.067)
 }
 for(let y of [-3.83,-4.36,-4.776])b.rod([0,y,0],[0,y+.362,0],3.887,stone,15,4.044)
 for(let y of [-3.61,-4.141,-4.82])b.ring([0,y,0],4.043,.134,brass,[PI/2,0,0],24,5)
 b.ring([0,0,1.75],3.347,.253,jet,null,32,8)
}
export function handModels(b){
 b.define('digit',52,digit)
 b.define('nail',18,needle)
 b.define('palm',6,palm)
}
// Preserve the curl of the knuckles in a local two-axis basis.
function drive(bone,a,b,radius){
 if(bone.state!==0)return
 bone.motion.copy(a).sub(bone.p).multiplyScalar(90).clampLength(0,19)
 bone.p.copy(a);bone.q.copy(aim(a,b));bone.scale.set(radius,radius,a.distanceTo(b))
 bone.h.copy(bone.dims).multiply(bone.scale)
 bone.center.copy(bone.localCenter).multiply(bone.scale).applyQuaternion(bone.q)
 bone.r=bone.h.length()
}
export function fists(g){
 const r=random(46107)
 const fingers=[]
 let tracking=[]
 for(let side of [0,1]){
  const s=side*2-1,root=g.seals[side],o=root.p.clone().add(V(0,-.614,-2.523))
  const palm=g.add('palm',o,1,root,{hp:10,side,q:[.043,-s*.144,-s*.331]})
  let last=palm
  for(let j=0;j<5;j++){
   let x=o.x+s*(1.49+2.791*j),y=o.y-4.317-j*2.66
   last=g.add('ribbed',[x,y,-2.94],[1.821,.137,1.427],last,{q:[.091,-.061,s*.677],hp:4,side})
   for(let h of sides)g.add('vex'+j%3,[x+h*1.874,y,-1.4],[2.873,5.6+r()*8.17,4.175],last,{q:[.073,s*.033,.207*h],hp:.674,side})
  }
  for(let j=0;j<5;j++){
   const thumb=j===4
   const x=o.x+s*(thumb?-3.392:(j-1.6)*2.113),y=o.y+(thumb?.913:4.331+.371*Math.sin(j*1.528))
   const base=V(x,y,o.z+.047)
   let parent=palm,links=[]
   for(let i=0;i<4;i++){
    let node=g.add(i===3?'nail':'digit',base,1,parent,{hp:i===3?1:3.37,side,kind:'joint'})
    node.motion=V();node.localCenter=node.pool.geo.boundingBox.getCenter(V())
    node.dims=node.pool.geo.boundingBox.getSize(V()).multiplyScalar(.5)
    links.push(node);parent=node
   }
   fingers.push({base,links,s,j,thumb})
  }
  for(let i=0;i<5;i++){
   let low=[s*(1.083+i*2.591),o.y-2.27,-1.39-i*.26]
   let top=[s*(11.2+i*3.74),19.6+i*2.81,-3.817]
   g.bar('noose',low,top,.131,palm,{hp:1.04,side})
  }
  g.add('gallows'+(side+1),[o.x,-.753,-1.83],[1.267,.882,1.33],palm,{ignore:true,side})
 }
 g.flex=(t,z)=>{
  const close=ease(-102,-16,z)
  for(const finger of fingers){
   const {base,links,s,j,thumb}=finger
   const curl=.44+.56*close+.13*Math.cos(t*2.703+.871*j+s)
   const size=thumb?1.193:1.18-.092*j
   let p=base.clone()
   for(let i=0;i<4;i++){
    const pitch=thumb?-.879+i*curl*.708:.0+.11*j+curl*(.125+.721*i)
    const reach=thumb?[-2.63,-1.676,-.844,-.368][i]:-.811+(j-2.03)*.416+.089*i
    const L=(thumb?[2.17,2.411,1.877,1.841]:[3.58,2.86,2.213,2.41])[i]*size
    let q=p.clone().add(V(s*(reach-(thumb?0:.683*close)),L*Math.cos(pitch),L*Math.sin(pitch)+(thumb?2.447:0)))
    drive(links[i],p,q,size*(1.242-.098*i));p=q
   }
  }
 }
 g.flex(0,-130)
 // The screen of gilded cables between the palms can also be severed independently.
 for(let j=-7;j<=7;j++){
  let x=j*2.289,s=j<0?0:1,owner=g.seals[s]
  let foot=g.add('rib',[x,12.814,-3.791],[2.317,.638,1.434],owner,{hp:2,side:s})
  for(let i=0;i<5;i++){
   let y=10.996-i*3.011
   foot=g.add(i%2?'fetter':'pier',[x,y,-3.611],i%2?[1.67,1.67,3.08]:[1.051,1.743,.888],foot,{hp:1.22,kind:'wall',q:i%2?[PI/2,0,0]:null})
  }
 }
}
export function silence(g){
 const seal=g.seals[0],root=V(0,14.741,-8.732)
 const s=9.937,q=rot(.163,-.071,.013)
 const mask=g.add('face',root,s,seal,{hp:7,kind:'mask',q})
 for(let name of ['cowl','veil','sleeve','aureole'])g.add(name,root,s,mask,{hp:1.62,ignore:true,q})
 for(let sign of sides){
  for(let i=0;i<8;i++){
   const x=sign*(3.073+.786*i)
   g.bar('fetter',[x,13.114,1.21-i*.26],[sign*(1.79+i*.411),-9.327,-.37],.791+i*.076,mask,{hp:1.16,side:sign===1?1:0})
   g.add('vex'+i%3,[sign*(10.381+1.276*i),17.535+.183*i,-.37-i*.53],[1.25,18.729+3*Math.sin(i),2.174],mask,{hp:.864,kind:'cloth'})
  }
 }
}

