// Organic shell over the original actuator rig. Distances are in local skeletal units.
// Continuous transverse sections define the skull, mandible, tongue and torso. Fine detail
// comes from overlapping scutes, a separate keratin shader and a triplanar hide material.
import {T,V,Q,M,PI,TAU,X,Y,Z,P,place,vec,rot,quat,pose,aim,clamp,smooth,mix,ease,polar,tint,random} from './forge.js'
const sides=[-1,1]
const skin=tint(0x303a42,.731,.296,-2),shadow=tint(0x14181f,.336,.417,-2)
const hide=tint(0x242c32,.706,.378,-2),rim=tint(0x44484a,.802,.262,-2)
const barb=tint(0x303237,.711,.294,-3),blackHorn=tint(0x23252a,.636,.264,-3),tip=tint(0x55514c,.811,.278,-3)
const lip=tint(0x291e22,.631,.31,-5),gum=tint(0x291721,.698,.223,-5),beak=tint(0x393031,.81,.246,-3)
const ivory=tint(0xb8a084,.731,.211,-4),yellow=tint(0xa18a6c,.716,.239,-4)
const root=tint(0x534039,.437,.346,-4),cavity=tint(0x0b0709,.068,.813,-5),tar=tint(0x171217,.273,.371,-5)
const iris=tint(0xef8921,.82,.194,-7),pupil=tint(0x0b0806,.923,.144,-8),liquid=tint(0x686663,.864,.079,-6)
const bronze=tint(0x836043,.821,.279),ember=tint(0xd65918,.419,.27,.937),steel=tint(0x413b36,.846,.326)
const cable=tint(0x181516,.264,.436),oldGold=tint(0xa87447,.891,.256)
export const membrane=tint(0x2d272c,.68,.432,-9)
const c0=V(),c1=V()
const gauss=(v,w=1)=>Math.exp(-v*v/(w*w))
const sgpow=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p)
const chroma=(c,f)=>[c[0]*f,c[1]*f,c[2]*f,c[3],c[4],c[5]]
export function patch(b,m,n,at,col,wrap=true){
 let start=b.pos.length/3,step=m+1
 const points=[]
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++)points.push(at(i/m,j/n,i,j))
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
  const id=i+j*step,pi=points[id]
  let va=points[id+(i===m?wrap?1-m:0:1)],vb=points[id-(i===0?wrap?1-m:0:1)]
  let vc=points[id+(j===n?0:step)],vd=points[id-(j===0?0:step)]
  let N=c0.subVectors(va,vb).cross(c1.subVectors(vc,vd)).normalize()
  if(N.lengthSq()<.001)N.set(0,1,0)
  b.vertex(pi,N,typeof col==='function'?col(i/m,j/n,i,j):col)
  let k=id+start
  if(i<m&&j<n)b.idx.push(k,k+1,k+step,k+1,k+step+1,k+step)
 }
}
export function form(sections){
 // Shape-preserving Hermite derivatives prevent the muzzle from pinching around the eye sockets.
 const n=sections.length-1,d=sections[0].length
 const grad=sections.map((line,i)=>line.map((v,k)=>{
  let pre=sections[Math.max(0,i-1)],post=sections[Math.min(n,i+1)]
  let a=(v-pre[k])/Math.max(.0001,line[0]-pre[0]),b=(post[k]-v)/Math.max(.0001,post[0]-line[0])
  if(!i)return b
  if(i===n)return a
  if(a*b<=0)return 0
  return 2*a*b/(a+b)
 }))
 return z=>{
  let i=0;while(i<n-1&&z>sections[i+1][0])i++
  let a=sections[i],b=sections[i+1],dr=b[0]-a[0],u=clamp((z-a[0])/dr),v=1-u,t=u*u*(3-2*u)
  let out=[]
  for(let k=1;k<d;k++)out.push(mix(a[k],b[k],t)+dr*u*v*(v*grad[i][k]-u*grad[i+1][k]))
  return out
 }
}
export function ridge(b,points,widths,c,quality=1,rings=0,phase=0){
 const curve=new T.CatmullRomCurve3(points.map(vec),false,'catmullrom',.449)
 const steps=Math.round(Math.max(5,quality*10)),sides=Math.round(Math.min(24,Math.max(6,quality*8)))
 let frames=curve.computeFrenetFrames(steps,false)
 let ws=Array.isArray(widths)?widths:[widths,widths*.7,.001]
 let radius=t=>{let k=t*(ws.length-1),i=Math.min(ws.length-2,Math.floor(k));return mix(ws[i],ws[i+1],k-i)}
 const cc=Array.isArray(c[0])?c:null
 patch(b,sides,steps,(a,t,i,j)=>{
  let base=curve.getPointAt(t),u=a*TAU
  let band=rings?Math.pow(.51+.49*Math.cos(t*rings*TAU+.71*Math.sin(u*2.01+phase)+.611*Math.cos(t*22)),4):0
  let r=radius(t)*(1-.131*band*(1.-t)+.026*Math.cos(7*u+3*t)+.028*Math.sin(3*u+4*t+phase))
  return base.addScaledVector(frames.normals[j],r*Math.cos(u)).addScaledVector(frames.binormals[j],r*Math.sin(u))
 },(a,t)=>cc?cc[Math.min(cc.length-1,Math.floor(t*cc.length))]:c)
}
// A broken, overlapping plate whose perimeter sinks back into the skin.
function scute(b,o,normal,direction,L,W,H,col,seed=0,quality=0){
 let N=vec(normal).normalize(),D=vec(direction)
 D.addScaledVector(N,-D.dot(N)).normalize()
 let U=V().crossVectors(N,D).normalize(),center=vec(o)
 let m=quality?6:4,n=quality?6:4
 patch(b,m,n,(v,t)=>{
  let a=v*2-1,w=(.049+Math.pow(Math.max(.0001,Math.sin(t*PI)),.55))*(1.22-.58*t)
  let chisel=.969+.119*Math.sin(seed+5.61*v+12.72*t)+.079*Math.sin(7.91*t+seed*3.4)
  let h=(.96-.96*Math.pow(Math.abs(a),1.29))*Math.pow(t,.63)*1.62-.28-.31*Math.abs(a)*w
  if(t===0)h=-.41
  return center.clone().addScaledVector(D,(t-.442)*L).addScaledVector(U,W*(w*a*chisel+.16*Math.sin(seed+4.141*t)*t)).addScaledVector(N,H*(h+.17*Math.sin(a*4.51+seed+t*13.611)))
 },(a,t)=>chroma(col,.741+.241*t+.116*Math.cos(seed)),false)
}
function scar(b,path,r,hot=true){
 let curve=new T.CatmullRomCurve3(path.map(vec))
 b.tube(path,r*2.19,tar,17,7,r*1.14)
 for(let i=0;i<4;i++){
  let line=Array.from({length:12},(_,j)=>{
   let t=j/11,p=curve.getPoint(t),a=i*PI/2+t*9.163
   p.x+=Math.sign(p.x)*r*(1.363+.732*Math.cos(a));p.y+=r*.844*Math.sin(a)
   return p
  })
  b.tube(line,i===2?r*.199:r*.351,[bronze,steel,hot?ember:oldGold,cable][i],18,5,r*.059)
 }
 for(let k=1;k<7;k++){
  let p=curve.getPoint(k/7),d=curve.getTangent(k/7)
  p.x+=Math.sign(p.x)*r*1.373
  b.rod(p.clone().addScaledVector(d,-.009),p.clone().addScaledVector(d,.009),r*1.123,k%2?steel:oldGold,8)
 }
}
// z, half width, roof, lower lip. The nose is narrower than the temporal arch.
const upper=form([
 [-1.984,.019,.283,.249],[-1.761,.684,1.027,-.17],[-1.14,1.212,1.379,-.494],[-.529,1.447,1.527,-.534],
 [.017,1.476,1.529,-.468],[.419,1.323,1.312,-.386],[.819,1.121,1.137,-.317],[1.27,1.019,.971,-.286],
 [1.804,.948,.774,-.317],[2.539,.817,.581,-.392],[2.966,.771,.551,-.421],[3.364,.779,.573,-.499],
 [3.724,.73,.507,-.589],[4.042,.612,.367,-.637],[4.219,.418,.191,-.673],[4.339,.13,-.071,-.528],[4.365,.013,-.225,-.262]
])
const lower=form([
 [-1.383,.05,-.28,-.352],[-1.139,.813,.031,-.778],[-.821,1.218,-.044,-1.022],[-.305,1.374,-.213,-1.188],
 [.342,1.281,-.402,-1.187],[.829,1.027,-.453,-1.087],[1.371,.901,-.447,-.981],[2.283,.737,-.532,-.941],
 [2.91,.677,-.607,-1.005],[3.541,.658,-.718,-1.123],[3.909,.561,-.801,-1.134],[4.153,.337,-.854,-1.067],[4.221,.015,-.913,-.943]
])
function hidePoint(z,a,jaw=false,over=0){
 const [width,top,floor]=(jaw?lower:upper)(z)
 let side=Math.sign(a)||1,u=Math.abs(a),ca=Math.cos(u),sa=Math.sin(u)
 let edge=ca>0?.346+.654*Math.pow(ca,.87):.346*Math.pow(1-Math.pow(-ca,.747),1.337)
 if(jaw)edge=ca>0?.523+.477*Math.pow(ca,.74):.523-.523*Math.pow(-ca,.926)
 let y=mix(floor,top,edge)
 let x=width*Math.pow(Math.abs(sa),jaw?.789:.854)
 let s=Math.sin(6.51*z-3.86*u)*.0196+Math.sin(z*12.7-5.8*u+.21*side)*.0097+.0064*Math.sin(19.843*z+12.116*u)
 s+=.014*Math.cos(z*4.81+1.33)*Math.cos(8.7*u-.881*z)
 if(!jaw){
  let eye=gauss(z-.472,.501)*gauss(u-1.228,.329)
  let lid=gauss(u-.918+.21*(.47-z),.224)*gauss(z-.164,.915)
  let sinus=gauss(u-1.641,.204)*gauss(z-1.573,.793)
  let lip=gauss(u-2.116,.106)*gauss(z-2.36,2.52)
  let nasal=gauss(z-3.735,.249)*gauss(u-.954,.237)
  x+=-.197*eye+.137*lid-.049*sinus+.043*lip-.194*nasal
  y+=.103*lid+.102*gauss(u,.367)*gauss(z-1.323,1.51)-.137*nasal
  s+=.07*gauss(u-.36,.147)*gauss(z-1.956,1.617)
 }else s+=.041*gauss(u-1.836,.251)*gauss(z+.14,.782)
 return V(side*Math.max(0,x+(over+s)*sa),y+(over+s)*ca,z)
}
function snout(b,jaw){
 const start=jaw?-1.382:-1.984,end=jaw?4.219:4.364
 patch(b,jaw?54:92,jaw?64:112,(u,v)=>hidePoint(mix(start,end,v),TAU*(u-.5),jaw),
  (u,v)=>{
   let a=Math.abs(TAU*(u-.5)),z=mix(start,end,v)
   if(jaw&&a<.74||!jaw&&a>2.317)return tar
   let c=jaw?(a>1.82?hide:skin):(a>1.976?hide:skin)
   let shade=.941+.065*Math.sin(z*6.341-a*3.51)+.073*Math.cos(a*11.57-z*2.14)
   if(!jaw)shade-=.79*gauss(z-.452,.484)*gauss(a-1.243,.331)+.53*gauss(z-3.754,.301)*gauss(a-.957,.23)
   return chroma(c,clamp(shade,.157,1.141))
  })
}
// The last section of the jaw is foreshortened continuously. Apply the same
// deformation to all skin, osteoderms, tooth roots and wet detail. The Jacobian
// transforms the normals so the shorter snout keeps its specular break.
function compactMuzzle(b,lower=false){
 const k=lower?.315:.296
 for(let i=0;i<b.pos.length;i+=3){
  const z=b.pos[i+2]
  if(z<=.76)continue
  const t=clamp((z-.76)/.72),s=smooth(t)
  b.pos[i+2]-=k*(.72*t*t*t*(1-.5*t)+Math.max(0,z-1.48))
  const nz=b.nor[i+2]/(1-k*s),r=1/(Math.hypot(b.nor[i],b.nor[i+1],nz)||1)
  b.nor[i]*=r;b.nor[i+1]*=r;b.nor[i+2]=nz*r
 }
}
function tooth(b,p,size,r,sign,where,colour,seed){
 let z=p.z,x=p.x,y=p.y,side=Math.sign(x)
 let drift=where*(.463+.094*Math.sin(seed))*size
 let bend=side*size*(sign<0?.133:.072)
 ridge(b,[V(x-bend*.41,y-.223*sign*size,z),p,V(x+bend*.84,y+sign*.362*size,z+.023*size),V(x+bend*.62,y+sign*.787*size,z-drift*.434),V(x-bend*.394,y+sign*size,z-drift)],
  [r*.812,r,r*.921,r*.756,r*.55,r*.309,r*.147,.0016],[root,colour,colour,ivory,ivory],size>.39?1.86:1.074,2,seed)
}
const upperRow=[[.057,.203,.064],[.262,.253,.078],[.478,.211,.072],[.663,.279,.073],[.975,.487,.111],[1.274,.307,.083],[1.492,.241,.068],[1.708,.321,.083],[2.005,.602,.139],[2.342,.228,.068],[2.534,.342,.085],[2.778,.396,.095],[3.022,.296,.078],[3.357,.766,.161],[3.726,.356,.088],[3.951,.263,.071],[4.123,.338,.076]]
const lowerRow=[[.155,.218,.068],[.36,.179,.059],[.557,.22,.07],[.813,.331,.089],[1.142,.232,.069],[1.409,.35,.081],[1.621,.19,.068],[1.868,.274,.087],[2.188,.24,.079],[2.426,.422,.111],[2.723,.183,.059],[2.949,.247,.067],[3.174,.367,.09],[3.469,.254,.068],[3.744,.494,.122],[3.995,.289,.076]]
function mouth(b,jaw,r){
 for(let side of sides){
  let base=jaw?-.056:-.13,last=jaw?4.138:4.261,angle=jaw?.87:2.08
  let row=Array.from({length:35},(_,i)=>hidePoint(mix(base,last,i/34),side*angle,jaw,-.052))
  let roots=row.map((p,i)=>V(p.x*.934,p.y+(jaw?-.007:.009)+.014*Math.cos(i),p.z))
  b.tube(roots,.107,gum,45,7,.056)
  for(let j=0;j<3;j++){
   let edge=row.map((p,i)=>V(p.x+side*(.014-.024*j),p.y+(jaw?1:-1)*(.034+.017*j)+.018*Math.sin(i*1.763+j),p.z))
   b.tube(edge,.038-j*.008,j===0?beak:j===1?lip:tar,51,7,.021)
  }
  let j=0
  for(let [rootZ,len,width] of (jaw?lowerRow:upperRow)){
   let z=rootZ+.044*(r()-.5),a=side*(angle+(r()-.5)*.084),p=hidePoint(z,a,jaw,-.018)
   let big=len>.405,size=len*(.93+.156*r()),rad=width*(.97+.1*r())
   p.x=jaw?p.x*.967:p.x*1.013+side*(big?.057:.016);p.y+=jaw?.052:-.064
   if((j+side*2)%17===1){size*=.648;rad*=.84}
   tooth(b,p,size,rad,jaw?1:-1,.813,r()<.369?yellow:ivory,j*1.32+side*.357)
   if(!jaw&&j%2&&z<3.901)tooth(b,p.clone().add(V(-side*.177,.019,.098)),size*.422,rad*.561,-1,.937,root,j)
   j++
  }
 }
 for(let i=-3;i<=3;i++){
  let a=i/3,p=V(a*(jaw?.352:.448),jaw?-.851:-.584,(jaw?4.164:4.262)-a*a*.112)
  tooth(b,p,(Math.abs(i)===2?.342:.191)+r()*.076,Math.abs(i)===2?.079:.057,jaw?1:-1,.701,i%2?yellow:ivory,i*.521)
 }
}
function eye(b,s){
 // Local u follows the raised outer canthus. Narrow lids hide the larger sclera.
 const origin=V(s*1.253,.531,.511),U=V(.477*s,.216,-.852),N=V(.862*s,.109,.493),D=V(-.178*s,.966,.128)
 const frame=(u,v,h)=>origin.clone().addScaledVector(U,u).addScaledVector(D,v).addScaledVector(N,h)
 let irisPoint=(u,v,m=.0)=>{
  let w=Math.pow(Math.max(.001,1-u*u),.76)
  return frame(.229*u,w*(v*.092-.008+.007*u),m+.092*w*(1-v*v*.81))
 }
 const at=(u,v)=>irisPoint(2*u-1,2*v-1,0)
 patch(b,32,14,at,(u,v)=>{
  let l=Math.abs(.5-u)*2,h=Math.abs(.5-v)*2
  const p=l>.89||h>.877?tint(0x542a0d,.82,.238,-7):iris
  return [u,v,clamp(1.16-.58*l*l-.441*h*h+.124*Math.sin(u*363+v*19),.14,1.21),.82,.194,-7]
 },false)
 patch(b,6,16,(a,t)=>irisPoint((a*2-1)*Math.pow(Math.sin(PI*t),.748)*.078-.054,(2*t-1)*.968,.006),pupil,false)
 b.orb(irisPoint(-.247,.354,.009),[.012,.013,.013],tint(0xfaf2d6,.69,.08,4.132),8)
 b.orb(irisPoint(-.146,.499,.007),.0058,tint(0xdfcfbe,.731,.08,3.073),7)
 for(let upper of [1,-1]){
  let lid=Array.from({length:21},(_,j)=>{
   let a=j/10-1
   return irisPoint(a,upper,upper>0?.024:.008)
  })
  b.tube(lid,upper===1?.034:.024,tar,22,6,.018)
  for(let i=0;i<5;i++){
   let line=Array.from({length:15},(_,j)=>{
    let a=j/7-1,w=Math.pow(Math.max(.001,1-a*a),.77)
    return frame(a*(.301+i*.051),upper*w*(.127+.034*i+.009*Math.sin(a*7+i))-.015, .021-.006*i-.007*Math.cos(4*j+i))
   })
   b.tube(line,i===0?.034:.017,upper===1?shadow:i%2?hide:shadow,19,6,.009)
  }
 }
 // The brow and cheek flow into two swept ridges behind the eye.
 ridge(b,[frame(-.746,-.064,-.096),frame(-.492,.082,.038),frame(-.266,.193,.146),frame(.146,.267,.123),frame(.616,.341,.109),frame(1.261,.323,.119)],
 [.074,.136,.167,.174,.209,.017],hide,2.127,9)
 ridge(b,[frame(-.887,-.162,-.188),frame(-.398,-.214,-.036),frame(.073,-.282,-.023),frame(.624,-.266,.084),frame(1.33,-.184,.297)],
 [.063,.087,.134,.166,.003],skin,1.657,8)
 for(let j=0;j<12;j++){
  const u=(j-4)*.123,w=.183+.067*Math.sin(j*3.47)
  let p=frame(u,.208+.162*u,.2+.053*Math.sin(j*.236))
  scute(b,p,N.clone().addScaledVector(D,.663),U,.41+w,.122,.073,skin,j*.771+s,1)
  if(j>2)scute(b,frame(u,-.261,.112),N,U,.434,.117,.086,hide,j*.413+s)
 }
}
function nostril(b,s){
 let at=V(s*.594,.302,3.757)
 let U=V(s*.389,.132,-.909),N=V(.833*s,.447,.331).normalize(),D=V(-.431*s,.868,-.126).normalize()
 function pit(a,t){
  let z=Math.cos(a),y=Math.sin(a)
  return at.clone().addScaledVector(U,(.261+.031*y)*z*t).addScaledVector(D,(.104+.039*z)*y*t)
 }
 patch(b,28,5,(u,v)=>pit(u*TAU,v+.001).addScaledVector(N,-.09*(1-v*v)+.018),cavity)
 for(let i=0;i<4;i++){
  let line=Array.from({length:28},(_,j)=>pit(j*TAU/28,1+i*.141).addScaledVector(N,(.019+.013*Math.cos(j*.226))*(1-i*.4)))
  let size=[.036,.044,.031,.023][i]
  b.tube(line,size,[tar,hide,skin,hide][i],31,6,size,true)
 }
 ridge(b,[pit(.661,.91),pit(1.33,1.6),pit(2.31,1.632),pit(3.21,1.09)],[.018,.075,.051,.003],hide,1.62)
}
function faceHorns(b,s,r){
 const v=(x,y,z)=>V(x*s,y,z)
 let length=s===1?1:.916
 const main=[v(.863,1.038,.451),v(1.237,1.266,-.174),v(1.621,1.364,-.926),v(1.862,1.538,-1.873),v(2.078,1.926,-2.681),v(2.144,2.346,-3.563*length),v(1.941,2.723,-4.287*length)]
 ridge(b,main,[.313,.433,.413,.382,.301,.214,.143,.078,.002],[hide,barb,blackHorn,barb,barb,barb,tip],5.944,32,s*.716)
 let curve=new T.CatmullRomCurve3(main),frames=curve.computeFrenetFrames(36)
 for(let i=0;i<10;i++){
  let angle=i*TAU/10+.182*r()
  const path=[]
  for(let j=3;j<=35;j++){
   let u=j/36,a=angle+u*.738+.037*Math.sin(16*u+i)
   let radius=.391*(1-.919*u*u)*(.963+.108*Math.sin(3*u+.697))
   let p=curve.getPointAt(u).addScaledVector(frames.normals[j],Math.cos(a)*radius).addScaledVector(frames.binormals[j],Math.sin(a)*radius)
   path.push(p)
  }
  b.tube(path,.023,i%2?barb:hide,38,5,.004)
 }
 ridge(b,[v(.804,1.108,.016),v(1.204,1.694,-.599),v(1.289,2.041,-1.131),v(1.227,2.278,-1.649)],[.256,.239,.181,.113,.002],barb,2.788,12)
 for(let i=0;i<5;i++){
  let y=.546-i*.331,z=-.429+.137*i,x=1.347-.096*Math.abs(i-2)
  let d=[1.761,2.274,1.437,1.157,.914][i]*(.923+.156*r())
  let spread=[.213,-.131,-.456,-.726,-.762][i]
  ridge(b,[v(x-.24,y+.036,z+.694),v(x+.064,y,z),v(x+.351,y+spread*.298+.156,z-.391*d),v(x+.533,y+spread*.628+.178,z-.74*d),v(x+.666,y+spread,z-d)],
    [.151,.277,.287,.253,.139,.044,.002],[hide,skin,blackHorn,barb],2.026,9,i*.981)
  for(let j=0;j<5;j++){
   let p=v(x+.231-.123*j,y-.101+.07*r(),z-.163+.246*j)
   scute(b,p,v(1,.129,0),v(.27,spread*.46,-1),.697,.147,.162,hide,r()*7)
  }
 }
}
export function skull(b){
 skullLong(b);compactMuzzle(b)
}
function skullLong(b){
 const r=random(67281)
 snout(b,false);mouth(b,false,r)
 b.orb([0,-.165,.999],[.841,.186,1.909],cavity,26)
 b.orb([0,-.235,-.044],[1.16,.539,.647],tar,24)
 for(let s of sides){
  eye(b,s);nostril(b,s);faceHorns(b,s,r)
  for(let j=0;j<14;j++){
   let z=3.831-j*.343+.051*r(),a=s*(.307+.094*r()),p=hidePoint(z,a,false,.027)
   let base=ease(4.022,-.31,z)
   let direction=V(s*(.139+.101*r()),.236+base*.32,-1)
   let mid=p.clone().addScaledVector(direction,.19+.174*base)
   let end=p.clone().addScaledVector(direction,.369+.236*base+.18*r());end.y+=.263*base*r()
   if(j>2&&j%3)ridge(b,[p.clone().add(V(0,-.109,.164)),p,mid,end],[.078,.069+.089*base,.052,.002],barb,1.4,6)
   scute(b,p,V(s*.36,1,.231),direction,.42+.483*base,.15+.067*r(),.136,skin,r()*6,1)
  }
  for(let j=0;j<26;j++)for(let row=0;row<5;row++){
   let z=-1.071+j*.198+.133*r(),a=.422+.287*row+.042*r()
   if((z<1.064&&a>.731)||(z>3.32&&a>.729&&a<1.31))continue
   let p=hidePoint(z,s*a,false,.014)
   let n=V(s*Math.sin(a),Math.cos(a),.156)
   let dir=V(s*.339,.11-.113*row,-1)
   scute(b,p,n,dir,.236+.272*r(),.051+.104*r(),.025+.05*r(),r()>.434?skin:hide,r()*TAU)
  }
  for(let j=0;j<21;j++){
   let z=-.212+j*.199+r()*.139
   let a=1.737+.14*r(),p=hidePoint(z,a*s,false,.034)
   scute(b,p,V(s,-.17,.102),V(s*.131,.15,-1),.163+r()*.161,.052+r()*.092,.034+r()*.052,skin,r()*12)
  }
  let line=[2.474,2.164,1.869,1.52,1.25].map((z,j)=>hidePoint(z,s*(1.404-.086*j),false,.017))
  scar(b,line,.023,s<0)
  for(let j=0;j<5;j++){
   let p=hidePoint(1.78+j*.091,s*(1.153+.174*r()),false,.037)
   b.tube([p.clone().add(V(.017*s,.152,-.036)),p,p.clone().add(V(.043*s,-.073,-.221))],.0097,beak,7,5,.004)
  }
 }
 for(let i=0;i<13;i++){
  let p=hidePoint(3.197-i*.325,0,false,.037),h=.027*i+.112*r()
  ridge(b,[p.clone().add(V(0,-.113,.105)),p,p.clone().add(V(0,h*.53,-.154)),p.clone().add(V(0,h,-.153-h*.734))],[.109,.122,.071,.002],hide,1.44,4)
 }
}


