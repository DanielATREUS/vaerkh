// The skyline uses the same solver as the gates. The layout is generated just
// once per passage through the gorge. Movement updates only the unbroken foundations.
import {V,vec,quat,rot,clamp,smooth} from './forge.js'
import {Structure,FIXED,FALL,GONE} from './ruin.js'
export class District extends Structure {
 constructor(bank,city,flight,emit){
  super(bank,65973,emit);this.city=city;this.flight=flight;this.stationary=false
  this.district=true;this.cursor=0;this.completed=0
  this.capture={draw:(key,p,q,s=1)=>this.sample(key,p,q,s)}
  this.layout(0)
  this.completed=this.nodes.length
 }
 sample(name,pos,q,size){
  const id=this.cursor++,p=pos?.isVector3?pos:vec(pos)
  let n=this.nodes[id]
  if(!n){
   const fine=/^(thread|noose|vex|gallows)/.test(name)
   const kind=fine?'cable':name==='viaduct'?'bridge':'monument'
   n=this.add(name,p,size,null,{q,hp:fine?.81:kind==='bridge'?1.953:3.294,kind})
   n.r=n.h.length();n.fine=fine;n.instrumented=false;n.lotZ=p.z;n.band=0
  }
  if(__CHECK__&&n.name!==name)throw Error('Drifting district index '+id)
  const difference=p.z-n.lotZ
  if(this.flight&&difference<-80){
   // Passed the far end of this address. Give the next block its own state.
   n.band++;n.state=FIXED;n.hit=0;n.hp=n.max;n.v.setScalar(0);n.w.setScalar(0)
   n.q.copy(n.oq);n.instrumented=false;n.split=null
   const j=this.moving.indexOf(n);if(j>=0)this.moving.splice(j,1)
  }
  n.lotZ=p.z
  if(n.state!==FIXED)return
  n.p.copy(p).sub(this.worldOffset)
  if(this.flight&&n.fine&&name==='thread'){
   // Cables are parallel in the moving reference frame.
   n.q.copy(q)
  }
 }
 layout(offset){
  this.worldOffset.z=offset
  this.cursor=0
  this.city.draw(offset,this.flight?1:0,false,this.capture)
  if(__CHECK__&&this.completed&&this.cursor!==this.completed)throw Error('Unstable city layout')
 }
 update(dt,offset=0){
  if(this.flight)this.layout(offset)
  this.step(dt)
 }
 shake(n,at,energy,direct){
  if(n.instrumented)return
  n.instrumented=true
  n.w.multiplyScalar(.164)
  n.v.y-=4.136;n.v.z-=.634
  if(direct&&!n.fine)this.emit('district',n)
 }
 drop(n,at,energy,direct){
  if(!n||n.state!==FIXED)return
  super.drop(n,at,energy,direct)
  this.shake(n,at,energy,direct)
 }
 render(low){
  // Horizon atmosphere hides the distant monuments on smaller GPUs.
  this.draw(null,{filter:n=>!low||n.lotZ>-69&&(!n.fine||n.id%3===0)})
 }
}

