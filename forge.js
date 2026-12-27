// A small indexed mesh workshop. Recipes run once. Every repeated rigid assembly is instanced.
import * as T from 'three'
export {T}
export const PI=Math.PI, TAU=2*PI, X=new T.Vector3(1,0,0), Y=new T.Vector3(0,1,0), Z=new T.Vector3(0,0,1)
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), Q=()=>new T.Quaternion(), M=()=>new T.Matrix4()
export const vec=a=>a?.isVector3?a.clone():V(...a)
export const rot=(x=0,y=0,z=0)=>Q().setFromEuler(new T.Euler(x,y,z,'YXZ'))
export const quat=r=>!r?Q():r.isQuaternion?r.clone():rot(...r)
export const aim=(a,b)=>Q().setFromUnitVectors(Z,vec(b).sub(vec(a)).normalize())
export const clamp=(a,b=0,c=1)=>Math.min(c,Math.max(b,a)), mix=(a,b,t)=>a+(b-a)*t, smooth=t=>(t=clamp(t))*t*(3-2*t)
export const ease=(a,b,t)=>smooth((t-a)/(b-a)), damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt))
export const mod=(a,b)=>((a%b)+b)%b
export function random(seed=1997){
 let n=seed|0
 const value=()=>{n=(Math.imul(n,1664525)+1013904223)|0;return (n>>>0)/4294967296}
 value.state=()=>n;value.restore=s=>{n=s|0}
 return value
}
export const rng=random(88512)
export function pose(p,r,s=1){return M().compose(vec(p),quat(r),typeof s==='number'?V(s,s,s):vec(s))}
export function place(p,r,a){return vec(a).applyQuaternion(r).add(p)}
export const polar=(p,r,a,z=0)=>[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,p[2]+z]
export const tint=(hex,metal=.75,rough=.36,glow=0)=>[(hex>>16)/255,(hex>>8&255)/255,(hex&255)/255,metal,rough,glow]
// Palette in sRGB. The last three fields are metalness, roughness and radiance.
export const P={
 black:tint(0x151c24,.53,.52),dark:tint(0x202c38,.82,.39),iron:tint(0x475366,.85,.39),steel:tint(0x92adba,.89,.24),
 silver:tint(0xd3cdb3,.82,.31),gun:tint(0x364656,.92,.28),blue:tint(0x20515c,.58,.35),teal:tint(0x216c71,.83,.3),
 gold:tint(0xe4aa51,.91,.26),edge:tint(0xffdb94,.92,.24),brass:tint(0xae6d31,.88,.37),bronze:tint(0x77412c,.76,.44),
 copper:tint(0xc66739,.81,.28),red:tint(0x7d2224,.53,.44),bone:tint(0xdfc79a,.53,.4),ivory:tint(0xfde5b0,.5,.3),
 cable:tint(0x101521,.17,.48),stone:tint(0x51566a,.1,.79),ash:tint(0x353c50,.14,.76),rock:tint(0x273446,.3,.72),
 slit:tint(0xff8a30,.1,.5,2.1),fire:tint(0xff631e,.06,.36,5.2),hot:tint(0xffbe5b,.02,.4,6.6),
 ember:tint(0xe14016,.4,.44,1.3),pale:tint(0xffdc93,.15,.46,3.8),scarlet:tint(0xff3524,.12,.32,4.7),
 aqua:tint(0x3deacf,.22,.33,3.9),ice:tint(0xa6fff6,.18,.38,5.5),turq:tint(0x1fa8ac,.5,.33,1.17),
 glass:tint(0x12697c,.68,.2,.39),amber:tint(0xda571d,.53,.27,.87),night:tint(0x111823,.06,.88)
}
const palette=c=>typeof c==='number'?tint(c):c
const primCache=new Map()
function prim(key,gen){if(!primCache.has(key))primCache.set(key,gen());return primCache.get(key)}
const bary=V(),norm=V(),aux=V()
export class Builder {
 constructor(){this.pos=[];this.nor=[];this.colors=[];this.props=[];this.idx=[];this.mat=M();this.nmat=new T.Matrix3()}
 node(p,r,s,fn){const old=this.mat;this.mat=old.clone().multiply(pose(p,r,s));this.nmat.getNormalMatrix(this.mat);fn(this);this.mat=old;this.nmat.getNormalMatrix(old);return this}
 vertex(a,n,c){
   bary.copy(a).applyMatrix4(this.mat);norm.copy(n).applyNormalMatrix(this.nmat)
   this.pos.push(bary.x,bary.y,bary.z);this.nor.push(norm.x,norm.y,norm.z)
   this.colors.push(c[0],c[1],c[2]);this.props.push(c[3],c[4],c[5])
 }
 face(points,c){
   c=palette(c);let pp=points.map(vec),n=V().subVectors(pp[1],pp[0]).cross(V().subVectors(pp[2],pp[0])).normalize()
   let k=this.pos.length/3
   for(let p of pp)this.vertex(p,n,c)
   for(let i=2;i<points.length;i++)this.idx.push(k,k+i-1,k+i)
   return this
 }
 mesh(g,c,p=[0,0,0],r=null,s=1){
   c=c?palette(c):null
   let x=this.mat.clone().multiply(pose(p,r,s)), nm=new T.Matrix3().getNormalMatrix(x)
   let {position,normal,aTint,aProps}=g.attributes, k=this.pos.length/3
   for(let i=0;i<position.count;i++){
    bary.fromBufferAttribute(position,i).applyMatrix4(x);norm.fromBufferAttribute(normal,i).applyNormalMatrix(nm)
    this.pos.push(bary.x,bary.y,bary.z);this.nor.push(norm.x,norm.y,norm.z)
    if(c){this.colors.push(c[0],c[1],c[2]);this.props.push(c[3],c[4],c[5])}
    else{this.colors.push(aTint.getX(i),aTint.getY(i),aTint.getZ(i));this.props.push(aProps.getX(i),aProps.getY(i),aProps.getZ(i))}
   }
   if(g.index){for(let i of g.index.array)this.idx.push(k+i)}
   else{for(let i=0;i<position.count;i++)this.idx.push(k+i)}
   return this
 }
 box(p,s,c,r=null){return this.mesh(prim('box',()=>new T.BoxGeometry()),c,p,r,s)}
 orb(p,s,c,n=12,r=null){return this.mesh(prim('sphere'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.floor(n*.64)))),c,p,r,s)}
 rod(a,b,ra,c,n=8,rb=ra,open=false){
   a=vec(a);b=vec(b);let d=b.clone().sub(a),h=d.length();if(h<.00001)return this
   let ratio=Math.round(1000*rb/ra)/1000, key='cone'+n+':'+ratio+':'+open
   let geo=prim(key,()=>new T.CylinderGeometry(ratio,1,1,n,1,open))
   return this.mesh(geo,c,a.lerp(b,.5),Q().setFromUnitVectors(Y,d.divideScalar(h)),[ra,h,ra])
 }
 disc(p,rad,d,c,n=24,r=null,rad2=rad){let a=Z.clone().applyQuaternion(quat(r)).multiplyScalar(d*.5)
   return this.rod(vec(p).sub(a),vec(p).add(a),rad,c,n,rad2)}
 ring(p,rad,tube,c,r=null,n=32,k=6,arc=TAU){
   let ratio=Math.round(tube/rad*10000)/10000
   return this.mesh(prim('torus'+ratio+'-'+n+'-'+k+'-'+arc,()=>new T.TorusGeometry(1,ratio,k,n,arc)),c,p,r,rad)
 }
 gear(p,rad,depth,c,teeth=16,r=null,solid=true){
   return this.node(p,r,1,b=>{
    if(solid)b.disc([0,0,0],rad*.9,depth,c,teeth*2)
    else b.ring([0,0,0],rad*.83,rad*.093,c,null,teeth*2,5)
    for(let i=0;i<teeth;i++){let a=TAU*i/teeth
     b.box([Math.cos(a)*rad*.934,Math.sin(a)*rad*.934,0],[rad*.18,rad*2.85/teeth,depth*.94],c,[0,0,a])}
   })
 }
 // A bevelled plate cut from a 2D silhouette, with an independent edge alloy.
 plate(outline,z,d,c,bevel=.04,edge=c){
   let points=outline.map(p=>new T.Vector2(...p))
   if(T.ShapeUtils.isClockWise(points))points.reverse()
   let top=T.ShapeUtils.triangulateShape(points,[])
   let center=points.reduce((s,p)=>s.add(p),new T.Vector2()).divideScalar(points.length)
   let out=points.map(p=>[p.x,p.y,z-d/2]),mid=points.map(p=>[p.x,p.y,z+d/2-Math.min(d*.45,bevel)])
   let face=points.map(p=>{let a=p.clone().sub(center);a.setLength(Math.max(a.length()-bevel,.001)).add(center);return [a.x,a.y,z+d/2]})
   for(let [i,j,k] of top){this.face([face[i],face[j],face[k]],c);this.face([out[k],out[j],out[i]],c)}
   for(let k=0;k<out.length;k++){let j=(k+1)%out.length
    this.face([out[k],out[j],mid[j],mid[k]],c)
    if(bevel>0)this.face([mid[k],mid[j],face[j],face[k]],edge)
   }
   return this
 }
 block(p,s,c,bevel=.08,edge=c,r=null){
   let [w,h,d]=s;w/=2;h/=2;let u=Math.min(w*.8,h*.8,bevel)
   return this.node(p,r,1,b=>b.plate([[-w+u,-h],[w-u,-h],[w,-h+u],[w,h-u],[w-u,h],[-w+u,h],[-w,h-u],[-w,-h+u]],0,d,c,u,edge))
 }
 // Sections [z, y, half width, half height, optional x]. Hard seams make the forged planes catch light.
 loft(sections,c,n=10,start=0,end=TAU,cap=true,alt=null){
  let rows=sections.map(([z,y,w,h,x=0])=>Array.from({length:n+1},(_,i)=>{let a=mix(start,end,i/n);return V(x+w*Math.cos(a),y+h*Math.sin(a),z)}))
  for(let k=1;k<rows.length;k++)for(let i=0;i<n;i++)this.face([rows[k-1][i],rows[k-1][i+1],rows[k][i+1],rows[k][i]],alt?.(i,k)||c)
  if(cap){this.face(rows[0].slice(0,end-start>=TAU?n:n+1).reverse(),c);this.face(rows.at(-1).slice(0,end-start>=TAU?n:n+1),c)}
  return this
 }
 tube(path,rad,c,steps=10,n=6,endRad=rad,closed=false){
   let curve=new T.CatmullRomCurve3(path.map(vec),closed,'catmullrom',.45)
   let g=new T.TubeGeometry(curve,steps,rad,n,closed)
   if(rad!==endRad){
    let pos=g.attributes.position
    for(let i=0;i<=steps;i++){
     let center=curve.getPointAt(i/steps)
     for(let j=0;j<=n;j++){let id=i*(n+1)+j;aux.fromBufferAttribute(pos,id).sub(center).multiplyScalar(mix(1,endRad/rad,i/steps)).add(center)
      pos.setXYZ(id,aux.x,aux.y,aux.z)}
    }
   }
   this.mesh(g,c);g.dispose();return this
 }
 arc(p,r,width,depth,from,to,c,n=16){
  for(let i=0;i<n;i++){
   let a=mix(from,to,i/n),b=mix(from,to,(i+1)/n),h=depth*.5
   let f=[polar(p,r,a,h),polar(p,r+width,a,h),polar(p,r+width,b,h),polar(p,r,b,h)]
   let v=f.map(q=>[q[0],q[1],q[2]-depth])
   this.face(f,c);this.face(v.slice().reverse(),c)
   for(let j=0;j<4;j++)if(j%2||i===0||i===n-1)this.face([v[j],v[(j+1)%4],f[(j+1)%4],f[j]],c)
  }
  return this
 }
 finish(){
  let g=new T.BufferGeometry()
  for(let [k,d] of [['position',this.pos],['normal',this.nor],['aTint',this.colors],['aProps',this.props]])g.setAttribute(k,new T.Float32BufferAttribute(d,3))
  g.setIndex(this.idx);g.computeBoundingSphere();g.computeBoundingBox();return g
 }
}
export function geometry(fn){let b=new Builder();fn(b);return b.finish()}