export function mandible(b){
 mandibleLong(b);compactMuzzle(b,true)
}
function mandibleLong(b){
 const r=random(33544)
 snout(b,true);mouth(b,true,r)
 b.orb([0,-.413,.391],[.798,.178,1.296],gum,27)
 b.orb([0,-.517,2.104],[.47,.112,1.472],gum,23,[.097,0,0])
 b.tube([[0,-.268,.913],[0,-.333,1.724],[0,-.462,2.958],[0,-.614,3.257]],.024,lip,16,6,.007)
 for(let s of sides){
  for(let i=0;i<31;i++){
   let z=mix(-.781,3.963,i/30)+.061*r(),a=s*(1.71+.51*r())
   let p=hidePoint(z,a,true,.006)
   let big=i<12
   scute(b,p,V(s,-.387,.06),V(.132*s,-.461,-1),.163+.227*r()+(big?.259:0),.071+.073*r(),.046+.082*r(),hide,i+s,1)
   if(i%3===1&&i<21){
    ridge(b,[p.clone().add(V(-s*.103,.146,.067)),p,p.clone().add(V(.078*s,-.044,-.124)),p.clone().add(V(s*.109,-.221-.136*r(),big?-.44:-.207))],[.068,.094,.058,.001],blackHorn,1.21,4)
   }
  }
  let f=[-.519,-.143,.223,.48,1.062].map((z,j)=>hidePoint(z,s*(1.354+.214*Math.cos(j*.861)),true,.011))
  scar(b,f,.031,true)
  for(let i=0;i<12;i++){
   const p=hidePoint(.434+3.379*r(),s*(1.914+.226*r()),true,.008)
   const end=p.clone().add(V(-.024*s,-.063-.184*r(),.054))
   b.tube([p,p.clone().lerp(end,.68),end],.008,liquid,7,5,.0021)
   b.orb(end,[.011,.028,.011],liquid,7)
  }
 }
}
// The sleeves overlap along the neck and tail. Wide scutes cover a buried copper harness.
export function collar(b){
 const r=random(8149)
 function at(a,t,o=0){
  const z=1.99*t-.981
  let rad=.504+.49*Math.pow(Math.sin(PI*t),.531)+.024*Math.sin(7*a+4*t)+.079*Math.sin(5.41*t)-.213*(t-.5)
  return V(Math.sin(a)*(.926*rad+o),Math.cos(a)*(1.088*rad+o),z)
 }
 patch(b,18,8,(u,t)=>at(u*TAU,t),hide)
 for(let i=0;i<11;i++){
  const a=(i-5)*.49
  let p=at(a,.414,.018)
  let n=V(Math.sin(a),Math.cos(a),0),d=V(Math.sin(a)*.346,Math.cos(a)*.133-.17,-1)
  scute(b,p,n,d,1.261+.126*r(),.383,.256+.084*r(),i%3===1?skin:hide,i*3.71)
  scute(b,at(a+.227,.73,.011),n,d,.927,.23,.157,skin,i*2.52)
  if(i===2||i===8){
   let s=i===2?-1:1
   let line=[at(a,.296,.057),at(a-.016*s,.47,.063),at(a-.141*s,.58,.067),at(a-.171*s,.749,.062)]
   b.tube(line,.024,bronze,6,5,.011)
   b.tube(line.map(p=>p.clone().add(V(.019*s,.017,0))),.013,ember,6,4,.008)
  }
 }
 ridge(b,[[0,.883,.383],[.117,1.066,.12],[.098,1.422,-.279],[-.046,1.71,-.581],[.083,1.944,-.727]],[.311,.274,.151,.117,.009],barb,1.273,6)
 for(let s of sides){
  ridge(b,[[s*.357,.669,.387],[s*.559,.876,.126],[s*.719,1.124,-.487],[s*.861,1.226,-.794]],[.204,.18,.093,.003],hide,.95,4)
  scute(b,at(s*2.721,.46,.033),V(s*.31,-1,0),V(.114*s,-.19,-1),1.767,.538,.156,barb,s*3)
 }
}
export function chest(b){
 const profile=form([[-4.628,.049,.12,-.073],[-3.879,.99,.851,-.924],[-2.881,1.369,1.159,-1.073],[-1.714,1.62,1.213,-1.317],[-.38,1.931,1.677,-2.061],[.714,1.912,1.685,-2.073],[1.676,1.417,1.651,-1.686],[2.12,1.16,1.436,-.893],[2.764,.074,.693,.541]])
 let at=(a,z,o=0)=>{
  let [w,y,u]=profile(z)
  let k=Math.sin(a)
  return V((w+o)*k,mix(u,y,.5+.5*Math.cos(a))+Math.cos(a)*o,z)
 }
 patch(b,36,35,(u,t)=>at(u*TAU,mix(-4.628,2.764,t),.021*Math.sin(u*62+t*39)),skin)
 const r=random(49216)
 for(let s of sides){
  for(let j=0;j<12;j++)for(let row=0;row<5;row++){
   let a=(.216+.531*row+.096*r())*s,z=-3.342+.456*j+.196*r()
   let p=at(a,z,.046)
   scute(b,p,V(Math.sin(a),Math.cos(a),.007),V(.412*s,-.17,-1),1.07+.536*r(),.239+.38*r(),.129+.178*r(),row%2?hide:skin,j*row+r())
  }
  for(let j=0;j<5;j++){
   let points=Array.from({length:6},(_,i)=>at(s*(1.397+i*.231),1.839-.521*j-.117*i,.039))
   b.tube(points,.093,j%2?hide:bronze,11,7,.041)
   b.tube(points.map(a=>a.clone().add(V(s*.113,0,0))),j%2?.023:.069,j%2?ember:barb,12,6,.013)
  }
  for(let j=0;j<4;j++){
   const p=at(s*.818,-.811-.761*j,.003)
   ridge(b,[p,p.clone().add(V(s*.18,.354,-.542)),p.clone().add(V(s*.311,.713,-1.022)),p.clone().add(V(s*.562,.832,-1.383))],[.411,.321,.137,.003],blackHorn,1.716,9)
  }
 }
 // The saddle is cradled between the shoulder blades.
 b.loft([[-1.837,1.616,.213,.231],[-1.468,1.579,.483,.31],[-.891,1.563,.453,.183],[-.282,1.78,.42,.277],[-.161,1.911,.193,.158]],cable,12)
 for(let s of sides)for(let j of [0,1]){
  b.tube([[s*.117,1.862,-1.447+j*.637],[s*.586,1.648,-1.45+j*.617],[s*1.516,.977,-1.619+j*.556],[s*1.911,-.037,-1.596+j*.521]],.057,bronze,12,6)
 }
}
export function talon(b){
 b.orb([0,-.117,.21],[.477,.279,.576],hide,14)
 for(let i=0;i<4;i++){
  let a=(i-1.5)*.384
  const p=V(Math.sin(a)*.397,-.086,.496)
  const k=V(Math.sin(a)*.746,-.277,1.033-.164*Math.abs(a))
  ridge(b,[p,p.clone().lerp(k,.663).add(V(0,.134,0)),k],[.167,.191,.135,.093],hide,1.146,4)
  ridge(b,[k.clone().add(V(0,.15,-.219)),k,k.clone().add(V(Math.sin(a)*.12,-.217,.154)),k.clone().add(V(Math.sin(a)*.18,-.483,.089))],[.124,.137,.081,.003],barb,1.128,4)
 }
 ridge(b,[[0,0,.135],[0,-.173,-.557],[0,-.334,-.692],[0,-.642,-.644]],[.209,.151,.083,.002],blackHorn,1.18,7)
}
export function spindle(b){
 patch(b,10,7,(u,t)=>{
  let a=TAU*u,r=(.161+.057*Math.cos(t*PI)+.028*Math.cos(t*PI*3))*(1+.047*Math.sin(5*a+3.76*t))
  return V(r*Math.cos(a),r*Math.sin(a),t)
 },hide)
 b.orb([0,0,.016],[.269,.263,.094],skin,12)
 for(let s of sides){
  b.tube([[s*.144,.145,.096],[s*.152,.11,.44],[s*.106,.054,.849],[s*.079,.073,1.038]],.024,s<0?bronze:barb,6,5,.019)
 }
}
export function finger(b){
 ridge(b,[[0,0,0],[.008,.046,.314],[-.106,.151,.738],[-.163,.098,1.493],[-.091,-.151,2.06]],[.223,.235,.146,.089,.001],blackHorn,1.767,8)
}
export function carpal(b){
 b.orb([0,0,0],[.406,.373,.394],hide,14)
 for(let s of sides){
  ridge(b,[[s*.051,.148,0],[s*.233,.319,-.133],[s*.266,.471,-.351],[s*.267,.541,-.632]],[.156,.128,.071,.003],blackHorn,1.156,5)
  b.tube([[s*.241,-.213,.087],[s*.31,.016,.276],[s*.19,.211,.276]],.031,bronze,5,5)
 }
}


