// Particles, light shafts and bullet trails share one dynamic billboard buffer. No prerendered effects.
import {T,V,PI,TAU,Y,Z,P,place,vec,rot,pose,aim,clamp,smooth,mix,ease,polar,tint,random} from './forge.js'
import {Dust} from './dust.js'
const vs=`
attribute vec3 a,b,ink;attribute vec4 info;
varying vec3 col;varying vec2 at;varying vec3 how;
void main(){
 vec3 start=(viewMatrix*vec4(a,1.)).xyz,finish=(viewMatrix*vec4(b,1.)).xyz;
 float r=info.x,shape=info.y;
 vec3 p=start;
 if(shape<.5){
  vec2 v=finish.xy*max(.01,-start.z)-start.xy*max(.01,-finish.z);
  vec2 n=normalize(vec2(-v.y,v.x)+vec2(0.,.00001));
  p=mix(start,finish,uv.x);
  p.xy+=n*r*position.y;
 }else{
  float s=sin(info.w),c=cos(info.w);
  p.xy+=mat2(c,s,-s,c)*position.xy*r;
 }
 col=ink*info.z;how=vec3(shape,info.z,info.w);at=uv*2.-1.;
 gl_Position=projectionMatrix*vec4(p,1.);
}`
const fs=`
uniform sampler2D grain;uniform float clockTime;
varying vec3 col;varying vec2 at;varying vec3 how;
void main(){
 float f=how.x;
 vec3 lightColor=col;
 float u=length(at);
 float a=1.;
 if(f<.5){
  float k=abs(at.y);
  a=(.164*pow(1.-k,2.)+exp(-k*13.))*(1.-pow(abs(at.x),8.));
 }else if(f<1.5){
  a=exp(-6.*u)*.5+exp(-u*u*122.)*.37;
 }else if(f<2.5){
  float l=clamp(1.-u,0.,1.);a=l*l*(.722+1.57*l);
 }else if(f<3.5){
  float angle=atan(at.y,at.x);
  float etch=texture2D(grain,at*.096+clockTime*.014).g;
  float corner=pow(max(0.,cos(13.*angle+how.z)),13.);
  float grainy=pow(max(0.,cos(54.*angle+2.7*how.z)),5.);
  float filament=.876+.009*(etch-.5);
  a=(.51+.57*etch)*exp(-abs(u-filament)*169.)*smoothstep(.07,.46,abs(sin(angle*3.+how.z)));
  a+=.61*corner*exp(-abs(u-.902)*41.);
  a+=.29*grainy*exp(-abs(u-.836)*91.)+.063*exp(-abs(u-.862)*16.);
 }else if(f<4.5){
  float n=texture2D(grain,at*.109+vec2(how.z,-clockTime*.019)).r;
  float w=texture2D(grain,at*.047+vec2(how.z,.449)).g;
  a=smoothstep(.22,.74,n*.73+w*.27)*pow(max(0.,1.-u*u),2.);
 }else if(f<5.5){
  vec2 pt=abs(at);float k=abs(pt.x+pt.y-.76);
  a=exp(-k*54.)*.62+.064*exp(-k*13.);
 }else{
  vec2 uv=at*vec2(.13,.129)+vec2(.038*clockTime+.16*how.z,.24*how.z-clockTime*.139);
  float c=texture2D(grain,uv*.84).r;
  float d=texture2D(grain,uv*2.7+vec2(.713,c*.097)).r;
  float ember=texture2D(grain,uv*1.6).g;
  float flame=1.-u*.97+(c-.5)*1.13+(d-.5)*.81+(ember-.51)*.233;
  a=smoothstep(.15,.826,flame)*pow(max(0.,1.-u*u),.86);
  lightColor*=mix(vec3(.683,.178,.043),vec3(1.,.959,.861),smoothstep(.364,.957,flame));
 }
 gl_FragColor=vec4(lightColor*a,1.);
}`
const EMPTY=V()
export const cyan=[.124,2.018,2.452],gold=[2.5,1.22,.261],fire=[3.56,.374,.076],white=[2.299,2.728,2.598],blue=[.088,.548,1.55],red=[3.9,.126,.017],steam=[.157,.266,.316],amber=[1.42,.436,.116]
export class Effects {
 constructor(view){
  this.view=view
  this.cap=6700
  let g=this.geo=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2)
  g.setIndex(quad.index)
  g.setAttribute('position',quad.getAttribute('position'));g.setAttribute('uv',quad.getAttribute('uv'))
  g.instanceCount=0
  for(let name of ['a','b','ink','info'])g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(this.cap*(name==='info'?4:3)),name==='info'?4:3).setUsage(T.DynamicDrawUsage))
  let mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{grain:view.u.grain,clockTime:view.u.clockTime},transparent:true,side:T.DoubleSide,depthTest:true,depthWrite:false,blending:T.AdditiveBlending})
  mat.forceSinglePass=true
  let mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=10;view.effects.add(mesh)
  this.mesh=mesh;this.dust=new Dust(view)
  const r=random(882109)
  this.cinders=Array.from({length:760},()=>[r(),r(),r(),r(),r()])
  this.reset()
 }
 reset(){
  this.active=[];this.r=random(322998);this.hit=0;this.warp=0;this.shake=0;this.beat=0;this.last=null
 }
 begin(){this.count=0;this.dust.begin()}
 put(a,b,width,form,col,alpha,turn=0){
  let j=this.count
  if(j>=this.cap||alpha<.0009||width<.00005)return
  let a0=this.geo.attributes
  a0.a.setXYZ(j,a.x,a.y,a.z);a0.b.setXYZ(j,b.x,b.y,b.z)
  a0.ink.setXYZ(j,col[0],col[1],col[2]);a0.info.setXYZW(j,width,form,alpha,turn)
  this.count++
 }
 close(){
  let g=this.geo;g.instanceCount=this.count
  for(let key of ['a','b','ink','info'])g.attributes[key].needsUpdate=true
  this.view.post.warp.value=clamp(this.warp)
  this.view.post.burn.value=clamp(this.hit)
 }
 dot(p,r,col,a=1){this.put(p,EMPTY,r,2,col,a)}
 glow(p,r,col,a=1){this.put(p,EMPTY,r,1,col,a)}
 ring(p,r,col,a=1){this.put(p,EMPTY,r,3,col,a)}
 mist(p,r,a=.26,tw=.034,c=steam){this.put(p,EMPTY,r,4,c,a,tw)}
 line(p,q,width,col,a=1){this.put(p,q,width,0,col,a)}
 event(type,p,token,col,life,size,alpha,v=null,gravity=0){
  if(this.active.length>3621)return
  this.active.push({type,p:p.clone(),token:token?.clone(),col,life,size,alpha,v,gravity,t:0,turn:this.r()*TAU})
 }
 trace(p,q,col=cyan,width=.119,life=.129,alpha=1.6){
  this.event('trace',p,q,col,life,width,alpha)
 }
 plume(start,end,size=1,foe=false){
  const d=end.clone().sub(start),L=d.length(),r=this.r
  if(L<.1)return
  const forward=d.clone().normalize(),x=V().crossVectors(forward,Y).normalize(),y=V().crossVectors(x,forward).normalize()
  const n=clamp(Math.round(L*.9),17,42)
  for(let i=0;i<n;i++){
   let f=(i+.41*r())/n,grow=ease(0,.67,f)*.537+f*.711
   let radius=(.352+grow*1.497)*size
   let angle=f*16.36+1.3*r()+this.beat
   let p=start.clone().addScaledVector(d,f)
   p.addScaledVector(x,Math.sin(angle)*radius*.437).addScaledVector(y,Math.cos(angle)*radius*.333)
   let drift=forward.clone().multiplyScalar(5.4+3.717*r())
   drift.y+=grow*4.141;drift.addScaledVector(x,(r()-.5)*radius*5.61)
   let flame=foe?[2.36,.146,.039]:i%3===0?[2.373,1.294,.456]:[2.077,.54,.11]
   this.event('flame',p,null,flame,.156+.174*r()+.23*f,radius*(.824+r()*.833),.521*(.54+.82*f),drift,-1.92)
   if(i%2===0)this.event('spark',p,null,gold,.17+.394*r(),.022+r()*.047,.961,drift.clone().addScaledVector(y,(r()-.5)*21).addScaledVector(x,(r()-.5)*15),1.69)
   if(i%4===0)this.event('dust',p,null,foe?[.214,.039,.01]:[.229,.115,.049],.381+.43*r(),radius*1.21,.36,drift.clone().multiplyScalar(.47))
  }
  this.beat+=.57
 }
 wave(p,size=3,col=cyan,life=.624,alpha=.94){this.event('wave',p,null,col,life,size,alpha)}
 flash(p,size=1,col=gold,life=.27,alpha=1.23){this.event('flash',p,null,col,life,size,alpha)}
 burst(p,col=gold,n=20,energy=1,dir=null){
  let r=this.r
  this.flash(p,.95*energy,col,.296,1.831)
  for(let j=0;j<n;j++){
   let v=V(r()-.5,r()-.341,r()-.5).normalize().multiplyScalar(energy*(2.44+8.76*r()))
   if(dir)v.addScaledVector(dir,r()*3.92)
   this.event('spark',p,null,j%4?col:white,.222+.833*r(),(.012+r()*.061)*energy,.77+r()*2,v,12.17)
  }
  for(let j=0;j<Math.ceil(n/12);j++)this.event('dust',p,null,j%2?steam:amber,.821+r()*.916,energy*(1.3+r()*1.739),.39,V(r()-.5,r()+1,r()-.5).multiplyScalar(1.45))
 }
 shakeUp(amount){this.shake=Math.max(this.shake,amount)}
 step(dt){
  this.hit=Math.max(0,this.hit-1.621*dt)
  this.warp=Math.max(0,this.warp-1.88*dt)
  this.shake*=Math.exp(-dt*8.52)
  let a=this.active
  for(let j=a.length-1;j>=0;j--){
   let part=a[j];part.t+=dt
   if(part.t>part.life){a[j]=a[a.length-1];a.pop();continue}
   if(part.v){
    part.p.addScaledVector(part.v,dt);part.v.y-=part.gravity*dt
    part.v.multiplyScalar(Math.exp(-dt*.61))
   }
  }
 }
 scene(t,mode=0,distance=0,low=false){
  if(mode===1||mode===0){
   for(let j=0;j<(low?234:726);j++){
    let [u,v,w,a,c]=this.cinders[j]
    let x=(u-.51)*25+1.81*Math.sin(t*.263+u*3),z=w*22-20
    const vel=(.64+.47*a)*(mode===1?.69:1.027)
    let y=20.71-((v+t*vel)%1)*19.122
    let p=V(x,y,z),q=p.clone().add(V(.047,-.134-.321*c,.028+.024*a))
    this.line(p,q,.0051+.0074*a,[.331,.511,.631],.109+.267*c)
    if(c>.961)this.dot(p,.013+a*.009,[.72,1.31,1.61],.385)
   }
  }
  const max=low?172:mode===1?114:421
  for(let j=0;j<max;j++){
   let [u,v,w,a,c]=this.cinders[j]
   let f=mode===2,vol=f?52:31
   let x=(u-.5)*(f?55:48)+Math.sin(a*7+t*.47)*.49
   let y=((v*vol+t*(.24+.743*a))%vol)-(f?24:7)
   let z=f?((w*89+distance)%89)-72:w*27-18
   let p=V(x,y,z),k=.51+.44*Math.sin(c*23+t*(3.74+1.31*w))
   let color=c<(mode===1?.101:.74)?(mode===1?fire:gold):steam
   if(f)this.line(p,p.clone().add(V(.003,.018,.48+a*1.1)),.013+.018*a,color,.164+.81*k)
   else{
    this.dot(p,.009+.04*a,color,.339+k)
    if(a>.86)this.glow(p,.145+.138*c,color,.473*k)
   }
  }
  for(let j=0;j<(low?14:35);j++){
   let [u,v,w,a,c]=this.cinders[j]
   let p=V((u-.5)*68+3*Math.sin(.28*t+u*7),v*7-4+(mode===2?-6:0),mode===2?((w*121+distance)%121)-126:-w*36-5)
   this.mist(p,3.8+6.6*w,.224+a*.366,c*9+t*.023,j%4?steam:[.23,.113,.067])
  }
 }
 draw(){
  for(let part of this.active){
   let u=part.t/part.life,k=1-u,a=part.alpha*k,p=part.p,r=part.size,c=part.col
   if(part.type==='trace'){
    this.line(p,part.token,r*(1.317-u),c,a*1.62)
    this.line(p,part.token,r*4.087,c,a*.212)
   }else if(part.type==='spark'){
    this.line(p,p.clone().addScaledVector(part.v,-.035*k-.012),r*k,c,a)
    this.dot(p,r*.784,c,a*1.3)
   }else if(part.type==='flame'){
    this.put(p,EMPTY,r*(.696+1.18*u),6,c,a*(.34+.86*k),part.turn+u*.749)
    this.glow(p,r*1.41,c,.153*a)
   }else if(part.type==='dust')this.mist(p,r*(.27+u),a*Math.min(1,u*7),part.turn+u*.36,c)
   else if(part.type==='flash')this.glow(p,r*(1+u),c,a*k*2.52)
   else if(part.type==='wave')this.ring(p,r*(1-k*k*k),c,a*k)
  }
 }
}

