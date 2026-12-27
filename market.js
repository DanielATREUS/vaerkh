// The surgery quarter trades in used organs. Stalls, signboards, cables and
// reliquaries are assembled from rigid parts here, linked into the same
// support graph as the houses at the bottom of the file.
import {P,V,place,rot,PI,TAU,random,polar,tint} from './forge.js'
import {patch} from './anatomy.js'
import {visage,skin} from './effigy.js'
const sides=[-1,1]
const walnut=tint(0x543a2c,.228,.717,-.581),pitch=tint(0x342824,.153,.796,-.581)
const brass=tint(0x957047,.86,.432),etched=tint(0xc89359,.81,.418),old=tint(0x583929,.736,.529)
const shale=tint(0x373534,.157,.732),black=tint(0x171b1e,.768,.456),steel=tint(0x505054,.812,.399)
const wine=tint(0x480e13,.241,.624,-1.165),velvet=tint(0x1d1b20,.121,.821,-1.165)
const leather=tint(0x46261f,.266,.58),copper=tint(0x974927,.66,.368),ivory=tint(0xbdb099,.262,.44)
const hot=tint(0xe48028,.213,.318,2.52),blood=tint(0x6a1017,.23,.223,.126),oil=tint(0x174249,.481,.21)
const lacquer=tint(0x1c2429,.61,.233),flame=tint(0xff9a44,.217,.227,3.8)
const soot=tint(0x1a1618,.26,.767),ash=tint(0x524947,.137,.681)
const circ=[PI*.5,0,0]
const metalHoop=(b,p,r,t,c)=>b.ring(p,r,t,c,circ,17,5)
function seal(b,p,scale=1){
 b.node(p,null,scale,l=>{
  l.plate([[0,-.116],[.088,-.03],[.069,.093],[0,.126],[-.069,.093],[-.088,-.03]],0,.032,brass,.012,etched)
  l.disc([0,0,.027],.068,.011,black,12)
  l.disc([0,.021,.037],.027,.023,hot,9)
  l.plate([[-.011,.013],[.012,.013],[.027,-.048],[-.028,-.048]],.042,.016,hot,.003,old)
 })
}
function barrel(b){
 const rng=random(247)
 for(let i=0;i<13;i++)b.node([0,0,0],[0,i*TAU/13,0],1,k=>{
  for(let side of sides)k.box([0,side*.181,.372],[.175,.354,.047],i%3?walnut:pitch,[-side*.162,0,0])
  if(i%2===0)for(let y of [-.241,.22])k.disc([0,y,.411],.016,.031,brass,5)
 })
 b.rod([0,-.362,0],[0,.356,0],.358,pitch,14,.356)
 for(let y of [-.351,-.223,.012,.227,.348]){
  let s=.392-.06*Math.abs(y)
  b.rod([0,y-.029,0],[0,y+.031,0],s+.037,black,14)
  metalHoop(b,[0,y+.022,0],s+.031,.009,brass)
 }
 for(let i=-2;i<3;i++)b.box([i*.133,.356,0],[.124,.016,2*Math.sqrt(.118-i*i*.018)],rng()<.4?pitch:walnut)
 for(let s of sides)b.node([0,0,0],[0,s*PI*.5,0],1,k=>{
  k.ring([0,.143,.415],.112,.024,steel,null,12,5);k.box([0,.234,.403],[.071,.058,.081],brass)
 })
 b.box([0,.014,.426],[.211,.366,.059],black)
 seal(b,[0,.059,.465],1.22)
}
function crate(b){
 b.box([0,-.023,0],[.98,.667,.63],pitch)
 for(let s of sides){
  for(let i=0;i<4;i++)b.box([0,i*.16-.261,s*.327],[.971,.149,.038],i===2?pitch:walnut)
  for(let d of sides){
   b.box([s*.448,-.007,d*.349],[.105,.694,.073],pitch)
   b.box([s*.497,d*.279,.004],[.061,.132,.793],black)
   b.box([s*.48,d*.273,.398],[.157,.13,.021],steel)
   b.disc([s*.47,d*.264,.416],.023,.019,brass,6)
  }
  b.box([0,0,s*.381],[1.032,.121,.052],walnut,[0,0,s*.63])
  b.box([0,s*.34,0],[1.055,.068,.769],walnut)
  b.box([s*.293,.377,0],[.064,.024,.843],black)
  b.box([s*.298,-.006,.418],[.073,.745,.026],black)
  b.box([s*.29,.291,.428],[.104,.089,.023],brass)
  b.rod([.518*s,.187,-.139],[.518*s,.187,.134],.023,brass,7)
 }
 seal(b,[0,.135,.421],1)
 b.tube([[-.267,.373,-.332],[-.34,.414,.153],[-.369,.383,.401],[-.357,.079,.438],[-.294,-.067,.431]],.011,old,10,5)
 b.disc([-.332,.142,.449],.054,.031,blood,8)
}
function chirurgeon(b){
 // A lower frame of folding trestles under a heavy cloth embroidered in brass.
 for(let sign of sides){
  for(let j=0;j<2;j++){
   let f=j?1:-1
   b.box([sign*.792,.429+j*.016,0],[.119,.993,.089],pitch,[f*.566,0,0])
   b.disc([sign*.793,.434,0],.062,.241,brass,10,[0,PI*.5,0])
  }
  b.box([0,.774,sign*.282],[1.94,.127,.072],walnut)
 }
 b.box([0,.398,0],[1.77,.093,.091],old)
 for(let i=0;i<3;i++)b.box([0,.911,(i-1)*.233],[2.034,.09,.221],walnut)
 const sheet=(u,v)=>{
  let w=u*14*PI,x=(u-.5)*1.833,lip=Math.max(0,(v-.51)*2.086)
  let y=.967-lip*(.566+.06*Math.sin(u*19+.112)+.223*Math.cos(4*PI*u))+.009*Math.sin(w+v*1.391)
  let z=-.247+Math.min(v/.51,1)*.613+lip*(.042*Math.sin(w-lip)+.022*Math.cos(w*1.776))+.021*lip
  return V(x,y,z)
 }
 for(let i=0;i<9;i++){
  const surface=(u,v)=>sheet((i+u)/9,v)
  patch(b,6,9,surface,i%3===0?velvet:wine,false)
  for(let a of [.943,.993])b.tube(Array.from({length:7},(_,j)=>surface(j/6,a)),.006,brass,6,4)
  if(i%3===0){
   b.ring(surface(.5,.762),.046,.009,etched,null,9,4)
   b.orb(surface(.5,1),[.011,.062,.015],brass,5)
  }
 }
}
function deathMasks(b){
 // Unclaimed faces on short brass rods. Shallow eye sockets, disconnected
 // nerve cables and the lacquered bird-like chin of the salt guild.
 for(let i=0;i<4;i++){
  const h=[.247,.41,.331,.236][i],s=[1,1.04,.939,.848][i]
  b.node([-.718+i*.466,0,.021*Math.sin(i*2)],[0,[.4,-.038,-.18,-.265][i],0],s,k=>{
   k.rod([0,0,0],[0,.033,0],.164,black,11,.141)
   metalHoop(k,[0,.036,0],.111,.008,brass)
   k.rod([0,.023,0],[0,h,.02],.021,brass,7,.011)
   k.node([0,h,0],[i===2?.23:-.101,0,.119*Math.cos(i)],1,m=>{
    const c=[ivory,brass,tint(0x9c6a51,.36,.53),steel][i]
    // Shells of the same die as the inhabitants, with removable brows, latches
    // and sutured sockets. Only a front half is cast, leaving the reverse hollow.
    m.node([0,.021,-.001],null,[.119,.112,.12],n=>{
     const span=1.817+.173*i,height=[.978,1.321,1.167,.932][i]
     const sample=(u,v)=>visage((u-.5)*span*2,-1.481+(1.481+height)*v)
     patch(n,48,42,sample,(u,v)=>{
      const x=Math.abs(Math.sin((u-.5)*span*2)),y=-1.481+(1.481+height)*v
      const socket=Math.exp(-((x-.421)**2/.052+(y-.099)**2/.019))
      const cut=(i===1||i===2)&&(x<.076||Math.abs(x-.718+.067*Math.sin(6*y))<.035)
      const l=.954-.79*socket-.243*Math.exp(-((y+.712)**2/.008+x*x/.063))-.173*Math.abs(u-.5)
      return cut?old:[c[0]*l,c[1]*l,c[2]*l,.369,.419,-.71]
     })
     for(let s of sides){
      const o=skin(.439*s,.088,.036)
      n.orb(o,[.256,.112,.087],black,9,[0,.236*s,s*.237])
      const brow=Array.from({length:11},(_,j)=>skin(s*(.154+j*.059),.223+.129*Math.sin(.28*j)+.01*j,.016))
      n.tube(brow,.061,i%2?black:old,10,6,.007)
      const edge=Array.from({length:18},(_,j)=>sample(s<0?0:1,j/17))
      n.tube(edge,.036,brass,18,5)
      if((s===1)!==(i%2===0)){
       n.ring(o.clone().add(V(0,0,.068)),.137,.039,brass,[0,s*.389,.063],14,5)
       n.disc(o.clone().add(V(0,0,.091)),.086,.072,i<2?hot:oil,9)
      }else for(let j=0;j<4;j++){
       const x=.278+.1*j
       n.tube([skin(s*x,-.094,.019),skin(s*x,.061,.16),skin(s*(x+.046),.209,.033)],.019,i%2?brass:old,8,4)
      }
      n.orb(skin(.147*s,-.319,.008),[.064,.024,.024],black,8)
      n.tube([skin(.894*s,.122,.021),skin(.833*s,-.323,.031),skin(.446*s,-.762,.026),skin(.277*s,-1.17,.021)],.014,old,11,4)
      n.disc([s*.978,.041,.067],.195,.089,old,9,[0,s*1.35,0])
      n.tube([[s*1.002,.021,.076],[s*1.273,-.46,.093],[s*.981,-1.348,-.1],[s*.59,-1.741,-.382],[s*.22,-.72,-.497]],.043,copper,11,4)
     }
     n.tube(Array.from({length:13},(_,j)=>skin(.391*(j/6-1),-.697-.013*Math.cos(j*2.15),.011)),.021,black,13,5)
     for(let j=0;j<7;j++){
      const x=(j-3)*.094
      n.tube([skin(x,-.616,.029),skin(x,-.69,.122),skin(x-.036,-.821,.029)],.012,j%2?brass:copper,6,4)
     }
     const crown=Array.from({length:27},(_,j)=>sample(j/26,1))
     n.tube(crown,.044,brass,28,5)
     n.disc(skin(0,.691,.014),.113,.079,i===0?blood:old,10)
    })
   })
  })
 }
}
function phials(b){
 const rng=random(80391)
 for(let i=0;i<5;i++){
  const h=.14+rng()*.164,d=.054+rng()*.046
  b.node([-.841+i*.203,.012,.09-.221*(i%2)],null,[d,h,d],j=>{
   let c=[oil,leather,blood,oil,blood][i]
   j.rod([0,0,0],[0,.81,0],.866,c,10,.987)
   j.rod([0,.81,0],[0,1.04,0],.989,c,10,.391)
   j.rod([0,1.04,0],[0,1.26,0],.37,c,9)
   j.rod([0,1.241,0],[0,1.317,0],.523,brass,10)
   j.rod([0,1.305,0],[0,1.444,0],.373,old,9,.431)
   j.rod([0,.173,0],[0,.65,0],1.017,i%2?old:ivory,10)
   j.box([0,.43,1.02],[.314,.279,.117],i%2?ivory:blood)
  })
 }
 b.box([.496,.01,0],[.736,.091,.495],black)
 for(let j=0;j<4;j++)b.box([.377+.041*j,.051+j*.061,.122],[.436,.061,.291],j%2?leather:old,[0,j*.399,0])
 b.node([.218,.044,-.117],null,1,k=>{
  k.rod([0,0,0],[0,.821,0],.027,brass,9,.015)
  k.rod([-.207,.812,0],[.207,.812,0],.021,brass,8)
  for(let d of sides){
   k.rod([.162*d,.458,0],[.162*d,.794,0],.074,d<0?blood:oil,10)
   k.rod([.162*d,.39,0],[.162*d,.458,0],.027,steel,9,.07)
   for(let h of [.46,.764])metalHoop(k,[.162*d,h,0],.081,.01,brass)
   k.tube([[.162*d,.41,0],[.2*d,.121,.189],[.351*d,.039,.159],[.391*d,-.037,.019]],.009,d===1?black:copper,11,5)
  }
 })
}
function censer(b){
 // Incandescent clockwork finch in a tall oxidised cage. Pivot is the top hook.
 for(let i=0;i<5;i++)b.ring([0,-.071*i,0],.051,.012,brass,[0,i*PI*.5,0],10,4)
 for(let i=0;i<10;i++){
  const a=i/10*TAU
  b.node([0,0,0],[0,a,0],1,k=>{
   k.tube([[0,-.33,0],[0,-.391,.164],[0,-.491,.252],[0,-.767,.268],[0,-1.15,.236]],.011,i%3?black:brass,10,5)
   k.rod([0,-1.102,.241],[0,-1.217,.226],.023,brass,5,.004)
  })
 }
 for(let y of [-.497,-.88,-1.1])metalHoop(b,[0,y,0],y===-.88?.266:.243,.019,brass)
 b.rod([0,-1.126,0],[0,-1.085,0],.261,black,13)
 b.rod([0,-1.2,0],[0,-1.128,0],.081,brass,11,.227)
 b.rod([-.252,-.936,0],[.252,-.936,0],.014,old,6)
 b.orb([0,-.792,0],[.113,.13,.087],copper,10,[0,0,-.714])
 b.orb([.071,-.666,0],[.082,.081,.078],golden(),8)
 b.rod([.109,-.673,0],[.215,-.686,0],.041,brass,7,.003)
 for(let s of sides){
  b.orb([.089,-.652,s*.066],.018,hot,6)
  for(let j=0;j<4;j++)b.rod([-.017,-.761-j*.017,s*.073],[-.186,-.88-.027*j,s*.047],.027,j%2?old:brass,6,.006)
  b.rod([0,-.877,s*.047],[.03,-.939,s*.043],.012,brass,6)
 }
 b.orb([.019,-.782,.08],.039,flame,7)
}
function golden(){return tint(0xb67624,.83,.337,.577)}
function sigil(b){
 // Girder with a hot iron votive in the shape of an eye.
 b.box([-.896,.357,0],[.136,1.082,.161],black)
 b.box([0,.701,0],[2.217,.103,.119],black)
 b.tube([[-.884,-.149,0],[-.636,.429,0],[-.197,.636,0],[.97,.671,0]],.031,brass,14,5)
 for(let s of sides){
  b.tube([[-.672,.391,s*.05],[-.652,.266,s*.049],[-.571,.269,s*.05],[-.539,.371,s*.056],[-.613,.506,s*.047],[-.893,.557,s*.052]],.018,old,12,5)
  b.box([s*.933,.708,0],[.162,.166,.182],brass)
 }
 b.orb([1.101,.714,0],.092,etched,7);b.rod([1.141,.713,0],[1.381,.713,0],.069,brass,7,.002)
 b.node([.527,-.052,0],null,1,k=>{
  for(let s of sides)for(let i=0;i<4;i++)k.ring([s*.299,.638-.109*i,0],.071,.014,brass,[0,PI*.5*i+.095,0],9,4)
  k.ring([0,0,0],.491,.032,black,null,22,6)
  k.ring([0,0,0],.463,.013,etched,null,24,5)
  k.ring([0,0,0],.303,.016,brass,null,18,5)
  k.ring([0,0,0],.123,.042,oil,null,16,6)
  k.disc([0,0,0],.067,.073,hot,12)
  for(let s of sides){
   k.tube([[-.482,0,0],[-.189,s*.182,0],[.023,s*.219,0],[.219,s*.172,0],[.479,0,0]],.038,etched,16,6)
   for(let i=0;i<5;i++){
    let x=.112*(i-2)
    k.rod([x,.196*s,0],[1.3*x,(.402-.056*Math.abs(i-2))*s,0],.023,brass,6,.002)
   }
  }
  for(let j=0;j<12;j++){
   let a=j*TAU/12
   k.rod(polar([0,0,0],.491,a),polar([0,0,0],.528+.072*(j%3===0),a),.026,etched,6,.004)
  }
  k.rod([0,-.472,0],[0,-.781,0],.049,brass,7,.001)
 })
}
function streetSplinters(b,seed){
 const rng=random(seed)
 for(let i=0;i<24;i++){
  const x=(rng()-.5)*2.124,z=(rng()-.5)*1.164,s=.012+rng()**2*.141
  let c=[shale,ash,soot,pitch,P.rock][i%5]
  b.box([x,s*.126,z],[s*1.6,s*.444,s*.94],c,[.64*rng(),rng()*TAU,.384*rng()])
 }
 for(let i=0;i<13;i++){
  const x=(rng()-.5)*2.37,z=(rng()-.5)*1.433,s=.011+rng()**2*.139
  b.node([x,.014,z],[0,rng()*TAU,.076],[s,s,s],k=>{
   k.face([[-.7,0,0],[.24,.088,.36],[.8,0,.074],[-.063,.19,-.311]],i%4?leather:steel)
   k.face([[-.7,0,0],[-.063,.19,-.311],[.8,0,.074],[.111,.079,-.84]],i%3?old:shale)
  })
 }
}
function relics(b){
 const rng=random(869)
 for(let i=0;i<4;i++){
  const x=(rng()-.5)*.81,z=(rng()-.5)*1.323
  b.node([x,.018+.003*i,z],[0,rng()*TAU,0],.66+.361*rng(),k=>{
   const page=(u,v)=>V((u-.5)*.231,.012+.009*Math.cos(4*u+v)+.073*Math.pow(u*v,5),.33*(v-.5)+.008*Math.sin(u*19.68+32*v))
   patch(k,5,5,page,i===0?leather:tint(0x958165,.029,.914),false)
   for(let j=0;j<5;j++){
    const a=page(.16,.33+j*.099),p=page(.71+.147*rng(),.33+j*.099)
    a.y+=.004;p.y+=.004;k.rod(a,p,.004,soot,3)
   }
   let p=page(.24,.17);p.y+=.009
   k.rod(p,p.clone().add(V(0,.006,0)),.019,blood,8)
  })
 }
}
function spools(b){
 for(let j=0;j<3;j++){
  const cable=(t)=>{
   const a=t*3.1*TAU+j*2
   return V(.43*Math.cos(a)+.21*Math.sin(t*7),.059+.093*t+.018*Math.sin(.63*a),.37*Math.sin(a)+.129*Math.cos(t*7.61))
  }
  let pts=Array.from({length:43},(_,i)=>cable(i/42))
  pts.push(V(.13,.092,.478),V(-.71,.064,.713),V(-.986+j*.223,.063,.603))
  b.tube(pts,.027,j===1?old:black,50,5)
  let p=pts.at(-1)
  b.rod(p,p.clone().add(V(-.105,.007,.012)),.038,brass,7)
 }
 b.gear([.491,.034,-.151],.212,.049,old,13,circ)
 metalHoop(b,[-.134,.063,-.247],.334,.026,steel)
}
function tendrils(b){
 const rng=random(4122)
 for(let i=0;i<14;i++){
  let a=TAU*(i+rng())/14,h=.13+.372*rng(),stem=.062+rng()*.149
  b.node([0,0,0],[0,a,0],1,k=>{
   k.tube([[0,0,stem],[.047,.17*h,stem+.053],[.004,h*.63,stem+.049],[.027,h,stem+.097]],.017,i%3?black:old,6,4,.004)
   for(let j=0;j<4;j++){
    const turn=j%2===0?1:-1,y=(.27+j*.197)*h
    k.face([[0,y,stem+.043],[turn*.062,y+.014,stem+.099],[turn*.103,y+.071,stem+.112],[turn*.051,y+.038,stem+.059]],j%3?leather:brass)
   }
   if(i%4===0){
    k.orb([.029,h,stem+.097],[.031,.057,.032],wine,6)
    k.rod([.034,h+.031,stem+.098],[.032,h+.079,stem+.103],.031,brass,6,.003)
   }
  })
 }
}
export function marketModels(bank){
 for(let [name,num,fn] of [
  ['vat',132,barrel],['goods',146,crate],['trestle',18,chirurgeon],['faces',12,deathMasks],['phials',12,phials],
  ['signEye',53,sigil],['censer',51,censer],['dustA',128,b=>streetSplinters(b,8760)],['dustB',128,b=>streetSplinters(b,333)],
  ['petitions',79,relics],['spools',94,spools],['ironRose',139,tendrils]
 ])bank.define(name,num,fn)
}

