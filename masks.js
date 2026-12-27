// Porcelain composites stretched over a venous copper frame. All anatomy, irises,
// clothing and weapons are original surfaces. People share their mesh bank.
import {T,V,P,PI,TAU,Y,Z,Q,M,place,vec,quat,rot,aim,clamp,smooth,mix,ease,polar,tint,random} from './forge.js'
import {form,patch,ridge} from './anatomy.js'
import {visage,skin} from './effigy.js'
const sides=[-1,1]
const pale=tint(0xcfb899,.187,.624,-.71),grey=tint(0x91806f,.322,.527,-.71),sepia=tint(0x9e7052,.218,.545,-.71)
const lips=tint(0x9f5143,.137,.377,-.71),gap=tint(0x131318,.183,.35),eye=tint(0xf3edc7,.68,.131)
const red=tint(0x891515,.312,.238),blood=tint(0x81110d,.212,.211,-1.46),shell=tint(0x191f24,.707,.407)
const silver=tint(0xcbc8b3,.917,.228),black=tint(0x1e222b,.251,.741,-1.165),iron=tint(0x475465,.871,.343)
const brass=tint(0xb5824a,.809,.271),rich=tint(0xe4ac61,.849,.238),redGold=tint(0xaa5e3a,.821,.35)
const oil=tint(0x112125,.439,.524),wine=tint(0x681b21,.24,.68,-1.165),sea=tint(0x1c4245,.34,.717,-1.165)
const leather=tint(0x402c28,.264,.51),lace=tint(0x252327,.16,.743),mint=tint(0x60b5b3,.351,.31,1.421)
const glow=tint(0xf97932,.254,.263,2.526),tracer=tint(0x87231c,.786,.362)
const gauss=(x,w)=>Math.exp(-x*x/(w*w))
const stain=(c,k)=>[c[0]*k,c[1]*k,c[2]*k,c[3],c[4],c[5]]
function citizenFace(b,style){
 const r=random(6791+style)
 const tone=[pale,grey,sepia,grey][style]
 const eyeC=[mint,glow,P.ember,mint][style]
 const soft=style%2===0
 // A porcelain cheek, thumb-worn lip edges, vermilion cracks beside the sockets.
 patch(b,104,104,(u,v)=>{
  const a=TAU*(u-.5),y=mix(-1.482,1.578,v)
  const p=visage(a,y)
  if(Math.cos(a)>.41){
   const z=Math.abs(p.x)
   p.z+=.021*gauss(z-.61,.241)*gauss(y+.22,.384)
   p.y-=.046*gauss(z-.344,.116)*gauss(y+.673,.187)
   p.z-=.026*gauss(z-.36,.089)*gauss(y+.681,.107)
  }
  return p
 },(u,v)=>{
  const a=TAU*(u-.5),x=Math.abs(Math.sin(a)),y=mix(-1.483,1.58,v)
  let shade=1.043-.683*gauss(y-.099,.225)*gauss(x-.449,.282)-.426*gauss(y+.374,.083)*gauss(x-.171,.083)
  shade-=.197*gauss(x-.625,.233)*gauss(y+.557,.296)+.139*gauss(x,.231)*gauss(y+.963,.133)
  const split=(a>0?1:.7)*gauss(x-.441+.046*Math.sin(13*y),.034)*gauss(y+.336,.642)
  shade-=.232*split
  shade*=1-.286*smooth(Math.abs(a)-.61)
  shade*=.968+.022*Math.sin(53*a+17*y)+.014*Math.cos(a*45-22*y)+r()*.045
  if(Math.cos(a)>.45){
   const pin=gauss(x,.061),edge=gauss(x-.137,.102)
   const z=gauss(x,.326),k=y+.704+.012*pin-.014*edge+.059*x*x
   const outline=(soft?.074:.052)*z+(k>0?.018*edge:.015*z)
   const tintLip=(1-ease(.359,.435,x))*(1-ease(outline*.58,outline+.024,Math.abs(k)))
   shade-=.302*gauss(x-.176,.117)*gauss(y+.337,.087)+.22*gauss(y+.863,.066)*z
   shade-=.294*gauss(y+.741-.026*x,.022)*z
   shade+=.059*gauss(y+.788,.024)*gauss(x,.261)
   const lip=soft?lips:tint(0x795044,.23,.49,-.71)
   const colour=stain(tone,shade)
   for(let j=0;j<3;j++)colour[j]=mix(colour[j],lip[j]*(shade+.027),tintLip)
   return colour
  }
  return stain(tone,shade)
 })
 // Line of the mouth follows both lips, including the notch of the upper lip.
 const mouth=Array.from({length:31},(_,i)=>{
  let x=(i/30-.5)*.786
  return skin(x,-.697+.013*gauss(x,.056)+.012*gauss(Math.abs(x)-.27,.087)-.046*gauss(Math.abs(x)-.344,.116)-.047*x*x,.013)
 })
 b.tube(mouth,.012,gap,27,5,.005)
 for(const s of sides){
  b.orb(skin(.134*s,-.351,.001),[.064,.023,.023],gap,10,[.36,0,.184*s])
  const brow=(k,x=.431)=>skin((x+.313*k)*s,.349+(soft?.053:.071)*k+.051*(1-k*k)-.024*soft,.012)
  const at=(d,h=0,o=0)=>{
   const w=Math.max(.001,1-d*d),x=.423+.283*d
   return skin(s*x,.092+.042*d+h*Math.pow(w,.61),.012+o)
  }
  // Spherical ocular implant nested behind thick upper and lower lids.
  const centre=at(0,0,.044)
  b.orb(centre,[.239,.101,.114],gap,16,[0,s*.175,0])
  for(let j=0;j<2;j++){
   let edge=Array.from({length:15},(_,i)=>at(i/7-1,j?.089:-.081,.088*Math.sin(i/14*PI)))
   b.tube(edge,j?.048:.038,j?gap:stain(tone,.71),14,6,.007)
  }
  let aperture=centre.clone().add(V(-s*.004,0,.097))
  b.disc(aperture,.089,.035,brass,16,[0,s*.161,0])
  b.disc(aperture.clone().add(V(0,0,.021)),.06,.016,eyeC,16,[0,s*.161,0])
  b.disc(aperture.clone().add(V(0,0,.031)),.036,.012,gap,13)
  b.orb(aperture.clone().add(V(-.033,.042,.041)),.013,eye,7)
  const forehead=Array.from({length:16},(_,i)=>brow(i/7.5-1))
  b.tube(forehead,soft?.033:.057,stain(leather,.567),15,7,.011)
  for(let j=0;j<4;j++)b.tube(forehead.slice(j+1),.01,j%2?P.copper:leather,10,4,.004)
  if(soft)for(let i=1;i<=13;i++){
   let k=i/7-1,o=at(k,.117,.082*Math.sin(i/14*PI))
   b.rod(o,o.clone().add(V(s*(.012+.036*i/13),.016+.032*i/13,.039)),.016,gap,5,.002)
  }
  for(let i=0;i<2;i++){
   const line=Array.from({length:15},(_,j)=>at(j/7-1,-.169-i*.052,.006))
   b.tube(line,.007,i===1?stain(tone,.66):leather,15,4,.003)
  }
  if((s===1)!==(style%2===0)){
   const rail=[[.489,-.012],[.519,-.223],[.568,-.476],[.528,-.743],[.462,-.872]]
   b.tube(rail.map(([x,y])=>skin(x*s,y,.014)),.027,tracer,16,6,.007)
   b.orb(skin(.461*s,-.877,.026),[.026,.061,.03],red,8)
  }
  const cheek=[[.723,.344],[.814,.117],[.897,-.133],[.774,-.336],[.698,-.511],[.47,-.61],[.446,-.956],[.22,-1.286]]
  const seam=cheek.map(([x,y])=>skin(x*s,y,.013))
  b.tube(seam,.026,gap,28,5,.008)
  b.tube(seam.map(p=>p.clone().add(V(.008*s,0,.017))),.012,redGold,29,5,.005)
  for(let j of [1,3,5,6]){
   const k=seam[j].clone().add(V(0,0,.014))
   b.disc(k,.029,.017,rich,8,[0,s*.44,0]);b.orb(k.clone().add(V(0,0,.012)),.013,oil,6)
  }
  for(let j=0;j<3;j++){
   const k=.723+j*.068
   b.tube([[k,.143-j*.107],[.661+j*.027,-.119-j*.144],[.514+j*.038,-.18-j*.137],[.458+j*.029,-.47-j*.027]].map(([x,y])=>skin(x*s,y,.008)),.009,j===1?tracer:leather,11,4,.004)
  }
  // Functional cable ears and the conduits down to the collar.
  b.disc([s*1.013,-.064,-.074],.326,.203,shell,15,[0,PI/2,0])
  b.gear([s*1.11,-.064,-.074],.273,.15,brass,13,[0,PI/2,0])
  b.disc([s*1.175,-.064,-.074],.189,.071,oil,14,[0,PI/2,0])
  b.disc([s*1.209,-.064,-.074],.117,.02,eyeC,12,[0,PI/2,0])
  for(let j=0;j<6;j++){
   let x=.873+j*.037
   const line=[[s*1.001,-.07+j*.037,-.162],[s*x,-.29,-.334],[s*x*1.073,-1.12,-.458-j*.04],[s*(.519+j*.064),-1.602-.072*j,.205],[s*.213,-1.819,.117]]
   b.tube(line,.054,j%2?redGold:P.cable,19,6,.034)
  }
 }
 if(!soft)for(let s of sides){
  // Reinforced mandibles leave the central skin and mouth visible.
  b.plate([[s*.403,-.764],[s*.913,-.436],[s*.667,-1.129],[s*.267,-1.433],[s*.126,-1.306]],.683,.133,shell,.041,brass)
  for(let i=0;i<5;i++)b.disc([s*(.33+i*.084),-1.207+i*.112,.763],.044,.034,i===2?eyeC:iron,7)
 }
 for(let i=0;i<5;i++){
  const y=.68+i*.137,p=skin(0,y,.021)
  b.box(p,[.059+.118*(i%2),.061,.042],i===0?eyeC:brass,[0,0,.785])
 }
 for(let h of [-.339,-.859])b.tube([skin(.145,h,.01),skin(.24,h-.062,.01),skin(.343,h+.031,.009)],.008,red,9,4,.002)
}
function hood(b,style,light=false){
 const fabric=[wine,black,sea,leather][style],edge=style===0?redGold:brass
 // Cut from one folded surface. Sections go from the brow to the scruff.
 // The two long points over the breast hang on either side of the veil.
 const rim=form([
  [0,0,.857,1.744],[.093,.439,1.139,1.619],[.198,.927,1.222,1.352],
  [.302,1.183,.877,1.184],[.418,1.109,.391,1.153],[.526,1.087,-.138,1.168],
  [.67,1.207,-.872,1.24],[.828,1.179,-1.691,1.309],[1,1.641,-2.681,1.359]
 ])
 const skull=form([
  [0,0,1.937],[.093,.62,1.842],[.198,1.121,1.476],[.302,1.291,.917],
  [.418,1.433,.403],[.526,1.424,-.138],[.67,1.371,-.913],[.828,1.442,-1.68],[1,1.992,-2.446]
 ])
 const fold=(u,v)=>{
  const k=Math.abs(u),a=u*18+v*1.322
  return .054*Math.sin(1.34*a+.37*Math.sin(12*a*.067))+.024*Math.cos(a*3.24+2.457*v)+.082*Math.sin(u*14-v*8-2*k)+.011*Math.sin(74*u+5*v)
 }
 const at=(u,v,d=0)=>{
  let k=Math.abs(u),s=Math.sign(u)
  let [x,y,z]=rim(k),[w,h]=skull(k)
  let up=ease(0,.462,v),back=ease(.437,1,v),span=ease(.07,.355,k)
  let f=fold(u,v)*(.23+.795*ease(.08,.58,k)+.297*Math.sin(v*PI))+d
  let edge=Math.sin(17*k+.692*v)*Math.sin(PI*v)
  let a=mix(x,w,up)
  let coverage=1.-.997*Math.pow(back,2.1)
  let drop=ease(.41,1,v)
  let x0=s*(a+span*(f+.127*edge)+.036*Math.sin(34*v)*ease(.31,.761,k)*Math.sin(v*PI))*coverage
  let y0=mix(y,h,up)+(1.-span)*(f+.178*edge)-drop*(1.243-.634*k)+.083*Math.cos(23*u+4*v)*ease(.6,1,k)
  let z0=mix(z,-1.426+.291*ease(.66,1,k),v)+.182*Math.sin(1.37*PI*v)-.21*ease(.569,1,v)*Math.cos(1.522*k)+f*(.732-1.621*v)
  return V(x0,y0,z0)
 }
 if(light){
  patch(b,18,8,(u,v)=>at(u*2-1,v),fabric,false)
  return
 }
 patch(b,112,38,(u,v)=>at(u*2-1,v),(u,v)=>{
  const k=Math.abs(2*u-1),f=fold(2*u-1,v)
  return stain(fabric,.757+.39*f-.287*ease(.73,1,v)+.074*Math.sin(v*34-2*u)-.062*Math.sin(k*62+2*v))
 },false)
 // Velvet facing inside the mouth, with an inset double braid.
 patch(b,94,5,(u,v)=>at(2*u-1,v*.21,-.019-.14*v),stain(fabric,.391),false)
 for(let s of sides){
  const trace=(v,d,n=64)=>Array.from({length:n+1},(_,i)=>at(s*i/n,v,d))
  b.tube(trace(0,0),.049,stain(fabric,1.22),64,7,.037)
  b.tube(trace(.008,.031),.019,edge,65,6,.019)
  b.tube(trace(.063,.028),.013,rich,65,6,.011)
  b.tube(trace(.082,.019),.025,leather,66,5,.013)
  const stitch=[]
  for(let i=0;i<69;i++){
   let u=s*(i+.3)/69
   stitch.push(at(u,i%2?.02:.057,.029))
   if(i%4===0)b.orb(at(u,.031,.067),.034,i%8===0?rich:brass,6)
  }
  b.tube(stitch,.009,brass,83,4,.008)
  // Two ranks of hair-like insulated wire pulled from the hairline.
  const auburn=style===0?tint(0x39211b,.28,.564):gap
  for(let j=0;j<12;j++){
   const k=j/11,r=.16*Math.sin(.63*j)
   const arr=[[s*(.213+.663*k),1.53-.399*k,.618],[s*(.442+.493*k),.883+.311*k,.826+.161*k],
    [s*(.911+.116*k),.513+r,.748+.177*k],[s*(.922+.133*k),-.154,.631+.319*k],
    [s*(.894+.081*k),-.61+.396*k,.641+.213*k],[s*(.78+.273*k),-1.127+r,.933+.172*k],
    [s*(.99+.143*k),-1.62-.157*k,.55+.299*k]]
   b.tube(arr,.058,j===7?edge:j%3===0?leather:auburn,23,6,.014)
   b.tube(arr.map(([x,y,z])=>[x-.021*s,y,z+.053]),.009,j%6===4?rich:gap,18,4,.003)
  }
  // An uneven hanging chain, cast seals and a tear-shaped weight.
  for(let j=0;j<3;j++){
   let root=at(s*(.381+.066*j),.023,.069),n=11+4*j+(s===-1?3:0)
   for(let i=0;i<n;i++){
    let p=root.clone().add(V(-s*(.119+.028*j)*Math.sin(2.19*i/n),-.073*i,.061+.094*Math.sin(i/n*PI)))
    b.ring(p,.041,.011,i%3?edge:rich,[0,i%2?1.241:0,.076],7,4)
    if(i===n-1){
     b.orb(p,[.041,.081,.036],j===1?red:rich,7)
     b.rod(p,p.clone().add(V(0,-.196,0)),.033,edge,7,.002)
    }
   }
  }
 }
 const centre=at(0,0,.017)
 b.node(centre,null,1,k=>{
  k.ring([0,.034,.027],.123,.018,brass,null,19,6)
  k.gear([0,.033,.031],.098,.023,edge,13)
  k.orb([0,.033,.061],[.046,.078,.054],red,11)
  for(let s of sides){
   k.tube([[0,.067,0],[.181*s,.123,-.029],[s*.413,.361,-.091],[s*.531,.381,-.135]],.029,rich,12,6,.002)
   k.rod([s*.079,-.027,.049],[0,-.207,.035],.026,brass,6,.006)
  }
  k.orb([0,-.213,.028],[.027,.069,.026],rich,8)
 })
}
function mantle(b,style){
 const cloth=[wine,black,sea,leather][style],dye=style===0?redGold:brass
 // The layers overlap diagonally like a wound bandage. Knots clear the neck joint.
 const at=(a,t,h=0)=>{
  const side=Math.sin(a),z=Math.cos(a),e=Math.max(0,z),turn=t*3.411+a*2
  const drape=.013*Math.sin(17*a+2.6*t)+.014*Math.cos(turn*4.16)+.011*Math.cos(a*33+2*t)
  const w=.665-.371*t+.047*Math.sin(t*PI)+drape+h
  let y=.254+.269*t-.267*e*(1.-t)+.075*Math.sin(a-.741)-.162*Math.pow(Math.abs(side),3)*(1.-t)
  y+=.016*Math.sin(9*a+3.46*t)+.053*Math.sin(turn+.1)
  return V(side*w,y,z*(w*.555+.053+.019*Math.cos(a*5+3*t))+.016)
 }
 const points=(t,d,u=0,v=TAU)=>Array.from({length:53},(_,i)=>at(mix(u,v,i/52),t,d))
 patch(b,67,16,(a,t)=>at(a*TAU,t),(a,t)=>stain(cloth,.451+.32*t+.139*Math.cos(17*a*TAU+2.6*t)))
 for(let j=0;j<4;j++){
  const t=.016+j*.273
  b.tube(points(t,.003),.021,stain(cloth,.627+.068*j),65,7)
  b.tube(points(t+.057,.015),.008,j%2?dye:leather,61,5)
 }
 for(let s of sides){
  const chain=[]
  for(let j=0;j<=16;j++){
   let a=s*1.213*j/16,h=.334-.427*Math.cos(a)+.078*Math.sin(1.71*a),p=V(.578*Math.sin(a),h,.408*Math.cos(a)+.106)
   chain.push(p)
   b.orb(p,j%3===0?.033:.017,j%3===0?dye:P.cable,7)
  }
  b.tube(chain,.011,rich,23,4)
  b.disc([s*.417,.192,.296],.077,.032,leather,12,[0,s*.667,.11])
  b.gear([s*.441,.187,.326],.069,.021,dye,12,[0,s*.667,.11])
  b.orb([s*.456,.183,.348],[.031,.042,.024],s>0?red:rich,9)
 }
 b.node([0,-.158,.523],[-.25,0,0],.086,k=>{
  k.ring([0,0,0],.806,.116,brass,null,16,6)
  k.ring([0,0,0],.979,.059,dye,null,23,5)
  k.rod([0,.79,0],[0,-1.53,0],.146,rich,6,.006)
  k.orb([0,-.04,.063],[.323,.53,.177],red,9)
 })
}
// A resident's former trade can often be read in what remains of their face.
function tradeParts(b,kind){
 const dark=tint(0x26282a,.87,.39)
 const gun=tint(0x393e41,.86,.265)
 const glaze=tint(0x1d5158,.849,.126)
 const cord=tint(0x201c1e,.265,.563)
 const hole=tint(0x090c0c,.193,.617)
 const ash=tint(0x62594d,.862,.458)
 const rim=(k,a,r,v,w=.021,mat=rich)=>k.ring([0,0,v],r,w,mat,null,22,6,a)
 const ray=(k,a,r1,r2,z,ru=.018,c=rich)=>k.rod(polar([0,0,z],r1,a),polar([0,0,z],r2,a),ru,c,5)
 const respirator=kind===1||kind===5
 if(kind===0||kind===2||kind===6){
  const n=kind===2?2:1,heavy=kind!==0
  for(let j=0;j<n;j++){
   let s=j===0?1:-1
   const c=[s*.414,.083,1.001]
   b.node(c,[0,s*.276,0],kind===0?.957:1,k=>{
    k.disc([0,0,-.041],.391,.163,heavy?dark:leather,28)
    k.disc([0,0,.066],.322,.141,heavy?gun:brass,24)
    k.disc([0,0,.124],.291,.094,dark,28)
    k.disc([0,0,.174],.256,.048,glaze,28)
    rim(k,TAU,.374,-.074,.039,dark)
    rim(k,TAU,.329,.049,.024,brass)
    rim(k,TAU,.269,.164,.022,rich)
    rim(k,TAU,.236,.191,.013,iron)
    k.orb([0,0,.182],[.211,.211,.087],glaze,19)
    for(let i=0;i<34;i++){
     let a=i/34*TAU
     ray(k,a,i%5?.28:.261,.31,.169,i%5?.008:.015,i%5?silver:brass)
     if(i%4===0)k.orb(polar([0,0,.106],.334,a),.031,rich,6)
    }
    for(let i=0;i<10;i++){
     let a=i/10*TAU
     k.node([0,0,.217],[0,0,a],1,h=>h.plate([[.035,.059],[.144,.171],[.023,.246],[-.021,.239],[-.016,.131]],0,.011,i%3?iron:dark,.007,brass))
    }
    k.disc([0,0,.258],.118,.039,dark,16)
    k.disc([0,0,.278],.089,.007,kind===6?red:mint,19)
    k.disc([0,0,.283],.036,.014,gap,16)
    k.orb([-.066,.041,.272],.021,eye,9)
    for(let i of [-1,1]){
     k.tube([[s*.317,i*.056,.071],[s*.478,i*.111,.015],[s*.607,i*.103,-.203],[s*.928,i*.096,-.79]],.061,cord,14,7,.044)
     k.gear([s*.406,i*.131,.112],.064,.072,brass,9)
    }
    if(kind===0){
     k.tube([[.061,-.316,.117],[.169,-.576,.121],[.341,-.953,-.022],[.491,-1.23,-.242],[.551,-.471,-.514]],.016,rich,22,6)
     for(let i=0;i<7;i++)
      k.rod([-.047+i*.026,-.289,.046],[-.041+i*.018,-.453+.046*Math.abs(i-3),.12],.017,brass,6,.007)
    }
   })
  }
  if(n>1)b.tube([[-.168,.168,1.241],[0,.224,1.271],[.168,.168,1.241]],.033,brass,11,6)
 }
 if(respirator||kind===3||kind===4){
  const temple=[[-.963,-.212,.428],[-.782,-.319,.759],[-.634,-.462,.879]]
  for(let s of sides){
   for(let j=0;j<2;j++)b.tube(temple.map(([x,y,z])=>[x*s,y-.116*j,z+.059]),.047,j?brass:leather,10,6)
   b.tube([[s*.113,-.437,1.174],[s*.383,-.52,1.126],[s*.79,-.374,.893],[s*.899,-.637,.722],[s*.723,-1.047,.661],[s*.257,-1.334,1.009]],.086,hole,15,7)
   let p=[[s*.083,-.761],[s*.482,-.53],[s*.68,-.533],[s*.55,-1.101],[s*.159,-1.368]]
   b.plate(p,.889,.119,gun,.027,brass)
   if(respirator){
    b.node([s*.677,-.817,.918],[0,s*.667,.096*s],1,k=>{
     k.disc([0,0,0],.348,.279,dark,17)
     k.gear([0,0,.131],.331,.114,brass,14)
     k.disc([0,0,.219],.298,.162,gun,19)
     rim(k,TAU,.245,.311,.019,brass)
     k.disc([0,0,.301],.207,.014,hole,16)
     for(let j=-3;j<=3;j++)k.box([j*.059,0,.319],[.024,.416-.046*Math.abs(j),.023],iron)
     for(let i=0;i<6;i++)k.orb(polar([0,0,.291],.278,i/6*TAU),.023,rich,7)
    })
    let hose=[[s*.763,-.961,.816],[s*.826,-1.434,.866],[s*.697,-1.786,.617],[s*.384,-1.932,.089],[s*.223,-1.631,-.148]]
    b.tube(hose,.113,hole,22,7,.107)
    let curve=new T.CatmullRomCurve3(hose.map(vec))
    for(let j=0;j<13;j++){
     let p=curve.getPointAt(j/14),v=curve.getTangentAt(j/14)
     b.rod(p,p.clone().addScaledVector(v,.042),.121,j%4?gun:brass,8)
    }
   }
  }
  const front=(t,h=0)=>{
   let cos=Math.cos(t*PI*.414)
   return V(.764*Math.sin(t*PI*.384),-.76-.473*h-.14*cos,.716+.609*cos-.116*h*h)
  }
  patch(b,39,14,(u,v)=>front(2*u-1,2*v-1),(u,v)=>u<.07||u>.93?iron:hole,false)
  for(let i=-9;i<=9;i++){
   let u=i/9,a=front(u,-.883),p=front(u,.011),d=front(u,.991)
   b.tube([a,p,d],kind===3?.041:.03,i%3?kind===3?ash:iron:brass,7,5,.018)
   if(i%4===0)b.orb(a,.053,brass,8)
  }
  for(let h of [-.928,.81])b.tube(Array.from({length:15},(_,j)=>front(j/7-1,h)),.052,dark,18,6,.037)
  if(kind===5||kind===4){
   const beak=[[-.014,-.126],[-.253,-.511],[-.209,-.892],[0,-1.463],[.206,-.88],[.264,-.561]]
   b.plate(beak,1.296,.131,gun,.064,brass)
   for(let i=0;i<5;i++)b.disc([0,-.456-.156*i,1.383],.069-.009*i,.031,i===1?glow:brass,6)
  }
 }
 if(kind===4||kind===6||kind===7){
  const blind=kind===7
  for(let s of sides){
   if(blind){
    const visor=[[.025,.294],[.811,.433],[.957,.079],[.793,-.211],[.237,-.113],[.114,.061]].map(([x,y])=>[s*x,y])
    b.plate(visor,.999,.131,gun,.037,brass)
    for(let u=0;u<8;u++)b.disc([s*(.203+u*.077),.084+.023*u,1.071],.046,.029,u===0?rich:hole,8)
    b.tube([[s*.717,.259,1.001],[s*.843,.311,.673],[s*1.017,.273,.451],[s*1.144,.268,-.296]],.131,cord,14,7)
   }
   for(let i=0;i<11;i++){
    let p=skin(s*(.161+i*.065),.536+.387*Math.sin(i/9*PI),.076)
    let v=p.clone().add(V(s*(.061+.018*i),.207+(i%3===0?.371:.148)+.207*(1-i/11),.096))
    b.rod(p,v,.057,i%3===0?rich:brass,7,.003)
    b.orb(p,.062,brass,6)
   }
  }
  b.orb(skin(0,.719,.081),[.119,.174,.089],red,11)
  b.ring(skin(0,.719,.109),.166,.021,rich,null,19,6)
 }
}
function coils(b){
 for(let j=-6;j<=6;j++){
  const x=j*.138,h=1.731-.611*x*x
  let line=[[x,.641+.693*(1-Math.abs(x)),.627],[x*1.082,h,.394],[x+.211,h+.052,-.631],[x+.184,.893,-1.169],[x*.741,-1.019,-.942],[x*.249,-1.516,-.773]]
  b.tube(line,.119,j%3?gap:shell,19,7,.051)
  b.tube(line.map(p=>[p[0]-.053,p[1]+.081,p[2]+.057]),.029,j%3?leather:iron,18,4,.013)
  b.tube(line.map(p=>[p[0],p[1]+.067,p[2]-.044]),.021,j%4?brass:tracer,16,5,.019)
 }
 for(let s of sides)for(let h=0;h<3;h++){
  let h0=.498+h*.198
  b.tube([[s*.826,h0,.706],[s*1.036,h0+.251,-.229],[s*.994,h0-.174,-.81],[s*.376,-.157,-1.089]],.111,gap,12,6,.074)
 }
}


