// Monumental death masks cast over a stolen human face.
// A continuous profile holds the lids, lips, cheekbone and nasal relief. All ornament is geometry.
import {T,V,Q,PI,TAU,P,rot,vec,quat,place,aim,clamp,smooth,mix,ease,tint,random,polar} from './forge.js'
import {form,patch,ridge} from './anatomy.js'
const sides=[-1,1]
const bone=tint(0xb4a58c,.216,.584,-.71),chalk=tint(0xd0c2aa,.296,.517,-.71)
const oxide=tint(0x34282b,.327,.61,-.71),umber=tint(0x604736,.298,.681,-.71)
const kohl=tint(0x0d1117,.388,.378,-1),shale=tint(0x262b30,.47,.681,-1)
const brass=tint(0xba8649,.767,.339,-1),leaf=tint(0xe4c289,.872,.271,-1)
const black=tint(0x1d2123,.649,.427,-1),spot=tint(0xac2411,.63,.417,2.4),gold=tint(0xfd803c,.33,.239,4.6)
const rag=tint(0x512120,.313,.736,-1),wire=tint(0x35373b,.784,.246,-1)
const g=(x,w)=>Math.exp(-x*x/(w*w))
const stain=(c,k)=>[c[0]*k,c[1]*k,c[2]*k,c[3],c[4],c[5]]
// y, half width, z to lip plane, z to occiput, width of nose, height of nose.
const head=form([
 [-1.483,.01,.534,.53,.15,0],[-1.431,.28,.81,.24,.14,0],[-1.297,.483,.945,-.09,.14,0],
 [-1.146,.626,.981,-.366,.14,0],[-.919,.791,.941,-.709,.14,0],[-.719,.832,.996,-.881,.126,.016],
 [-.594,.869,.976,-.953,.119,.044],[-.423,.902,.956,-1.004,.112,.099],[-.344,.929,.942,-1.052,.101,.26],
 [-.243,.958,.949,-1.081,.131,.391],[-.139,.996,.966,-1.119,.137,.359],[.071,1.04,.941,-1.141,.129,.242],
 [.211,1.048,.932,-1.157,.13,.191],[.391,1.064,1.021,-1.159,.163,.104],[.673,1.087,1.027,-1.13,.207,.037],
 [.98,1.026,.941,-.997,.18,.01],[1.227,.891,.784,-.803,.18,0],[1.437,.592,.519,-.57,.14,0],[1.58,.018,-.012,-.02,.16,0]
])
export function visage(a,y,o=0){
 const [w,front,back,nw,nh]=head(y)
 const sa=Math.sin(a),ca=Math.cos(a),q=ca<0?-1:1
 let x=w*sa,z=.5*(front+back)+q*.5*(front-back)*Math.pow(Math.abs(ca),.813)
 if(ca>0){
  const u=Math.abs(x)
  let eye=g(u-.448,.267)*g(y-.092-(u-.36)*.124,.183)
  let cheek=g(u-.623,.296)*g(y+.168-(u-.48)*.3,.214)
  let hollow=g(u-.66,.206)*g(y+.597-(u-.41)*.32,.293)
  let bridge=nh*g(x,nw)
  let nostril=g(u-.156,.074)*g(y+.299,.084)
  let upper=g(y+.635+.028*g(x,.046)-.013*g(u-.094,.059)+.019*g(u-.328,.071),.054)
  let lower=g(y+.762+.018*g(x,.18)-.071*g(u-.322,.147),.071)
  const lips=(upper*.101+lower*.114)*g(x,.271)
  z+=bridge+.147*nostril+lips
  z+=.032*g(u-.067,.039)*g(y+.488,.157)+.051*g(x,.324)*g(y+.598,.233)
  z+=.107*cheek-.141*eye-.107*hollow+.084*g(u-.382,.291)*g(y-.368-(u-.17)*.138,.108)
  z+=.083*g(u,.326)*g(y+1.141,.167)-.046*g(u,.258)*g(y+.928,.068)
  z-=.032*g(u-.181+.59*(.322+y),.047)*g(y+.484,.186)
  z+=.023*g(x,.129)*g(y-1,.371)
 }
 return V(x+sa*o,y,z+ca*o)
}
export function skin(x,y,o=0){return visage(Math.asin(clamp(x/head(y)[0],-.999,.999)),y,o)}
function mask(b){
 const r=random(2467)
 patch(b,132,142,(u,v)=>visage(TAU*(u-.5),mix(-1.483,1.58,v)),(u,v)=>{
  let a=TAU*(u-.5),x=Math.abs(Math.sin(a)),y=mix(-1.483,1.58,v)
  let shade=1.029-.45*g(y-.1,.223)*g(x-.417,.289)-.31*g(y+.683,.053)*g(x,.386)
  shade-=.239*g(y+.397,.07)*g(x,.184)+.29*g(x-.642,.143)*g(y+.571,.293)
  shade*=1-.243*smooth(Math.abs(a)-.628)
  shade*=.956+.027*Math.cos(a*35-y*5)+.028*Math.cos(23*a+7*y)+r()*.026
  return stain(bone,shade)
 })
 // Swallowed voice. The straight thread is stitched through radiating metal staples.
 let seam=Array.from({length:36},(_,j)=>{
  let x=(j/35-.5)*.787
  return skin(x,-.698+.019*g(x,.056)+.012*g(Math.abs(x)-.27,.089),.009)
 })
 b.tube(seam,.021,oxide,31,6,.007)
 for(let i=-5;i<=5;i++){
  const x=i*.061
  let line=[skin(x-.016,-.586-.024*r(),-.012),skin(x+.006,-.648,.019),skin(x+.013,-.696,.057),skin(x+.012,-.761,.029),skin(x+.02,-.829-.027*r(),-.01)]
  b.tube(line,.012,i%3===0?wire:brass,9,6,.008)
  b.orb(line[0].add(V(0,0,.012)),.018,oxide,6)
 }
 for(let s of sides){
  b.orb(skin(.114*s,-.351,.002),[.069,.023,.024],kohl,12,[.4,0,.23*s])
  const at=(d,h=0,o=0)=>{
   let w=Math.max(.001,1-d*d),x=.423+.283*d
   return skin(s*x,.138-.067*w+.049*d+h*w,o)
  }
  for(const [h,c] of [[0,kohl],[.139,oxide],[.17,umber],[-.094,umber]]){
   let line=Array.from({length:22},(_,j)=>at(2*j/21-1,h,.021))
   b.tube(line,h===0?.023:.008,c,18,6,.008)
  }
  patch(b,34,8,(u,v)=>at(u*2-1,.129*v,(.013+.069*Math.sin(v*PI*.917))*Math.sin(PI*u)),stain(bone,.891),false)
  for(let i=0;i<6;i++){
   let x=s*(.306+r()*.292),a=.01+r()*.12,bottom=-.211-.94*r()
   let line=Array.from({length:19},(_,j)=>{
    let f=j/18,y=mix(a,bottom,f)
    return skin(x+.008*Math.cos(j*.713+i)+.015*f*s,y,.005)
   })
   b.tube(line,i===2?.016:.007,i%2?umber:i===2?leaf:oxide,22,5,.002)
   if(i===2)b.orb(line[18],[.012,.036,.012],brass,7)
  }
  // Fine gold repairs in the chipped face.
  for(let k=0;k<8;k++){
   let u=.244+.56*r(),y=-1.291+2.32*r()
   const crack=[]
   for(let j=0;j<13;j++){
    y=clamp(y+.051*r(),-1.42,1.43);u=clamp(u+(r()-.47)*.143,.016,.971)
    crack.push(visage(u*s,y,.003))
   }
   b.tube(crack,.008,k%3===0?leaf:oxide,14,4,.001)
   b.tube(crack.map(p=>p.clone().add(V(.011,-.01,-.001))),.002,brass,15,4,.001)
  }
 }
}
// A blindfold of bent iron ribbons, pierced by vertical votive nails.
function veil(b){
 const r=random(15347)
 const band=(a,t,j)=>{
  let y=.122+.054*Math.sin(a*2.7+.3)+.165*Math.sin(a*1.17+.487*j)+.031*Math.cos(4*a+j)+t
  return visage(a,y,.017+j*.013+.008*Math.cos(36*y+5*a)+.013*Math.sin(13*a+2*j))
 }
 for(let k=0;k<5;k++){
  const w=k===1?.146:.077
  patch(b,85,6,(u,v)=>band((u-.5)*4.41,(v-.5)*w*2,k),k===2?rag:k===3?shale:kohl,false)
  for(let s of sides){
   const path=Array.from({length:51},(_,j)=>band((j/50-.5)*4.41,s*w,k))
   b.tube(path,.011,k===4?brass:black,59,5,.006)
  }
 }
 for(let s of sides){
  for(let i=0;i<12;i++){
   let a=s*(.351+i*.097)
   let p=band(a,0,4)
   let f=V(s*(.087+.176*r()),.034+.121*r(),.09+.191*r())
   b.rod(p.clone().addScaledVector(f,-.17),p.clone().add(f),.019,i%3?wire:brass,6,.003)
   b.orb(p,.024,brass,7)
  }
 }
 let crest=[]
 for(let j=0;j<=32;j++)crest.push(visage(0,1.522-j*.043,.073))
 b.tube(crest,.023,leaf,37,8,.01)
 b.plate([[0,-.116],[.043,.193],[0,.66],[-.043,.193]],1.232,.057,brass,.019,leaf)
 b.disc([0,.181,1.287],.044,.022,spot,4)
}
// An arched mantle of articulated lamellae. Long folds end in dangling wire.
function cowl(b){
 const r=random(5892)
 const hem=(a,t,h=0)=>{
  let ca=Math.cos(a),sa=Math.sin(a)
  let fringe=.039*Math.cos(a*19+2*t)+.028*Math.cos(a*41-3*t)+.021*Math.cos(a*13+t)
  let w=mix(1.047,1.466,t)+fringe+.19*ease(.62,1,t)+h
  let u=(1-t)*Math.abs(Math.sin(a*.5))
  let y=1.243+u*.653-5.973*t+.129*Math.cos(a*5)*t
  return V(sa*w,y,ca*(w+.207)+.141-.837*t)
 }
 patch(b,116,17,(u,t)=>hem(.871+u*(TAU-1.742),t),u=>stain(shale,.711+.211*Math.sin(22*u)),false)
 for(let s of sides){
  for(let j=0;j<15;j++){
   let a=s*(.854+j*.129),r0=r()*.064+.033
   let line=Array.from({length:14},(_,i)=>hem(a+.106*Math.sin(i*.361+a),i/13,.043))
   b.tube(line,r0,j%6===0?brass:kohl,14,6,.041)
   if(j===0||j===6){
    for(let i=0;i<19;i++)b.orb(hem(a+.101*Math.sin(i*.24+a),i/19,.118),[.048,.098,.061],brass,6)
   }
  }
  for(let i=0;i<14;i++){
   const a=s*(.682+r()*.54),start=visage(a,.467+.501*r(),.159),end=V(s*(.416+r()*.914),-2.27-r()*1.696,.846-r()*.29)
   let m=V(s*(.691+.461*r()),-.131,.726)
   b.tube([start,m,m.clone().lerp(end,.51).add(V(s*.159,-.13,.07)),end],.012+r()*.018,i%3?black:brass,14,5,.004)
   b.rod(end,end.clone().add(V(0,-.27,0)),.037,i%2?brass:spot,5,.004)
  }
 }
 b.orb([0,.823,-.19],[1.195,.961,1.137],black,20)
}


