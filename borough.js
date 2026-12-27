// Architectural kit used by the inhabitants and by the player. A facade, a lintel,
// a window and its pier each have their own load path and collision volume.
import {market,marketModels} from './market.js'
import {wireHouses,pulseModels} from './pulseMesh.js'
import {coffer,incense,awning,standard} from './ironwork.js'
import {roomModels,openHouses} from './houses.js'
import {T,V,P,PI,TAU,Y,Z,Q,M,place,vec,quat,rot,aim,clamp,smooth,mix,ease,polar,tint,random} from './forge.js'
const sides=[-1,1], brass=tint(0xb48852,.746,.353),trim=tint(0x664c39,.826,.46),ash=tint(0x383c43,.21,.76)
const tile=tint(0x454239,.26,.72),carved=tint(0x43332a,.51,.671,.039),sculpt=tint(0x203841,.59,.63,.043),brine=tint(0x243b39,.812,.48)
const dark=tint(0x14191c,.737,.394),rust=tint(0x784a2a,.764,.46),turq=tint(0x284944,.826,.377)
const ruby=tint(0x53120c,.21,.728),oil=tint(0xff9a51,.074,.26,6.927),witch=tint(0x64ded7,.194,.319,4.7)
function wall(b,i,pass=false){
 const r=random(63582+i),base=[0x514f48,0x443630,0x39464d][i]
 if(pass){
  for(let s of sides)b.box([s*1.168,0,0],[.718,3.407,.282],P.rock)
  b.box([0,-1.406,0],[1.635,.589,.289],P.ash)
  b.box([0,1.261,0],[1.653,.881,.302],P.rock)
  b.block([0,-1.134,-.036],[1.879,.132,.412],sculpt,.037,trim)
  for(let s of sides){
   b.box([s*.827,-.175,-.162],[.081,2.117,.089],trim)
   b.box([s*.811,-.175,.179],[.089,2.139,.091],P.iron)
  }
  b.block([0,.899,0],[1.947,.201,.418],carved,.041,trim)
 }else b.box([0,0,0],[3.048,3.407,.272],P.rock)
 for(let row=0;row<8;row++){
  const n=3+row%2
  for(let block=0;block<n;block++){
   const h=.418,w=3.044/n,y=-1.477+row*.422
   let c=tint(base,.126,.718,-.866)
   const f=.714+r()*.514
   for(let j=0;j<3;j++)c[j]*=f
   let x=(block+.5)*w-1.522,half=w*.5-.009
   const d=.297+.071*r(),a=(r()-.5)*.021
   if(pass&&row!==0&&row!==7){
    const from=Math.abs(x)-half,to=Math.abs(x)+half,start=Math.max(.816,from)
    if(to-start<.029)continue
    b.box([Math.sign(x)*.5*(to+start),y,0],[to-start,h-.014,d],c,[0,0,a])
   }else b.box([x,y,0],[w-.018,h-.014,d],c,[0,0,a])
  }
 }
 for(let s of sides)b.box([0,s*1.617,.032],[3.07,.162,.484],ash)
 if(i===2)for(let s of sides)b.box([s*1.394,0,.2],[.106,3.273,.164],P.gun)
}
function column(b){
 b.block([0,0,0],[.438,3.402,.471],carved,.06,trim)
 for(let h of [-1.46,1.37,1.551]){
  b.block([0,h,0],[.691,.271,.694],sculpt,.053,P.iron)
  b.box([0,h+.029,0],[.703,.056,.724],trim)
 }
 for(let s of sides){
  b.rod([s*.162,-1.37,.237],[s*.162,1.377,.237],.078,P.iron,8)
  b.rod([s*.162,-1.324,.243],[s*.162,-1.112,.243],.099,brass,8)
 }
 b.box([0,.319,.276],[.044,1.892,.046],P.brass)
}
function lancet(b,style){
 let rim=style===0?trim:style===1?turq:P.iron
 const glass=style===0?tint(0xea924e,.31,.378,2.447):style===2?tint(0x693719,.37,.31,.413):tint(0x69eddd,.48,.22,1.137)
 glass[5]=-1.106
 const r=random(885+style)
 for(let s of sides){
  let x=s*.367
  b.plate([[x-.297,-.873],[x+.297,-.873],[x+.297,.451],[x,.964],[x-.297,.451]],.037,.117,glass,.044,rim)
  for(let h of [-.519,.463])b.box([x,h,.142],[.644,.019,.091],P.iron)
  for(let h of sides)b.box([x+.261*h,-.098,.143],[.019,1.553,.045],P.gun)
  b.tube([[x-.314,-.931,.156],[x-.31,.376,.156],[x,.927,.156],[x+.312,.361,.156],[x+.311,-.922,.156]],.052,rim,13,5)
  b.ring([x,.512,.175],.179,.014,trim,null,17,5)
  for(let sign of sides){
   b.rod([x+sign*.293,.42,.18],[x,.973,.171],.036,trim,6,.019)
   b.tube([[x,.998,.177],[x+sign*.401,.467,.137],[x+sign*.303,.122,.141]],.021,brass,9,6,.012)
  }
 }
 b.block([0,-1.014,.16],[1.944,.191,.473],sculpt,.045,trim)
 b.box([0,-.896,.197],[1.891,.036,.464],brass)
 b.plate([[-1,-.971],[-.863,.494],[0,1.476],[.863,.494],[1,-.971],[.788,-.971],[.691,.39],[0,1.118],[-.691,.39],[-.788,-.971]],0,.265,rim,.03,P.iron)
}
function parapet(b){
 b.box([0,0,0],[3.163,.298,1.057],sculpt)
 for(let i=0;i<8;i++){
  const x=(i-3.5)*.401
  b.rod([x,.036,.456],[x,1.031,.456],.04,P.iron,6,.024)
  b.rod([x,.933,.456],[x,1.317,.456],.086,trim,6,.001)
  b.ring([x,.687,.456],.182,.018,P.iron,null,10,4)
  b.box([x,.411,.455],[.171,.171,.071],brass,[0,0,.785])
 }
 for(let y of [.253,1.027])b.box([0,y,.462],[3.237,.054,.072],trim)
 for(let s of sides)b.rod([s*1.233,-.729,-.379],[s*1.233,-.1,.453],.107,trim,7)
}
function slate(b){
 b.box([0,-.043,0],[3.12,.256,3.08],dark)
 for(let j=0;j<7;j++){
  const z=j*.436-1.352
  b.box([0,.111,z],[3.088,.086,.454],j%2?P.iron:brine,[.137,0,0])
  for(let k=0;k<4;k++)b.box([-.997+(j%2?-.18:.18)+.717*k,.161,z],[.021,.014,.417],dark,[.132,0,0])
 }
 for(const s of sides)b.box([s*1.476,.112,0],[.053,.217,3.217],trim)
}
function turbine(b){
 b.disc([0,0,0],.941,.661,P.gun,23)
 b.ring([0,0,.31],.817,.073,trim,null,27,6)
 b.disc([0,0,.352],.741,.15,dark,28)
 for(let i=0;i<12;i++){
  const a=TAU*i/12
  b.node([0,0,0],[0,0,a],1,k=>{
   k.plate([[-.125,.167],[.139,.409],[.272,.638],[.074,.744],[-.109,.516]],.512,.073,i%3?trim:turq,.021,brass)
   k.rod([0,.173,.573],[0,.841,.45],.023,P.iron,5)
   k.box([0,.848,.428],[.053,.151,.042],P.iron)
  })
 }
 b.disc([0,0,.557],.222,.313,brass,14)
 b.disc([0,0,.73],.16,.093,P.ember,10)
}
function pipe(b){
 b.disc([0,0,.497],.312,1,brine,14)
 for(let i=0;i<3;i++){
  let z=i*.441+.048
  b.disc([0,0,z],.361,.071,i===1?trim:P.gun,16)
  b.disc([0,0,z],.368,.024,brass,16)
  for(let k=0;k<7;k++)b.disc(polar([0,0,z],.345,k*TAU/7),.027,.105,P.iron,5)
 }
}
function tank(b){
 b.rod([0,0,0],[0,3.5,0],1.172,rust,18,1.272)
 for(let i=0;i<15;i++){
  b.node([0,0,0],[0,i*TAU/15,0],1,k=>{
   k.box([0,1.52,1.21],[.323,2.751,.164],i%3?P.gun:turq,[.027,0,0])
   k.box([0,1.51,1.327],[.068,2.367,.044],i%4?trim:oil)
   for(let j=0;j<3;j++)k.box([0,.53+j,1.354],[.316,.088,.05],trim)
  })
 }
 for(let y of [.14,.39,1.436,2.78,3.119])b.rod([0,y,0],[0,y+.142,0],1.403,trim,18)
 b.rod([0,3.366,0],[0,3.89,0],1.307,P.gun,20,.842)
 b.rod([0,3.877,0],[0,4.185,0],.877,rust,20,.736)
 for(let s of sides)b.tube([[s*.763,.23,.144],[s*1.67,.43,.237],[s*1.73,2.11,.212],[s*1.667,3.282,.313],[s*.91,3.63,.304]],.133,rust,13,7)
 b.gear([0,1.918,1.31],.449,.179,trim,12)
 b.disc([0,1.921,1.469],.316,.153,dark,16)
 b.disc([0,1.921,1.548],.082,.141,P.fire,8)
}
export function boroughModels(bank){
 roomModels(bank)
 marketModels(bank)
 pulseModels(bank)
 const def=(key,n,f)=>bank.define(key,n,f)
 for(let i=0;i<3;i++){
  def('wall'+i,550,b=>wall(b,i));def('arch'+i,533,b=>wall(b,i,true));def('window'+i,411,b=>lancet(b,i))
 }
 def('col',1250,column);def('balcony',170,parapet);def('tiles',472,slate)
 def('turbine',172,turbine);def('valve',292,pipe);def('pressure',68,tank)
 def('case',171,coffer);def('awning',32,awning);def('tapers',62,incense)
 def('street',28,b=>b.box([0,-.921,0],[1,1.842,1],tint(0x343b47,.06,.36,-1.41)))
 def('channel',12,b=>b.box([0,-.27,0],[1,.54,1],tint(0x1e3442,.218,.14,-1.34)))
 def('bay',324,b=>{b.block([0,0,0],[1,.34,1],sculpt,.041,trim);for(let z of sides)b.box([0,.147,z*.481],[1,.062,.032],P.iron)})
 def('kerb',739,b=>b.block([0,-.12,0],[1.036,.261,1],ash,.046,trim))
 for(let style=0;style<3;style++)def('ironCurb'+style,88,b=>{
  b.box([0,0,-.067],[4.015,1.833,.376],dark)
  const rng=random(463913+style)
  for(let i=0;i<5;i++){
   let y=-.747+i*.363
   const seams=i%2?[.331,1.157,1.055,1.447]:[1.084,1.511,1.395]
   let x=-1.995
   for(let w of seams){
    b.block([x+w*.5,y,.096+rng()*.021],[w-.018,.347,.248],i<2?brine:[ash,tile,sculpt][Math.floor(rng()*3)],.026,dark)
    x+=w
   }
  }
  b.block([0,.833,.033],[4.011,.252,.579],P.gun,.038,trim)
  b.box([0,.781,.341],[4.01,.036,.057],brass)
  b.rod([-2,.469,.293],[2,.469,.293],.091,rust,9)
  for(let s of sides){
   for(let x of [.733,1.548]){
    b.rod([s*x-.039,.469,.293],[s*x+.039,.469,.293],.127,brass,9)
    b.box([s*x,.464,.207],[.207,.336,.091],dark)
   }
   b.block([s*1.854,-.047,.182],[.211,1.757,.196],P.gun,.023,trim)
   for(let i=0;i<5;i++)b.disc([s*1.854,.546-i*.301,.283],.044,.031,rust,6)
  }
  if(style===0){
   b.disc([0,-.224,.246],.607,.101,trim,19)
   b.disc([0,-.224,.314],.511,.046,dark,19)
   b.ring([0,-.224,.319],.519,.049,brass,null,23,5)
   for(let j=-3;j<=3;j++){
    const d=Math.sqrt(.51*.51-(j*.142)**2)
    b.rod([j*.142,-.222-d,.336],[j*.142,-.222+d,.336],.029,P.iron,6)
   }
   for(let j=0;j<12;j++)b.disc([.563*Math.cos(j*PI/6),-.224+.563*Math.sin(j*PI/6),.301],.028,.026,brass,6)
   for(let s of sides){
    b.disc([s*.971,-.173,.286],.139,.165,brass,10)
    b.disc([s*.971,-.173,.373],.074,.039,oil,8)
    b.ring([s*.971,-.29,.389],.114,.024,rust,null,13,5)
   }
  }else if(style===1){
   for(let s of sides){
    b.rod([s*.344,-.923,.322],[s*.344,.796,.322],.039,turq,8)
    b.box([s*.344,.577,.383],[.132,.141,.064],brass)
   }
   for(let i=0;i<6;i++)b.rod([-.343,.717-i*.281,.319],[.343,.717-i*.281,.319],.029,rust,8)
  }else{
   b.rod([-2,-.541,.284],[2,-.541,.284],.099,turq,8)
   for(let i=-1;i<=1;i++)b.rod([i*1.381-.058,-.541,.284],[i*1.381+.058,-.541,.284],.141,rust,9)
  }
 })
 def('outcrop',240,b=>{
  b.rod([0,-.4,0],[0,.2,0],1.18,dark,12,.937)
  b.rod([0,.12,0],[0,.24,0],1.027,trim,12,.94)
  for(let j=0;j<9;j++)b.rod([Math.cos(TAU*j/9)*.839,.2,Math.sin(TAU*j/9)*.839],[Math.cos(TAU*j/9)*.899,.4,Math.sin(TAU*j/9)*.899],.044,brass,6)
 })
 def('cobble',480,b=>b.block([0,0,0],[1,.74,1],tile,.067,ash))
 def('candlePole',211,standard)
 def('banderole',178,b=>{
  let silk=tint(0x742125,.177,.751,-1.23)
  for(let i=0;i<12;i++)for(let j=0;j<13;j++){
   let z=(a,c)=>.041*Math.sin(a*1.471+c*.19)+.029*Math.cos(c*.931+a*.34)
   const p=(a,c)=>[(a-6)/12,-c/14*(1+.124*Math.sin(a*.712)),z(a,c)]
   b.face([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],i===0||i===11?brass:silk)
  }
 })
}


