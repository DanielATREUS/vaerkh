// Time branching for the sandbox. At every intervention + every quarter second,
// store the active rigid bodies in compact 64-bit records. Static geometry is
// shared. The original, full precision solver covers the gap between samples.
import {V,Q,clamp} from './forge.js'
import {FIXED,FALL,SEEK,HOME} from './ruin.js'
import {cyan,fire,gold,white} from './effects.js'
const DT=1/90, WIDTH=21
function pack(w){
 const list=w.moving
 const data=new Float64Array(list.length*WIDTH)
 let i=0
 for(const n of list){
  data[i++]=n.id;data[i++]=n.state;data[i++]=n.age;data[i++]=n.delay;data[i++]=n.hit
  data[i++]=n.hp;data[i++]=n.drag||0;data[i++]=n.hover||0
  n.p.toArray(data,i);i+=3;n.q.toArray(data,i);i+=4
  n.v.toArray(data,i);i+=3;n.w.toArray(data,i);i+=3
 }
 return {seed:w.rand.state(),elapsed:w.elapsed,fallen:[...w.fallen],recovered:[...w.recovered],data}
}
function restore(w,s){
 for(const n of w.moving){
  n.state=FIXED;n.age=0;n.hit=0;n.hp=n.max;n.p.copy(n.origin);n.q.copy(n.oq)
  n.v.setScalar(0);n.w.setScalar(0);n.instrumented=false
 }
 w.moving.length=0;w.dirty=false;w.rand.restore(s.seed)
 w.elapsed=s.elapsed;w.fallen=[...s.fallen];w.recovered=[...s.recovered]
 let i=0,d=s.data
 while(i<d.length){
  const n=w.nodes[d[i++]]
  n.state=d[i++];n.age=d[i++];n.delay=d[i++];n.hit=d[i++]
  n.hp=d[i++];n.drag=d[i++];n.hover=d[i++]
  n.p.fromArray(d,i);i+=3;n.q.fromArray(d,i);i+=4
  n.v.fromArray(d,i);i+=3;n.w.fromArray(d,i);i+=3
  n.instrumented=true;w.moving.push(n)
 }
 w.broken=w.moving.length
}
export class Echo{
 constructor(g){
  this.g=g;this.frame=0;this.length=0;this.points=[];this.frames=new Map()
  this.orbit=false;this.running=false;this.slow=false;this.rebuilding=false;this.count=0
  this.zoom=1;this.pitch=.106;this.yaw=.109;this.look=V(0,7.357,-9.991)
  this.limit=90*20;this.seekTo=-1;this.quanta=0;this.label=''
  for(const w of [g.abbey,g.district])for(const n of w.nodes){
   // The sabbath is outside combat. All initially visible load paths can break.
   n.shielded=false
   n.origin.copy(n.p);n.oq.copy(n.q)
  }
  g.wire.parts.keep=true
  this.stamp(null)
 }
 stamp(action){
  const g=this.g
  this.frames.set(this.frame,{a:pack(g.abbey),d:pack(g.district),action,strokes:g.wire.strokes,
   count:this.count,pairs:g.wire.parts.pairs,caps:g.wire.parts.caps,broken:g.wire.slain})
 }
 load(s){
  const g=this.g
  restore(g.abbey,s.a);restore(g.district,s.d)
  g.t=g.elapsed=g.stage=this.frame*DT;g.wire.strokes=s.strokes;this.count=s.count
  g.wire.parts.pairs=s.pairs;g.wire.parts.caps=s.caps;g.wire.slain=s.broken
 }
 branch(){
  if(this.frame>=this.limit)return false
  const g=this.g
  // Future meshes must remain available until the player actually intervenes.
  if(this.frame<this.length){
   this.points=this.points.filter(i=>i<=this.frame)
   for(let i of this.frames.keys())if(i>this.frame)this.frames.delete(i)
   const f=g.wire.parts
   f.halves=f.halves.filter(pair=>{
    if(pair.n.state!==FIXED)return true
    f.release(pair);return false
   })
  }
  this.length=this.frame
  return true
 }
 commit(action){
  // Separate consecutive edits by at least one solver step. Frame zero stays pristine.
  this.frame++;this.advance()
  this.count++;this.length=this.frame;this.points.push(this.frame);this.stamp(action)
  this.running=true;this.label='';this.ended=false
 }
 call(){
  const g=this.g
  if(!g.abbey.panes.some(n=>n.state===FALL)||!this.branch())return
  g.abbey.recall();g.fx.wave(this.look,12.67,cyan,.89,1.3)
  this.commit({type:'call'})
 }
 advance(){
  const g=this.g
  g.t=g.elapsed=g.stage=this.frame*DT
  g.abbey.step(DT);g.district.update(DT,0)
 }
 seek(value){
  const g=this.g
  this.running=false;this.rebuilding=true;this.label='';this.seekTo=-1
  g.wire.cancel();g.wire.cd=g.wire.fade=0;g.blastLight=0;g.fx.reset()
  const at=clamp(Math.round(value),0,this.length)
  this.frame=at
  while(!this.frames.has(this.frame))this.frame--
  this.load(this.frames.get(this.frame))
  while(this.frame<at){this.frame++;this.advance()}
  this.rebuilding=false
 }
 toggle(){
  if(this.frame===this.limit)this.seek(0)
  this.running=!this.running;this.ended=false
 }
 tick(dt){
  const g=this.g
  if(this.seekTo>=0)this.seek(this.seekTo)
  if(g.wire.down||!this.running)return
  if(this.slow&&++this.quanta%4!==0)return
  if(this.frame>=this.limit){this.running=false;return}
  this.frame++
  const key=this.frames.get(this.frame)
  if(key?.action){
   const a=key.action
   this.load(key)
   if(a.type==='call'){g.fx.wave(this.look,12.67,cyan,.89,1.3);g.sfx.play('call',.96)}
   else{
    g.sfx.play('chain',.885,1.38)
    for(let i=1;i<a.trace.length;i++){
     g.fx.trace(a.trace[i-1],a.trace[i],white,.062,.27,1.74)
     g.fx.trace(a.trace[i-1],a.trace[i],fire,.242,.4,1.041)
    }
    for(const p of a.hit)g.fx.burst(p,gold,13,.893)
   }
  }else this.advance()
  if(this.frame>this.length){
   this.length=this.frame
   if(this.frame%23===0)this.stamp(null)
  }
  g.wire.tick(dt);g.blastLight*=Math.exp(-dt*9.34);g.fx.step(dt)
  if(this.frame===this.limit||this.frame===this.length&&this.frame-(this.points.at(-1)||0)===568){this.running=false;this.ended=true}
 }
 camera(view,asp){
  let r=this.zoom*25.961*Math.max(1,1.31/Math.max(asp,.335)),co=Math.cos(this.pitch)
  const p=V(Math.sin(this.yaw)*co,Math.sin(this.pitch),Math.cos(this.yaw)*co).multiplyScalar(r).add(this.look)
  view.look(p,this.look,46.6,0)
  view.focus.copy(this.look)
  view.u.mist.value=.0328/Math.max(1,r/29.5)
  view.post.exposure.value=.821
 }
}

