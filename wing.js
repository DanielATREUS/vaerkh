// Dynamic bat-wing membrane. The four-by-ten grid is keyed directly by the original window ID.
// Each bay is removed during the throw. Skin follows the armature and fills the tapered gaps
// between adjacent panes while the leaded glass retains its own rigid body and trajectory.
import {T,V,P,PI,TAU,mix,clamp,smooth,rot,random,tint} from './forge.js'
const width=6,depth=4,columns=10,rows=4,cells=columns*rows
const span=(width+1)*(depth+1),count=cells*span
const posIndex=(i,j,c)=>(c*span+i+j*(width+1))
export function wingSkin(){
 let g=new T.BufferGeometry()
 let pos=new Float32Array(count*3),normal=new Float32Array(count*3),color=new Float32Array(count*3),properties=new Float32Array(count*3),indices=[]
 const r=random(80534)
 for(let c=0;c<cells;c++)for(let j=0;j<=depth;j++)for(let i=0;i<=width;i++){
  const id=posIndex(i,j,c)
  let u=(c%columns+i/width)/columns,v=((c/columns|0)+j/depth)/rows
  const billow=Math.abs(Math.sin(u*PI*5)),finger=1.-Math.pow(billow,.8)
  const lit=.714+.28*billow-.214*finger+.297*(1-v)+r()*.047
  color.set([.115*lit,.177*lit,.209*lit],3*id);properties.set([.66,.301,-9],id*3)
  if(i<width&&j<depth)indices.push(id,id+1,id+width+1,id+width+1,id+1,id+width+2)
 }
 for(let [name,v] of [['position',pos],['normal',normal],['aTint',color],['aProps',properties]]){
  let a=new T.BufferAttribute(v,3)
  if(v===pos||v===normal)a.setUsage(T.DynamicDrawUsage)
  g.setAttribute(name,a)
 }
 g.setIndex(indices);g.boundingBox=new T.Box3(V(-25,-14,-21),V(25,21,6));g.boundingSphere=new T.Sphere(V(),37)
 return g
}
export function growSkin(d,side,bone,whole){
 const b=d.bank
 if(!b.pools)return
 const cover=whole||d.bond?.some(a=>a.side===side&&a.state===3)
 if(!cover||d.explode>.93)return
 let key=(d.shroud?'nightSkin':'skin')+side,pool=b.pools.get(key),g=pool.geo,pos=g.attributes.position
 const at=V(),mask=d.bond
 for(let c=0;c<cells;c++){
  const col=c%columns,row=c/columns|0
  let folded=!whole&&(mask?.[c+side*cells]?.state!==3)
  for(let j=0;j<=depth;j++)for(let i=0;i<=width;i++){
   let u=(col+i/width)/columns,v=(row+j/depth)/rows
   let id=posIndex(i,j,c)
   if(folded){pos.setXYZ(id,0,0,0);continue}
   at.copy(bone(u,v))
   let ripple=Math.sin(v*PI*2+u*34+d.t*3.4)*Math.sin(PI*v)
   at.y+=.038*ripple;at.z+=.028*ripple
   pos.setXYZ(id,at.x,at.y,at.z)
  }
 }
 pos.needsUpdate=true
 g.computeVertexNormals()
 b.draw(key,d.root,d.q,d.scale,[0,0,0,0])
}