export const BORDER=71
export function canal(x,z){return Math.abs(x)>18&&Math.abs(x)<25&&Math.abs(z)<74}
export const streetY=(x,z)=>canal(x,z)?-1.618:0
const ids={1:'salt',2:'foundry',3:'veil',4:'spire',5:'docks',6:'gallows',7:'gate'}
export function district(x,z){
 return z<-32?3:z>39&&Math.abs(x)<25?6:Math.abs(x)>59||Math.abs(z)>62?7:x<-22?2:x>22?5:z<2?4:1
}
export function quarter(w){
 const rng=random(675137)
 w.city=true;w.base=-.097;w.points=[];w.reserves=[];w.sites=[];w.bridges=[];w.workshops=[];w.boilers=[]
 for(let n of w.nodes){
  n.solid=!n.ignore&&n.kind!=='chain'&&n.kind!=='cloth'&&n.h.x>.31&&n.h.z>.274
  if(n.kind==='anchor')n.group=2
 }
 const stock=(n,cost=1)=>{n.resource=cost;return n}
 const add=(name,p,sz,par,config={})=>w.add(name,p,sz,par,{hp:2,kind:'fixture',...config})
 const shine=(n,local=[0,3.126,0],power=4.37,c=[1.57,.553,.163])=>{
  const at=place(n.p,n.q,vec(local).multiply(n.scale))
  w.points.push({n,at,c,power,seed:rng()*26.18})
  return n
 }
 function lockbox(x,z,type='ore',owner=null,y=0,par=null,ang=0,s=1,shape='case'){
  const n=add(shape,[x,y+.374*s,z],s,par,{solid:true,kind:'cache',hp:1.75,q:[0,ang,0],loot:type,owner})
  w.reserves.push(n);return n
 }
 function lamp(x,z,par=null,y=0,s=1){
  return shine(add('candlePole',[x,y,z],s,par,{solid:false,hp:1.119}),[0,3.14,0],3.775)
 }
 function cloth(a,b,attach){
  const start=vec(a),end=vec(b),d=start.distanceTo(end)
  let count=Math.floor(d/2.1),last=start
  for(let i=1;i<=count;i++){
   let f=i/count,next=start.clone().lerp(end,f)
   next.y-=Math.sin(PI*f)*Math.min(d*.091,1.46)
   const line=w.bar('thread',last,next,.028,attach,{kind:'chain',hp:.41})
   if(i<count&&rng()>.3)add('banderole',next,[.47+rng()*.91,.476+2.146*rng(),1],line,{hp:.241,kind:'cloth',q:[0,(rng()-.5)*.711,0]})
   last=next
  }
 }
 function building(x,z,angle,n,variant,extra=0){
  const base=V(x,0,z),q=rot(0,angle),C=a=>place(base,q,a)
  const add0=(name,p,sz,par,localYaw=0,opts={})=>add(name,C(p),sz,par,{q:q.clone().multiply(rot(0,localYaw,0)),building:w.sites.length,...opts})
  const width=3.046,depth=3.046
  let feet=[],last=[],top,floorId=w.sites.length,marquee,levels=[]
  for(let row=0;row<n;row++){
   const h=row*3.411,y=h+1.703
   const supports=[]
   for(const a of [-1,1])for(const b of [-1,1]){
    let j=supports.length,bar=stock(add0('col',[a*width,y,b*depth],1,row===0?null:last[j],b===1?0:PI,{solid:true,hp:3.37,kind:'bearing'}),2)
    if(!row)feet.push(bar)
    supports.push(bar)
   }
   for(let f=0;f<4;f++){
    const front=f===0,side=f===1||f===3
    let yaw=f*PI/2
    const orient=rot(0,yaw,0),facade=p=>vec(p).applyQuaternion(orient)
    const pair=[[1,3],[2,3],[2,0],[0,1]][f].map(v=>supports[v])
    for(let i=0;i<2;i++){
     let u=(i-.5)*width
     if(!row&&front&&i===0){
      const beam=add0('rib',facade([u,2.963,depth]),[3.012,.897,.449],pair,yaw,{kind:'lintel',hp:2.49})
      add0('col',facade([0,1.695,depth]),[.87,1,.9],beam,yaw,{solid:true,hp:2.952,kind:'bearing'})
      let lamp1=add0('candlePole',facade([-.476,1.772,depth+.56]),.377,beam,yaw,{hp:.811})
      shine(lamp1,[0,3.11,0],3.116)
      continue
     }
     if(extra===1&&!row&&f===2&&i===1)continue
     const panel=stock(add0('wall'+((variant+i+row+f)%3),facade([u,y,depth]),1,pair,yaw,{solid:true,kind:'wall',hp:2.739}),2)
     if(!row&&front&&i)marquee=panel
     if(front||f===2||row<2||extra===1){
      let style=(variant===1?1:(rng()<.31?2:0))
      if(row&&((f===0&&i===1&&row===1&&variant===2)||rng()<.066)){
       add0('turbine',facade([u,y,depth+.281]),1.401,panel,yaw,{spin:rng()*2.741,kind:'rotor',hp:1.87})
      }else{
       let window=add0('window'+style,facade([u,y-.18,depth+.211]),1,panel,yaw,{kind:'glass',hp:.609})
       panel.name='arch'+((variant+i+row+f)%3)
       panel.pool=w.bank.pools.get(panel.name)
       panel.aperture=window
       if(!row||front&&i===0&&row===1)shine(window,[0,.019,.743],style===0?1.328:style===1?.953:.47,style===1?[.11,.76,.93]:[1.41,.379,.114])
      }
      if(row&&front&&row%2===1)add0('balcony',facade([u,h+.164,depth+.519]),1,panel,yaw,{floor:true,kind:'ledge',hp:1.29})
     }
    }
   }
   top=add0('bay',[0,h+3.26,0],[6.758,1,6.753],supports,0,{floor:true,solid:true,hp:5.17,kind:'slab'})
   levels.push(top);last=[top,top,top,top]
  }
  const cap=n*3.411
  for(let i of sides)for(let k of sides){
   const b=add0('tiles',[i*1.599,cap+.911,k*1.572],[1.041,1,1.217],top,0,{hp:1.77,kind:'roof'})
   b.q.multiply(rot(k*.537,0,0));b.oq.copy(b.q);b.center.copy(b.pool.geo.boundingBox.getCenter(V())).multiply(b.scale).applyQuaternion(b.q)
   add0('needle',[i*3.034,cap-.126,k*3.072],.785,top,0,{hp:1.741})
  }
  if(variant%2===0)add0('spire',[.773,cap+.946,0],[1.733,1.131+n*.261,1.773],top,0,{hp:3.97})
  const exhaust=add0('valve',[-1.749,cap-.371,-.741],[2.12,2.12,3.474+variant*1.118],top,0,{kind:'flue'})
  exhaust.q.multiply(rot(-PI*.5));exhaust.oq.copy(exhaust.q);exhaust.center.copy(exhaust.pool.geo.boundingBox.getCenter(V())).multiply(exhaust.scale).applyQuaternion(exhaust.q)
  if(variant===1||extra===1){
   const boiler=add0('pressure',[1.765,.11,4.994],.754,marquee,0,{solid:true,hp:2.041,kind:'boiler'})
   w.boilers.push(boiler)
   shine(boiler,[0,1.883,1.853],2.42)
  }else if(variant===0){
   const canopy=add0('awning',[.521,2.957,4.309],1,marquee)
   for(let sign of sides){
    let support=C([.521+sign*1.917,0,5.571])
    w.bar('tube',support,support.clone().add(V(0,2.783,0)),.037,canopy,{hp:.946})
   }
   let p=C([1.37,0,4.167])
   lockbox(p.x,p.z,extra===2?'blade':'heal',null,0,null,angle)
   shine(add0('tapers',[.313,0,4.373],.891,null),[0,.422,0],1.393)
  }
  const box=C([-.671,0,-1.611])
  let contents=['ore','heal','blade','wire','coat','core','coin','boot'][floorId%8]
  lockbox(box.x,box.z,contents,null,0,null,angle)
  if(extra)shine(add0('tapers',[1.738,0,-.962],1,null),[0,.513,0],3.83)
  w.sites.push({x,z,angle,feet,top,marquee,levels,variant,extra,door:C([-1.53,0,3.14])})
  return top
 }
 // Arcades flank the street in which the first argument takes place.
 for(let sign of sides){
  const yaw=-sign*PI*.5
  for(let j=0;j<4;j++){
   let z=[5.331,17.92,31.28,43.941][j]+(sign>0?1.66:0)
   building(sign*(j===1?10.768:11.682),z,yaw,[3,2,4,3][j]+(sign>0?1:0),j===1?0:(j+1)%3,j===1?2:0)
  }
  building(sign*11.367,-27.774,yaw,4,1,1)
  for(let j=0;j<5;j++){
   let z=-35.6+j*18.771+(sign<0?5.43:0)+(sign<0&&j===1?2.36:0)
   building(sign*31.871,z,-yaw,2+j%3,(j+(sign<0?2:1))%3,j%2)
   building(sign*(56.8+3.56*Math.cos(j)),z+2.1,yaw,3+j%2,(j+1)%3,j===2?1:0)
  }
  for(let j=0;j<3;j++)building(sign*(13.77+j*19.56),-59.146,0,2+j%2,(j+1)%3,j%2)
  for(let j=0;j<2;j++)building(sign*(31.3+j*21.73),55.114+(j===1&&sign<0?4.7:0),PI,j+2,j,1)
 }
 for(let z of [6.31,13.114,24.423,34.67,43.4]){
  const h=10.4+rng()*4.1
  cloth([-8.713,h,z],[8.741,h+1.211,z+2.211],w.sites[Math.min(3,Math.floor(z/12))].top)
 }
 // Quays. Bridges and the temporary decks built by the player use the same collision system.
 for(let s of sides){
  for(let j=0;j<36;j++){
   let z=-70+4*j
   for(let x of [18,25])add('ironCurb'+((j+x)%3),[s*(x===18?17.835:25.173),-.766,z],1,null,{q:[0,s*(x===18?1:-1)*PI*.5,0],kind:'quay',hp:2.161})
   if(j%3===0)lamp(s*17.468,z,null,.143,.916)
  }
  for(let z of [-49,-17,1.24,21,47.73]){
   let foot=[]
   for(let end of [-1,1])for(let t of sides){
    let p=add('stanchion',[s*(21.51+3.213*end),-.341,z+t*2.731],.761,null,{kind:'bearing',hp:3.346})
    foot.push(p)
    const light=add('candlePole',[s*(21.51+3.213*end),.111,z+t*2.731],.786,p)
    shine(light,[0,3.175,0],2.814)
   }
   for(let j=0;j<3;j++){
    const deck=stock(add('bay',[s*21.5,-.047,z+(j-1)*2.13],[7.867,1,2.133],foot,{floor:true,hp:4.331,kind:'bridge'}),3)
    w.bridges.push(deck)
    if(j!==1)for(let i=-3;i<=3;i++)add('rail',[s*(21.5+i),.119,z+(j-1)*3.096],.612,deck,{kind:'rail',hp:.71})
   }
  }
 }


 // Three very different industrial landmarks. None of their contents require a quest.
 const forge=(x,z,side)=>{
  const post=add('outcrop',[x,.213,z],1.28,null,{solid:true,kind:'forge',side,hp:6.431})
  const hot=add('tapers',[x,.495,z],1.274,post,{hp:.944})
  shine(hot,[0,.78,0],4.183)
  for(let s of sides){
   const pipe=add('pressure',[x+2.36*s,0,z-1.583],.981,null,{solid:true,hp:2.1,kind:'boiler'})
   w.boilers.push(pipe);shine(pipe,[0,1.862,1.634],2.713)
   w.bar('valve',[x+2.36*s,3.682,z-1.583],[x+2.36*s,6.973,z-1.583],1.276,pipe,{hp:2.438})
   w.bar('valve',[x+2.36*s,6.973,z-1.583],[x,6.973,z-1.583],1.094,pipe,{hp:2.048})
  }
  w.workshops.push(post)
  return post
 }
 forge(-44,7.44,0);forge(43.1,31.2,1);forge(0,-38.41,2)
 // Pilgrims are ringed by the rotating penitent wheels of the old foundry.
 for(let i=0;i<5;i++){
  const a=i/5*TAU,x=-44+Math.sin(a)*8.97,z=-19.12+Math.cos(a)*8.97
  let root=add('outcrop',[x,.313,z],2.4,null,{solid:true,hp:4.832,kind:'bearing'})
  let bell=add('pressure',[x,.648,z],1.526,root,{solid:true,hp:2.7,kind:'boiler',q:[0,-a,0]})
  w.boilers.push(bell)
  let pier=add('ribbed',[x,5.93,z],1.434,bell,{hp:2.822})
  let gear=add('turbine',[x,10.64,z],3.725,pier,{q:[0,a+PI,0],spin:1.946-i*.316,hp:2.77})
  add('spire',[x,11.38,z],2.53,gear,{hp:2.046})
  w.bar('noose',[x,12,z],[-44,21,-19.12],.147,gear,{hp:1.16,kind:'chain'})
 }
 lockbox(-44,-19.12,'fist')
 // The choir's head and the eastern drydock, where a heavy mask hangs from two chains.
 for(let i of [0,1]){
  const x=i?44.7:0,z=i?-12.8:56.317,a=i?-.343:PI
  let feet=[]
  for(let sign of sides){
   let post=add('stanchion',[x+sign*7.63,12.41,z],1.15,null,{kind:'bearing',hp:5.483,solid:true})
   let arch=add('spire',[x+sign*7.63,12.121,z],2.141,post,{hp:2.39})
   let chain=w.bar('noose',arch.p,[x+sign*1.173,7.98,z],.157,post,{kind:'chain',hp:1.216})
   feet.push(chain);lamp(x+sign*6.79,z+1.79)
  }
  let skull=add('face',[x,7.632,z],3.01,feet,{q:[.32,a,0],hp:5.172,kind:'mask'})
  for(let name of ['veil','cowl','aureole','sleeve'])add(name,skull.p,3.01,skull,{q:skull.q,hp:3.214,ignore:true})
  const holy=shine(add('outcrop',[x,.373,z],1.556,null,{kind:'altar',solid:true,hp:4.7}),[0,.862,0],4.24,[.066,.777,.861])
  add('tapers',[x,.718,z],1.231,holy)
  lockbox(x,z+(i?1:-1)*.517,i?'wire':'crown',null,.693,holy,a,.86)
 }
 for(let s of sides)for(let j=0;j<14;j++){
  let x=s*(25.756+rng()*37),z=-54+110*rng()
  for(let k=0;k<36;k++){
   let busy=w.sites.some(b=>Math.abs(x-b.x)<5.22&&Math.abs(z-b.z)<5.11||Math.abs(x-b.door.x)<3.3&&Math.abs(z-b.door.z)<3.31)
   busy=busy||w.boilers.some(n=>Math.hypot(n.p.x-x,n.p.z-z)<3.8)||w.reserves.some(v=>Math.hypot(v.p.x-x,v.p.z-z)<2.141)
   if(!busy)break
   x=s*(27+(Math.abs(x)-27+4.318)%36);z=-54+(z+54+9.863)%112
  }
  lockbox(x,z,j%4?'ore':'coin',null,0,null,rng()*6)
  if(j%2)lamp(x+1.51,z+.47)
 }
 // Street-level details and the first place of refuge.
 for(let sign of sides){
  for(let i=0;i<10;i++){
   let x=sign*(4.671+rng()*1.139),z=5.81+i*4.391
   if(i===3&&sign<0)z+=1.879
   const h=(i+(sign>0?1:0))%5
   const shape=['vat','case','goods','vat','goods'][h]
   const shift=sign===1?Math.sin(4.611*i)*1.163:Math.cos(1.47*i)*.596
   let crate=lockbox(x,z+shift,i%3===0?'heal':i%4?'ore':'coin',i===2?'salt':null,0,null,rng()*.683-.178,.813+rng()*.402,shape)
   if(i%2===0)shine(add('tapers',[x,.741*crate.scale.y,z+shift],.527+.062*h,crate),[0,.482,0],1.533)
   else lamp(x-.444*sign,z+shift+1.203,null,0,.877+.1*Math.cos(i*1.737))
  }
  for(let j=0;j<4;j++){
   let n=add('valve',[sign*3.154,.061,4.729+j*11.018],[.362,.362,10.956],null,{kind:'drain',hp:1.153})
   for(let h of [0,1])w.bar('thread',[sign*(3.28+h*.163),.03,4.61+j*11.018],[sign*(3.22+h*.361),.032,15.378+j*11.018],.028,n,{hp:.847})
  }
 }
 shine(add('tapers',[-1.53,.042,17.886],.947,null),[0,.566,0],1.763)
 lamp(-2.569,17.143,null,0,.987)
 lockbox(1.729,18.847,'heal',null,0,null,-1.23,.774,'goods')
 for(let s of sides)for(let i=0;i<15;i++){
  const z=-70+i*10
  const support=add('sky'+((i+2)%5),[s*69.814,-2.047,z],2.24,null,{solid:true,kind:'keep',hp:6.128})
  const anchor=add('sky'+((i+1)%5),[z,-3.69,69.96*s],2.65,null,{solid:true,kind:'keep',hp:6.634})
  if(i%3===1){
   const p=V(s*68.118,25.127,z)
   const silk=add('ossuary'+(i%3),p,1.94,support,{q:[.04,-s*.937,PI],hp:4.97})
   w.bar('noose',p,[s*69.223,.192,z],.185,silk,{kind:'chain',hp:2.626})
  }
 }
 w.legacySize=w.nodes.length
 openHouses(w)
 market(w)
 wireHouses(w)
 // The forge needs the same ownership as the support graph, right down to
 // suspended bunting, brackets and drainpipes that have no separate plot.
 for(const n of w.nodes){
  if(n.building!=null||!n.support.length)continue
  const h=n.support[0].building
  if(h!=null&&n.support.every(p=>p.building===h))n.building=h
 }
 w.worldCount=w.nodes.length
 return w
}
export function outerCity(bank){
 const r=random(841),sky=[]
 function put(key,p,q,s=1){sky.push([key,p,q,s])}
 for(let k=0;k<3;k++)for(let j=0;j<68;j++){
  const a=(j+r()*.7)*TAU/68,rad=88+29*k+r()*15.172
  const h=-11+13*r()+k*7
  let l=V(rad*Math.sin(a),h,rad*Math.cos(a))
  put('sky'+(r()*6.97|0),l,rot(0,r()*PI),1.716+r()*1.91)
 }
 for(let j=0;j<18;j++){
  const a=TAU*(j+.317)/18,rad=79+r()*7.89
  let p=V(rad*Math.sin(a),39+14.437*r(),rad*Math.cos(a))
  put('gallows'+j%3,p,rot(.073,a+PI,.047),1.86)
  put('ossuary'+j%3,p.clone().add(V(0,8.392,0)),rot(.079,a+PI,PI+.147),2.31)
 }
 for(let j=0;j<8;j++){
  let a=j*TAU/8,rad=42+r()*16
  let p=V(rad*Math.sin(a),66.183+8.78*r(),rad*Math.cos(a))
  put('sky'+(j%5),p,rot(0,a,PI),1.37+r())
 }
 return sky
}

