// The faces are continuous sculpted surfaces, with independent eyelid folds,
// corneas, nostrils, lips, porcelain seams and temple hardware. Skin pigment
// is registered at facial landmarks, never used for a silhouette or a pose.
import {V,P,PI,TAU,tint,vec,random,clamp,smooth,mix,ease,polar} from './forge.js'
import {form,patch} from './anatomy.js'
const sides=[-1,1]
const q=(v,d)=>Math.exp(-v*v/(d*d))
const iron=tint(0x26303a,.813,.317,-1),black=tint(0x101419,.579,.38,-1)
const brass=tint(0x866144,.791,.436,-1),wire=tint(0x3c2422,.547,.512,-1)
const rim=tint(0x736759,.827,.337,-1),amber=tint(0xab3d1c,.17,.379,1.14),blood=tint(0x3e100d,.236,.643,-1)
const dark=tint(0x170d0e,.08,.729,-.977),hair=tint(0x201412,.126,.774,-.977)
const lipLine=x=>-.693+.008*q(x,.059)-.019*q(Math.abs(x)-.29,.097)-.041*x*x
// Height, half width, facial plane, occiput. Taper through the mandibular
// angle into the chin, with separate brow ridge and orbital sockets.
const basic=form([
 [-1.451,.017,.508,.489],[-1.407,.236,.809,.244],[-1.332,.399,.906,.003],
 [-1.201,.597,.941,-.273],[-1.083,.717,.896,-.543],[-.944,.791,.886,-.72],
 [-.762,.833,.953,-.894],[-.586,.871,.947,-.976],[-.424,.928,.954,-1.053],
 [-.273,.976,.941,-1.091],[-.114,1.021,.933,-1.121],[.094,1.037,.939,-1.146],
 [.314,1.049,.996,-1.149],[.561,1.083,1.026,-1.146],[.913,1.039,.974,-1.004],
 [1.223,.873,.837,-.803],[1.431,.611,.583,-.586],[1.591,.018,-.012,-.06]
])
const nose=form([
 [-.482,0,.104],[-.395,.079,.126],[-.348,.248,.096],[-.298,.347,.114],[-.229,.412,.153],
 [-.168,.404,.139],[-.063,.359,.116],[.103,.254,.118],[.209,.181,.137],[.332,.104,.158],
 [.41,.064,.209],[.614,0,.211]
])
const width=(y,s)=>basic(y)[0]*(1+(s===1?.107:s===3?.083:s===2?.059:-.012)*q(y+1.031,.454))
function relief(a,y,s){
 const ca=Math.cos(a),sa=Math.sin(a)
 const [,f,b]=basic(y),x=sa*width(y,s)
 let z=(f+b)*.5+(ca<0?-1:1)*.5*(f-b)*Math.pow(Math.abs(ca),.765)
 if(ca<=0)return V(x,y,z)
 const u=Math.abs(x),male=s%2
 const sockets=q(u-.423,.245)*q(y-.113-(u-.409)*.111,.176)
 const cheek=q(u-.584,.281)*q(y+.194-(u-.46)*.347,.199)
 const hollow=q(u-.66,.207)*q(y+.546-(u-.41)*.32,.314)
 const ridge=q(u-.367,.312)*q(y-.328-(u-.161)*.184,.127)
 const ala=.179+(s>=2?.045:0)
 const w=q(u-ala,.068+.013*male)*q(y+.306,.083)
 const [h,r]=nose(clamp(y,-.482,.614))
 const bridge=h*q(x-.012*male*Math.cos(8*y),r*(s>=2?1.217:1)+.008*male)
 const muzzle=q(x,.309)*q(y+.594,.239)
 const lips=lipLine(x),corners=q(u-.344,.091)
 const top=q(y-lips-.046+.023*q(x,.048)-.011*q(u-.106,.071),.048)
 const low=q(y-lips+.066,.067)
 const seal=q(y-lips,.017)*q(x,.292)
 z+=.096*cheek-(.106+.014*male)*sockets-(.088+.036*male)*hollow+(.074+.039*male)*ridge
 const pupil=q(u-.423,.187)*q(y-.091,.139),tearBag=q(u-.441,.206)*q(y+.051,.061)
 z+=.104*pupil+.027*tearBag-.017*q(u-.407,.194)*q(y-.229,.037)
 z+=.019*q(x,.128)*q(y-.281,.169)-.011*q(u-.096,.021)*q(y-.323,.119)
 z+=bridge*(s===0?.89:1)+(.162+.023*male)*w+.024*q(u-.064,.034)*q(y+.49,.155)
 z-=.028*q(u-.208+.526*(.381+y),.039)*q(y+.469,.219)
 z+=.076*muzzle+(.082*top+.112*low)*q(x,.278)*(s===2?1.21:1)-.047*seal
 z+=.012*q(u-.052,.061)*q(y+.561,.061)-.038*corners*q(y+.711,.066)
 z+=.058*q(u,.331)*q(y+1.122,.145)-.029*q(u,.292)*q(y+.92,.071)
 z+=.019*q(x,.147)*q(y-1,.371)+.023*q(u-.663,.061)*q(y+.343,.377)
 return V(x,y,z)
}
function pore(s,x,y,d=0){
 const p=relief(Math.asin(clamp(x/width(y,s),-.999,.999)),y,s)
 p.z+=d
 return p
}


