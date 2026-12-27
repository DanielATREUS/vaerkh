// The control mesh of a house is generated before the fittings. Additional
// pieces keep every older address and support id stable in local saves.
import {V,P,PI,TAU,rot,place,vec,tint,random,polar} from './forge.js'
const sides=[-1,1]
const bronze=tint(0x865d36,.725,.383),rim=tint(0xc08c4b,.738,.397),iron=tint(0x42464b,.764,.367),night=tint(0x12151c,.47,.568)
const red=tint(0x651614,.311,.237),blood=tint(0x81201c,.137,.276),wood=tint(0x47372e,.209,.71)
const gold=tint(0xf49b43,.123,.241,3.988),ice=tint(0x3da9b2,.221,.378,2.411),bone=tint(0xb69b77,.243,.571,-.71),oak=tint(0x5b4530,.112,.724)
export function roomModels(bank){
 if(bank.pools.has('step'))return
 bank.define('step',2136,b=>{
  b.box([0,-.071,0],[1.231,.139,.349],wood)
  b.box([0,-.083,0],[1.22,.082,.367],iron)
  b.box([0,-.022,.177],[1.241,.036,.022],bronze)
  for(let s of sides)b.box([s*.523,-.113,0],[.082,.182,.368],night)
  for(let j=0;j<3;j++)b.box([0,-.003,j*.106-.104],[1.168,.017,.007],rim)
 })
 bank.define('braceStair',343,b=>{
  for(let s of sides)b.rod([s*.49,-.164,1.276],[s*.49,1.514,-1.408],.083,iron,7)
  const a=[.557,.613,1.347],v=[.557,2.431,-1.378]
  b.rod(a,v,.036,bronze,8)
  for(let i=0;i<8;i++){
   let x=.557,z=1.214-i*.342,y=i*.214+.016
   b.rod([x,y,z],[x,y+.736,z],.019,iron,6)
   b.rod([x,y+.227,z],[x,y+.258,z],.034,rim,6)
   b.box([x,y+.463,z],[.021,.151,.157],bronze,[.78,0,0])
  }
 })
 bank.define('coldStorage',81,b=>{
  b.block([0,1.046,0],[1.674,2.113,.54],wood,.037,bronze)
  b.block([0,1.143,.224],[1.467,1.739,.132],night,.053,iron)
  for(let i=0;i<4;i++){
   let h=.368+i*.461
   b.box([0,h,.298],[1.557,.059,.382],oak)
   b.box([0,h-.006,.491],[1.593,.033,.026],rim)
   for(let j=0;j<7;j++){
    const x=(j-3)*.199
    if((i*3+j)%9===0)continue
    let l=.159+.063*((i*7+j)%4)
    if(i===2){
     b.box([x,h+.189,.384],[.143,.32,.239],[wood,red,iron][j%3],[0,0,.117])
     for(let k of [-.079,.078])b.box([x,h+.193+k,.499],[.147,.015,.013],rim)
     continue
    }
    b.rod([x,h+.031,.326],[x,h+l,.326],.069,(j+i)%3?blood:iron,7,.056)
    b.rod([x,h+l,.326],[x,h+l+.041,.326],.032,rim,6)
    b.rod([x,h+.083,.326],[x,h+.104,.326],.073,(i+j)%3===1?bone:bronze,7)
   }
  }
  for(let s of sides){
   b.box([s*.759,1.114,.406],[.079,1.909,.162],bronze)
   b.disc([s*.758,1.111,.497],.04,.019,rim,9)
  }
  b.block([0,2.093,.037],[1.832,.164,.846],iron,.031,bronze)
  for(let i=0;i<3;i++)b.ring([0,2.167,.16],.161+i*.057,.011,bronze,null,15,4)
 })
 bank.define('worktop',86,b=>{
  b.block([0,.853,0],[1.907,.163,.921],wood,.041,bronze)
  b.block([0,.731,-.082],[1.617,.117,.734],bronze,.019,iron)
  b.box([0,.97,.357],[1.671,.096,.049],rim)
  for(let s of sides)for(let k of sides){
   let x=s*.743,z=k*.312
   b.rod([x,0,z],[x,.786,z],.086,iron,9,.059)
   for(let y of [.041,.212,.571])b.rod([x,y,z],[x,y+.031,z],.092,bronze,8)
  }
  for(let j=0;j<3;j++){
   let z=-.293+j*.194
   b.rod([-.847,.957,z],[-.271,.957,z],.026,iron,7)
   b.rod([-.834,.957,z],[-.663,.957,z],.038,bronze,7)
  }
  b.ring([.412,.947,.05],.204,.019,rim,[PI*.5,0,0],16,5)
  b.disc([.412,.947,.05],.209,.033,night,19,[PI*.5,0,0])
 })
 bank.define('incubator',72,b=>{
  b.rod([0,0,0],[0,1.6,0],.356,night,16)
  for(let j=0;j<11;j++){
   const a=j*TAU/11,x=.352*Math.sin(a),z=.352*Math.cos(a)
   b.rod([x,.171,z],[x,1.536,z],.054,j%2?bronze:red,9)
   b.rod([x,.439,z],[x,1.219,z],.058,j%3===0?blood:iron,8)
  }
  b.orb([0,1.511,0],[.436,.566,.436],iron,13)
  for(let y of [.1,.391,1.26,1.61]){
   b.rod([0,y,0],[0,y+.082,0],.437,bronze,14)
   b.ring([0,y+.021,0],.436,.013,rim,[PI*.5,0,0],17,4)
  }
  b.disc([0,.836,.411],.261,.119,iron,14)
  b.disc([0,.836,.491],.198,.066,red,12)
  b.disc([0,.836,.547],.094,.06,gold,9)
  for(let s of sides){
   b.tube([[s*.06,1.811,0],[s*.36,2.127,0],[s*.681,1.923,.12],[s*.616,.616,.14],[s*.311,.329,.049]],.036,night,18,6)
   b.tube([[s*.194,1.781,.121],[s*.437,1.997,.113],[s*.551,.818,.267],[s*.357,.767,.318]],.021,bronze,14,6)
  }
 })
 bank.define('chapelLight',213,b=>{
  b.rod([0,-.47,0],[0,.09,0],.027,night,7)
  b.rod([0,-.549,0],[0,-.404,0],.163,bronze,12,.071)
  b.rod([0,-.914,0],[0,-.556,0],.112,gold,10)
  b.rod([0,-1.124,0],[0,-.871,0],.019,iron,7,.172)
  for(let j=0;j<7;j++){
   let a=j*TAU/7,x=.161*Math.sin(a),z=.161*Math.cos(a)
   b.rod([x,-.889,z],[x,-.512,z],.014,bronze,6)
  }
  for(let h of [-.901,-.678,-.521])b.ring([0,h,0],.172,.019,rim,[PI*.5,0,0],13,5)
 })
}
function resizeBay(n,p,dx,dz){
 n.scale.x=dx;n.scale.z=dz;n.p.copy(p);n.origin.copy(p)
 const bb=n.pool.geo.boundingBox
 n.h.copy(bb.getSize(V())).multiply(n.scale).multiplyScalar(.5)
 n.center.copy(bb.getCenter(V())).multiply(n.scale).applyQuaternion(n.q)
 n.r=n.h.length()
 n.mass=Math.min(16,n.h.x*n.h.y*n.h.z*8)
}
export function openHouses(w){
 const rng=random(24731)
 const warm=[1.611,.613,.192],cold=[.274,.761,1.171]
 const shine=(n,local,power,c=warm)=>{
  const at=place(n.p,n.q,vec(local).multiply(n.scale))
  w.points.push({n,at,c,power,seed:rng()*28.1})
 }
 for(let id=0;id<w.sites.length;id++){
  const b=w.sites[id],q=rot(0,b.angle),base=V(b.x,0,b.z)
  const C=loc=>place(base,q,loc)
  const add=(name,at,size,parent,kind,config={},yaw=0)=>w.add(name,C(at),size,parent,{q:q.clone().multiply(rot(0,yaw)),indoor:true,hp:1.817,building:id,kind,...config})
  b.steps=[];b.stairDoors=[]
  for(let row=0;row<b.levels.length;row++){
   const slab=b.levels[row],last=row===0?b.feet:b.levels[row-1],storey=3.411,h=row*storey
   const high=row===b.levels.length-1
   const light=add('chapelLight',[-1.137,h+3.038,.016],.849,slab,'fixture',{hp:.619})
   shine(light,[0,-.714,0],row?2.36:3.629,(id+row)%4===1?cold:warm)
   // Negative X is the inhabited half. The cabinets and their contents
   // lose support with the floor on which they stand.
   const kind=(row+id)%3
   const stock=add(kind===2?'incubator':'coldStorage',[-2.376,h+.019,-1.451],kind===2?.86:.943,last,'fixture',{solid:true,hp:1.724},PI*.5)
   if(kind===2)shine(stock,[0,.884,.617],1.613)
   if(row>0){
    const table=add('worktop',[-1.05,h+.017,-2.16],.871,last,'fixture',{solid:true,hp:1.593})
    if(row===1&&id%2===0){
     const vessels=add('tapers',[-1.41,h+.827,-2.16],.688,table,'fixture',{hp:.715})
     shine(vessels,[0,.42,0],1.731)
    }
    if(high){
     const items=['ore','wire','blade','coin','boot','core','coat','fist','heal','brace']
     const chest=add('case',[-.773,h+1.091,-2.116],.672,table,'cache',{solid:true,hp:1.741,loot:items[id%10]})
     w.reserves.push(chest)
    }
   }
   if(high)continue
   // An open, double-return stairwell with eight treads per flight.
   // The floor above the stair is cut into a room and two landings.
   resizeBay(slab,C([-1.664,h+3.26,0]),3.4,6.753)
   const balcony=add('bay',[1.706,h+3.26,2.372],[3.342,1,2.009],slab,'flooring',{solid:true,floor:true,hp:3.362})
   add('bay',[1.706,h+3.26,-3.106],[3.342,1,.539],slab,'flooring',{solid:true,floor:true,hp:2.117})
   const landing=add('bay',[1.472,h+1.559,-2.083],[2.756,1,1.451],last,'flooring',{floor:true,solid:true,hp:2.631})
   b.stairDoors.push([landing.id,balcony.id])
   const dy=storey/16,dz=2.741/8
   for(let run=0;run<2;run++){
    const x=run===0?.793:2.133,top=h+run*storey*.5
    let bearing=run===0?last:landing
    const support=add('braceStair',[x,top,0],1,bearing,'bearing',{hp:2.62},run===0?0:PI)
    for(let i=0;i<8;i++){
     let z=(1.376-(i+.5)*dz)*(run? -1:1)
     const step=add('step',[x,top+(i+1)*dy,z],1,support,'ramp',{solid:true,floor:true,hp:1.031},run?PI:0)
     b.steps.push(step.id)
    }
   }
  }
 }
}