function coat(b,silk){
 // A slashed, belted doublet. A fitted band of armour can be worn over it.
 const profile=form([[-.864,.329,.21],[-.65,.33,.222],[-.547,.308,.203],[-.368,.319,.209],[-.03,.453,.246],[.13,.478,.222],[.244,.421,.217],[.347,.191,.17],[.39,.133,.154]])
 const at=(a,h,v=0)=>{
  let [x,z]=profile(h)
  const w=Math.cos(a*17+.84*Math.cos(h*3))*.014+.009*Math.sin(h*21+a*5)+v
  return V(Math.sin(a)*(x+w),h,Math.cos(a)*(z+w))
 }
 patch(b,44,19,(u,v)=>at(u*TAU,mix(-.864,.387,v)),(u,v)=>stain(silk,.789+.16*Math.cos(45*u-1.6*v)))
 for(let s of sides){
  const line=Array.from({length:13},(_,i)=>at(s*(.29-.17*Math.sin(i/9)),-.851+.088*i,.029))
  b.tube(line,.024,leather,15,6,.012)
  for(let i=0;i<3;i++){
   let edge=Array.from({length:21},(_,j)=>at(s*(.47+2.661*j/20),.111*i-.173+.131*Math.sin(j/20*PI),.016))
   b.tube(edge,.013,i===2?brass:tracer,24,5)
  }
  let strap=[[s*.223,-.467,.191],[s*.337,-.023,.211],[s*.298,.241,.179],[s*.231,.327,0],[s*.289,.249,-.174],[s*.367,-.096,-.192],[s*.201,-.49,-.231]]
  b.tube(strap,.049,leather,21,6,.039)
  for(let i=0;i<4;i++)b.box([s*(.214+i*.029),-.431+.118*i,.211],[.117,.027,.059],i===3?rich:brass,[0,s*.188,-s*.162])
 }
 for(let j=0;j<7;j++){
  const p=at(0,.229-j*.107,.021)
  b.disc(p,.032,.039,j===2?glow:brass,8)
 }
 b.rod([0,-.644,0],[0,-.51,0],.345,leather,13)
 b.block([0,-.559,.335],[.238,.146,.052],oil,.018,brass)
 b.gear([0,-.56,.374],.061,.014,rich,9)
 for(let s of sides){
  b.block([s*.323,-.561,.128],[.184,.251,.123],leather,.021,brass,[0,s*.557,0])
  b.rod([s*.302,-.613,.232],[s*.302,-.427,.232],.047,s===1?tracer:iron,9)
 }
 for(let i=0;i<4;i++)b.ring([0,.319+i*.037,0],.214-i*.006,.051,silk,[PI*.5-.24+i*.133,.06,.22],24,7)
 // Escapement on the back of the coat.
 b.block([0,0,-.27],[.569,.536,.186],oil,.071,brass)
 b.gear([0,.063,-.396],.231,.051,iron,14)
 b.disc([0,.057,-.432],.181,.041,brass,13)
 for(let j=0;j<3;j++)b.tube([[-.217,.174-j*.076,-.43],[-.368,.202-j*.067,-.39],[-.416,-.279,-.246],[-.146,-.511,-.249]],.023,j%2?P.cable:redGold,13,5)
}
function busk(b){
 b.rod([0,-.89,0],[0,.269,0],.169,oil,13,.194)
 for(let i=0;i<11;i++){
  const y=-.771+.096*i
  b.rod([0,y,0],[0,y+.045,0],.216,i%2?brass:shell,13,.171)
 }
 b.orb([0,.036,.014],[.376,.259,.214],gap,13)
 for(let s of sides){
  for(let i=0;i<5;i++){
   let h=.243-i*.147,w=.437-.021*i
   const frame=[[s*.018,h-.102,.284],[s*.27,h-.052,.234],[s*w,h+.018,.081],[s*w,h+.038,-.12],[s*.221,h-.021,-.207],[s*.014,h-.033,-.203]]
   b.tube(frame,.041,i%2?iron:redGold,16,6,.029)
   b.tube(frame.map(([x,y,z])=>[x,y-.063,z]),.027,i===2?red:gap,16,6,.031)
  }
  for(let i=0;i<5;i++){
   const k=i*.035
   b.tube([[s*(.427-k),.217,-.041],[s*(.496-k),-.111,.191],[s*(.278-k),-.457,.233],[s*(.209-k),-.627,.16],[s*(.247-k),-1.017,.123]],.028,[brass,P.cable,red,iron,P.cable][i],16,5)
  }
 }
 b.gear([0,.061,.274],.142,.076,shell,12)
 b.disc([0,.061,.319],.104,.043,redGold,10)
 b.disc([0,.061,.346],.079,.023,red,11)
 b.disc([0,.061,.361],.05,.011,glow,10)
}
function bone(b,dense=true){
 b.disc([0,0,.512],.071,1,iron,8)
 b.orb([0,0,0],.142,oil,9)
 b.orb([0,0,.947],.103,iron,9)
 for(let i=0;i<8;i++){
  const a=i/8*TAU
  let p=polar([0,0,.03],.119,a),q=polar([0,0,.931],.086,a+.446)
  if(dense){
   b.tube([p,polar([0,0,.267],.154,a+.078),polar([0,0,.416],.151,a+.217),polar([0,0,.676],.118,a+.371),q],i%3?.031:.034,[leather,red,iron,redGold,oil][i%5],11,6,.024)
  }else b.rod(p,q,.038,i%2?oil:leather,5,.029)
 }
 for(let h of [.052,.214,.651,.77,.897])b.disc([0,0,h],.172-h*.054,.063,h>.65?brass:shell,9)
}
function fist(b,side=1){
 const dark=tint(0x161b1f,.558,.434)
 const seam=tint(0xb78a58,.736,.389)
 const wrap=tint(0x4d3025,.17,.731)
 // Dorsal shell above the metacarpals and a four-link curled grip.
 b.orb([0,.006,-.047],[.126,.083,.132],dark,15)
 b.disc([0,0,-.116],.128,.104,wrap,15)
 b.disc([0,0,-.141],.131,.013,brass,13)
 b.disc([0,0,-.104],.136,.012,shell,15)
 const wrist=(a,t,d=0)=>V((.129+d)*Math.sin(a),(.109+d)*Math.cos(a),-.154+.074*t+.021*Math.sin(a+.73*t))
 patch(b,29,6,(u,v)=>wrist(u*TAU,v),wrap,true)
 for(let i=0;i<27;i++)b.rod(wrist(i*TAU/27,.31,.004),wrist((i+.58)*TAU/27,.64,.004),.003,seam,4)
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.064*side
  const k=.029*Math.abs(j-2.21)
  const shoulder=[x*.79,.025,-.111],knuckle=[x,.049,.112-k*.611],mid=[x,-.053,.137-k*.6],tip=[x*.98,-.119,.061-k*.51],end=[x*.94,-.087,-.018-k*.44]
  b.rod(shoulder,knuckle,.031,leather,9,.039)
  b.rod(knuckle,mid,.037,dark,9,.032)
  b.rod(mid,tip,.032,leather,8,.029)
  b.rod(tip,end,.026,dark,9,.022)
  b.rod([x,.049,.014],[x,.064,.081-k*.546],.035,shell,9,.032)
  const y=.097-.053*Math.abs(x)
  b.node([x,y,.019-k*.14],[PI*-.462,-x*.36,0],1,h=>{
   h.plate([[-.028,-.053],[0,-.079],[.029,-.044],[.033,.036],[.016,.057],[-.018,.059],[-.031,.033]],0,.023,j%3?iron:shell,.008,brass)
   h.gear([0,.017,.013],.017,.009,brass,9)
   h.disc([0,.017,.019],.011,.008,oil,8)
   h.box([0,-.031,.016],[.006,.047,.005],rich)
  })
  for(let [p,rad] of [[knuckle,.041],[mid,.034],[tip,.028]]){
   b.orb(p,[rad*.87,rad,rad],shell,10)
   b.disc(p,rad*.837,.065,iron,10,[0,PI/2,0])
   for(let s of sides)b.disc([p[0]+s*.033,p[1],p[2]],rad*.497,.007,brass,7,[0,PI/2,0])
  }
  for(let sign of sides){
   b.tube([[x*.69,.113,-.156],[x*.87,.101,-.06],[x+sign*.026,.089,.009],[x+sign*.029,.063,.078-k*.53],[x+sign*.027,.024,.139-k*.47],[x*.91+sign*.021,-.077,.137-k*.534]],.006,sign>0?redGold:dark,14,5,.004)
  }
  b.rod([x,.071,.122-k*.619],[x,.099,.149-k*.613],.021,iron,7,.003)
 }
 const thumb=[[side*.072,-.033,-.124],[side*.137,-.074,-.061],[side*.119,-.128,.039],[side*.037,-.141,.053]]
 for(let j=0;j<3;j++){
  const p=thumb[j],k=thumb[j+1]
  b.orb(p,.047-.004*j,dark,11)
  b.rod(p,k,.043-.003*j,j!==1?wrap:iron,9,.038-.002*j)
  b.disc(p,.031,.083,brass,8,[0,PI*.5,0])
 }
 b.orb(thumb[3],.036,shell,9)
 for(let i=0;i<3;i++)b.tube(thumb.map(([x,y,z])=>[x+side*(.037-.004*i),y-.009*i,z+.019*i]),.011,i%2?P.cable:leather,11,6,.007)
}
// The graft sits in the left hand. The spool, three hooked keys and the
// folding armillary are independently posed so tools can be read in silhouette.
function handle(b){
 b.rod([0,-.094,0],[0,.271,0],.059,leather,13)
 for(let i=0;i<7;i++)b.rod([0,-.086+i*.046,0],[0,-.075+i*.046,0],.065,i%2?brass:shell,13)
 b.node([0,.274,0],[PI*.5,0,0],1,k=>{
  k.gear([0,0,0],.18,.117,shell,13)
  k.gear([0,0,-.026],.14,.14,brass,17)
  k.disc([0,0,-.099],.123,.067,oil,15)
  k.disc([0,0,-.137],.083,.017,mint,15)
  k.orb([0,0,-.137],[.076,.076,.069],shell,14)
  k.ring([0,0,-.127],.164,.013,rich,null,19,6)
 })
 for(let s of sides){
  b.tube([[0,.159,0],[s*.128,.211,.094],[s*.179,.267,.062],[s*.173,.391,.048],[s*.136,.447,.016]],.031,oil,17,7,.016)
  b.tube([[0,.158,.061],[s*.129,.19,.104],[s*.191,.27,.078],[s*.184,.348,.061]],.009,brass,13,5)
  b.gear([s*.174,.298,.061],.044,.041,rich,9)
 }
}
function mechanism(b,mode){
 const hot=mode===0?mint:mode===1?glow:rich
 if(mode===0){
  b.ring([0,0,0],.169,.012,brass,null,29,6)
  b.ring([0,0,0],.136,.009,mint,null,27,6)
  b.gear([0,0,0],.076,.069,iron,13)
  b.disc([0,0,.048],.038,.018,hot,13)
  for(let j=0;j<4;j++){
   let a=PI*.5*j+.81
   b.rod(polar([0,0,0],.064,a),polar([0,0,0],.161,a),.008,rich,5)
   b.orb(polar([0,0,0],.17,a),.02,mint,8)
  }
  for(let s of sides){
   const line=[[s*.124,.121,0],[s*.217,.269,.012],[s*.201,.403,.029],[s*.151,.516,0]]
   b.tube(line,.019,iron,13,6,.001)
   b.tube(line.map(p=>[p[0]+s*.017,p[1]-.031,p[2]]),.009,rich,12,5,.003)
   b.rod(line[0],line[3],.001,mint,4)
  }
  b.rod([-.161,.508,0],[.161,.508,0],.002,mint,5)
 }else if(mode===1){
  for(let i=0;i<3;i++){
   let u=i*TAU/3
   b.node([0,0,0],[.11,.02,u],1,h=>{
    h.plate([[.056,-.014],[.092,.133],[.211,.219],[.272,.148],[.261,.059],[.209,.128],[.135,.069],[.113,-.064]],0,.089,shell,.017,brass)
    h.ring([.194,.153,.056],.031,.008,brass,null,11,6)
    h.disc([.194,.153,.057],.019,.011,glow,10)
    h.tube([[.113,.086,.013],[.126,.172,.029],[.204,.246,.01],[.296,.167,.007],[.269,.071,.014]],.016,redGold,9,6,.003)
   })
  }
  b.orb([0,0,0],.079,glow,11)
 }else{
  b.ring([0,0,0],.216,.017,brass,null,27,6)
  for(let j=0;j<4;j++){
   const a=j*PI*.25
   b.ring([0,0,0],.143+.01*j,.011,j%2?iron:rich,[a,.293*j,0],21,5)
  }
  b.orb([0,0,0],.083,hot,13)
  for(let j=0;j<12;j++){let a=j*TAU/12
   b.rod(polar([0,0,0],.21,a),polar([0,0,0],j%3?.239:.294,a),.017,iron,7,.003)
   b.orb(polar([0,0,0],.207,a),.019,hot,7)
  }
 }
}
function sword(b,heavy){
 // Local +Y along the blade, X along the cutting edge. The grip is centred at the origin.
 b.rod([0,-.493,0],[0,.318,0],.059,leather,11,.053)
 for(let i=0;i<13;i++){
  let h=-.414+i*.051
  b.rod([0,h,0],[0,h+.016,0],.063,i%3?oil:redGold,8,.059)
 }
 b.orb([0,-.477,0],[.094,.12,.099],rich,9)
 b.ring([0,-.569,0],.066,.017,iron,null,11,5)
 const blade=tint(0x60777c,.921,.236)
 const dark=tint(0x232e32,.906,.303)
 const n=heavy?1.98:1.425
 const profile=heavy?[[.247,-.077,.089,.056],[.412,-.132,.167,.051],[1.317,-.097,.142,.037],[1.669,-.171,.169,.04],[1.676,-.126,.169,.031],[n,-.014,-.006,.002]]:[[.251,-.11,.067,.041],[.458,-.079,.087,.033],[.879,-.083,.062,.032],[1.168,-.113,.069,.026],[n,-.127,-.125,.001]]
 const outline=(z,h,x1,x2,d)=>{
  const w=x2-x1,m=x1+w*.42
  return [[x1,h,0],[x1+.14*w,h,z*d*.599],[m,h,z*d],[m+.21*w,h,z*d*.81],[x2,h,z*d*.31]]
 }
 for(let side of sides){
  for(let j=1;j<profile.length;j++){
   let a=outline(side,...profile[j-1]),v=outline(side,...profile[j])
   for(let k=0;k<4;k++){
    let f=[a[k],a[k+1],v[k+1],v[k]]
    b.face(side>0?f:f.reverse(),[silver,blade,iron,dark][k])
   }
   b.face([a[4],v[4],v[4].map((k,i)=>i===2?-k:k),a[4].map((k,i)=>i===2?-k:k)],brass)
  }
  let face=side*.044
  b.plate([[-.093,.261],[-.086,.383],[.006,.623],[.098,.394],[.095,.252]],face,.031,dark,.009,brass)
  b.gear([0,.316,.063*side],.093,.023,shell,23)
  for(let s of sides){
   b.tube([[s*.074,.288,.084*side],[s*.083,.359,.081*side],[s*.041,.469,side*.074],[s*.031,.562,side*.071],[.013*s,.633,side*.03]],.009,rich,17,5,.001)
   b.tube([[s*.055,.394,.071*side],[s*.061,.457,.089*side],[s*.036,.477,.121*side],[s*.013,.445,.087*side]],.011,redGold,14,5,.002)
   b.gear([s*.107,.271,side*.067],.043,.021,brass,11)
   b.disc([s*.107,.271,side*.079],.028,.009,oil,11)
   b.orb([s*.107,.27,side*.081],.012,rich,8)
  }
  b.ring([0,.316,.083*side],.061,.007,redGold,null,23,5)
  for(let i=0;i<13;i++)b.orb(polar([0,.316,.088*side],.074,i*TAU/13),.008,i%3===0?rich:brass,5)
  b.disc([0,.316,.081*side],.052,.021,oil,19)
  b.orb([0,.316,.098*side],[.033,.041,.017],heavy?tracer:mint,11)
  for(let j=0;j<8;j++){
   let h=.599+j*.077
   let z=side*(heavy?.047-j*.0018:.034-j*.00137)
   let x=heavy?-.014:-.021
   b.node([x,h,z],[0,0,j%2===0?.077:-.19],1,k=>{
    k.rod([0,-.031,0],[.002,.03,0],.004,brass,5)
    k.rod([-.014,-.018,0],[.011,.012,0],.003,j===1?rich:brass,5)
    if(j%2===1)k.rod([.002,.007,0],[.019,-.012,0],.003,redGold,5)
    if(j%3===0)k.ring([.001,0,0],.016,.003,iron,null,11,4)
   })
  }
 }
 for(const s of sides){
  const line=[[0,.277,0],[s*.167,.281,0],[s*.239,.327,0],[s*.293,.448,0]]
  b.tube(line,.056,dark,17,12,.006)
  for(let j=0;j<6;j++){
   let k=j*.019
   b.rod([s*(.154+k),.234+.731*k,-.007],[s*(.121+k),.328+.471*k,.009],.011,j===3?iron:brass,6,.006)
  }
  b.tube([[s*.082,.22,.031],[s*.139,.176,.014],[s*.28,.203,0],[s*.317,.343,0],[.298*s,.309,0]],.018,iron,21,6,.004)
  b.tube(line.map(p=>[p[0],p[1]-.041,p[2]]),.017,brass,12,5,.007)
 }
 if(!heavy){
  for(let j=0;j<7;j++){
   let h=.571+j*.086,x=.069-.007*j,z=.018*(1-j/12)
   for(let s of sides)b.tube([[x-.027,h,.035*s],[x-.014,h+.013,z*s],[x+.043,h+.034,0],[x-.013,h+.04,-z*s]],.009,dark,9,5,.004)
  }
 }
 if(heavy){
  b.tube([[.233,.338,0],[.226,.141,0],[.207,-.138,0],[.086,-.293,0],[0,-.323,0]],.031,brass,21,6,.014)
  b.plate([[.119,1.281],[.226,1.492],[.26,1.776],[.103,1.637]],0,.056,oil,.011,rich)
 }
}