// Texture coordinates use the eyes, nostril bases, lip seam and chin of each
// individual scan. The material tag leaves projected pigment separate from
// the optics, enamel, leather and the machined parts of the face.
const landmarks=[
 [318,225,104,321,363,322,449,568],
 [944,216,105,947,355,947,449,586],
 [321,863,105,324,1006,324,1095,1217],
 [943,861,106,945,1007,943,1096,1222]
]
const UV=landmarks.map(([x,eye,span,nx,nost,mx,mouth,chin],s)=>form([
 [-1.451,mx,chin+5,span*1.683],[-1.302,mx,chin-17,span*1.787],
 [-1,mx,mouth+.529*(chin-mouth),span*1.984],[-.693,mx,mouth,span*2.168],
 [-.361,nx,nost,span*2.168],[.092,x,eye,span/.423],[.316,x,eye-56,span*2.283],
 [.834,x,eye-188,span*2.191],[1.152,x,eye-211,span*2.076],[1.591,x,eye-213,span*1.691]
]))
function pigment(s,x,y,tone=1,tag=-.92,cover=false){
 let [cx,cy,width]=UV[s](y)
 const gx=Math.abs(x),male=s%2
 const [eyeX,eyeY]=landmarks[s]
 // Suppress any iris pigment below the independent curved corneas.
 const k=1-ease(.183,.247,Math.abs(gx-.423))
 if(cover&&k>.001&&Math.abs(cy-eyeY)<56){
  const u=(gx-.423)/.219,h=cy-eyeY+3*u+2
  const side=h<0?-1:1
  const radius=18.7-5*u*u
  cy=mix(cy,eyeY+side*(Math.abs(h)+radius*(1-ease(0,46,Math.abs(h))))-3*u-2,k)
 }
 const shade=clamp(tone,.133,1.224)
 const u=cx+x*width*(1-.054*ease(.62,1,gx))
 return [clamp(u,s%2?642:13,s%2?1241:614)/1254,1-clamp(cy,s>=2?632:6,s>=2?1247:618)/1254,shade,.062,.547,tag]
}
function eye(b,s,sign,rand){
 const male=s%2
 const tear=d=>.092+.012*d-.006*d*d
 const offset=d=>.423+.21*d
 const opening=(d,up)=>tear(d)+(up?(male?.041:.053):-.052)*Math.pow(Math.max(.00001,1-d*d),.849)
 const lens=(u,v)=>{
  const d=2*u-1,x=offset(d),y=mix(opening(d,false),opening(d,true),v)
  return pore(s,x*sign,y,.009+(.036-.013*(2*v-1)**2)*Math.max(0,1-d*d))
 }
 // A spherical wet surface with iris, limbal ring and moving catchlights.
 patch(b,36,13,lens,(u,v)=>[u,v,s/3,.07,.131,-.966],false)
 for(const up of [false,true]){
  const lid=(u,v)=>{
   const d=u*2-1,w=Math.max(0,1-d*d)
   const x=sign*(offset(d)+.036*d*v)
   const y=opening(d,up)+(up?1:-1)*v*(.057+.071*w)
   const raise=(.017+.025*w)*(1-smooth(v))+.013*Math.sin(PI*v*1.58)*w-.022*ease(.503,1,v)-.012*ease(.798,1,Math.abs(d))
   return pore(s,x,y,raise)
  }
  patch(b,36,12,lid,(u,v)=>{
   const d=u*2-1,x=sign*offset(d)
   const y=opening(d,up)+(up?1:-1)*(.021+.087*v)
   return pigment(s,x,y,(up?.764:.816)+.19*v,-.937,false)
  },false)
  const edge=Array.from({length:31},(_,i)=>lid(i/30,0).add(V(0,0,.004)))
  b.tube(edge,up?.007:.004,up?dark:tint(0x483233,.051,.382,-.977),31,5,.001)
  const line=Array.from({length:25},(_,i)=>lid(.096+.824*i/24,.44).add(V(0,0,.004)))
  b.tube(line,.0021,tint(0x553b32,.094,.657,-.977),22,4,.0008)
  for(let i=0;i<(up?26:13);i++){
   const k=.168+.813*rand(),p=lid(k,.023).add(V(0,0,.009))
   const h=(up?.028:-.009)*(male?.724:1)*(.47+rand())
   const e=p.clone().add(V(sign*(.012+.023*k),h,.019+.017*rand()))
   b.rod(p,e,up?.004:.0024,hair,4,.0005)
  }
 }
 const lac=pore(s,sign*.212,.079,.055)
 b.orb(lac,[.019,.009,.017],tint(0x914637,.191,.32,-.94),7)
}
function mouth(b,s){
 // Short, separately curved labial edge and an inset oral slit. The shader
 // pulls down the lower lip in proportion to the recorded speech envelope.
 const seam=(u,v)=>{
  let d=u*2-1,x=d*.372
  return pore(s,x,lipLine(x)+(v-.5)*.013*(1-d*d),.005+.012*(1-d*d))
 }
 patch(b,48,6,seam,(u,v)=>[u,v,.026,.076,.72,-.989],false)
 for(let upper of [0,1]){
  const at=(u,v)=>{
   const x=(u-.5)*.724,k=1-(u*2-1)**2
   const y=lipLine(x)+(upper?1:-1)*(.008+.061*v)*k
   return pore(s,x,y,(.018+.016*Math.sin(v*PI))*k+.001)
  }
  patch(b,42,6,at,(u,v)=>{const a=at(u,v);return pigment(s,a.x,a.y,(upper?.79:.917)+.069*v,-.927)},false)
 }
}
function cheek(b,s,sign,rand){
 const port=(s%2?1:-1)===sign
 const at=(x,y,d=.012)=>pore(s,x*sign,y,d)
 const knots=port?[[.802,.296],[.857,.093],[.859,-.147],[.724,-.326],[.651,-.521],[.517,-.604],[.506,-.899],[.362,-1.207],[.287,-1.333]]:
 [[.76,.431],[.806,.136],[.822,-.011],[.749,-.29],[.689,-.486],[.754,-.712],[.603,-1.026],[.469,-1.214]]
 const seam=knots.map(p=>at(...p,.008))
 b.tube(seam,.013,black,37,5,.006)
 b.tube(seam.map(p=>p.clone().add(V(.003*sign,0,.008))),.0062,port?brass:iron,35,5,.0031)
 for(let j of [1,3,5,6]){
  const p=seam[j].clone().add(V(0,0,.01))
  b.disc(p,.019,.012,brass,9,[0,sign*.67,0])
  b.orb(p.clone().add(V(0,0,.011)),[.009,.008,.007],black,7)
 }
 if(port){
  // Blackened surgical staples and a clotted capillary beneath the graft.
  const path=[[.561,-.032],[.57,-.162],[.601,-.263],[.598,-.34],[.596,-.42],[.537,-.586],[.499,-.631]]
  const nick=path.map(p=>at(...p,.007))
  b.tube(nick,.012,blood,26,6,.003)
  b.tube(nick.map(p=>p.clone().add(V(.008*sign,0,.004))),.0042,wire,16,5,.002)
  for(let j=0;j<4;j++){
   const p=nick[2+j]
   b.tube([[-.026,0,-.009],[-.019,.006,.014],[.017,.014,.014],[.022,.014,-.017]].map(u=>vec(u).add(p)),.0047,j%2?brass:rim,6,5,.003)
  }
 }else{
  const path=[[.46,-.106],[.513,-.181],[.547,-.356],[.529,-.492],[.651,-.588],[.704,-.65]]
  b.tube(path.map(p=>at(...p,.007)),.008,wire,22,5,.004)
  for(let j=0;j<3;j++){
   const x=.66+j*.037
   b.tube([at(x,.01),at(x+.033,-.126),at(x-.037,-.238)],.004,iron,9,4,.002)
  }
 }
 // Small segments of metallic hair-line, numerous enough to catch a rim
 // light but thin enough to leave the underlying skin and scar visible.
 const baseY=s===1?.218:s===3?.206:.256
 for(let j=0;j<57;j++){
  const t=(j+.6*rand())/57,x=.154+t*.583
  const y=baseY+.052*Math.sin(t*PI)+.057*t-.091*t**5+.062*(rand()-.5)
  const p=at(x,y,.014),end=at(x+.029+.024*rand(),y+.021+.037*Math.cos(PI*t),.011)
  b.rod(p,end,.0031+rand()*.0018,hair,4,.0006)
 }
}
function augment(b,s,sign){
 const gun=tint(0x18202b,.719,.367,-1)
 if(sign===1){
  b.rod([0,-2.36,-.244],[0,-.71,-.263],.438,gun,22,.594)
  for(let j=0;j<9;j++){
   const h=-2.271+.118*j
   b.rod([0,h,-.204],[0,h+.053,-.204],.477, j%4===0?wire:black,18,.481)
   if(j===1||j===6)b.ring([0,h,-.203],.489,.022,brass,[PI/2,0,0],21,5)
  }
 }
 b.disc([sign*1.013,-.064,-.074],.326,.203,gun,15,[0,PI/2,0])
 b.gear([sign*1.11,-.064,-.074],.273,.15,brass,16,[0,PI/2,0])
 b.disc([sign*1.175,-.064,-.074],.189,.071,black,14,[0,PI/2,0])
 b.disc([sign*1.209,-.064,-.074],.117,.02,amber,12,[0,PI/2,0])
 for(let j=0;j<7;j++){
  let x=.873+j*.037
  const line=[[sign*1.001,-.07+j*.037,-.162],[sign*x,-.29,-.334],[sign*x*1.073,-1.12,-.458-j*.04],[sign*(.519+j*.064),-1.602-.072*j,.205],[sign*.213,-1.819,.117]]
  b.tube(line,.041,j%2?brass:P.cable,19,6,.026)
 }
}
export function portrait(b,s){
 const rand=random(719+31*s)
 const delta=u=>{const t=2*u-1;return PI*(.478*t+.522*t*t*t)}
 // More vertices across the nasolabial and orbital zones than the occiput.
 const at=(u,v)=>relief(delta(u),mix(-1.451,1.591,v),s)
 patch(b,123,128,at,(u,v)=>{
  const p=at(u,v),x=Math.abs(p.x),y=p.y
  let bone=1-.18*q(x-.4,.314)*q(y-.123,.171)-.173*q(x-.641,.17)*q(y+.464,.276)
  bone*=1-.386*ease(.656,.983,x)-.146*ease(.613,1.091,y)
  bone*=1-.717*ease(1.238,1.986,Math.abs(delta(u)))
  return pigment(s,p.x,y,bone,-.92,true)
 })
 for(const sign of sides){
  const side=s>=2?.178:.142
  b.orb(pore(s,sign*side,-.355,.003),[.045,.017,.012],dark,10,[.317,0,.271*sign])
  eye(b,s,sign,rand);cheek(b,s,sign,rand);augment(b,s,sign)
  if(s%2===1){
   // A narrow titanium mandible leaves the chin and stubble visible.
   const lip=[[.811,-.476],[.749,-.808],[.606,-1.068],[.403,-1.191],[.268,-1.316]].map(([x,y])=>pore(s,sign*x,y,.023))
   b.tube(lip,.059,iron,18,8,.021)
   b.tube(lip.map(p=>p.clone().add(V(-.033*sign,0,.036))),.017,brass,19,5,.007)
   for(let p of lip.slice(1,4))b.orb(p.clone().add(V(0,0,.043)),.026,black,7)
  }
 }
 mouth(b,s)
}

