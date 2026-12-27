// A stroke is a fan of finite planes whose common origin is the eye.
// Work in part space so all instances continue to share their original mould.
import {T,V,Q,PI,TAU,rot,clamp,smooth,mix,ease,vec,tint,Builder} from './forge.js'
const cutMetal=tint(0xeea46a,.52,.45,10)
const key=p=>Math.round(p.x*7000)+','+Math.round(p.y*7000)+','+Math.round(p.z*7000)
function seal(strokes,normal,halves,cap){
 const u=V().crossVectors(normal,Math.abs(normal.y)<.8?V(0,1,0):V(1,0,0)).normalize()
 const v=V().crossVectors(normal,u)
 // Quantisation welds the separate sharp normals of bevel edges for cap finding.
 const graph=new Map()
 const add=(a,b)=>{if(!graph.has(a))graph.set(a,[]);graph.get(a).push(b)}
 for(const s of strokes){
  s.ak=key(s.a);s.bk=key(s.b)
  if(s.ak===s.bk){s.done=true;continue}
  add(s.ak,s);add(s.bk,s)
 }
 let n=0
 for(const s of strokes){
  if(s.done)continue
  let points=[s.a,s.b],cursor=s.bk;s.done=true
  while(cursor!==s.ak&&points.length<512){
   let link=graph.get(cursor)?.find(k=>!k.done)
   if(!link)break
   link.done=true
   if(link.ak===cursor){cursor=link.bk;points.push(link.b)}
   else{cursor=link.ak;points.push(link.a)}
  }
  if(cursor!==s.ak||points.length<4)continue
  points.pop()
  const outline=points.map(p=>new T.Vector2(p.dot(u),p.dot(v)))
  const triangles=T.ShapeUtils.triangulateShape(outline,[])
  for(const [a,b,c] of triangles){
   if(a>=points.length||b>=points.length||c>=points.length)continue
   halves[0].face([points[c],points[b],points[a]],cap)
   halves[1].face([points[a],points[b],points[c]],cap)
   n++
  }
 }
 return n
}
export function splitSolid(geo,normal,constant,cap=cutMetal){
 const attr=geo.attributes,idx=geo.index.array
 const sides=[new Builder(),new Builder()],edges=[]
 // Cache each original vertex once per half. Shared input indices remain shared.
 const source=new Array(attr.position.count),cuts=new Map()
 function point(id){
  if(source[id])return source[id]
  let p=V().fromBufferAttribute(attr.position,id)
  let d=p.dot(normal)+constant
  if(Math.abs(d)<1e-6)d=1e-6
  return source[id]={id,p,n:V().fromBufferAttribute(attr.normal,id),
   c:[attr.aTint.getX(id),attr.aTint.getY(id),attr.aTint.getZ(id),attr.aProps.getX(id),attr.aProps.getY(id),attr.aProps.getZ(id)],d,i:[-1,-1]}
 }
 function bridge(a,b){
  const k=Math.min(a.id,b.id)*attr.position.count+Math.max(a.id,b.id)
  if(cuts.has(k))return cuts.get(k)
  const t=a.d/(a.d-b.d)
  const m={p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize(),c:a.c.map((q,j)=>mix(q,b.c[j],t)),i:[-1,-1]}
  cuts.set(k,m);return m
 }
 function push(k,p){
  let b=sides[k]
  if(p.i[k]===-1){p.i[k]=b.pos.length/3;b.vertex(p.p,p.n,p.c)}
  return p.i[k]
 }
 for(let j=0;j<idx.length;j+=3){
  let a=point(idx[j]),b=point(idx[j+1]),c=point(idx[j+2])
  if((a.d>0)===(b.d>0)&&(a.d>0)===(c.d>0)){
   const k=a.d>0?0:1
   sides[k].idx.push(push(k,a),push(k,b),push(k,c))
   continue
  }
  const face=[a,b,c],out=[[],[]],edge=[]
  for(let i=0;i<3;i++){
   let x=face[i],y=face[(i+1)%3]
   out[x.d>0?0:1].push(x)
   if((x.d>0)!==(y.d>0)){
    let m=bridge(x,y);out[0].push(m);out[1].push(m);edge.push(m.p)
   }
  }
  if(edge.length===2)edges.push({a:edge[0],b:edge[1],done:false})
  for(const k of [0,1]){
   const poly=out[k]
   for(let h=2;h<poly.length;h++)sides[k].idx.push(push(k,poly[0]),push(k,poly[h-1]),push(k,poly[h]))
  }
 }
 if(!edges.length)return null
 const caps=seal(edges,normal,sides,cap)
 return {parts:sides.map(b=>b.finish()),caps}
}
let serial=0
export class Fragments{
 constructor(bank){this.bank=bank;this.halves=[];this.caps=0;this.pairs=0}
 release(entry){
  for(const p of entry.pool){
   this.bank.scene.remove(p.mesh);this.bank.pools.delete(p.name);this.bank.total-=p.tris
   p.mesh.dispose();p.geo.dispose()
  }
  entry.n.split=null
 }
 sweep(now,all=false){
  if(this.keep&&!all)return
  this.halves=this.halves.filter(entry=>{
   if(all||entry.n.state>1||now-entry.start>6.21){this.release(entry);return false}
   return true
  })
 }
 slice(n,normal,eye,offset,now){
  if(n.split||n.pane>=0||n.pool.tris>5200||this.halves.length>=(this.keep?68:24))return false
  let local=normal.clone().applyQuaternion(n.q.clone().invert()).multiply(n.scale)
  let length=local.length()
  if(length<.00001)return false
  const gap=n.p.clone().add(offset).sub(eye).dot(normal)/length
  const result=splitSolid(n.pool.geo,local.divideScalar(length),gap)
  if(!result)return false
  let pools=result.parts.map(geo=>this.bank.define('slice'+(++serial),1,geo))
  let tangent=V().crossVectors(normal,n.p.clone().add(offset).sub(eye)).normalize()
  const parts={pool:pools,normal:normal.clone(),axis:tangent,n,start:now}
  this.caps+=result.caps;this.pairs++
  this.halves.push(parts);n.split=parts
  return true
 }
}
export function drawCut(bank,n,p,q,s){
 const v=n.split,k=Math.max(0,n.age-n.delay)
 let jump=(1-Math.exp(-k*3.272))*(.864+Math.min(3.2,n.r)*.281)
 for(let i=0;i<2;i++){
  const sign=i===0?1:-1
  const at=p.clone().addScaledVector(v.normal,sign*jump)
  const turn=Q().setFromAxisAngle(v.axis,sign*(1-Math.exp(-k*2.6))*.86+k*.61).multiply(q)
  bank.draw(v.pool[i],at,turn,s,[.22*n.hit,0,0,1.05+Math.exp(-1.851*k)])
 }
}

