// Rasterize the actual broken mesh into the street's granular height field.
// The temporary maps belong to one shard. No input mesh or collision buffer
// is edited. Tall, hollow pieces have a very different footprint from a box.
import {V,clamp} from './forge.js'
const stride=2048,precision=6.75
const low=new Map(),high=new Map(),point=V()
let verts=new Float32Array(3072)
const column=(x,z)=>Math.round(x)+stride*Math.round(z)
function bin(key,y){
 const m=low.get(key)
 if(m===undefined||m>y)low.set(key,y)
 if(m===undefined||high.get(key)<y)high.set(key,y)
}
function sample(e){
 low.clear();high.clear()
 const {position}=e.pool.geo.attributes,idx=e.pool.geo.index.array
 if(verts.length<position.count*3)verts=new Float32Array(position.count*4)
 const p=verts
 let floor=99
 for(let j=0,k=0;j<position.count;j++,k+=3){
  point.fromBufferAttribute(position,j).multiply(e.s).sub(e.off).applyQuaternion(e.q)
  const x=p[k]=(point.x+e.p.x)*precision,z=p[k+2]=(point.z+e.p.z)*precision
  p[k+1]=point.y
  bin(column(x,z),point.y)
  floor=Math.min(floor,point.y)
 }
 for(let i=0;i<idx.length;i+=3){
  const ia=idx[i]*3,ib=idx[i+1]*3,ic=idx[i+2]*3
  const x=p[ia],z=p[ia+2],x1=p[ib],z1=p[ib+2],x2=p[ic],z2=p[ic+2]
  const u=x1-x,v=z1-z,w=x2-x,h=z2-z,det=u*h-v*w
  if(Math.abs(det)<.127)continue
  const left=Math.ceil(Math.min(x,x1,x2)),right=Math.max(x,x1,x2)
  const back=Math.ceil(Math.min(z,z1,z2)),front=Math.max(z,z1,z2)
  const y=p[ia+1],a=p[ib+1]-y,b=p[ic+1]-y
  for(let m=left;m<=right;m++)for(let n=back;n<=front;n++){
   const k=((m-x)*h-(n-z)*w)/det,l=(u*(n-z)-v*(m-x))/det
   if(k<-.001||l<-.001||k+l>1.001)continue
   bin(m+stride*n,y+a*k+b*l)
  }
 }
 return Math.max(.001,-floor)
}
// Every column keeps the actual layers that reach it. Links also run across
// one shard, so a removal only touches that shard's footprint. This keeps
// distant streets still when the gauntlet or a repair lifts a single stone.
export class Layers {
 constructor(){this.columns=new Map();this.reserve=null}
 clear(){this.columns.clear();this.reserve=null}
 get size(){return this.columns.size}
 get(k){return this.columns.get(k)?.height}
 add(e,key,height,field){
  if(height<=0)return
  let node=this.reserve
  if(node)this.reserve=node.next
  else node={key:0,height:0,under:null,over:null,next:null}
  const map=this.columns
  let under=map.get(key),over=null
  while(under&&under.height>height){over=under;under=under.under}
  node.key=key;node.height=height;node.under=under;node.over=over
  if(over)over.under=node
  else map.set(key,node)
  if(under)under.over=node
  node.next=e[field];e[field]=node
 }
 remove(e,field){
  let node=e[field]
  while(node){
   const {under,over,key,next}=node
   if(over)over.under=under
   else if(under)this.columns.set(key,under)
   else this.columns.delete(key)
   if(under)under.over=over
   node.under=node.over=null
   node.next=this.reserve;this.reserve=node
   node=next
  }
  e[field]=null
 }
}
export class Bed {
 constructor(){this.cells=new Layers()}
 clear(){this.cells.clear()}
 at(x,z){return this.cells.get(column(x*precision,z*precision))||0}
 place(e,reset=false){
  e.contact=null
  if(reset&&(e.foot||!e.wgt||e.size<.244))return
  const cells=this.cells,base=sample(e),p=e.p
  if(!reset){
   let highest=base,sum=0,contacts=0
   for(const [key,y] of low){
    const support=cells.get(key)||0
    const inside=Math.max(0,support-y-base)
    highest=Math.max(highest,support-y)
    sum+=inside
    if(inside>.03)contacts++
   }
   const mean=sum/Math.max(1,low.size)
   let contact=contacts/Math.max(1,low.size)
   const loose=clamp(.094+.213*contact+.051*mean,.09,.38)
   let y=base*.939+Math.min(1.007,mean*.437+(highest-base)*loose)
   y=Math.min(y,highest-.002)
   if(e.wgt===0)y=Math.min(base*.941+.641*mean+.178*(highest-base),highest)
   if(e.foot)y=e.foot.top+base*.961
   p.y=Math.max(.006,y)
  }
  if(e.foot||!e.wgt||e.size<.244)return
  for(const [key,y] of high){
   const h=Math.min(1.471,y+p.y)
   cells.add(e,key,h,'contact')
  }
 }
}