function stump(b){
 b.disc([0,0,.033],.132,.12,gap,9,null,.139)
 b.disc([0,0,.101],.122,.023,blood,9,null,.126)
 b.disc([0,0,.119],.052,.014,redGold,9)
 for(let j=0;j<9;j++){
  const a=TAU*j/9+.342,h=.15+.042*(j%4)
  const p=polar([0,0,.079],.1,a),q=polar([0,0,h],.132,a+.271)
  b.tube([p,q,[.171*Math.cos(a),q[1]-.052,h+.053*(j%3)]],.018,[tracer,red,shell,redGold][j%4],7,5,.011)
  b.orb(q,.019,iRed(j),6)
 }
}
function iRed(j){return j%3?blood:iron}
function puddle(b){
 const r=random(62935),liquid=tint(0x671015,.107,.18,-1.487),n=57,ring=[]
 for(let i=0;i<n;i++){
  const u=i*TAU/n,d=.873+r()*.174+.087*Math.sin(5*u)+.05*Math.cos(8*u)
  ring.push([d*Math.cos(u),.004,d*Math.sin(u)])
 }
 const drop=(x,z,a,w,l)=>{
  let A=Math.cos(a),B=Math.sin(a),pt=t=>[x+l*Math.cos(t)*A-w*Math.sin(t)*B,.007,z+l*Math.cos(t)*B+w*Math.sin(t)*A]
  for(let j=0;j<7;j++)b.face([[x,.013,z],pt(TAU*(j+1)/7),pt(j*TAU/7)],blood)
 }
 for(let i=0;i<n;i++){
  b.face([[0,.011,0],ring[(i+1)%n],ring[i]],liquid)
  const a=i*TAU/n,d=.687+.56*r(),k=.007+r()**3*.049
  drop(d*Math.cos(a),d*Math.sin(a),a,k,k*(1.12+r()*.796))
  if(i%4===0)for(let j=1;j<=4;j++){
   let l=d+.078*j+.063*r(),u=a+.041*r(),s=.004+.012*r()
   drop(l*Math.cos(u),l*Math.sin(u),a,s,s*1.16)
  }
 }
}
function drape(b,silk){
 const p=(u,v)=>V((u-.5)*(.819+v*.533),.191-2.37*v+.079*Math.cos(u*6.811)*v,-.307-.19*v-.071*Math.sin(u*19+.377*v)+.278*(u-.5)**2)
 patch(b,18,8,p,(u,v)=>u<.033||u>.967?brass:silk,false)
 for(let s of [0,1])b.tube(Array.from({length:9},(_,i)=>p(s,i/8)),.016,redGold,11,5)
}
export function residentModels(bank){
 if(bank.pools.has('sabre'))return
 const def=(key,n,fn)=>bank.define(key,n,fn)
 for(let j=0;j<4;j++){
  def('mask'+j,16,b=>b.node([0,0,0],null,[.93+.055*(j%2),1,.98],k=>citizenFace(k,j)))
  def('coat'+j,18,b=>coat(b,[wine,black,sea,leather][j]))
  def('hood'+j,18,b=>hood(b,j))
  def('pin'+j,18,b=>mantle(b,j))
  def('snood'+j,22,b=>hood(b,j,true))
  def('coatTail'+j,18,b=>drape(b,[wine,black,sea,leather][j]))
 }
 for(let n=0;n<8;n++)def('craft'+n,9,b=>tradeParts(b,n))
 def('coils',22,coils);def('busk',16,busk)
 def('tendon',74,b=>bone(b));def('fist',54,b=>fist(b,1))
 def('handL',6,b=>fist(b,-1))
 def('grip',2,handle)
 for(let n=0;n<3;n++)def('instrument'+n,2,b=>mechanism(b,n))
 def('broken',46,stump);def('sabre',14,b=>sword(b,false));def('falx',29,b=>sword(b,true))
 def('bleed',117,puddle);def('clot',391,b=>b.orb([0,0,0],[.871,.921,1.261],blood,6))
 def('scrap',211,b=>{
  b.block([0,0,0],[.151,.074,.318],shell,.033,iron)
  b.gear([.092,0,.076],.095,.071,brass,8,[PI*.5,0,0])
  b.rod([-.142,.047,-.044],[.108,.091,.111],.023,redGold,6)
 })
 def('vial',64,b=>{
  b.rod([0,.021,0],[0,.254,0],.084,red,9,.059)
  b.rod([0,.244,0],[0,.29,0],.046,brass,9)
  for(let y of [.019,.081,.217])b.rod([0,y,0],[0,y+.021,0],.091,rich,9)
  for(let j=0;j<4;j++){
   let x=Math.cos(j*PI*.5)*.081,z=Math.sin(j*PI*.5)*.081
   b.rod([x,.014,z],[x,.237,z],.007,iron,5)
  }
 })
 def('distantBone',422,b=>{b.disc([0,0,.5],.146,.998,shell,7,null,.103);b.disc([0,0,.139],.161,.031,iron,7)})
 def('distantPlate',266,b=>{b.disc([0,0,.511],.181,.952,iron,7,null,.149);b.disc([0,0,.187],.198,.029,brass,7)})
 def('distantBoot',126,b=>b.block([0,.124,.134],[.312,.223,.521],shell,.035,iron))
 def('distantHead',108,b=>{
  b.orb([0,.017,0],[.259,.316,.296],grey,9)
  b.box([0,.041,.262],[.342,.067,.039],shell)
  for(let s of sides)b.box([s*.092,.042,.289],[.051,.023,.021],glow)
 })
 def('distantHelm',92,b=>{
  b.orb([0,0,0],[.292,.388,.352],iron,10);b.box([0,.001,.301],[.407,.199,.122],shell)
  for(let s of sides){
   b.rod([s*.209,.164,0],[s*.303,.551,-.188],.086,iron,5,.007)
   b.box([s*.125,.004,.364],[.126,.031,.028],glow,[0,0,s*.341])
  }
 })
 def('distantSword',66,b=>{b.rod([0,-.344,0],[0,1.813,0],.069,P.steel,5,.013);b.box([0,.267,0],[.52,.083,.061],brass)})
 def('distantChest',124,b=>{
  b.rod([0,-.806,0],[0,.21,0],.318,iron,8,.453)
  b.rod([0,-.422,0],[0,-.296,0],.408,shell,9)
  for(let s of sides)b.box([s*.247,.131,.314],[.462,.197,.193],iron,[0,s*.219,s*.22])
 })
 def('distantShoulder',174,b=>b.orb([0,.07,0],[.287,.273,.312],iron,8))
 def('distantWaist',77,b=>b.box([0,0,0],[.683,.367,.393],leather))
 for(let i=0;i<4;i++)def('tabard'+i,44,b=>{
  let silk=[wine,black,sea,leather][i]
  b.rod([0,-.859,0],[0,.241,0],.341,silk,9,.444)
  b.rod([0,-.634,0],[0,-.524,0],.389,leather,9)
  b.box([0,-.571,.375],[.173,.116,.066],brass)
  b.rod([0,.184,0],[0,.404,0],.321,silk,10,.21)
 })
}

