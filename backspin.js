// A bounded, short-lived recording of 3D commands, not screen images.
// Pool objects are stable even if impact grows their instance buffers.
// The light pass, the rain and the wet reflection run again in reverse.
import {clamp,smooth,mix} from './forge.js'
const emitters=['a','b','ink','info'],ash=['centre','phase','motion']
const bulbs=['lightA','lightB','lightC','colA','colB','colC']
function lights(v){
 return [...bulbs.map(k=>v.u[k].value),...v.u.lamps.value,...v.u.pigment.value,...v.u.footfall.value]
}
function capture(g){
 const v=g.view,c=v.camera,b=g.bank,f=g.fx,d=f.dust
 const packet=[],dust=d.mesh.visible?d.geo.instanceCount:0
 let n=13*f.count+11*dust
 for(const pool of b.pools.values()){
  const m=pool.mesh.count
  if(!m)continue
  packet.push(pool,m);n+=m*20
 }
 const buf=new Float32Array(n)
 let j=0
 function take(a,n){buf.set(a.subarray(0,n),j);j+=n}
 for(let i=0;i<packet.length;i+=2){
  const pool=packet[i],count=packet[i+1]
  take(pool.mesh.instanceMatrix.array,count*16);take(pool.fx.array,count*4)
 }
 for(const k of emitters){const a=f.geo.attributes[k];take(a.array,f.count*a.itemSize)}
 for(const k of ash){const a=d.geo.attributes[k];take(a.array,dust*a.itemSize)}
 return {buf,packet,total:buf.byteLength+packet.length*8+1616,dust,particles:f.count,
  t:g.t,p:c.position.clone(),q:c.quaternion.clone(),fov:c.fov,focus:v.focus.clone(),
  lamps:lights(v).map(x=>x.clone()),rain:v.u.drizzle.value}
}
export function photograph(r){
 const a=r.take
 if(!a||r.g.photo||r.g.paused||r.g.reduced||r.panel||r.time<a.next)return
 const g=r.g,span=r.time-a.at
 a.next=r.time+(span<1.78?.028:span<3.41?.058:.14)*a.sparse
 const moment=capture(g)
 a.frames.push(moment);a.used+=moment.total
 const cap=g.q===0?15<<20:27<<20
 // If a whole street comes loose or the screen rotates, sacrifice temporal
 // density, never the beginning or end of the throw.
 while(a.used>cap&&a.frames.length>2){
  let j=0,all=a.frames
  a.frames=all.filter((m,i)=>{
   if(i%2!==0&&i!==all.length-1)return false
   j+=m.total;return true
  })
  a.used=j;a.sparse*=1.6
 }
}
export function backFrame(g){
 const r=g.realm,clip=r?.back
 if(!clip||g.photo)return false
 const {frames,age,length}=clip,v=g.view,c=v.camera,b=g.bank,f=g.fx,d=f.dust
 const u=clamp(age/length),k=mix(u,smooth(u),.42),a=frames[0],z=frames.at(-1)
 // Long reflection windows spend most of playback on the actual impact.
 const at=a.t+(z.t-a.t)*Math.pow(1-k,Math.min(2.42,1+(z.t-a.t)*.211))
 while(clip.i>0&&frames[clip.i].t>at)clip.i--
 const lo=frames[clip.i],hi=frames[clip.i+1]||lo
 const m=at-lo.t<hi.t-at?lo:hi
 c.position.copy(m.p);c.quaternion.copy(m.q);c.fov=m.fov
 c.clearViewOffset();c.updateProjectionMatrix();c.updateMatrixWorld()
 v.focus.copy(m.focus);v.u.drizzle.value=m.rain
 lights(v).forEach((l,i)=>l.copy(m.lamps[i]))
 const s=Math.sin(Math.PI*u)
 v.post.listening.value=.087+.337*s
 v.post.reversal.value=.21+.79*s
 v.post.sever.value=0;v.post.aperture.value=0;v.post.warp.value=0;v.post.burn.value=0
 b.begin();f.begin();b.viewFrom=c.position
 const {buf,packet}=m
 let j=0
 function put(arr,count){arr.set(buf.subarray(j,j+count));j+=count}
 for(let i=0;i<packet.length;i+=2){
  const pool=packet[i],count=packet[i+1]
  pool.mesh.count=count
  put(pool.mesh.instanceMatrix.array,count*16);put(pool.fx.array,count*4)
 }
 f.count=f.geo.instanceCount=m.particles
 for(const k of emitters){
  const a=f.geo.attributes[k]
  put(a.array,f.count*a.itemSize);a.needsUpdate=true
 }
 d.geo.instanceCount=m.dust;d.mesh.visible=!!m.dust
 for(const k of ash){
  const a=d.geo.attributes[k]
  put(a.array,m.dust*a.itemSize);a.needsUpdate=true
 }
 b.close()
 v.draw(m.t)
 return true
}