// A second, older lineage. Splintered ivory grows out of the cheekbones. A ragged mantle
// of spines and dark wattle hangs over the mouth instead of a metal headpiece.
export function carrion(b){
 carrionTeeth(b);compactMuzzle(b)
}
function carrionTeeth(b){
 const r=random(817)
 for(let s of sides){
  const pt=(x,y,z)=>V(s*x,y,z)
  let ivory=tint(0x736356,.671,.337,-4)
  ridge(b,[pt(.932,-.068,1.016),pt(1.103,-.376,1.316),pt(1.12,-.637,1.638),pt(1.021,-.814,2.067),pt(.891,-1.207,2.422),pt(.683,-1.372,2.541)],[.124,.203,.194,.146,.114,.057,.003],[hide,barb,root,ivory,ivory,tip],3.146,18)
  ridge(b,[pt(1.157,-.13,.379),pt(1.42,-.395,.751),pt(1.517,-.943,.974),pt(1.341,-1.404,.984),pt(1.066,-1.816,.763)],[.171,.249,.197,.126,.071,.003],[hide,blackHorn,ivory,ivory],2.639,14)
  ridge(b,[pt(.757,.776,.543),pt(1.044,1.33,-.141),pt(1.274,2.114,-.817),pt(1.39,3.027,-1.899),pt(1.193,3.541,-2.974),pt(.817,3.69,-3.381)],[.237,.364,.326,.243,.155,.069,.004],[hide,blackHorn,barb,blackHorn,barb,tip],4.112,28)
  for(let j=0;j<7;j++){
   let p=pt(.967-.11*j,1.06+.071*j,-.273-.071*j),rad=.181+.162*r()
   let line=[p,p.clone().add(pt(.223,.456,-.316)),p.clone().add(pt(.24+.311*r(),.813,-.711)),p.clone().add(pt(.109+.42*r(),1.017+1.012*r(),-1.153-.886*r()))]
   ridge(b,line,[rad,.21,.128,.004],j%2?hide:blackHorn,1.947,8,j)
  }
  for(let j=0;j<12;j++){
   let p=pt(1.2+.411*r(),.137+.217*r(),.34-.172*j),h=1.679+1.46*r()
   let end=p.clone().add(pt(-.36+.688*r(),-h,-.379-1.221*r()))
   let d=p.clone().lerp(end,.612).add(pt(.347,.174,.31))
   ridge(b,[p,p.clone().add(pt(.396,-.31,-.137)),d,end],[.118,.113,.063,.029,.006],j%3?blackHorn:bronze,1.317,4,j)
   b.tube([p.clone().add(pt(.026,0,0)),d.clone().add(pt(.053,.06,-.041)),end],.026,j%3?cable:steel,12,5,.008)
  }
  for(let j=0;j<5;j++){
   let z=.793-.163*j
   let line=[pt(.619,1.237,z),pt(.756,1.258,z-.177),pt(1.067,1.171,z-.436),pt(1.364,.871,z-.763)]
   b.tube(line,.022,steel,11,5,.011)
  }
 }
 ridge(b,[[0,.437,2.643],[0,.858,2.617],[.029,1.114,2.303],[.081,1.327,2.197],[.121,1.817,1.974]],[.218,.239,.237,.119,.021],blackHorn,3.21,17)
}
// A torn scale bed. Two irregular lips make a physical cavity over the furnace tendons.
export function wound(b){
 const r=random(14662)
 const fire=tint(0xe83e0d,.36,.25,3.324),ash=tint(0x481511,.47,.282,-5)
 b.orb([0,0,.026],[.761,.715,.348],hide,16)
 b.orb([0,0,.197],[.359,.629,.247],fire,18,[0,0,-.078])
 for(let s of sides)for(let j=0;j<7;j++){
  const y=-.665+j*.203+.091*r()
  const w=Math.sqrt(1-y*y)
  const p=V(s*(.636+.127*r())*w,y,-.02)
  const end=V(s*(.019+.178*r())*w,y+.164*r()-.251,.487)
  const a=p.clone().lerp(end,.44).add(V(s*.22,.09,.196))
  const f=p.clone().lerp(end,.77).add(V(s*.04,.053,.119))
  ridge(b,[p,a,f,end],[.087,.186,.149,.108,.003],[hide,barb,j%2?blackHorn:ash],1.551,6,j)
  let k=p.clone().add(V(s*.124,-.086,.1))
  scute(b,k,V(.327*s,0,1),V(s*1.41,.016,-.11),.966,.264,.198,hide,j+s,1)
  b.tube([a.clone().add(V(-s*.089,-.146,-.036)),f.clone().add(V(-s*.024,-.081,-.042)),end],.019,bronze,9,6,.007)
 }
 for(let i=0;i<7;i++){
  let h=(i-3)*.061
  b.tube([[h*.457,-.514,.31],[h+.032,-.174,.46],[h-.016,.111,.497],[h-.058,.351,.444],[h*.52,.599,.274]],
    .026,i%3===0?P.hot:i%2?ash:fire,14,5,.013)
 }
}
export function mantle(b){
 const r=random(43)
 patch(b,6,9,(u,t)=>{
  let w=.584+.081*Math.sin(t*7)-.38*t*t*t
  return V((u*2-1)*w,1.17-2.354*t-.134*Math.cos(4*u)*t,.191*Math.sin(u*PI)*Math.sin(t*PI)+.086*t*t)
 },membrane,false)
 for(let s of sides){
  ridge(b,[[s*.069,1.,0],[s*.337,.792,.109],[s*.361,-.166,.149],[s*.246,-.826,.204],[s*.031,-1.153,.179]],[.088,.152,.106,.066,.002],hide,1.03,4)
  for(let i=0;i<4;i++){
   let p=V(s*(.176+.036*i),.838-.476*i,.144)
   scute(b,p,V(s*.36,.086,1),V(s*.243,-1,.033),1.121,.263,.102,blackHorn,i*6.79+.1*s)
  }
 }
 b.tube([[.213,.94,.181],[.077,.367,.198],[.127,-.117,.169],[-.046,-1.206,.116]],.041,bronze,6,4,.013)
}

