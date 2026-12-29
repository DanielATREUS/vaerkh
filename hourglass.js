// A throw gets exactly one in-memory branch point. The persistent ledger
// is deliberately separate. Nothing here visits the player's save slots.
// Keep the original objects: house owners, witnesses, spare parts and ropes
// all refer to one another; giving any one of them a new identity is a bug.
const spare='fallbody scar delay start fromQ bend duration drag hover impacted opened fuse detonated defused held shielded'.split(' ')
const stateOfGame='t elapsed stage feedback notice noticeUntil noticeArg points subnote lastRebuild heat combo streak lastKill blastLight'.split(' ')
const stride=18
function stoneMemory(w,visit){
 const nodes=w.nodes,memory=new Float64Array(nodes.length*stride),special=new Map()
 for(let i=0;i<nodes.length;i++){
  const n=nodes[i],j=i*stride
  n.p.toArray(memory,j);n.q.toArray(memory,j+3);n.v.toArray(memory,j+7);n.w.toArray(memory,j+10)
  memory[j+13]=n.hp;memory[j+14]=n.age;memory[j+15]=n.hit;memory[j+16]=n.state;memory[j+17]=n.stamp
  if(n.state||n.hp!==n.max||n.scar||n.opened||n.fuse||n.detonated||n.defused||n.held||n.shielded||n.anchor||n.pane>=0){
   const f={}
   for(const k of spare)if(Object.hasOwn(n,k)){f[k]=n[k];visit(n[k])}
   special.set(n,f)
  }
 }
 return ()=>{
  for(let i=0;i<nodes.length;i++){
   const n=nodes[i],j=i*stride
   if(n.state||memory[j+16]||n.hp!==memory[j+13]||n.opened||n.scar||n.fuse||n.detonated||n.defused||n.held||n.shielded||n.anchor||n.pane>=0||special.has(n)){
    const row=special.get(n)
    for(const k of spare)if(row&&Object.hasOwn(row,k))n[k]=row[k]
     else if(Object.hasOwn(n,k))delete n[k]
   }
   n.p.fromArray(memory,j);n.q.fromArray(memory,j+3);n.v.fromArray(memory,j+7);n.w.fromArray(memory,j+10)
   n.hp=memory[j+13];n.age=memory[j+14];n.hit=memory[j+15];n.state=memory[j+16];n.stamp=memory[j+17]
   n.lastRay=-1
  }
 }
}
function smallParts(d){
 // The two per-cell lists are indexes, not a second set of fragments.
 // Preserve the actual footprint of every pre-existing layer, including
 // thin plates which a reconstruction from the footprint might discard.
 const list=d.rest.concat(d.flying),data=new Float64Array(list.length*20),feet=[]
 const sizes=[]
 let size=0
 for(let j=0;j<list.length;j++){
  const e=list[j],i=j*20
  e.p.toArray(data,i);e.q.toArray(data,i+3);e.v.toArray(data,i+7);e.w.toArray(data,i+10)
  data[i+13]=e.age;data[i+14]=e.hits;data[i+15]=e.rest;data[i+16]=e.ceiling;data[i+17]=e.intensity??0
  feet.push(e.foot)
  for(const key of ['contact','ridge']){
   let n=0
   for(let p=e[key];p;p=p.next)n++
   sizes.push(n);size+=n
  }
 }
 const layer=new Float64Array(size*2)
 let at=0
 for(let i=0;i<list.length;i++){
  const e=list[i]
  for(const key of ['contact','ridge']){
   for(let p=e[key];p;p=p.next){layer[at++]=p.key;layer[at++]=p.height}
  }
 }
 return ()=>{
  d.grid.clear();d.bed.clear()
  let at=0
  for(let j=0;j<list.length;j++){
   const e=list[j],i=j*20
   e.p.fromArray(data,i);e.q.fromArray(data,i+3);e.v.fromArray(data,i+7);e.w.fromArray(data,i+10)
   e.age=data[i+13];e.hits=data[i+14];e.rest=data[i+15];e.ceiling=data[i+16];e.intensity=data[i+17];e.foot=feet[j]
   e.contact=null;e.ridge=null
   for(let k=0;k<2;k++){
    const count=sizes[j*2+k],last=at+2*count
    for(let n=last-2;n>=at;n-=2)(k?d.grid:d.bed.cells).add(e,layer[n],layer[n+1],k?'ridge':'contact')
    at=last
   }
  }
 }
}
export function keepInstant(r){
 const g=r.g,w=r.world,d=r.faults.debris,fx=g.fx
 const skip=new Set([g,r.bank,r.road,r.index,r.sky,r.frustum,r.sphere,r.matrix,d.kit,d.grid,d.bed,
  w.nodes,w.roots,w.queue,w.targets,w.points,w.rayGrid,...w.nodes,...g.bank.pools.values(),...d.rest,...d.flying])
 const restore=[],random=[r.r,w.rand,r.faults.rng,d.rng,fx.r,g.vary].filter(x=>x?.state).map(x=>[x,x.state()])
 const fields=(o,keys)=>{const a=keys.map(k=>o[k]);restore.push(()=>keys.forEach((k,i)=>o[k]=a[i]));a.forEach(visit)}
 function visit(o){
  if(!o||typeof o!=='object'||skip.has(o))return
  skip.add(o)
  if(o.isVector3||o.isQuaternion||o.isVector2||o.isMatrix4||o.isVector4){
   const m=o.clone();restore.push(()=>o.copy(m));return
  }
  if(Array.isArray(o)){
   const a=o.slice()
   restore.push(()=>{o.length=a.length;for(let i=0;i<a.length;i++)o[i]=a[i]})
   a.forEach(visit);return
  }
  if(o instanceof Set||o instanceof Map){
   const a=Array.from(o)
   restore.push(()=>{o.clear();for(const v of a)o instanceof Set?o.add(v):o.set(v[0],v[1])})
   a.forEach(visit);return
  }
  if(ArrayBuffer.isView(o)){const a=o.slice();restore.push(()=>o.set(a));return}
  const copy={...o}
  restore.push(()=>{
   for(const k of Object.keys(o))if(!Object.hasOwn(copy,k))delete o[k]
   Object.assign(o,copy)
  })
  for(const key of Object.keys(copy))visit(copy[key])
 }
 const stones=stoneMemory(w,visit),chips=smallParts(d)
 visit(r)
 fields(g,stateOfGame);fields(fx,['active','hit','warp','shake','beat','last'])
 fields(g.wire,['strokes','slain','last','cd','dwell','fade'])
 visit(g.view.u.footfall.value);visit(g.blastAt)
 return ()=>{
  for(const fn of restore)fn()
  for(const [f,state] of random)f.restore(state)
  stones();chips()
  w.targets.length=0;w.queue.length=0;r.road.rev=-1
  r.keys.clear();r.touchWalk.x=r.touchWalk.y=0
  r.g.wire.cancel();r.gripped=null;r.prediction=null;r.hover=null
 }
}

