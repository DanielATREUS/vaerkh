// In contrast to the incandescent trails, mortar dust absorbs light. Sort
// the puffs back to front and blend them in scene-linear space before bloom.
import {T,V,clamp} from './forge.js'
const vs=`
attribute vec3 centre;
attribute vec4 phase;
attribute vec4 motion;
varying vec2 uv0;
varying vec4 life;
varying vec3 seed;
void main(){
 vec3 p=(viewMatrix*vec4(centre,1.)).xyz;
 float nearFade=smoothstep(.15,.55+phase.x*.47,-p.z);
 vec2 d=position.xy*phase.x;
 d.y*=motion.z;
 float cs=cos(motion.x),sn=sin(motion.x);
 uv0=position.xy;
 seed=vec3(motion.y,cs,sn);
 life=vec4(phase.y*nearFade,phase.z,phase.w,motion.w);
 gl_Position=projectionMatrix*vec4(p.xy+d,p.z,1.);
}`
const fs=`
uniform sampler2D grain;
varying vec2 uv0;
varying vec3 seed;
varying vec4 life;
void main(){
 float radius=dot(uv0,uv0);
 if(radius>1.) discard;
 vec2 v=uv0;
 vec2 st=mat2(seed.y,-seed.z,seed.z,seed.y)*v;
 vec2 p=st*(.207-.034*life.y)+vec2(seed.x,seed.x*.422-.093*life.y);
 vec2 swirl=texture2D(grain,p*.917).rg-.5;
 float n=texture2D(grain,p+.123*swirl+vec2(.047*life.y,0.)).r;
 float a=texture2D(grain,p*2.347+vec2(.431,-.186*life.y)).g;
 float veins=.59*n+.354*swirl.x+.136*a+.136;
 float d=smoothstep(.011,.773,(1.-radius)*.726+1.09*(veins-.478));
 float alpha=d*life.x*clamp((1.-radius)*3.1,0.,1.);
 vec3 cold=mix(vec3(.026,.028,.038),vec3(.178,.151,.137),clamp(.19+v.y*.41+.77*veins,0.,1.));
 float side=pow(max(0.,1.-d),.846)*(.64+.36*v.y);
 vec3 rim=vec3(.284,.157,.102)*side*(.817+.581*veins);
 float warmth=clamp(life.z,0.,1.)*(.73-.421*v.y);
 vec3 scatter=cold+rim+vec3(.84,.24,.055)*warmth*(.316+.751*n);
 gl_FragColor=vec4(scatter*life.w,clamp(alpha,0.,.935));
}`
export class Dust {
 constructor(view){
  const g=this.geo=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2)
  g.setIndex(quad.index)
  g.setAttribute('position',quad.getAttribute('position'))
  for(let key of ['centre','phase','motion'])g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(228*(key==='centre'?3:4)),key==='centre'?3:4).setUsage(T.DynamicDrawUsage))
  const mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{grain:view.u.grain},transparent:true,depthWrite:false,depthTest:true})
  const mesh=new T.Mesh(g,mat)
  g.instanceCount=0;mesh.renderOrder=12;mesh.frustumCulled=false;view.effects.add(mesh)
  this.mesh=mesh
 }
 begin(){this.mesh.visible=false}
 submit(all,camera,q){
  if(!all.length)return
  const forward=camera.getWorldDirection(V()),d=forward.dot(camera.position)
  const g=this.geo,a=g.attributes
  for(let u of all)u.z=u.p.dot(forward)-d
  const list=all.filter(u=>u.z>.119&&u.z<51).sort((a,b)=>a.z-b.z)
  const count=Math.min(list.length,q===0?57:q===1?101:214)
  for(let i=0;i<count;i++){
   const k=list[count-i-1],s=clamp(k.t/k.life),dia=k.size*(.212+1.377*Math.sqrt(s)+.247*s)
   const f=Math.min(1,k.t*12)*Math.pow(1-s,1.31)
   a.centre.setXYZ(i,k.p.x,k.p.y,k.p.z)
   a.phase.setXYZW(i,dia,k.density*f,s,k.heat*Math.exp(-k.t*2.061))
   a.motion.setXYZW(i,k.angle+k.spin*s,k.seed,k.aspect,k.tint)
  }
  g.instanceCount=count;this.mesh.visible=count>0
  if(count)for(const key of ['centre','phase','motion'])a[key].needsUpdate=true
 }
}
