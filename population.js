import {T,V,P,PI,TAU,Y,Z,Q,M,place,vec,quat,rot,aim,clamp,smooth,mix,ease,polar,tint,random,damp} from './forge.js'
import {playerBody} from './fencing.js'
import {birth,drawBody,drawArms,actorPose} from './actors.js'
import {district,canal} from './borough.js'
const census=[
 ['Iria',-.626,18.547,0,'medic',.391,0,{style:0,hood:true,kneel:1,hp:28,injured:true,plate:[0,0,0,0,0,0],size:.442,bag:['wire','ore'],routeId:0}],
 ['Orso',1.148,16.932,1,'tax',-.46,1,{size:.481,bag:['blade','wire','coin'],style:1}],
 ['Nes',-4.211,14.4,0,'trader',.633,0,{style:2,hood:true,bag:['blade','heal','blade','core']}],
 ['Bruna',3.453,10.43,0,'mason',-.11,0,{style:3,bag:['core','ore']}],
 ['Silo',-3.744,5.75,1,'guard',.162,0,{bag:['coin','ore']}],
 ['Ivo',-2.148,29.469,2,'runner',2.62,0,{style:2,bag:['fist','coin']}],
 ['Casia',3.561,32.957,0,'pilgrim',-2.815,0,{style:0,hood:true,bag:['boot','heal']}],
 ['Oren',-1.837,39.31,1,'guard',.716,0],
 ['Tersa',2.023,50.751,0,'priest',-2.39,1,{style:3,hood:true,bag:['crown','heal']}],
 ['Jano',-6.731,-3.931,1,'gaoler',.413,1,{bag:['wire','coin']}],
 ['Ruan',7.368,-4.76,1,'guard',-.178,0],
 ['Mina',-42.72,10.341,2,'smith',1.08,1,{style:2,bag:['fist','core','falx','ore']}],
 ['Bast',-40.263,4.737,2,'guard',-.11,0],
 ['Thais',-43.618,-16.112,2,'chief',-.354,2,{style:0,bag:['crown','fist','coat','core']}],
 ['Uro',-37.752,-12.463,2,'guard',.452,0],
 ['Serna',-45.991,32.286,0,'trader',.467,0,{style:2,bag:['blade','wire','heal','boot']}],
 ['Galen',-53.114,-35.371,2,'miner',-.159,0,{bag:['core','ore','coin']}],
 ['Penda',-39.71,-37.924,0,'pilgrim',-1.822,0],
 ['Elda',-26.416,21.458,0,'mason',1.07,0,{style:0,bag:['ore','core']}],
 ['Resso',-19.442,1.311,2,'runner',2.233,0],
 ['Lua',-12.916,24.299,0,'pilgrim',.833,0],
 ['Sev',41.311,27.866,1,'smith',2.75,1,{bag:['coat','falx','crown','core']}],
 ['Mara',44.312,34.431,1,'captain',-.694,2,{style:2,bag:['crown','wire','coin']}],
 ['Teo',42.016,6.998,0,'trader',1.373,0,{bag:['core','heal','ore','fist']}],
 ['Silas',45.338,-9.897,1,'priest',-1.571,1,{bag:['wire','heal']}],
 ['Dara',37.861,-9.922,1,'guard',.731,0],
 ['Yna',56.813,-22.141,0,'pilgrim',-.731,0,{style:0,hood:true}],
 ['Duva',36.232,-29.416,0,'mason',.433,0],
 ['Haro',27.64,21.311,1,'guard',-1.731,0],
 ['Gora',18.834,1.247,0,'pilgrim',1.971,0],
 ['Tael',14.617,11.347,1,'guard',-1.431,0],
 ['Vidal',.817,-35.383,0,'oracle',.419,2,{style:3,hood:true,bag:['crown','fist','wire','core']}],
 ['Mika',11.213,-39.174,0,'miner',-.447,0],
 ['Aran',-6.647,-42.974,2,'runner',.534,0],
 ['Kora',16.784,-54.192,0,'pilgrim',-.476,0],
 ['Arvus',-12.441,-55.746,1,'guard',.572,1],
 ['Cas',48.678,49.547,0,'pilgrim',-.774,0],
 ['Sien',-29.741,47.631,0,'pilgrim',-1.787,0],
 ['Daro',.147,-21.741,1,'guard',.517,0],
 ['Rit',-3.199,-22.541,0,'miner',-.391,0]
]
export function safeFoot(r,x,z,water=false){
 for(let ring=0;ring<30;ring++){
  let n=ring===0?1:6+ring*3
  for(let i=0;i<n;i++){
   let theta=i/n*TAU
   const u=x+Math.sin(theta)*.457*ring,v=z+Math.cos(theta)*.457*ring,h=r.floor(u,v,.077)
   if(h<-.1&&!water||r.blocked(u,v,h,.332,1.92))continue
   return [u,h,v]
  }
 }
 return [0,0,22]
}
export function populate(r){
 r.actors=census.map(([name,x,z,faction,role,yaw,rank,extra],slot)=>{
  const [u,h,v]=safeFoot(r,x,z)
  const a=birth({slot,name,x:u,z:v,faction,role,yaw,rank,...extra})
  a.bag=(extra?.bag||[faction===1?'coin':slot%4?'ore':'heal']).slice()
  a.home=[u,v];a.y=h;a.wait=1.074+slot%7;a.purse=slot%4+rank+1
  a.visible=true;a.witnesses=[];a.homeZone=district(u,v)
  actorPose(a,0)
  return a
 })
 r.self=birth({slot:-1,name:'',faction:0,role:'self',style:1,x:r.x,z:r.z,max:108,hp:108,size:.459,weapon:0,hood:true,cape:false})
 r.weapon=0;r.active='strike'
 r.blood=[];r.flying=[];r.loot=[];r.sprays=[]
 if(r.gore!==false)r.blood.push({x:-.596,y:.007,z:18.548,s:.681,age:8,angle:1.04,lon:1.39})
}
export function drawCrowd(r){
 const {g,bank}=r,c=g.view.camera,p=c.position
 for(let a of r.actors){
  if(a.hidden)continue
  const d=(a.x-p.x)**2+(a.z-p.z)**2+(a.y-p.y+1)**2
  if(d>2809)continue
  if(d>10){
   r.sphere.center.set(a.x,a.y+.981,a.z)
   r.sphere.radius=a.dead?2.16:1.61
   if(!r.frustum.intersectsSphere(r.sphere))continue
  }
  const talking=a===r.subject&&!!r.panel
  const age=talking?Math.max(0,g.wallTime-r.poseSince):0
  const x=r.deeds.secondFall
  const close=talking||a.role==='medic'&&d<39
  const detail=close?{talking,age,house:r.world.dwellings[a.id],reduced:g.reduced,echo:!!(a.id===0&&x&&!x.outcome)}:null
  drawBody(bank,a,r.time+age*.759,d>[24,49,92,198,408][g.q],-1,detail)
 }
 if(r.third&&!r.closeThird||r.riding||r.asleep||r.photo||r.panel==='bag'){
  const a=r.self
  if(!r.riding){
   playerBody(r)
   const face=a.plate[0]?null:r.actors[r.imprint]
   if(face)drawBody(bank,{...a,style:face.style,role:face.role,hood:face.hood,copy:face.id},r.time)
   else drawBody(bank,a,r.time)
  }
 }else drawArms(r)
 if(r.gore!==false)for(let b of r.blood){
  const k=b.s*(.317+.683*smooth(b.age/.914))
  bank.draw('bleed',[b.x,b.y,b.z],[0,b.angle,0],[k,.479,k*b.lon])
 }
}