function aureole(b){
 const r=random(39174)
 const center=[0,0,-.639]
 for(let i=0;i<4;i++){
  const radius=[1.297,1.52,1.576,1.977][i]
  b.ring(center,radius,[.139,.038,.016,.02][i],i%2?brass:black,null,82,6)
 }
 for(let i=0;i<93;i++){
  const a=TAU*i/93
  let L=i%5===1?2.23+r()*1.14:1.481+.67*r()
  let d=polar(center,1.263,a),e=polar(center,L,a,.076+r()*.127)
  b.rod(d,e,.026+.048*r(),i%3?black:leaf,5,.004)
  if(i%5===1){
   b.rod(d,polar(center,L*.88,a-.06,.127),.048,brass,5,.002)
   b.rod(d,polar(center,L*.88,a+.06,.127),.058,black,5,.003)
   b.orb(polar(center,1.709,a,.096),.046,spot,6)
  }
 }
 for(let s of sides)for(let i=0;i<6;i++){
  let h=2.461-i*.24+r()*.3
  const p=V(s*(.19+i*.164),.731,.81-i*i*.021)
  ridge(b,[p,p.clone().add(V(s*.013,.416,.123)),[s*(.169+i*.183),h*.846,.679-i*i*.016],[s*(.149+i*.215),h,.294]],[.118,.137,.076,.022,.001],i%3===0?brass:black,1,6)
 }
 for(let i=0;i<5;i++){
  const line=Array.from({length:31},(_,j)=>{
   let a=(j/15-1)*1.386
   return visage(a,.434+.057*i+.253*Math.abs(a)+.082*Math.cos(a*4.3),.08+i*.012)
  })
  b.tube(line,i? .035:.068,i%2===0?black:brass,31,6,.026)
 }
}
function sleeve(b){
 const r=random(93172)
 const radial=(a,t,h=0)=>{
  const side=Math.sin(a),z=Math.cos(a)
  let w=mix(1.38,1.941,t)+.089*Math.sin(a*4+t)+.031*Math.cos(21*a-t)+.167*Math.sin(16*a+2.67*t)*(.44+.56*t)
  let u=(w+h)*(1+.219*Math.abs(side))
  return V(u*side,-.813-4.1*t-.74*Math.abs(z)+.313*Math.cos(a*4),u*z-.42)
 }
 patch(b,98,17,(u,t)=>radial(u*TAU,t),u=>stain(black,.73+.22*Math.sin(29*u)))
 for(let j=0;j<21;j++){
  const line=Array.from({length:21},(_,i)=>radial(mix(-1.6,1.6,i/20),.034*j+r()*.023,.07))
  b.tube(line,.018,j%6?shale:brass,24,5)
 }
 for(let s of sides){
  for(let j=0;j<8;j++){
   let start=s*(.31+j*.149)
   let p=radial(start,.176,.09)
   let d=[p.x*1.723,p.y+.684+r()*.883,p.z-.976]
   ridge(b,[p,[p.x*1.242,p.y+.562,p.z-.172],d],[.253,.16,.006],shale,1.048,5)
   b.tube([p,p.clone().add(V(-s*.033,-.472,.13)),p.clone().add(V(-s*.13,-2.671,.22))],.018,j%3?brass:spot,7,5,.004)
  }
 }
}
function fetter(b){
 let r=random(51715)
 b.disc([0,0,.49],.129,.97,kohl,12,null,.111)
 for(let j=0;j<9;j++){
  let a=TAU*j/9
  let line=Array.from({length:22},(_,k)=>{
   let z=k/21,q=a+3.16*z
   return V(.124*Math.cos(q),.124*Math.sin(q),z)
  })
  b.tube(line,j===4?.029:.044,j%4?brass:spot,12,5)
 }
 for(let i=0;i<10;i++){
  const z=(i+.44)/10
  b.disc([0,0,z],i%3===0?.254:.182,.053,i%3?black:brass,10)
  b.disc([0,0,z+.023],i%3===0?.277:.201,.006,i%3?leaf:wire,10)
  if(i%3===0)for(let j=0;j<5;j++){
   let a=j*TAU/5+.457*i
   b.rod(polar([0,0,z],.175,a),polar([0,0,z+.061],.412+.21*r(),a-.217),.071,black,5,.002)
  }
 }
}
export function reliquaries(bank){
 bank.define('face',8,mask)
 bank.define('veil',8,veil)
 bank.define('cowl',8,cowl)
 bank.define('aureole',8,aureole)
 bank.define('sleeve',8,sleeve)
 bank.define('fetter',80,fetter)
}
// The heads are cantilevered off the towers, not fixed to the sky. All five assemblies inherit the collapse.
export function mourner(w,side){
 const s=2*side-1,foot=w.tops[side]
 let o=V(s*(side?17.44:18.366),side?11.368:12.016,-12.05+(side?1.136:0))
 let q=rot(side?.26:.219,-s*(side?.497:.701),s*(side?.231:.164)),scale=side?3.819:4.067
 let skull=w.add('face',o,scale,foot,{q,side,hp:8,kind:'mask'})
 let cloth=w.add('cowl',o,scale,skull,{q,side,hp:2.5,ignore:true})
 let circlet=w.add('aureole',o,scale,skull,{q,side,hp:1.3,ignore:true})
 let shroud=w.add('veil',o,scale,skull,{q,side,hp:2,ignore:true})
 let robe=w.add('sleeve',o,scale,foot,{q,side,hp:3,ignore:true})
 w.idols.push({skull,cloth,circlet,shroud,robe})
 for(let i=0;i<4;i++){
  let p=place(o,q,V(s*.793,.296-i*.158,.853).multiplyScalar(scale))
  let a=V(s*(18.981+i*.34),.211,-5.641)
  w.bar('fetter',p,a,.641-i*.067,skull,{side,kind:'chain',hp:2})
 }
}
export function sentinels(bank,p,q,s,halo=true){
 for(let name of ['face','veil','cowl','sleeve'])bank.draw(name,p,q,s)
 if(halo)bank.draw('aureole',p,q,s)
}

