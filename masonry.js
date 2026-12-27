// The same pieces are used in free fall, in the settled street and in the foundry.
// A fragment always has its centre of mass at the local origin. Shapes are shared
// across addresses and saves. No new ids are inserted into the city's load graph.
import {V,P,PI,TAU,rot,tint,random,clamp} from './forge.js'
import {splitSolid} from './fracture.js'
const soot=tint(0x27262a,.138,.81),chalk=tint(0x72685a,.13,.839,-.866)
const rib=tint(0x68432e,.733,.49),cut=tint(0x796858,.534,.672)
const glass=[tint(0xb76627,.483,.213,.292),tint(0x258989,.517,.219,.164),tint(0x98552b,.531,.234,.072)]
const sills=[0x4c4946,0x513f36,0x42515b,0x353639,0x696259]
function block(b,r,c){
 const edge=tint(0x807566,.109,.851,-.866)
 let loop=[[-.5,-.344],[-.387,-.5],[.344,-.5],[.5,-.367],[.5,.331],[.364,.5],[-.33,.5],[-.5,.378]]
 const rings=[-.5,-.4,.389,.5].map((z,i)=>loop.map(([x,y])=>{
  const k=(i===0||i===3?.864:1)*(.914+r()*.099)
  return [x*k,y*k,z*(.893+.132*r())]
 }))
 for(let i=0;i<8;i++){
  const j=(i+1)%8
  for(let h of [0,1,2]){
   let a=rings[h],d=rings[h+1],m=h===1?c:r()<.127?edge:chalk
   b.face([a[i],a[j],d[i]],m);b.face([a[j],d[j],d[i]],r()<.083?soot:m)
  }
  b.face([[.073,.092,.481],rings[3][i],rings[3][j]],c)
  b.face([[-.103,.043,-.489],rings[0][j],rings[0][i]],r()<.473?c:chalk)
 }
}
function install(bank){
 const r=random(17354)
 for(let i=0;i<sills.length;i++)bank.define('ashlar'+i,179,b=>block(b,r,tint(sills[i],.13,.732,-.866)))
 for(let i=0;i<3;i++){
  bank.define('riven'+i,143,b=>{
   const arc=[[-.48,-.41],[.191,-.497],[.49,-.267],[.327,.146],[.176,.113],[.136,.281],[-.317,.49],[-.471,.221]]
   b.plate(arc,0,.867,tint(sills[i+2],.109,.817,-.866),.093,chalk)
   for(let j=0;j<4;j++)b.face([[.314,-.16,-.368],[-.071+j*.039,.24,.25],[.364,.16-j*.047,.07]],soot)
  })
  bank.define('leaded'+i,174,b=>{
   let points=[[-.488,-.381],[-.342,-.5],[.491,-.371],[.283,.017],[-.317,.493],[-.469,.087]]
   b.plate(points,0,.81,glass[i],.032,i===1?P.ice:P.amber)
   b.rod([-.469,-.374,.456],[.398,-.344,.456],.023,P.bronze,4)
  })
  bank.define('concrete'+i,129,b=>{
   const dx=.074+.211*r(),dy=.063+.076*r()
   // Torn slabs with an aggregate seam and the broken ends of two tendons.
   const outline=[[-.49,-.48+dy],[-.42,-.49],[.288,-.49],[.47,-.38],[.49,.182],[.37,.237],[.433,.322],[.49-dx,.485],[-.198,.49],[-.261,.41],[-.322,.487],[-.489,.421]]
   b.plate(outline,0,.937,tint([0x3c4748,0x293d45,0x453e39][i],.312,.71,-.866),.019,cut)
   for(let s of [-1,1]){
    let x=.227*s
    b.rod([x,-.531,.067],[x+s*.031,.564,.033],.014,rib,5)
    b.rod([x+s*.031,.569,.033],[x+s*.061,.591,-.133],.014,P.iron,5)
   }
   for(let j=0;j<4;j++)b.box([-.403+.22*j,-.461,.377],[.119,.022,.146],j===1?chalk:soot)
  })
 }
 bank.define('splinter',392,b=>{
  b.plate([[-.5,-.43],[.38,-.50],[.29,-.27],[.5,-.086],[.341,.039],[.479,.341],[-.454,.5]],0,.73,rib,.029,P.brass)
  b.box([-.241,.009,.351],[.103,.881,.22],P.iron)
 })
 bank.define('traceries',137,b=>{
  const loop=[[-.49,-.47,0],[-.473,-.16,0],[-.331,.119,0],[.049,.332,0],[.476,.5,0]]
  b.tube(loop,.055,P.bronze,10,6)
  b.tube(loop.map(([x,y,z])=>[x+.028,y-.051,z+.058]),.023,P.brass,8,5)
  b.ring([-.116,.018,.042],.244,.018,P.iron,null,10,5)
  b.rod([-.113,.183,.027],[.407,-.277,.027],.031,P.iron,6,.018)
 })
 bank.define('scree',224,b=>{
  for(let i=0;i<17;i++){
   const a=TAU*(i+r())/17,x=Math.sin(a),z=Math.cos(a),d=.24+r()*.684
   let at=[d*x,.009+r()*.038,d*z],k=.054+.138*r()*(1.16-d*.61)
   b.node(at,[.328*r(),a,.625*r()],[k,k*(.311+r()*.397),k*(.397+r()*.517)],o=>{
    const tint=i%6===1?rib:i%5===1?chalk:i%2?P.rock:soot
    o.face([[-.67,0,-.537],[-.34,0,.487],[.461,.019,.372],[.49,0,-.513]],tint)
    o.face([[-.67,0,-.537],[.03,.86,.036],[-.34,0,.487]],tint)
    o.face([[-.34,0,.487],[.03,.86,.036],[.461,.019,.372]],tint)
    o.face([[.461,.019,.372],[.03,.86,.036],[.49,0,-.513]],chalk)
    o.face([[.49,0,-.513],[.03,.86,.036],[-.67,0,-.537]],tint)
   })
  }
 })
 bank.define('spar',164,b=>{
  b.block([0,0,0],[.987,.766,.736],tint(0x493a30,.14,.81),.046,rib)
  for(let k of [-.372,.37])b.box([k,.018,.028],[.049,.857,.819],P.iron)
  for(let j=0;j<4;j++){
   let x=j*.18-.29
   b.box([x,.392,-.084],[.143,.029,.383],P.rock)
  }
 })
}
// Cut a prototype once, including its mouldings, its mechanical detail and
// individual caps. The resulting parts are instanced by every damaged house.
function sliceKit(bank,name){
 const base=bank.pools.get(name)
 const parts=[],isCol=name==='col',isRoof=name==='tiles',isStep=name==='step'
 const steeple=name==='spire'||name==='needle',cap=isCol?chalk:cut
 let halves
 if(steeple){
  // Separate the pierced crown from the heavier octagonal drum. Its tip
  // is a slender piece of bronze, not the bounding box of the entire tower.
  const cutAt=(g,dir,c)=>{
   const split=splitSolid(g,dir,c,cap)
   if(!split)return [g]
   if(g!==base.geo)g.dispose()
   return split.parts
  }
  const [spire,drum]=cutAt(base.geo,V(.138,1,.153),-.454)
  const [tip,mid]=cutAt(spire,V(.157,1,-.114),-2.382)
  const corners=g=>cutAt(g,V(1,.08,.314),-.063).flatMap(m=>cutAt(m,V(-.227,.027,1),.01))
  if(name==='spire'){
   const [upper,lower]=cutAt(mid,V(-.141,1,.074),-1.42)
   halves=[tip,...corners(drum),...corners(lower),...cutAt(upper,V(1,-.051,.33),.081)]
  }else halves=[tip,mid,...cutAt(drum,V(1,.127,.319),0)]
 }else{
  const n=isCol?V(.193,1,.43):isRoof?V(.872,.221,.46):V(1,.217,.092)
  const a=splitSolid(base.geo,n,isCol?-.57:0,cap)
  if(!a)return parts
  halves=a.parts
  if(!isStep){
   const cutNormal=isCol?V(-.241,1,.093):isRoof?V(-.356,.118,1):V(1,-.169,.151)
   for(let j=0;j<(isCol?1:2);j++){
    let g=halves[1-j]
    const pair=splitSolid(g,cutNormal,isCol?.678:isRoof?-.03:j===0?.728:-.787,cap)
    if(pair){halves[1-j]=pair.parts[0];halves.push(pair.parts[1]);g.dispose()}
   }
  }
 }
 for(const [j,g] of halves.entries()){
  let p=g.boundingBox.getCenter(V())
  g.translate(-p.x,-p.y,-p.z)
  let key='broken.'+name+'.'+j
  bank.define(key,48,g)
  parts.push({key,p})
 }
 return parts
}
export function masonry(bank){
 if(bank.masonry)return bank.masonry
 install(bank)
 const shards=new Map()
 for(let n of ['col','tiles','balcony','step','needle','spire'])shards.set(n,sliceKit(bank,n))
 return bank.masonry={shards}
}
export function breakApart(kit,n,add,r){
 const name=n.name
 if(kit.shards.has(name)){
  for(const {p,key} of kit.shards.get(name))add(key,p,V(1,1,1),null,1)
  return
 }
 const rock=()=> 'ashlar'+Math.floor(r()*5)
 const course=(x,y,w,d)=>{
  let cracked=r()<.572
  if(!cracked){add(rock(),V(x,y,0),V(w,.411,d),null,1);return}
  let l=w*(.233+r()*.433),h=.89+r()*.123
  add(rock(),V(x-.5*(w-l),y,.017),V(l,.41*h,d*.961),rot(.047,.11,-.032),1)
  add('riven'+(r()*3|0),V(x+l*.5,y,0),V(w-l,.427,d),rot(-.067,-.051,.027),1)
 }
 if(n.kind==='wall'&&(name.startsWith('wall')||name.startsWith('arch'))){
  const window=name.startsWith('arch')
  // Mortar courses and the opening correspond to those of borough.wall.
  for(let row=0;row<8;row++){
   const h=-1.477+row*.422
   if(window&&row>0&&row<7){
    for(let s of [-1,1])course(s*1.168,h,.729,.351)
   }else{
    const c=3+row%2,w=3.044/c
    for(let b=0;b<c;b++)course((b+.5)*w-1.522,h,w,.338+r()*.051)
   }
  }
  if(window)for(let k of [-1,1])add('splinter',V(k*.814,-.174,.196),V(1.973,.087,.103),rot(0,0,PI*.5),0)
  return
 }
 if(name.startsWith('window')){
  const type=name.slice(-1)
  for(let s of [-1,1]){
   const x=s*.367
   for(let j=0;j<6;j++){
    const u=j%2-.5,h=Math.floor(j/2)
    add('leaded'+type,V(x+u*.284,-.587+h*.551,.111),V(.289,.62,.054),rot(0,0,PI*((j+(s<0?1:0))%2)),0)
   }
   add('traceries',V(x,.513,.148),V(.67,.935,.842),rot(0,s<0?0:PI),1)
   add('splinter',V(s*.777,-.093,.165),V(1.464,.093,.167),rot(0,0,PI*.5),0)
   add(rock(),V(s*.467,-1.013,.16),V(.953,.213,.461),null,1)
  }
  return
 }
 if(name==='bay'){
  const nx=clamp(Math.round(n.scale.x/1.716),1,4),nz=clamp(Math.round(n.scale.z/1.694),1,4)
  for(let x=0;x<nx;x++)for(let z=0;z<nz;z++)
   add('concrete'+Math.floor(r()*3),V((x+.5)/nx-.5,0,(z+.5)/nz-.5),V(1/nx,1/nz,.344),rot(-PI*.5),2,true)
  return
 }
 if(name==='rib'||name==='pier'){
  let h=n.pool.geo.boundingBox.getSize(V()),mid=n.pool.geo.boundingBox.getCenter(V())
  const tall=h.y*n.scale.y>h.x*n.scale.x
  const extent=tall?'y':'x',pieces=clamp(Math.ceil(h[extent]*n.scale[extent]/.941),2,7)
  h[extent]/=pieces
  for(let j=0;j<pieces;j++){
   let p=mid.clone(),s=h.clone()
   p[extent]+=(j+.5-.5*pieces)*s[extent]
   add(j%3===0?'spar':rock(),p,s,null,1)
  }
  return
 }
 if(['coldStorage','worktop','braceStair','awning','valve','candlePole'].includes(name)){
  const h=n.pool.geo.boundingBox.getSize(V()),mid=n.pool.geo.boundingBox.getCenter(V())
  const len=Math.max(h.x,h.y,h.z)
  for(let j=0;j<4;j++){
   let p=mid.clone().add(V((r()-.5)*h.x,(r()-.5)*h.y,(r()-.5)*h.z))
   add(j%2?'splinter':'spar',p,V(Math.min(len,1.012),.08+r()*.116,.113),rot(r(),r(),j),j%2?0:1)
  }
  return
 }
 if(name==='thread'||name==='tube'){
  const count=clamp(Math.round(n.scale.z/.846),1,6)
  for(let i=0;i<count;i++)add('splinter',V(0,0,(i+.5)/count),V(n.scale.z/n.scale.x/count,.891,n.scale.x/n.scale.z),rot(0,PI*.5),0)
  return
 }
 if(n.radius<1.53&&n.kind!=='pulse'&&n.name!=='tapers')add(name,n.pool.geo.boundingBox.getCenter(V()),V(1,1,1),null,1)
 else for(let j=0;j<3;j++)add('splinter',V(0,j*.029,0),V(.217+r()*.356,.08,.113),rot(r(),r(),j),0)
}
