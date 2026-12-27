// Reduced meshes for real-time play. Keep normals, material seams and the original
// pivots so distant parts also match the collision and hinge geometry.
import {T,V,P,PI,TAU,Y,Z,Q,M,place,vec,quat,rot,aim,clamp,smooth,mix,ease,polar,tint,random} from './forge.js'
function cluster(g,wx,wy=wx,wz=wx){
 const verts=g.attributes,ind=g.index.array
 const q=g.boundingBox.min,tag=new Map(),table=new Uint32Array(verts.position.count)
 const out=new T.BufferGeometry(),a=[],data=[],count=[],p=verts.position.array,f=verts.aProps.array
 const src=[p,verts.normal.array,verts.aTint.array,f]
 for(let j=0;j<table.length;j++){
  const i=j*3
  const hash=((Math.round((p[i]-q.x)/wx)*512+Math.round((p[i+1]-q.y)/wy))*512+Math.round((p[i+2]-q.z)/wz))*64+Math.round(Math.min(15,Math.max(-15,2*f[i+2])))
  let n=tag.get(hash)
  if(n===undefined){
   n=count.length;count.push(1);tag.set(hash,n)
   for(let b=0;b<4;b++)data.push(src[b][i],src[b][i+1],src[b][i+2])
  }else{
   count[n]++
   for(let b=0;b<4;b++){
    let k=12*n+b*3
    data[k]+=src[b][i];data[k+1]+=src[b][i+1];data[k+2]+=src[b][i+2]
   }
  }
  table[j]=n
 }
 for(let i=0;i<ind.length;i+=3){
  let x=table[ind[i]],y=table[ind[i+1]],z=table[ind[i+2]]
  if(x!==y&&y!==z&&x!==z)a.push(x,y,z)
 }
 for(let b=0;b<4;b++){
  const arr=new Float32Array(count.length*3)
  for(let i=0;i<count.length;i++){
   let k=12*i+3*b,x=data[k],y=data[k+1],z=data[k+2]
   if(b===1&&x*x+y*y+z*z<.0000001)y=1
   let f=b===1?Math.sqrt(x*x+y*y+z*z):count[i]
   arr[3*i]=x/f;arr[3*i+1]=y/f;arr[3*i+2]=z/f
  }
  out.setAttribute(['position','normal','aTint','aProps'][b],new T.BufferAttribute(arr,3))
 }
 out.setIndex(a);out.computeBoundingBox();out.computeBoundingSphere();return out
}
export function distant(bank){
 const fine=(name,range,make)=>{
  let old=bank.pools.get(name)
  if(!old)return
  let geo=typeof make==='number'?cluster(old.geo,make):make
  old.lod=bank.define('far.'+name,old.cap,geo);old.range=range
 }
 // Keep thin members legible with small purpose-built silhouettes. Clustering
 // alone tends to weld the two sides of a pane or swallow a railing in fog.
 for(let i=0;i<3;i++)fine('pane'+i,34,b=>{
  const c=[tint(0x213845,.78,.26,.131),tint(0x263e49,.79,.24,.207),tint(0x225064,.71,.18,.226)][i]
  b.plate([[-.451,.9],[.451,.9],[.408,-.379],[0,-1.055],[-.408,-.379]],0,.136,c,.061,P.brass)
  b.rod([0,.916,.074],[0,-.967,.074],.044,P.brass,4)
  b.rod([-.42,.033,.074],[.42,.033,.074],.033,P.iron,4)
  b.disc([0,.397,.036],.174,.158,P.brass,4)
  b.disc([0,.397,.036],.121,.173,i===1?P.slit:P.aqua,4)
  for(const s of [-1,1])b.rod([s*.382,.787,.079],[s*.333,-.336,.079],.022,P.brass,3)
 })
 for(let i=0;i<3;i++)fine('ironCurb'+i,11,b=>{
  b.box([0,0,0],[4.014,1.826,.453],P.gun)
  b.box([0,.839,.01],[4.008,.215,.571],P.iron)
  b.box([0,.73,.291],[4.013,.051,.041],P.brass)
  if(i===0)b.disc([0,-.224,.238],.611,.189,P.iron,9)
 })
 fine('pier',19,b=>{
  b.box([0,0,0],[.606,1.899,.684],P.rock)
  for(let s of [-1,1])b.box([0,s*.866,0],[.741,.187,.812],P.gun)
  b.box([0,0,.351],[.076,1.463,.069],P.brass)
 })
 fine('rail',17,b=>{
  b.rod([0,-.531,0],[0,1.279,0],.111,P.gun,5,.078)
  b.rod([0,1.214,0],[0,1.916,0],.142,P.brass,5,.002)
 })
 fine('piston',18,b=>{b.disc([0,0,.5],.178,1,P.iron,6);b.disc([0,0,.261],.258,.471,P.brass,7)})
 fine('tendon',8,b=>{
  b.disc([0,0,.51],.129,.996,P.cable,8,null,.11)
  for(let i=0;i<6;i++)b.disc(polar([0,0,.494],.131,i*PI/3),.023,.673,i%2?P.iron:P.brass,4)
  for(let z of [.118,.841])b.disc([0,0,z],.166,.152,P.dark,7)
 })
 fine('wheel',27,b=>{
  b.ring([0,0,0],.919,.108,P.brass,null,18,4)
  b.disc([0,0,0],.247,.233,P.dark,10)
  for(let j=0;j<6;j++)b.box([0,0,0],[.054,1.819,.117],P.iron,[0,0,j*PI/6])
 })
 for(let i=0;i<3;i++){
  fine('gallows'+i,46,.476);fine('ossuary'+i,48,.719);fine('vex'+i,21,.092)
 }
 fine('lock',31,.092)
 fine('rose',20,.043)
 fine('thorax',21,.184)
 fine('wingjoint',17,.087);fine('wingtip',17,.079);fine('claw',18,.121)
 fine('valve',14,.099);fine('needle',23,.133);fine('stanchion',29,.257)
 fine('candlePole',16,b=>{
  b.rod([0,.01,0],[0,2.77,0],.124,P.gun,7,.071)
  b.rod([0,2.707,0],[0,2.891,0],.078,P.gun,8,.213)
  b.rod([0,2.878,0],[0,3.396,0],.174,tint(0xff8939,.117,.287,4.116),8,.129)
  b.rod([0,3.399,0],[0,3.821,0],.247,P.iron,8,.009)
 })
 fine('case',8.4,b=>{
  b.box([0,0,0],[1,.68,.826],tint(0x513a31,.164,.75))
  for(let s of [-1,1])b.box([s*.321,0,0],[.091,.764,.89],P.gun)
  b.disc([0,.026,.467],.09,.169,P.ember,7)
 })
 fine('tapers',8.5,b=>{
  b.rod([0,0,0],[0,.144,0],.493,P.gun,9)
  for(let i=0;i<6;i++){
   let x=Math.cos(i*1.05)*.341,z=Math.sin(i*1.05)*.341,h=.34+.071*(i*7%5)
   b.rod([x,.136,z],[x,h,z],.061,P.bronze,5)
   b.rod([x,h,z],[x,h+.141,z],.039,P.pale,5,.002)
  }
 })
 for(let j=0;j<3;j++){
  fine('window'+j,21,b=>{
   const c=[tint(0xee8744,.31,.378,1.876),tint(0x55cfcb,.48,.22,.711),tint(0x633422,.37,.31,.376)][j]
   for(let s of [-1,1]){
    let x=s*.367
    b.plate([[x-.297,-.873],[x+.297,-.873],[x+.297,.451],[x,.964],[x-.297,.451]],.037,.117,c,.045,P.gun)
    b.box([x,0,.131],[.052,1.791,.048],P.gun)
    b.box([x,.212,.12],[.651,.055,.076],P.gun)
   }
   b.box([0,-1.014,.16],[1.944,.191,.473],P.gun)
  })
  fine('arch'+j,22,b=>{
   const c=tint([0x514f48,0x443630,0x39464d][j],.126,.718)
   for(let s of [-1,1])b.box([s*1.168,0,0],[.718,3.406,.273],c)
   b.box([0,-1.406,0],[1.635,.589,.289],P.ash)
   b.box([0,1.261,0],[1.653,.881,.302],P.rock)
   b.box([0,1.617,.032],[3.07,.162,.484],P.ash)
  })
  fine('wall'+j,20,b=>{
   const c=tint([0x514f48,0x443630,0x39464d][j],.126,.718)
   b.box([0,0,0],[3.048,3.407,.335],c)
   b.box([0,1.617,.032],[3.07,.162,.484],P.ash)
  })
 }
 fine('col',20,b=>{
  b.box([0,0,0],[.45,3.41,.462],P.iron)
  for(let h of [-1.46,1.451])b.box([0,h,0],[.69,.297,.698],P.gun)
 })
 fine('tiles',23,b=>{
  b.box([0,.065,0],[3.12,.277,3.115],P.dark)
  for(let j=-2;j<3;j++)b.box([0,.207,j*.561],[3.087,.097,.063],P.iron)
 })
 fine('balcony',24,b=>{
  b.box([0,0,0],[3.163,.298,1.057],P.gun)
  for(let j=0;j<7;j++)b.box([(j-3)*.455,.531,.456],[.067,1.225,.075],P.iron)
  b.box([0,1.027,.462],[3.237,.054,.072],P.bronze)
 })
 for(const [name,range,w] of [
  ['vat',9,.109],['goods',9,.107],['awning',15,.172],['spools',8,.099],['signEye',11,.064],['censer',8,.069],
  ['trestle',11,.127],['phials',8,.079],['faces',9,.067],['ironRose',7,.077],['petitions',8,.051],
  ['secondHeart',8,.067],['brassPlate',7,.048],
  ['face',29,.067],['sleeve',25,.129],['cowl',23,.11],['aureole',22,.11],['veil',22,.096],['fetter',19,.066],
  ['spire',35,.081],['pressure',27,.147],['turbine',24,.092],['crown',19,.101],['jaw',19,.101],['collar',24,.141],
  ['sky0',42,.51],['sky1',42,.51],['sky2',42,.51],['sky3',42,.51],['sky4',42,.51],['sky5',42,.51],['sky6',42,.51]
 ])fine(name,range,w)
 const cheap=(key,keep,w)=>{
  const a=bank.pools.get(key)
  if(!a)return
  const old=a.lod||a
  const mesh=bank.define('low.'+key,a.cap,cluster(old.geo,w))
  if(mesh.tris<old.tris*.84&&mesh.tris>16){
   a.coarse=mesh;a.keep=keep
   old.shell=mesh
   if(old===a||a.tris>20000)a.shell=mesh
  }
 }
 for(let i=0;i<4;i++){
  cheap('hood'+i,1.71,.121);cheap('mask'+i,1.99,.083);cheap('pin'+i,1.091,.058)
  cheap('coat'+i,1.721,.053)
 }
 for(const [name,keep,s] of [
  ['crown',11,.189],['jaw',11,.182],['rose',12,.123],['collar',9,.311],['secondHeart',4,.139],['turbine',5,.156],['fetter',6,.121],
  ['face',13,.181],['sleeve',13,.321],['aureole',13,.28],['cowl',12,.329],['veil',11,.225],['spire',9,.227],
  ['torso',1.927,.062],['helm',2.231,.043],['nerve',1.424,.047],['fist',.396,.013],['handL',.396,.013],['falx',1.96,.034],['sabre',1.96,.029]
 ])cheap(name,keep,s)
 // Decorative threads and small fragments do not warrant their own offscreen
 // passes. Keep silhouettes, lamps, solid surfaces and lethal props in both.
 for(const pool of bank.pools.values()){
  if(!pool.shell&&pool.lod&&pool.lod.tris<pool.tris*.81)pool.shell=pool.lod
  const name=pool.name.replace(/^(far|low)\./,'')
  if(/^(dustA|dustB|petitions|thornsGrass|ironRose|spools|nerve|pin\d|craft\d|coils|braid|clot|scrap|shard|fist|handL|grip|swordHand|leftSleeve|plateSleeve|metacarpus-?1|phalanx\d|spall\d|sinew|thread|needle|wingjoint|wingtip|tassel|brassPlate|censer|instrument\d|tendon|torn|broken|blood|bleed|step|braceStair|coldStorage|incubator|chapelLight|worktop)$/.test(name))pool.trim=true
 }
}

