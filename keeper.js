// The keeper is built around a cable spine and an escapement. Feet and hands use two-link inverse kinematics.
import {T,V,Q,M,PI,TAU,X,Y,Z,P,place,vec,rot,quat,pose,aim,clamp,smooth,mix,ease,polar,tint} from './forge.js'
import {shaft} from './beast.js'
const sides=[-1,1]
const mail=tint(0x263948,.83,.3),lacquer=tint(0x9a2930,.53,.42),garnet=tint(0x141d2a,.32,.6)
import {helm,torso,shoulder as pauldron,conduit,reliquary} from './ceremony.js'
function forearm(b){
 b.disc([0,0,.49],.131,.91,P.dark,10)
 for(let i=0;i<4;i++){
  let z=.117+i*.2,r=.194-i*.016
  b.disc([0,0,z],r,.19,i===2?P.iron:mail,8,null,r-.042)
  b.disc([0,0,z-.086],r+.01,.032,P.gold,8)
 }
 b.orb([0,0,0],.167,P.iron,9)
 b.orb([0,0,.961],[.108,.136,.164],P.black,9)
 for(let i=0;i<4;i++){
  const x=-.092+.061*i
  for(let j=0;j<3;j++){
   let a=j*.78-.21
   b.block([x,.11*Math.cos(a),.969+.153*Math.sin(a)],[.055,.061,.118],j===1?P.iron:mail,.009,P.gun,[a,0,0])
   b.disc([x,.118*Math.cos(a),1.003+.171*Math.sin(a)],.014,.077,P.brass,6,[0,PI/2,0])
  }
 }
 b.rod([.118,.01,.916],[.148,.055,1.016],.044,mail,6,.037)
 b.rod([.148,.055,1.016],[.104,.097,1.051],.041,P.gun,6,.024)
 for(let s of sides){
  b.tube([[s*.151,.105,.128],[s*.227,.021,.162],[s*.21,.086,.416],[s*.152,.035,.837]],.018,P.cable,10,5)
  b.tube([[s*.169,.099,.149],[s*.214,.073,.178],[s*.217,.051,.43],[s*.142,.082,.792]],.007,s>0?P.copper:P.turq,10,5)
  for(let j=0;j<6;j++)b.box([s*.163,.071,.221+j*.078],[.018,.034,.036],j===2?P.ember:P.iron,[0,.031,s*-.331])
 }
}
function thigh(b){
 b.disc([0,0,.5],.118,.988,P.iron,9)
 b.disc([0,0,.353],.193,.62,mail,9,null,.156)
 b.disc([0,0,.11],.209,.062,P.gold,9)
 b.disc([0,0,.636],.178,.097,P.iron,9)
 b.disc([0,0,.792],.149,.056,P.black,9)
 for(let s of sides)b.tube([[s*.181,.084,.073],[s*.183,.04,.579],[s*.126,.048,.946]],.033,s===1?P.turq:P.copper,7,5)
 b.orb([0,0,.956],.189,P.gun,9)
}
function greave(b){
 b.loft([[0,0,.193,.186],[.14,0,.216,.239],[.68,0,.129,.151],[.7,0,.159,.162],[.951,0,.132,.131]],mail,9,0,TAU,true,(i,j)=>j===1||j===3?P.iron:i%3===0?P.iron:null)
 b.disc([0,0,.86],.154,.071,P.iron,10)
 for(let s of sides)b.rod([s*.12,.168,.126],[s*.058,.135,.696],.034,P.gold,6,.018)
}
function boot(b){
 b.loft([[-.17,.085,.154,.094],[-.08,.124,.173,.147],[.169,.108,.182,.123],[.412,.083,.128,.071],[.465,.064,.058,.042]],P.iron,8,0,TAU,true,(i,k)=>k===2?P.iron:null)
 b.block([0,.039,.127],[.318,.076,.587],P.dark,.034,P.gold)
}
function gun(b){
 b.disc([0,0,.263],.159,1.227,P.gun,10)
 b.disc([0,0,.507],.141,.68,P.turq,8)
 for(let z of [-.271,.079,.231,.769,1.061]){
  b.gear([0,0,z],.216,.111,z<0?P.gun:P.iron,10)
  b.disc([0,0,z+.061],.181,.038,P.gold,10)
 }
 for(let i=0;i<5;i++)b.node([0,0,0],[0,0,i*TAU/5],1,k=>{
  k.box([0,.153,.63],[.073,.048,.968],P.iron)
  k.box([0,.186,.506],[.031,.019,.431],P.turq)
  k.rod([0,.178,.81],[0,.132,1.509],.067,P.gold,6,.007)
 })
 b.disc([0,0,1.089],.104,.241,P.turq,12)
 b.disc([0,0,1.223],.089,.074,P.ice,8)
 b.ring([0,.234,.169],.081,.018,P.gold,null,13,5)
}
export function keeperModels(bank){
 bank.define('helm',6,helm);bank.define('torso',6,b=>{torso(b);reliquary(b)})
 bank.define('nerve',8,conduit)
 bank.define('shoulder',10,pauldron);bank.define('arm',10,forearm)
 bank.define('thigh',20,thigh);bank.define('greave',10,greave);bank.define('boot',10,boot)
 bank.define('gun',6,gun)
 bank.define('waist',6,b=>{
  b.block([0,0,0],[.766,.317,.48],mail,.066,P.gold)
  b.rod([0,.106,0],[0,.209,0],.436,P.bronze,10)
  for(let s of sides){
   b.node([s*.367,-.041,0],[0,s*PI/2,s*.249],1,k=>{
    for(let i=0;i<3;i++)k.plate([[-.228,.007-i*.141],[.247,-.013-i*.141],[.244,-.164-i*.141],[0,-.223-i*.15],[-.239,-.169-i*.141]],.064+i*.031,.102,mail,.048,P.iron)
   })
  }
  b.plate([[-.238,.131],[.238,.131],[.236,-.573],[.113,-.866],[0,-.796],[-.216,-.976]],.259,.057,garnet,.025,lacquer)
  b.disc([0,.078,.304],.162,.109,P.iron,8);b.disc([0,.078,.377],.083,.032,P.teal,4)
 })
 bank.define('scarf',26,b=>{
  b.box([0,0,.51],[.291,.029,1.14],lacquer)
  b.box([-.106,.015,.51],[.012,.013,1.149],P.copper)
  b.box([.106,-.015,.51],[.012,.013,1.149],P.copper)
 })
}
export function joint(a,b,pole,len){
 let ab=b.clone().sub(a),d=Math.max(.001,ab.length())
 ab.multiplyScalar(1/d);let elbow=vec(pole)
 elbow.addScaledVector(ab,-ab.dot(elbow)).normalize()
 return a.clone().lerp(b,.5).addScaledVector(elbow,Math.sqrt(Math.max(.003,len*len-d*d*.25)))
}
export class Keeper{
 constructor(bank){
  this.bank=bank;this.p=V(-2.31,1.11,8.52);this.q=rot(0,PI,0)
  this.scale=1;this.speed=0;this.stride=0;this.ride=0;this.recoil=0;this.flash=0;this.muzzle=V();this.explode=0
 }
 draw(t,aimPoint){
  let bank=this.bank,base=this.p,q=this.q,s=this.scale,f=this.ride,m=this.speed,step=this.stride
  let e=this.explode,rest=this.idle||0,kick=this.recoil,flash=[this.flash,0,0,0]
  const at=v=>place(base,q,vec(v).multiplyScalar(s))
  const show=(name,p,angle,scale=1,fx=flash)=>bank.draw(name,at(p),q.clone().multiply(angle||Q()),s*scale,fx)
  const bar=(name,a,b,w)=>shaft(bank,name,at(a),at(b),w*s,flash)
  let hip=V(.048*m*Math.sin(step),1.673+e*.317-.104*Math.abs(m*Math.sin(step))-.49*f,.053)
  let target=aimPoint.clone().sub(base).applyQuaternion(q.clone().invert()).divideScalar(s)
  let axis=target.clone().sub(hip).normalize()
  let yaw=clamp(Math.atan2(axis.x,axis.z),-.923,.923),pitch=clamp(-Math.asin(axis.y),-.742,.56)
  let torsoQ=rot(pitch*.38-.03-.137*kick+.22*f,yaw*.52+.106,-m*.129-.012*Math.sin(1.63*t))
  let torso=hip.clone().add(V(0,.871+.014*Math.sin(t*2.7)+e*.296,.055+f*.132).applyQuaternion(torsoQ))
  const off=a=>place(torso,torsoQ,a)
  show('waist',hip,rot(.073,.073*Math.sin(step)*m,0));show('torso',torso,torsoQ)
  let head=off([0,.837+e*.564,.054])
  bar('nerve',off([0,.471,.018]),head,.987)
  if(e>.001)bar('nerve',hip,off([0,-.389,.013]),1.227)
  show('helm',head,rot(pitch*.85+rest*.109+.017*Math.sin(t*1.23)+.092*f,yaw*.89+.018*Math.sin(.94*t),-.046*m),.873)
  for(let sign of sides){
   let a=hip.clone().add(V(sign*(.211+e*.184),-.026,0))
   let swing=Math.sin(step+(sign>0?0:PI)),stride=Math.abs(m)
   let foot=V(sign*(.327+.23*f+.07*stride+e*.36)+swing*stride*.283, .121+Math.max(0,Math.cos(step)*sign)*stride*.263+f*.076,.091-sign*.187+.27*stride*swing-.267*f)
   let knee=joint(a,foot,[sign*(.39+f),.01,.881],.815)
   knee.x+=sign*.226*e
   bar('thigh',a,knee,1);bar('greave',knee,foot,1)
   show('boot',foot.clone().add(V(0,-.119,0)),rot(.31*f,.209*sign,0))
   let shoulder=off([sign*(.649+e*.373),.146,.028])
   if(e>.001)bar('nerve',off([sign*.336,.172,.037]),shoulder,.682)
   let grip=sign<0?off([-.598-e*.576,.086+Math.sin(-pitch)*.498,.794-.19*kick]):off([.662+e*.711,-.557,.369-.242*m*Math.sin(step)])
   if(rest)grip.lerp(off([sign*.721,-.847,.303]),rest)
   if(f>.3&&sign>0)grip=off([.55,-.318,.691])
   let elbow=joint(shoulder,grip,[sign*.69,-1,-.713],.536)
   bar('thigh',shoulder,elbow,.742);bar('arm',elbow,grip,sign>0?1.13:1)
   show('shoulder',shoulder,torsoQ.clone().multiply(rot(.08,0,-sign*.396)),sign<0?1.011:1.074)
   if(sign<0){
    let gunQ=aim(grip,target).slerp(rot(1.48,-.17,0),rest)
    grip.add(V(0,0,e*.518).applyQuaternion(gunQ))
    show('gun',grip,gunQ,1,[0,0,kick*.65,0])
    this.muzzle.copy(at(place(grip,gunQ,[0,0,1.327])))
    let x=off([-.269,.036,-.268]),y=elbow.clone().add(V(-.132,-.166,-.168))
    bar('limb',x,y,.047);bar('limb',y,grip,.045)
   }
  }
  // Back-mounted pneumatic lines respond to torso twist.
  this.center.copy(at(torso))
 }
 center=V()
}