const neutral=[0,0,0,0],qScale=V(),qMat=M()
export class Bank {
 constructor(scene,material){this.scene=scene;this.mat=material;this.pools=new Map();this.total=0}
 define(name,cap,recipe,material=this.mat){
   if(this.pools.has(name))return this.pools.get(name)
   const geo=typeof recipe==='function'?geometry(recipe):recipe
   let mesh=new T.InstancedMesh(geo,material,cap)
   mesh.name=name;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0
   let fx=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);fx.setUsage(T.DynamicDrawUsage)
   geo.setAttribute('iFX',fx);this.scene.add(mesh)
   const pool={name,mesh,fx,cap,geo,tris:geo.index.count/3}
   this.pools.set(name,pool);this.total+=pool.tris
   return pool
 }
 begin(){this.viewFrom=null;this.low=false;for(let {mesh} of this.pools.values())mesh.count=0}
 draw(name,p,q,s=1,fx=neutral){
   qMat.compose(p?.isVector3?p:vec(p),q?.isQuaternion?q:quat(q),typeof s==='number'?qScale.setScalar(s):s.isVector3?s:qScale.fromArray(s))
   this.matrix(name,qMat,fx)
 }
 matrix(name,m,fx=neutral){
   let pool=typeof name==='string'?this.pools.get(name):name
   if(!pool)throw Error('Undefined mould '+name)
   if((pool.lod||pool.coarse)&&this.viewFrom){
    const e=m.elements,p=this.viewFrom,d=(e[12]-p.x)**2+(e[13]-p.y)**2+(e[14]-p.z)**2
    if(pool.coarse&&this.low&&d>pool.keep**2)pool=pool.coarse
    else if(pool.lod&&d>(pool.range*this.lodFactor)**2)pool=pool.lod
   }
   let id=pool.mesh.count
   if(id>=pool.cap){
    // Repeated borough components can exceed their initial reserve when a whole
    // facade drops into view. Grow the instance stream without losing the batch.
    const cap=Math.max(2,2*pool.cap),old=pool.mesh
    const newer=new T.InstancedMesh(pool.geo,old.material,cap)
    newer.name=old.name;newer.count=id;newer.frustumCulled=false
    newer.instanceMatrix.setUsage(T.DynamicDrawUsage);newer.instanceMatrix.array.set(old.instanceMatrix.array)
    const fx2=new T.InstancedBufferAttribute(new Float32Array(4*cap),4)
    fx2.array.set(pool.fx.array);fx2.setUsage(T.DynamicDrawUsage)
    this.scene.remove(old);old.dispose();pool.geo.dispose()
    pool.geo.setAttribute('iFX',fx2);this.scene.add(newer)
    pool.cap=cap;pool.mesh=newer;pool.fx=fx2
   }
   pool.mesh.setMatrixAt(id,m);pool.fx.setXYZW(id,fx[0]||0,fx[1]||0,fx[2]||0,fx[3]||0);pool.mesh.count++
 }
 // Reflections and the light's depth map see a second geometry binding
 // with the same transforms, tint and instance attributes as the hero pass.
 auxiliary(pool,shell){
  if(!pool.aux){
   const base=shell.geo,geo=new T.BufferGeometry()
   for(const [key,attr] of Object.entries(base.attributes))if(key!=='iFX')geo.setAttribute(key,attr)
   geo.setIndex(base.index)
   const aux=pool.aux=new T.InstancedMesh(geo,pool.mesh.material,1)
   aux.frustumCulled=false;aux.layers.set(2);aux.name='light.'+pool.name
   this.scene.add(aux)
  }
  const aux=pool.aux
  if(aux.instanceMatrix!==pool.mesh.instanceMatrix){
   aux.instanceMatrix=pool.mesh.instanceMatrix
   aux.geometry.setAttribute('iFX',pool.fx)
  }
  aux.visible=true;aux.count=pool.mesh.count
 }
 close(){
  let tris=0,pieces=0
  for(let pool of this.pools.values()){
   const {mesh,fx}=pool;mesh.visible=mesh.count>0
   if(pool.aux)pool.aux.visible=false
   if(mesh.visible){
    if(this.viewFrom&&pool.trim){
     mesh.layers.set(1)
    }else if(this.viewFrom&&pool.shell){
     mesh.layers.set(1)
     this.auxiliary(pool,pool.shell)
    }else mesh.layers.set(0)
    mesh.instanceMatrix.needsUpdate=fx.needsUpdate=true
    tris+=mesh.count*pool.tris;pieces+=mesh.count
   }
  }
  this.tris=tris;this.pieces=pieces
 }
}