export function market(w){
 const rng=random(67544)
 // The loaded market is appended, so older streets keep their saved node ids.
 for(let id=0;id<w.sites.length;id++){
  const h=w.sites[id],q=rot(0,h.angle),p=V(h.x,0,h.z),C=pt=>place(p,q,pt)
  const add=(name,at,s,parent,yaw=0,opt={})=>w.add(name,C(at),s,parent,{building:id,hp:1.074,kind:'fixture',adornment:true,q:q.clone().multiply(rot(0,yaw,0)),...opt})
  if(h.extra===2||id%3===0){
   const beam=h.marquee
   add('signEye',[2.754,h.variant===1?4.7:3.781,4.171],.942,beam,-PI*.5,{hp:.832})
  }
  if(h.variant===0&&h.extra!==1){
   const canopy=h.marquee.children.find(n=>n.name==='awning')
   const counter=add('trestle',[1.333,.008,5.035],.897,h.marquee,0,{solid:true,hp:1.388})
   add(id%4===1&&id<20?'faces':'phials',[1.333,.874,5.035],.864,counter)
   add('censer',[-.392,2.601,5.197],.803,canopy,(rng()-.5)*1.3,{hp:.643})
   add('censer',[2.111,2.617,5.113],.616,canopy,(rng()-.5)*1.44,{hp:.642})
   add('spools',[-.317,0,3.892],.531,h.marquee,-1.413)
   add('ironRose',[2.71,0,4.56],.617,h.marquee,1.3)
  }else if(id%2===0&&h.variant!==1){
   add('censer',[.511,3.347,3.913],1.254,h.marquee,(rng()-.5)*3,{hp:.745})
  }
  // Mooring wire, iron thistles and crusted rubble against individual foundations.
  for(let i=0;i<2;i++){
   let x=(i?1:-1)*3.266
   add(i?'dustA':'dustB',[x,.007,3.724],.84+rng()*.742,h.feet[i?3:1],-1.6+rng()*3)
   if(rng()<.73)add('ironRose',[x,.021,3.78],.74+rng()**2*1.117,h.feet[i?3:1],rng()*6)
  }
  if(id%3===0)add('petitions',[-1.137,.009,3.71],.822+rng()*.441,h.marquee,rng()*TAU)
 }
 const off=(name,x,z,s=1,yaw=rng()*TAU,parent=null,y=0)=>w.add(name,[x,y,z],s,parent,{hp:.816,kind:'fixture',adornment:true,q:[0,yaw,0]})
 for(let sign of sides){
  for(let i=0;i<18;i++){
   const x=sign*(3.46+rng()*1.365),z=5.351+2.664*i+rng()*1.527
   off(i%2?'dustA':'dustB',x,z,.824+rng()*.93)
   if(i%3===1)off('ironRose',x+.31,z+.19,.711+.672*rng())
   if(i%4===2)off('spools',x-.28,z+.363,.523+rng()*.407)
   if(i%5===1)off('petitions',x*.596,z-.421,.841+rng()*.316)
  }
  for(let j=0;j<20;j++){
   let x=sign*(26+40*rng()),z=-61+117*rng()
   off(j%4===0?'spools':j%4===1?'ironRose':j%4===2?'dustA':'dustB',x,z,.89+rng()*.804)
  }
 }
 off('spools',-2.172,18.077,.548,-1.243)
 off('dustB',-2.351,17.796,.872,1.121)
 off('dustA',1.869,17.295,.728,-.419)
 off('ironRose',-2.773,17.318,1.178,.481)
 off('ironRose',-2.756,17.617,.733,-1.83)
 off('petitions',.702,18.232,.68,1.244)
 off('petitions',-1.973,14.794,1.11,2.516)
}

