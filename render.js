// Custom linear HDR pipeline. The environment, metals, cloud field and eclipse are generated in real time.
import {T,V,M,Q,clamp,random,mix} from './forge.js'
const shader=(strings,...args)=>String.raw({raw:strings},...args)
const data=(value)=>({value})
function grainAtlas(){
 const res=512, r=random(437), a=new Uint8Array(res*res*4)
 const field=new Float32Array(res*res);for(let i=0;i<field.length;i++)field[i]=r()
 const at=(x,y)=>(x&511)+((y&511)<<9)
 const p=(x,y)=>field[at(x,y)]
 function value(x,y,n){
  let a=x*n/res,b=y*n/res,ix=a|0,iy=b|0,t=a-ix,u=b-iy
  t=t*t*(3-2*t);u=u*u*(3-2*u)
  let nx=(ix+1)%n,ny=(iy+1)%n
  return mix(mix(p(ix,iy),p(nx,iy),t),mix(p(ix,ny),p(nx,ny),t),u)
 }
 for(let y=0;y<res;y++)for(let x=0;x<res;x++){
  let i=at(x,y)*4
  a[i]=255*(.45*value(x,y,8)+.26*value(x,y,16)+.14*value(x,y,32)+.08*value(x,y,64)+.045*value(x,y,128)+.025*value(x,y,256))
  a[i+1]=255*(.44*value(x,y,64)+.27*value(x,y,128)+.17*value(x,y,256)+.12*p(x,y))
  a[i+2]=255*p(x,y)
  a[i+3]=255*(.4*value(x,y/8,256)+.25*value(x,y/8,512)+.35*r())
 }
 const tex=new T.DataTexture(a,res,res)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true;return tex
}
// Blue noise-sized water beads, pitting and multidirectional tool marks. RG = a tangent normal, B = wetness, A = scratch.
function weatherMap(){
 const size=1024,mask=size-1,r=random(345103),a=new Uint8Array(size*size*4)
 for(let i=0;i<a.length;i+=4){a[i]=a[i+1]=128}
 const idx=(x,y)=>4*((x&mask)+size*(y&mask))
 for(let i=0;i<2720;i++){
  const x=r()*size|0,y=r()*size|0,rad=.73+Math.pow(r(),4)*4.872,h=rad*(1.12+r()*.5),edge=Math.ceil(h+1)
  for(let j=-edge;j<=edge;j++)for(let k=-edge;k<=edge;k++){
   let u=k/rad,v=j/h,m=u*u+v*v
   if(m>1)continue
   let id=idx(x+k,y+j)
   a[id]=128+122*u;a[id+1]=128+122*v;a[id+2]=255*Math.min(1,4-4*m)
  }
 }
 for(let i=0;i<3800;i++){
  const x=r()*size,y=r()*size,d=2+Math.pow(r(),5)*76,b=r()>.62?r()*Math.PI:.13*r()+1.29
  let c=Math.cos(b),s=Math.sin(b)
  for(let j=0;j<d;j+=.671){
   const id=idx(Math.floor(x+c*j),Math.floor(y+s*j))+3
   a[id]=Math.max(a[id],255*Math.sin(j*Math.PI/d)*(.471+r()*.529))
  }
 }
 const tex=new T.DataTexture(a,size,size)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true;return tex
}
const vert=shader`
attribute vec3 aTint,aProps;attribute vec4 iFX;
varying vec3 wp,wn,paint,props,local,detailNormal;varying vec4 packet;
#define fx packet
varying vec4 shadowCoord;
uniform mat4 shadowVP;
uniform float clockTime;
void main(){
 mat4 m=modelMatrix*instanceMatrix;
 vec3 p=position;
 if(abs(aProps.b+1.276)<.009){
  float phase=fract(clockTime*1.12+.071*m[3].x+.099*m[3].z);
  float beat=exp(-pow(abs(phase-.217)*22.,2.))+.57*exp(-pow(abs(phase-.404)*27.,2.));
  p.xyz*=1.+vec3(.086,.042,.113)*beat*(1.-smoothstep(.497,.831,abs(p.y)));
 }
 if(iFX.w>-25. && iFX.y<-.204){
  float loss=clamp(-iFX.y-.2,0.,1.);
  float seam=p.y+.713*p.x-.111*p.z;
  float dent=(1.-smoothstep(.0,.11,abs(seam)))*smoothstep(.0,.27,p.z);
  p.z-=.031*loss*dent;
  p.y-=.027*loss*loss*step(seam,0.)*smoothstep(.07,.31,p.z);
 }
 if(iFX.w>=9.98 && iFX.w<=11.01){
  float x=abs(p.x);
  float mask=smoothstep(.147,.217,x)*(1.-smoothstep(.611,.711,x))*smoothstep(.416,.691,p.z);
  float y=p.y-.092-.067*(x-.411);
  float pressure=clamp(iFX.w-10.,0.,1.);
  float brow=(1.-smoothstep(.02,.292,abs(p.y-.303)))*mask;
  float mood=clamp(floor(.5-iFX.x),0.,2.);
  float purse=clamp((-iFX.x-mood)*2.174,0.,1.);
  float sore=1.-abs(mood-1.);
  float anger=max(0.,mood-1.);
  p.y+=brow*(.057*sore-.118*anger)*(.722-x)*2.1;
  float shut=clamp(pressure+.091*sore+.117*anger,0.,1.);
  if(abs(aProps.z+.966)<.004){
   p.y-=(y+.017)*shut;
   p.z-=.078*smoothstep(.62,1.,shut);
  }else if(abs(aProps.z+.92)>.003){
   p.y-=mask*(1.-smoothstep(.061,.177,abs(y)))*shut*(y+.017);
   p.z+=.021*shut*mask*(1.-smoothstep(.061,.147,abs(y)));
  }
  // The seam opens on the isolated voice bus. Skin stretches over the jaw.
  float jaw=iFX.y*(1.-smoothstep(.224,.553,x))*smoothstep(.33,.86,p.z);
  float lower=1.-smoothstep(-.713,-.685,p.y+.077*p.x*p.x);
  float slice=1.-smoothstep(.017,.211,abs(p.y+.698));
  float mouthBand=slice*(1.-smoothstep(.26,.556,x))*smoothstep(.49,.84,p.z);
  p.z+=purse*mouthBand*.057-jaw*(lower*.054+slice*.026);
  p.x*=1.+(.071*iFX.y-.264*purse)*mouthBand;
  p.y+=brow*(.024*iFX.y-.013*purse);
  p.y+=jaw*(slice*.026-lower*.139);
  if(abs(aProps.z+.989)<.002){
   p.y+=jaw*((aTint.y-1.)*.142+lower*.139);
   p.z+=.029*jaw;
  }
  p.y-=.036*sore*slice*smoothstep(.17,.359,x)*(1.-smoothstep(.36,.491,x));
  float faceId=mod(max(0.,floor(iFX.z)),64.);
  float chin=sin(faceId*3.527+.84);
  float mouth=cos(faceId*2.186+.29);
  float cheeks=sin(faceId*7.932+.12);
  float fade=1.-smoothstep(-1.05,-.21,p.y);
  p.y+=fade*(.065*chin-.019);
  p.x*=1.+.094*fade*cheeks+.037*mouth*(1.-smoothstep(-.77,.091,p.y));
  p.z+=smoothstep(.781,.991,p.z)*(.034*mouth+.071*cos(faceId*6.867+2.617)*(1.-smoothstep(.061,.337,x))*(1.-smoothstep(.083,.32,abs(p.y+.188))));
  p.y+=.028*cheeks*p.x*(1.-smoothstep(.414,1.01,abs(p.y)));
 }
 wp=(m*vec4(p,1.)).xyz;
 if(abs(aProps.b+1.23)<.023){
   float t=-position.y;
   float energy=t*t*(1.73+.87*sin(1.039*clockTime+.441*m[3].z));
   wp.x+=energy*(.593+.26*cos(t*15.+clockTime*3.11+m[3].x));
   wp.z+=t*(.398*sin(8.*t+clockTime*3.+m[3].x+position.x*2.7)+.148*cos(21.*t+6.*clockTime));
 }
 mat3 n=mat3(m);
 wn=normalize(n*((normal+vec3(.0000003,.0000004,.0000001))/vec3(dot(n[0],n[0]),dot(n[1],n[1]),dot(n[2],n[2]))));
 paint=aTint;props=aProps;fx=iFX;local=position;detailNormal=normal;
 if(iFX.w>9.98&&iFX.w<11.01){
  fx.xyz=vec3(0.);
  fx.w=10.+floor(iFX.z/64.)/63.;
  if(abs(aProps.z+.966)<.004)fx.w=11.6+fract(iFX.z)-.5;
  if(abs(aProps.z+.989)<.002)fx.w=12.+min(.94,iFX.y);
  float lip=(1.-smoothstep(.008,.035,abs(position.y+.699+.041*position.x*position.x)))*(1.-smoothstep(.171,.354,abs(position.x)))*smoothstep(.777,.925,position.z);
  if(aProps.z>-.931&&aProps.z<-.91)paint.b*=1.-lip*min(1.,iFX.y*3.)*.961;
 }
 if(iFX.w< -25.){
   // Object coordinates in metres, so the scar follows the wall as it turns.
   fx.xyz=position*vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz))-iFX.xyz;
 }
 shadowCoord=shadowVP*vec4(wp+wn*.024,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`
const fog=shader`
uniform float clockTime,mist,warmth,chasm;
uniform vec3 sun,skyHigh,skyMid,skyLow;
uniform sampler2D grain;
vec3 haze(vec3 dir){
 float sunMix=max(0.,dot(dir,sun));
 return mix(skyLow,mix(skyMid,skyHigh,smoothstep(.04,.63,dir.y)),smoothstep(-.4,.05,dir.y))
   + vec3(.039,.004,.002)*pow(sunMix,8.)*warmth + vec3(.124,.015,.006)*pow(sunMix,40.)*warmth;
}
// Integrate a height-dependent, advected cloud deck along the eye ray. The second layer tears against the first.
float fogDeck(vec3 eye,vec3 world){
 vec3 d=world-eye;
 float t=clockTime*.033;
 vec3 p=eye+d*.61;
 vec2 u=(p.xz+vec2(p.y*.168,p.y*.31))*.014;
 vec4 a=texture2D(grain,u+vec2(t*.06,-t*.04));
 vec4 b=texture2D(grain,(eye+d*.86).xy*vec2(.01,.027)+vec2(-t*.047,.01*t)+a.r*.035);
 float v=smoothstep(.215,.696,.43*a.r+.36*b.r+.13*a.g+.08*b.g);
 float h=1.-smoothstep(-7.,9.,p.y-7.*(v-.5));
 return (.31+v*1.12+h*1.92);
}
`
const frag=shader`
varying vec3 wp,wn,paint,props,local,detailNormal;varying vec4 packet,shadowCoord;
vec4 fx;
uniform sampler2D depthLight,weather,scaleMap,carveMap;
uniform vec3 key;
uniform vec4 lightA,lightB,lightC;
uniform vec3 colA,colB,colC;
uniform float shadowOn,shadowPixel,museum;
uniform sampler2D setts,mirrorMap,vitrail,foundry;
uniform mat4 mirrorVP;
uniform float streets,reflectingPass,reflected,drizzle;
uniform vec4 footfall[4];
uniform float planeY;
uniform vec4 lamps[7];
uniform vec3 pigment[7];
${fog}
float shadow(vec3 n){
 if(shadowOn<.5)return 1.;
 vec3 uv=shadowCoord.xyz*.5+.5;
 if(any(greaterThan(abs(uv-.5),vec3(.498))))return 1.;
 float delta=uv.z-(.00026+.0005*(1.-max(0.,dot(n,key))));
 float s=0.;
 for(int i=0;i<8;i++){
  float a=float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*sqrt(float(i)+.5)*shadowPixel*.75;
  s+=smoothstep(-.00018,.00018,textureLod(depthLight,uv.xy+o,0.).x-delta);
 }
 return s*.125;
}
float spec(vec3 R,vec3 L,float gloss){
 return pow(clamp(dot(R,L),.00001,1.),gloss)*(1.+gloss*.074);
}
vec3 light(vec4 p,vec3 col,vec3 n,vec3 R,float gloss){
 vec3 d=p.xyz-wp;float rr=dot(d,d);
 vec3 l=normalize(d);
 return col*(p.w/(1.+rr*.41))*(.052+.63*max(0.,dot(n,l))+.47*spec(R,l,gloss*.46));
}

// Separate BRDF for the organic layer. The charcoal tile is sampled in three local planes.
// Screen derivatives carry its fine displacement through moving joints and nonuniform scales.
vec3 keratin(vec3 n,vec3 v,float dist){
 float id=-props.z;
 float hide=1.-step(2.5,id),horn=step(2.5,id)*(1.-step(3.5,id));
 float tooth=step(3.5,id)*(1.-step(4.5,id)),lip=step(4.5,id)*(1.-step(5.5,id));
 float wet=step(5.5,id)*(1.-step(6.5,id)),iris=step(6.5,id)*(1.-step(7.5,id));
 float pupil=step(7.5,id)*(1.-step(8.5,id)),leather=step(8.5,id);
 float lightEye=iris+pupil;
 vec3 N=abs(normalize(detailNormal));
 vec3 w=pow(N,vec3(3.25));w/=max(.0001,w.x+w.y+w.z);
 vec3 a=local*(.402+.128*leather+.123*horn);
 a+=vec3(.113*sin(local.y*2.166+local.x*.413),.036*cos(local.z*1.41),.042*sin(local.y*3.4+local.x));
 vec2 A=vec2(-a.z,a.y-.22*a.z)+vec2(.311,.284);
 vec2 B=vec2(-a.z,a.x*.916)+vec2(.437,.19);
 vec2 C=vec2(a.x,a.y-.17*a.x)+vec2(.493,.801);
 vec3 sc=texture2D(scaleMap,A).rgb*w.x+texture2D(scaleMap,B).rgb*w.y+texture2D(scaleMap,C).rgb*w.z;
 vec2 p=local.zy+.27*local.xz+.11*local.yx;
 vec4 dirt=texture2D(grain,p*.461);
 vec4 fine=texture2D(grain,vec2(p.x*1.293,p.y*1.927)+.234);
 vec4 water=texture2D(weather,p*.49);
 float high=texture2D(scaleMap,A*2.347+.817).g*w.x+texture2D(scaleMap,B*2.37+.883).r*w.y+texture2D(scaleMap,C*2.53+.66).g*w.z;
 float s=dot(sc,vec3(.299,.58,.121))*.824+high*.176;
 float veins=.4*fine.g+.32*dirt.r+.28*fine.r-.5;
 float black=1.-smoothstep(.056,.203,s+.046*dirt.r);
 float grooves=smoothstep(.03,.6,s);
 // Evaluate height on both sides of each pixel. This avoids visible 2 by 2 derivative tiles.
 vec3 rx=dFdx(wp),ry=dFdy(wp);
 vec3 l1=cross(ry,n),l2=cross(n,rx);
 float det=dot(rx,l1);
 vec2 hD=vec2(0.);
 if(dist<45.){
  vec2 duA=dFdx(A),dvA=dFdy(A),duB=dFdx(B),dvB=dFdy(B),duC=dFdx(C),dvC=dFdy(C);
  float relief=(.072*hide+.053*horn+.019*leather+.002*(lip+tooth));
  for(int j=0;j<2;j++){
   vec2 da=(j==0?duA:dvA)*.582,db=(j==0?duB:dvB)*.582,dc=(j==0?duC:dvC)*.582;
   float x=textureGrad(scaleMap,A+da,duA,dvA).g-textureGrad(scaleMap,A-da,duA,dvA).g;
   float y=textureGrad(scaleMap,B+db,duB,dvB).g-textureGrad(scaleMap,B-db,duB,dvB).g;
   float z=textureGrad(scaleMap,C+dc,duC,dvC).g-textureGrad(scaleMap,C-dc,duC,dvC).g;
   hD[j]=dot(vec3(x,y,z),w)*relief;
  }
 }
 vec3 offset=(hD.x*l1+hD.y*l2)*sign(det)/max(1e-8,abs(det));
 float softness=1.-smoothstep(6.,46.,dist);
 vec3 old=n;
 n=normalize(n-(.524+.492*softness)*offset/(1.+.593*length(offset)));
 float drops=water.b*smoothstep(-.5,.57,n.y+.16)*(1.-smoothstep(.75,17.,dist));
 n=normalize(n+drops*vec3(water.r-.5,water.g-.5,.319-water.g)*.624);
 float up=.5+.5*n.y;
 float u=clamp(dot(n,v),0.,1.);float f=pow(1.-u,3.8);
 vec3 R=reflect(-v,n);
 float sh=shadow(old);
 float ao=clamp(.377+2.06*s+veins,.13,1.14);
 ao=mix(ao,1.,min(1.,lightEye+.833*(wet+lip+tooth)+.35*horn+.6*leather));
 vec3 albedo=paint*paint;
 float tone=clamp(.285+1.946*s+.961*veins,.17,1.381);
 albedo*=mix(1.,tone,hide+.47*horn+.376*leather);
 albedo+=vec3(.003,.004,.005)*hide*grooves;
 albedo*=1.-.46*black*hide;
 albedo+=vec3(.075,.049,.026)*max(0.,dirt.r-.26)*tooth;
 float rough=clamp(props.y+veins*.316+black*.14-.169*drops,.072,.77);
 float exponent=27.+318.*pow(1.-rough,2.);
 vec3 sky=normalize(vec3(-.337,.867,-.261));
 vec3 frost=normalize(vec3(.546,.679,-.497));
 vec3 dim=vec3(.086,.126,.159);
 vec3 day=vec3(.726,.91,1.116);
 float top=max(0.,dot(n,key)),side=max(0.,dot(n,sky));
 vec3 c=albedo*(dim*(.27+.94*up)+
  sh*vec3(.837,1.047,1.32)*top*.848+day*side*.293+vec3(.33,.041,.016)*max(0.,dot(n,sun))*.52);
 vec3 lamps=light(lightA,colA,n,R,exponent)+light(lightB,colB,n,R,exponent)+light(lightC,colC,n,R,exponent);
 c+=lamps*(albedo*.15+vec3(.027));
 float edgeLight=pow(max(.0001,dot(R,normalize(vec3(-.571,1.,.04)))),18.);
 c+=day*(.148*pow(max(0.,dot(n,normalize(vec3(-.713,.51,.843)))),3.)+.113*edgeLight)*(.37+1.91*s)*(.41+.59*sh);
 c+=vec3(.016,.023,.025)*grooves*up*(.334+.666*sh);
 c+=vec3(.024,.031,.033)*pow(1.-u,2.)*smoothstep(.085,.42,high);
 float wetness=clamp(.071+(s-.126)*.48+drops*.092+f*.947+.021*tooth,.043,.793);
 float v1=spec(R,key,exponent)*(.162+.837*sh);
 float v2=spec(R,sky,exponent*.29);
 float window=pow(max(0.,dot(R,normalize(vec3(.244,.836,-.499)))),12.);
 float face=pow(max(.0001,dot(R,normalize(vec3(.166,.813,.413)))),19.);
 float glow=.383*pow(max(0.,R.y+.06),4.);
 vec3 longLight=mix(vec3(.064,.094,.146),vec3(.558,.792,1.093),smoothstep(.44,.938,R.y));
 vec3 reflection=longLight*(.118+glow*.613+.166*face)+day*(.097*window+.226*v1+.197*v2);
 float rim=pow(1.-clamp(dot(old,v),0.,1.),3.174);
 c+=wetness*reflection*(.683+.317*sh)*(.934+.94*drops+1.47*wet)*(.49+2.821*high);
 c+=.016*vec3(.63,.888,1.)*pow(max(.0,dot(n,normalize(vec3(.597,.328,.724)))),2.)*grooves;
 c+=day*(rim*.189)*(side*.714+.416*top+.182);
 c+=vec3(.349,.081,.017)*sin(2.91*local.z+local.x*.73)*.014*lip;
 c+=vec3(.07,.014,.002)*lip*max(0.,dot(n,v))*.23;
 c*=clamp(ao*(.43+.837*props.x),.068,1.228);
 if(tooth>.5){
   vec4 fibers=texture2D(grain,vec2(p.x*3.47,p.y*.193));
   float enamel=pow(.38+.71*fibers.g+.293*high+.18*(veins+.42),2.);
   c+=.079*albedo*(.72+.66*up)*enamel;
   c+=vec3(.083,.075,.061)*f*(.36+.63*glow);
   c+=vec3(.021,.043,.063)*spec(R,normalize(vec3(.34,.57,.886)),34.);
   c*=vec3(1.,1.02,1.087)*(.726+.351*enamel);
 }
 if(lightEye>.5){
   vec2 eye=(paint.xy-.5)*vec2(2.84,1.63);
   float rad=length(eye);
   float az=atan(eye.y,eye.x);
   float rays=sin(az*76.+sin(az*20.)*2.+rad*4.);
   float fleck=texture2D(grain,vec2(az*.379,rad*.06)).g;
   float shell=1.-smoothstep(.21,1.29,rad);
   float filament=clamp(.171+2.146*shell*(.79+.31*rays)+2.67*(fleck-.5)+.367*high,.053,2.273);
   c=c*.053+vec3(.983,.341,.036)*iris*paint.b*filament*mix(.17,1.,shell);
   c+=vec3(1.,.817,.57)*pow(max(.0,dot(R,key)),52.)*1.342+reflection*.037;
 }
 if(fx.w<-1.5){c*=vec3(.59,.87,.96);}
 else if(fx.w<-.5){
   c=mix(c,c*vec3(1.13,.822,.711),.73)+.038*rim*vec3(.684,.025,.009);
   if(iris>.5)c=c*vec3(2.411,.071,.011);
 }
 c+=fx.x*vec3(.883,.112,.02)*(1.+f*1.7)+fx.z*vec3(.136,.432,.621)*.27;
 return max(vec3(0.),c);
}
void main(){
 fx=packet.w< -25.?vec4(0.):packet;
 vec3 n=normalize(wn+vec3(.0000001));vec3 v=normalize(cameraPosition-wp);
 if(dot(v,n)<0.)n=-n;
 float dist=length(wp-cameraPosition);
 if(reflectingPass>.5 && (wp.y<planeY+.03||abs(props.z+1.41)<.084||(fx.w>5.9&&fx.w<9.5)))discard;
 if(props.z<-1.5){
  vec3 skin=keratin(n,v,dist);
  float thick=fogDeck(cameraPosition,wp);
  float fade=1.-exp(-mist*thick*max(0.,dist-6.)*(.25+.011*dist));
  gl_FragColor=vec4(mix(skin,haze(-v)*(.739+.13*thick),clamp(fade,0.,.999)),1.);
  return;
 }
 vec3 unperturbed=n;
 vec3 projections=abs(detailNormal);
 vec2 uv=projections.z>max(projections.x,projections.y)?local.xy:(projections.x>projections.y?local.zy:local.xz);
 uv+=vec2(dot(local,vec3(.11,.141,.129)),dot(local,vec3(.087,.131,.11)));
 vec4 patina=texture2D(grain,uv*.292);
 vec4 wear=texture2D(grain,uv*vec2(1.12,.748)+.419);
 vec4 scuff=texture2D(grain,mat2(.413,.963,-.963,.413)*uv*.513+.289);
 vec4 pit=texture2D(grain,uv*1.958+.134);
 float ceramic=1.-step(0.,props.b);
 float cloth=1.-step(.026,abs(props.z+1.23));
 if(cloth>.5&&scuff.r<.239-.11*local.y)discard;
 vec4 beadMap=texture2D(weather,uv*mix(.36,.791,ceramic));
 float drop=beadMap.b*smoothstep(-.75,.71,n.y+.31)*(1.-smoothstep(1.,9.,dist))*mix(1.,drizzle,streets);
 float metal=props.r;
 float hairline=texture2D(grain,uv*vec2(.108,1.087)).a;
 float scratch=smoothstep(.679,.812,scuff.a)*smoothstep(.42,.64,wear.r);
 float tarnish=patina.r*.477+wear.r*.174+patina.g*.172+scuff.g*.123+wear.b*.054;
 float soot=smoothstep(.412,.679,tarnish);
 float pits=smoothstep(.538,.666,tarnish+.11*(scuff.b-.5));
 float copper=smoothstep(.075,.263,paint.r-paint.b);
 float verdigris=smoothstep(.51,.694,tarnish+.17*(wear.g-.5))*copper;
 float rough=clamp(props.g*.82+soot*.27+(patina.g-.5)*.367+scratch*.25,.117,.92);
 n=normalize(n+vec3(patina.g-.5,patina.b-.5,wear.g-.5)*(.046+.143*(1.-metal)+.082*pits)+vec3(pit.g-.5,scuff.g-.5,pit.r-.5)*(.053+soot*.121)+vec3(hairline-.5,0.,0.)*.078*metal);
 float scarring=beadMap.a*1.41;
 vec3 sideT=normalize(cross(n,vec3(.513,.512,.995))+.00001);
 vec3 upT=cross(n,sideT);
 n=normalize(n+drop*(sideT*(beadMap.r-.5)+upT*(beadMap.g-.5))*1.29+upT*scarring*.173);
 rough=mix(rough,.082,clamp(drop*.91,0.,1.));
 float stroke=scarring*.742+(smoothstep(.712,.824,wear.a)+scratch*1.41)*metal;
 vec3 tint=mix(paint*paint,vec3(dot(paint*paint,vec3(.212,.715,.073))),.18+.28*copper);
 tint*=mix(vec3(.74,.772,.78),vec3(.62,.42,.29),copper);
 tint=mix(tint,vec3(.021,.065,.061),verdigris*.74);
 tint*=max(.079,1.084-.726*soot-.216*pits+stroke*.68+.784*(patina.g-.5));
 float masonry=step(.01,props.b)*(1.-step(.095,props.b));
 float alabaster=step(-.79,props.b)*(1.-step(-.64,props.b));
 float etched=0.;
 if(masonry>.5){
   vec3 norm=normalize(detailNormal+vec3(.0000001));
   vec2 scroll=abs(norm.z)>=max(abs(norm.y),abs(norm.x))?local.xy:abs(norm.x)>abs(norm.y)?local.zy:local.xz;
   scroll*=vec2(.5,.501);
   scroll+=vec2(.248,.249);
   vec3 imprint=texture2D(carveMap,scroll).rgb;
   etched=dot(imprint,vec3(.28,.61,.11));
   float chisel=smoothstep(.094,.52,etched);
   n=normalize(n+vec3(-dFdx(etched),dFdy(etched),0.)*clamp(128./dist,.88,2.7));
   tint=mix(tint,imprint*imprint*vec3(.621,.736,.819),.771)*(.343+1.179*chisel);
   tint+=smoothstep(.472,.64,etched)*vec3(.198,.104,.024);
   metal=mix(.437,.768,chisel);rough=clamp(rough-.153*chisel,.217,.832);
 }
 if(abs(props.b+.866)<.015){
   vec3 norm=normalize(detailNormal+vec3(.0000001));
   vec2 st=abs(norm.z)>=max(abs(norm.y),abs(norm.x))?local.xy:abs(norm.x)>abs(norm.y)?local.zy:local.xz;
   vec2 offset=vec2(.071*sin(floor(st.y*2.39+.031)*71.),.36);
   vec3 stone=texture2D(setts,st*vec2(.061,.053)+offset).rgb;
   float relief=dot(stone,vec3(.312,.641,.047));
   float grit=dot(texture2D(grain,st*.101).rgb,vec3(.3,.4,.3));
   float dirty=smoothstep(.04,.44,relief)*.632+.179+grit*.164;
   tint=paint*paint*(.16+.84*dirty*dirty)*(.561+.811*grit);
   tint+=vec3(.04,.023,.009)*smoothstep(.59,.83,relief);
   n=normalize(n+vec3(-dFdx(relief),dFdy(relief),0.)*clamp(7.788/dist,.447,3.719));
   rough=clamp(.427+.377*grit-.312*drop,.119,.937);
 }
 if(abs(props.b+.581)<.017){
   vec2 q=vec2(uv.x*1.471,uv.y*.086);
   float grainWood=texture2D(grain,q).r;
   float fiber=sin(uv.x*642.+grainWood*53.+sin(uv.y*15.1));
   tint=paint*paint*(.149+.708*grainWood+.17*fiber+.19*scuff.r)*(.41+.73*wear.g);
   n=normalize(n+sideT*(grainWood-.5)*.371);
 }
 if(alabaster>.5){
   float crack=1.-smoothstep(.001,.008,abs(patina.r-.416+.03*wear.g));
   tint=paint*paint*(.48+.38*patina.r+.13*wear.g-.251*soot);
   tint*=1.-crack*.62;
   tint+=vec3(.052,.031,.011)*crack*patina.g;
   rough=.51+.168*wear.r;
 }
 bool livingSkin=props.b<-.912&&props.b>-.939;
 bool ocular=abs(props.b+.966)<.004;
 if(livingSkin){
  vec3 skinAt=texture2D(foundry,paint.rg).rgb;
  vec3 scatter=vec3(.923,.859,.824);
  vec2 grainUV=local.xy*vec2(1.151,1.318)+local.z*.077;
  vec4 pore=texture2D(grain,grainUV);
  float edge=smoothstep(.021,.527,local.z);
  vec3 base=mix(vec3(.244,.194,.154),skinAt,edge);
  float crest=1.-smoothstep(.039,.106,abs(local.y+.692));
  float mouth=crest*(1.-smoothstep(.19,.378,abs(local.x)));
  float fore=smoothstep(.367,.94,local.y);
  float eyeShadow=1.-smoothstep(.031,.28,length((vec2(abs(local.x),local.y)-vec2(.418,.116))*vec2(.71,1.)));
  tint=base*base*scatter*paint.b*(.961+.112*pore.r);
  tint*=1.-.323*fore-.139*eyeShadow;
  tint+=vec3(.024,.006,.003)*smoothstep(.16,.42,skinAt.r)*(.677+.323*pore.r);
  metal=.025;
  rough=.561-.183*mouth+.067*(pore.r-.5)-.081*drop;
  n=normalize(unperturbed+sideT*(pore.g-.5)*.084+upT*(pore.b-.5)*.06+drop*(sideT*(beadMap.r-.5)+upT*(beadMap.g-.5))*.17);
  stroke=0.;ceramic=.0;copper=.0;
 }
 if(ocular){n=unperturbed;metal=.054;rough=.144;stroke=0.;ceramic=.0;}
 float u=clamp(dot(n,v),0.,1.);float f=pow(1.-u,4.);
 vec3 R=reflect(-v,n);
 float glossy=18.+449.*pow(1.-rough,2.77);
 float sh=shadow(n);
 float lambert=max(0.,dot(n,key));
 vec3 ambient=mix(vec3(.043,.021,.011),vec3(.203,.251,.296),n.y*.5+.5)*(.559+.441*sh);
 vec3 kcol=vec3(1.61,1.806,1.981)*sh;
 vec3 side=normalize(vec3(-.72,.47,-.5));
 vec3 blue=vec3(.32,.54,.73);
 vec3 hot=vec3(1.52,.21,.076);
 vec3 glint=vec3(.139,.21,.286)*smoothstep(.09,.9,R.y);
 glint+=vec3(.204,.074,.026)*smoothstep(.03,.52,-R.y);
 // Narrow strip lights reflected by worn bevels and a broken reflection of the furnace horizon.
 float roof=abs(R.y-.179+.04*R.z);
 glint+=vec3(.634,.895,1.15)*exp(-roof*(41.-rough*32.))*(.639+.37*R.x);
 float grille=pow(max(0.,cos(29.*R.x+2.)),2.);
 glint+=hot*exp(-abs(R.y+.32)*(46.-rough*32.))*(.174+.673*grille);
 glint+=vec3(1.31,1.46,1.56)*exp(-abs(R.x+.61)*(78.-rough*64.))*smoothstep(-.13,.73,R.y);
 glint*=.20+metal*.8;
 vec3 diff=ambient+lambert*kcol+blue*max(0.,dot(n,side))*.336+hot*max(0.,dot(n,sun))*.215;
 vec3 white=spec(R,key,glossy)*kcol+spec(R,side,glossy)*blue+spec(R,sun,glossy*.55)*hot;
 white+=spec(R,normalize(vec3(.7,-.6,.1)),glossy*.822)*vec3(.76,.241,.097);
 vec3 reflecting=mix(vec3(.048),tint,metal);
 vec3 pt=light(lightA,colA,n,R,glossy)+light(lightB,colB,n,R,glossy)+light(lightC,colC,n,R,glossy);
 vec3 c=tint*diff*(1.-metal*.846)+(glint*(.48+sh*.38)+white*.86)*mix(reflecting,vec3(.784),f*.78);
 c+=pt*(tint*.38+vec3(.021)+reflecting*.156);
 c+=f*(blue*max(0.,dot(n,side))*.593+hot*max(0.,dot(n,sun))*.693);
 c+=stroke*.046*vec3(.972,.822,.678)*sh;
 float under=smoothstep(-5.,3.,wp.y);c*=mix(.45,1.,mix(under,1.,museum));
 vec3 coat=normalize(vec3(-.72,.88,.25));
 vec3 second=normalize(vec3(.82,.31,-.9));
 float varnish=mix(.14,.81,ceramic)*metal+drop*.68;
 float v1=spec(R,coat,glossy*.542)+spec(R,second,glossy*.925);
 float border=exp(-abs(R.x+.389)*(21.-rough*13.))*smoothstep(-.04,.82,R.y);
 c+=vec3(.206,.508,.731)*varnish*(v1*.48+border)*(.171+.729*sh);
 c+=varnish*vec3(.028,.127,.225)*(.084+f*2.35)*smoothstep(-.17,.731,n.y);
 c+=drop*vec3(.059,.131,.178)*smoothstep(-.61,.62,R.y);
 c*=1.-ceramic*smoothstep(.561,.682,tarnish)*.332;
 if(cloth>.5||abs(props.z+1.165)<.012)c=c*.51+tint*(.773+.47*wear.g+.26*upT.y)+vec3(.043,.008,.003)*patina.g;
 if(abs(props.z+1.165)<.012){
   float near=1.-smoothstep(.9,4.2,dist);
   float thread=mix(.82,1.016,(.5+.5*cos(123.*(uv.y+.231*uv.x))*sin(121.*uv.x)));
   c=c*mix(1.,thread,near)*(.63+.472*max(0.,dot(n,coat)))+f*.08*paint;
 }
 if(alabaster>.5)c=c*.87+tint*(.169+.067*max(0.,dot(n,v)))*vec3(.833,.894,.947);
 if(masonry>.5)c+=vec3(.079,.067,.053)*smoothstep(.316,.814,etched)*(.42+.538*sh);
 float emission=max(0.,props.b)*(1.-masonry);
 vec3 fil=paint*paint;
 float bead=smoothstep(2.6,5.22,emission);
 fil=mix(fil,vec3(1.,.038,.004),copper*.42);
 if(paint.r>paint.b+.141)fil.gb*=vec2(.35,.29);
 vec3 bulb=fil*emission*(.14+.62*bead)*(.85+.07*sin(clockTime*6.+wp.x*6.)+.14*wear.g);
 float summoned=max(0.,fx.y);
 c+=mix(bulb,vec3(.078,.566,.657)*emission*(.234+bead*.39),summoned)+summoned*vec3(.003,.031,.04)*(1.+f*2.);
 c+=fx.x*vec3(2.61,.327,.072)*(1.+f*1.6)+fx.z*vec3(.171,.688,.824)*(.23+2.2*f);
 if(fx.w<-1.5){
   float mass=dot(c,vec3(.236,.643,.121));
   c=c*vec3(.21,.269,.292)+mass*vec3(.136,.17,.217);
   c+=vec3(.021,.071,.087)*pow(f,1.3)*(.26+patina.r);
  }else if (fx.w<-.5){
   float glow=dot(bulb,vec3(.774,.637,.417));
   if(streets>.5){
    float gold=smoothstep(.031,.163,paint.r-paint.b);
    c=max(c-bulb,vec3(0.))*mix(vec3(.439,.583,.637),vec3(.811,.713,.527),gold);
    c+=vec3(.079,.193,.227)*f*(.146+max(0.,dot(n,sun)));
    c+=vec3(1.287,.081,.013)*glow;
   }else{
    c=max(c-bulb,vec3(0.))*vec3(1.243,.617,.594)+vec3(1.03,.026,.004)*glow;
    c+=vec3(.267,.021,.007)*f*(.348+max(0.,dot(n,sun)));
   }
  }else if(fx.w<=1.)c=mix(c,c*vec3(.15,.239,.36),fx.w);
 vec3 L=vec3(0.);
 if(streets>.5){
   float wetGround=1.-step(.012,abs(props.z+1.41));
   float canal=1.-step(.012,abs(props.z+1.34));
   float blood=1.-step(.012,abs(props.z+1.46));
   if(dist<45.){
    for(int h=0;h<7;h++)L+=light(lamps[h],pigment[h],n,R,glossy);
   }
   c+=L*(tint*.47+vec3(.029)+reflecting*.132);
   if(abs(props.b+1.106)<.012){
    // Each lancet owns one panel of an atlas, mirrored when seen through the glass.
    float pale=step(paint.r,paint.b);
    float dim=step(paint.r,.499)*(1.-pale);
    float panel=mod(step(0.,local.x)+pale*2.+dim,3.);
    vec2 uv0=vec2(clamp((local.x-sign(local.x)*.367)*1.56+.5,.017,.983),clamp((local.y+.881)*.527,.004,.994));
    vec3 pane=texture2D(vitrail,vec2((uv0.x+panel)/3.,uv0.y)).rgb;
    float luminance=dot(pane,vec3(.407,.513,.08));
    float lead=1.-smoothstep(.136,.291,luminance);
    float glow=.811+.123*sin(clockTime*2.033+wp.x*.791+wp.z*.573)+.051*wear.r;
    vec3 amber=pane*pane*vec3(1.58,.963,.723);
    vec3 teal=vec3(.221,.993,1.321)*pow(luminance,1.51)+vec3(.187,.092,.008)*max(.0,pane.r-pane.g);
    vec3 b=mix(amber,teal,pale);
    float light=glow*(1.-.813*dim);
    c=mix((.237+.931*light)*b*(.821+.19*patina.r)+.163*c+glint*.112,c*.576+vec3(.019,.011,.003),lead);
    c+=pow(luminance,4.)*2.3*light*(b+.07);
   }
   if(wetGround+canal>.5){
    vec2 st=wp.xz;
    vec2 lane=st*.224;
    vec3 surface=texture2D(setts,lane).rgb;
    float g=dot(surface,vec3(.265,.604,.131));
    vec4 roughness=texture2D(grain,st*.098);
    vec4 weathering=texture2D(grain,st*.027);
    float ll=length(st-cameraPosition.xz);
    float lake=smoothstep(.384,.601,weathering.r+.28*(roughness.r-.5)-.055*(g-.41)+.048*drizzle);
    float blend=max(lake*.949,canal);
    float etch=clamp(2.5*g-.54,0.,1.);
    vec2 dx=vec2(1./1024.,0.);
    vec2 slope=vec2(texture2D(setts,lane+dx).g-texture2D(setts,lane-dx).g,texture2D(setts,lane+dx.yx).g-texture2D(setts,lane-dx.yx).g);
    vec2 ripple=texture2D(grain,st*.47+vec2(.02*clockTime,.013*clockTime)).rg-.5;
    ripple+=texture2D(grain,st*.71-vec2(clockTime*.09,clockTime*.044)).gb-.5;
    vec2 ring=st*1.36;vec2 id=floor(ring),frac=fract(ring);
    float seed=fract(sin(dot(mod(id,63.),vec2(43.93,19.001)))*138.84);
    vec2 delta=frac-.25-.49*fract(vec2(seed,seed*43.77));
    float cyc=fract(clockTime*1.61+seed*3.072),r=length(delta);
    ripple+=normalize(delta+vec2(.0001))*sin(121.*r-18.*cyc)*exp(-abs(r-.143*cyc)*33.)*(1.-cyc)*1.87*drizzle;
    float foam=0.;
    if(ll<12.){
     for(int k=0;k<4;k++){
      vec4 foot=footfall[k];
      float age=clockTime-foot.z;
      if(age>=0.&&age<1.38){
       vec2 rel=st-foot.xy;
       float e=length(rel)-age*mix(.509,1.443,canal);
       float field=exp(-abs(e)*10.)*foot.w*(1.-smoothstep(.19,1.38,age));
       ripple+=normalize(rel+.0001)*sin(39.*e)*field*(1.9+.67*canal);
       foam+=field*(.41+.34*cos(34.*e))*(.24+.763*roughness.b);
      }
     }
    }
    vec2 tangent=mix(slope*1.68,ripple*.028,blend)+ripple*(.025+canal*.094);
    vec3 up=normalize(vec3(tangent.x,.864,tangent.y));
    float highlight=pow(1.-clamp(dot(up,v),0.,1.),3.);
    vec3 glossLight=reflect(-v,up);
    // Use the reflected point on the correct side of the active plane.
    // This also keeps the homogeneous projection positive near a canal edge.
    vec4 j=mirrorVP*vec4(wp.x,2.*planeY-wp.y+.006,wp.z,1.);
    vec2 mx=clamp(j.xy/max(.01,j.w)*.5+.5+tangent*vec2(.062,.186)/max(1.,ll*.071),vec2(.003),vec2(.997));
    vec3 mirror=mix(haze(glossLight),texture2D(mirrorMap,mx).rgb,reflected);
    float rainLight=pow(max(0.,dot(glossLight,normalize(vec3(-.14,.47,-.678)))),22.);
    vec3 sheen=vec3(.22,.39,.472)*rainLight;
    for(int j=0;j<7;j++){
     vec3 toLamp=lamps[j].xyz-wp;
     float halo=pow(max(0.,dot(glossLight,normalize(toLamp))),mix(19.,94.,blend));
     sheen+=pigment[j]*lamps[j].w*halo/(1.32+dot(toLamp,toLamp)*.077);
    }
    vec3 substrate=surface*surface*vec3(.251,.284,.319)*(.517+.46*sh+.891*roughness.r)*(.381+.819*etch);
    substrate*=1.-.73*blend;
    substrate+=surface*surface*min(vec3(5.),(pt+L))*.198*(1.-.72*blend);
    if(canal>.5)substrate=vec3(.002,.021,.027)+(.026*roughness.g)*vec3(.091,.42,.49);
    c=substrate+mirror*(.014+.133*highlight+blend*(.138+.59*highlight)+.113*canal)+sheen*(.143+.26*blend);
    c*=.93-.21*(1.-sh)*smoothstep(0.,.97,1.-blend);
    if(wp.y<-.01&&canal>.5)c*=.801;
    c+=vec3(.118,.187,.246)*foam*blend*(.441+.56*canal);
    if(abs(wn.y)<.25)c=vec3(.014,.019,.027);
   }
   if(packet.w< -25.){
    float packedState=-packet.w-32.;
    float damage=floor(packedState*.5)*.07142857;
    float hot=mod(packedState,2.);
    vec3 impact=packet.xyz;
    vec2 patchUV=vec2(impact.x-.767*impact.z,impact.y+.36*impact.z);
    float radius=length(impact);
    vec4 flaw=texture2D(grain,patchUV*vec2(.781,1.13));
    float angle=atan(patchUV.y,patchUV.x+.00001);
    float crack=abs(sin(angle*3.0+1.91*flaw.r+.79*flaw.g+radius*.361));
    float zone=1.-smoothstep(.057,.274+.591*damage,radius+flaw.b*.154);
    float path=zone*(1.-smoothstep(.022,.051+.036/(radius+.016),crack));
    float rim=zone*(1.-smoothstep(.06,.232,abs(crack-.191)))+zone*.191;
    float fracture=clamp(path+zone*(1.-smoothstep(.061,.291,radius)),0.,1.);
    c*=1.-fracture*.926;
    c+=rim*vec3(.154,.127,.091)*(.637+sh)*(.311+flaw.a);
    c+=vec3(3.11,.459,.028)*hot*fracture*(.53+.47*flaw.g);
   }
   if(fx.y<-.18){
    // Cool lacquer, directional striations and wear measured from the exact
    // durability of the piece, including damage carried over through theft.
    float loss=clamp(-fx.y-.2,0.,1.);
    vec2 ironUV=local.xy+local.z*vec2(.361,-.287);
    vec4 file=texture2D(grain,ironUV*vec2(.464,2.911));
    float warm=smoothstep(.061,.192,paint.r-paint.b);
    c*=mix(vec3(.732,.816,.916),vec3(.936,.894,.791),warm)*(.849+.269*file.a);
    c+=vec3(.086,.139,.174)*pow(f,2.33)*max(0.,dot(n,normalize(vec3(-.72,.34,-.53))));
    if(loss>.025){
     float etch=local.y+.714*local.x-.114*local.z;
     float mark=abs(etch+(file.r-.51)*.039);
     float gouge=1.-smoothstep(.002,.011+.016*loss,mark);
     float chips=smoothstep(.648-.186*loss,.787-.159*loss,file.b)*(1.-smoothstep(.02,.109,mark));
     float lips=1.-smoothstep(.001,.008,abs(mark-(.012+.019*loss)));
     float exposed=smoothstep(.263,.814,loss);
     c*=1.-.86*clamp(gouge+.614*chips,0.,1.);
     c+=vec3(.233,.214,.185)*lips*loss*(.419+file.g);
     c+=vec3(.711,.049,.004)*gouge*exposed*(.474+.526*file.b);
    }
   }
   if(fx.w>13. && local.y>.122){
    float saturation=clamp(fx.w-13.,0.,1.);
    vec2 knife=local.xy*vec2(.831,.47);
    float path=texture2D(grain,knife*vec2(1.283,.266)+.29).r;
    float film=texture2D(grain,knife*3.114).r;
    float sticky=local.y*.29-local.x*.63+path*.57+film*.34+saturation*.386;
    float drip=smoothstep(.887,1.005,sticky)*smoothstep(.132,.367,local.y)*smoothstep(.03,.134,saturation);
    c=mix(c,c*vec3(.379,.061,.067)+vec3(.156,.004,.003)*(.14+.676*film)*saturation+spec(R,side,96.)*.251,drip);
   }
   if(abs(props.z+1.276)<.009){
    vec2 pl=local.xy+.38*local.z;
    vec4 scar=texture2D(grain,pl*.527);
    vec4 old=texture2D(grain,pl*1.791+.37*scar.rg);
    float ridge=1.-smoothstep(.007,.101,abs(scar.r-.52+.116*old.g));
    float pulse=pow(max(0.,cos(clockTime*6.477+local.y*2.813)),17.);
    c*=vec3(.516,.427,.52)*(.59+.387*old.r+.513*scar.g);
    c+=vec3(.094,.004,.006)*(.371+.373*pulse)*ridge;
    c+=max(vec3(0.),white)*(.166+.571*ridge)*(.381+.913*old.g);
    c+=pow(max(0.,dot(R,normalize(vec3(-.69,.713,.2)))),37.)*vec3(.406,.483,.53);
   }
   float puddle=1.-step(.012,abs(props.z+1.487));
   if(blood+puddle>.5){
    vec2 street=wp.xz*.224;
    vec3 gran=texture2D(setts,street).rgb;
    float sett=dot(gran,vec3(.265,.604,.131));
    vec4 brine=texture2D(grain,wp.xz*.391);
    vec4 flake=texture2D(grain,wp.xz*.933+.067);
    float decay=length(local.xz);
    // Flow along mortar joints, filaments creep further than the pool itself.
    float volume=.826-decay-.435*(sett-.331)+.51*(brine.r-.497)+.237*(flake.g-.513);
    if(puddle>.5&&volume<.014)discard;
    float thickness=mix(.693,smoothstep(.018,.511,volume),puddle);
    vec3 dye=mix(vec3(.119,.0037,.0034),vec3(.048,.00082,.0016),thickness);
    dye*=mix(.67,1.19,smoothstep(.144,.414,sett));
    c=dye*(.261+.753*brine.g+.372*flake.r+.146*sh)+dye*(L+pt)*.149;
    c+=max(vec3(0.),white)*.091+vec3(.112,.034,.027)*f;
    if(abs(local.y)<.022){
     vec4 j=mirrorVP*vec4(wp.x,2.*planeY-wp.y+.006,wp.z,1.);
     vec2 mx=clamp(j.xy/max(.01,j.w)*.5+.5+(brine.rg-.5)*.041,vec2(.003),vec2(.997));
     vec3 wetLight=texture2D(mirrorMap,mx).rgb*reflected;
     c+=wetLight*vec3(.306,.187,.201)*(.13+.387*thickness+f*.761);
     c+=vec3(.217,.068,.052)*pow(max(0.,flake.g-.291),3.)*(1.-thickness);
    }
   }
 }
 if(props.b>9.){
  float inner=smoothstep(.35,.68,.5*wear.r+.27*patina.r+.23*scuff.r);
  float heat=clamp(fx.w-1.05,0.,1.);
  c=vec3(.093,.036,.018)*(.51+inner)+vec3(3.616,.281,.03)*heat*(.31+1.17*inner)+vec3(1.,.876,.413)*pow(heat*inner,3.);
 }
 if(livingSkin){
  // Broad, wrapped key on warm skin, much softer than polished ceramics.
  vec3 baseLight=vec3(.274,.276,.281)+.643*kcol*max(0.,(.379+dot(n,key))*.721)+pt*.277;
  vec3 scatter=vec3(.091,.027,.014)*(1.-max(0.,dot(n,key)))*(.47+sh*.534);
  float occ=(1.-smoothstep(.793,1.06,abs(local.x))*.861)*(1.-smoothstep(.491,1.174,local.y)*.563);
  vec3 soft=tint*(baseLight+scatter+L*.237);
  c=mix(c,soft,.664)+.036*white+f*vec3(.031,.067,.083);
  c*=occ;
  // Contact light under the surgeon's warm brass and the rim of the eye cup.
  float charge=clamp(fx.w-10.,0.,1.);
  vec3 offset=(local-vec3(.397,.072,.896))*vec3(1.,.817,1.42);
  float nearEye=dot(offset,offset);
  c+=vec3(.226,.038,.007)*charge*exp(-nearEye*9.41);
 }
 if(ocular){
  vec2 sph=vec2((paint.x-.5)*.422*sign(local.x),local.y-.094);
  sph.x-=.123*(fx.w-11.6);sph.y-=.006;
  float radial=length(sph);
  float a=atan(sph.y,sph.x);
  float fibre=texture2D(grain,vec2(a*.221,radial*1.976)).g;
  float ring=1.-smoothstep(.073,.081,radial);
  float lowerLid=1.-smoothstep(.013,.083,abs(paint.y-.088));
  vec3 iris=mix(vec3(.031,.063,.052),vec3(.087,.043,.019),smoothstep(.11,.82,paint.z))*(.43+fibre*1.482);
  iris+=vec3(.167,.076,.026)*exp(-abs(radial-.039)*126.)*(.421+fibre);
  iris*=1.-smoothstep(.064,.077,radial)*.761;
  iris*=smoothstep(.028,.036,radial);
  vec3 whites=vec3(.194,.165,.141)*(.479+.521*smoothstep(.041,.44,paint.x))*(1.-.411*smoothstep(.667,.984,paint.x));
  whites+=vec3(.014,.001,.001)*(1.-smoothstep(.077,.191,paint.y));
  whites*=1.-.31*smoothstep(.389,.774,paint.y);
  float border=smoothstep(.001,.261,paint.y)*(1.-smoothstep(.511,.97,paint.y)*.799);
  c=mix(whites,iris,ring)*border*(vec3(.452)+diff*.386+pt*.34);
  c+=iris*ring*border*.297*(1.-smoothstep(-.046,.003,sph.y));
  c+=vec3(.063,.093,.122)*lowerLid*smoothstep(.15,.43,paint.x)*(1.-smoothstep(.5,.91,paint.x));
  c+=vec3(.32,.44,.49)*pow(max(0.,dot(R,normalize(vec3(-.278,.783,.629)))),71.)*.468;
  c+=vec3(1.364,1.713,2.1)*(1.-smoothstep(.005,.014,distance(sph,vec2(-.026,.019))))*border;
  c+=vec3(.426,.221,.103)*(1.-smoothstep(.001,.006,distance(sph,vec2(.031,.014))))*border;
 }
 if(abs(props.b+.977)<.002)c=paint*paint*(.34+.42*sh+.141*max(0.,dot(n,key)));
 if(abs(props.b+.989)<.002){
  float tooth=fract((paint.x-.5)*7.26+.021);
  float mouthAge=clamp(fx.w-12.,0.,1.);
  float space=abs(paint.x-.5);
  float lipVisible=space*space*2.7;
  float crowns=smoothstep(.547+lipVisible,.634+lipVisible,paint.y)*smoothstep(.146,.676,mouthAge)*(1.-.559*smoothstep(.927,.994,tooth))*(1.-smoothstep(.25,.467,space));
  float crownShade=(.643+.357*sin(3.14*tooth))*(1.-smoothstep(.813,1.,paint.y));
  float tongue=smoothstep(.066,.196,paint.y)*(1.-smoothstep(.237,.461,paint.y))*(1.-smoothstep(.043,.39,space));
  c=vec3(.012,.002,.0017)+vec3(.286,.214,.166)*crowns*crownShade+vec3(.087,.028,.021)*tongue*mouthAge;
 }
 float height=fogDeck(cameraPosition,wp);
 float a=1.-exp(-mist*height*max(0.,dist-6.)*(.25+.011*dist));
 vec3 mistCol=haze(-v)*(.739+.13*height);
 c=mix(c,mistCol,clamp(a,0.,.999));
 gl_FragColor=vec4(c,1.);
}
`
const screen=shader`
varying vec2 vUV;
void main(){vUV=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}
`
const sky=shader`
varying vec2 vUV;uniform mat4 rayMatrix;uniform float sunSize,studio;
${fog}
float band(vec2 p){
 vec4 c=texture2D(grain,p);
 return c.r*.66+c.g*.175+.165*texture2D(grain,p*2.7+.072).r;
}
void main(){
 vec4 vv=rayMatrix*vec4(vUV*2.-1.,1.,1.);
 vec3 d=normalize(vv.xyz);
 float angle=acos(clamp(dot(d,sun),-.999999,.999999));
 float h=max(-.7,d.y);
 vec2 p=vec2(atan(d.x,-d.z),h);
 vec2 cloudUV=p*vec2(.24,.42);
 vec2 slide=vec2(clockTime*.00144,clockTime*.00045);
 float m=band(cloudUV*.63+slide*.28+.73);
 vec2 warp=cloudUV+vec2(.048,.104)*(m-.51);
 float cloud=band(warp+slide+.119);
 float detail=band(warp*2.61+slide*1.1-.41);
 float billow=cloud*.69+.31*detail;
 vec3 c=haze(d);
 float halo=angle/max(.025,sunSize);
 float shine=exp(-angle*3.1);
 float t=smoothstep(.37,.69,billow+.11*h);
 vec3 bottom=mix(vec3(.051,.091,.143),skyMid,.37);
 c=mix(c,bottom,t*.92);
 float lux=(.169+1.97*pow(max(0.,billow-.32),1.25))*shine;
 c*=.371;c+=vec3(.216,.014,.004)*(lux*.878+shine*.323)*warmth;
 c+=vec3(.128,.239,.31)*(.041+.177*shine)*smoothstep(.13,.74,detail);
 float phi=atan(d.y-sun.y,d.x-sun.x);
 float k=abs(1.-halo);
 vec3 solar=vec3(.694,.054,.003)*exp(-k*3.)+vec3(2.13,.137,.037)*exp(-k*11.);
 solar+=vec3(1.42,.16,.09)*(1.+.62*sin(41.*phi+detail*8.))*exp(-k*8.)*smoothstep(.95,1.8,halo);
 c+=solar*warmth*.571;
 c=mix(c,vec3(.004,.008,.012)+.011*billow+vec3(.068,.005,.002)*pow(min(1.,halo),3.7),smoothstep(1.,.968,halo)*warmth);
 float disk=1.-smoothstep(.002,.015+.009*detail,k);
 c+=vec3(5.88,.522,.134)*disk*warmth;
 float trail=texture2D(grain,vec2(phi*.36,.35)+slide).g;
 c+=vec3(.134,.019,.017)*shine*pow(max(0.,trail),3.)*smoothstep(1.,1.4,halo)*warmth;
 float fore=smoothstep(.411,.638,band(warp*1.36+slide*.71+.376)+.094*detail-h*.116);
 c=mix(c,vec3(.002,.006,.011)+skyMid*(.047+.52*detail)+shine*vec3(.032,.009,.007)*warmth,.956*fore);
 c=mix(c,haze(d),.96*smoothstep(.041,-.33,h));
 if(chasm>.0){
   // A narrow tear in the roof behind the captive dragon. Mist passes in front of it.
   float rayX=d.x+.073*d.y+.008-.024*(m-.5);
   float heart=exp(-abs(rayX)*4.41)*exp(-abs(h-.248)*3.477);
   float thread=exp(-abs(rayX+.013*(detail-.5))*134.)*smoothstep(.131,.62,h);
   float ray=exp(-abs(rayX+.156*h-.174)*8.451);
   float smoke=1.-smoothstep(.455,.71,billow*.74+detail*.26);
   vec3 through=(.046+.894*smoke)*vec3(.317,.497,.572)*heart;
   through+=vec3(.487,.429,.293)*pow(max(.0,smoke),1.43)*ray*ray*.64;
   through+=vec3(3.43,2.573,1.311)*thread*(.193+.811*smoke);
   c+=chasm*through;
 }
 if(studio>.5)c=mix(vec3(.005,.011,.021),vec3(.068,.135,.17),pow(max(0.,1.-length(vUV-vec2(.57,.48))*1.28),1.45))+.017*(m-.3);
 gl_FragColor=vec4(c,1.);
}
`


const bright=shader`
varying vec2 vUV;uniform sampler2D hdr;uniform vec2 pixel;
void main(){
 vec3 a=texture2D(hdr,vUV-pixel*.49).rgb;
 vec3 b=texture2D(hdr,vUV+pixel*.49).rgb;
 vec3 c=texture2D(hdr,vUV+vec2(-.49,.49)*pixel).rgb;
 vec3 d=texture2D(hdr,vUV+vec2(.49,-.49)*pixel).rgb;
 vec3 light=(a+b+c+d)*.25;
 float y=max(max(light.r,light.g),light.b);
 gl_FragColor=vec4(light*smoothstep(.57,1.56,y),1.);
}
`
const final=shader`
varying vec2 vUV;
uniform sampler2D hdr,bloom,distMap;uniform vec2 pixel;uniform vec3 sunSpot;
uniform float focal,aperture,sever,chasm,reversal;
uniform float scattering;
uniform sampler2D grain;
uniform mat4 rayMatrix;
uniform float edgeFilter;
uniform vec3 origin;uniform float time,contrast,exposure,vignette,burn,warp,shadowAO,amount,grainPower,studio,listening;
float hash(vec2 p){return fract(52.982*.01*100.*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 tonemap(vec3 x){
 return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
}
float zAt(vec2 uv){return .075/(1.00025-textureLod(distMap,uv,0.).r);}
vec3 halo(vec2 uv,float lod){
 vec2 off=pixel*exp2(lod)*.975;
 return (textureLod(bloom,uv+off,lod).rgb+textureLod(bloom,uv-off,lod).rgb+
   textureLod(bloom,uv+vec2(off.x,-off.y),lod).rgb+textureLod(bloom,uv+vec2(-off.x,off.y),lod).rgb)*.25;
}
float guide(vec3 col){
 float y=dot(col,vec3(.236,.643,.121));
 return y/(y+.167);
}
vec3 antialias(vec3 centre,vec2 uv){
 // Use tone-compressed luma to estimate the local edge tangent. Limit the
 // reconstruction to a narrow tonal neighbourhood to preserve fine etching.
 vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
 vec3 w=textureLod(hdr,uv-dx,0.).rgb,e=textureLod(hdr,uv+dx,0.).rgb;
 vec3 n=textureLod(hdr,uv+dy,0.).rgb,s=textureLod(hdr,uv-dy,0.).rgb;
 float C=guide(centre),W=guide(w),E=guide(e),N=guide(n),S=guide(s);
 float high=max(max(W,E),max(N,S)),low=min(min(W,E),min(N,S));
 float span=max(high,C)-min(low,C);
 if(span<.082+.077*high)return centre;
 vec2 dir=vec2(S-N,E-W);
 dir*=1./max(.172,max(abs(dir.x),abs(dir.y)));
 vec2 step0=dir*pixel*.72;
 vec3 t=(textureLod(hdr,uv-step0,0.).rgb+textureLod(hdr,uv+step0,0.).rgb)*.5;
 float deviation=abs(C-(N+S+W+E)*.25)/max(span,.063);
 float strength=smoothstep(.057,.493,span);
 vec3 soft=mix(t,(n+s+w+e)*.25,.04+.162*smoothstep(.3,.997,deviation));
 return mix(centre,soft,.764*strength);
}
void main(){
 vec2 uv=vUV,q=uv-.5;
 float len=length(q);
 uv+=q*warp*sin(len*37.-time*19.)*.013;
 vec3 raw=texture2D(hdr,uv).rgb;
 if(edgeFilter>.5)raw=antialias(raw,uv);
 float nearZ=zAt(uv);
 float grit=hash(gl_FragCoord.xy+fract(time)*798.);
 if(aperture>0.){
  float coc=min(1.,abs(nearZ-focal)*aperture/max(.03,nearZ));
  if(coc>.055){
   vec3 spots=raw;
   for(int i=1;i<=21;i++){
    float q=float(i),theta=q*2.399963+grit*.28;
    vec2 delta=coc*sqrt(q/21.)*vec2(cos(theta)*pixel.x/pixel.y,sin(theta))*.011;
    spots+=textureLod(hdr,uv+delta,0.).xyz;
   }
   raw=mix(raw,spots/22.,smoothstep(.055,.218,coc));
  }
 }
 if(shadowAO>.5 && nearZ<65.){
  float occ=0.;
  float radius=clamp(.17/nearZ,.002,.033);
  for(int j=0;j<12;j++){
   float a=float(j)*2.39996+grit*6.;
   vec2 off=vec2(cos(a)*pixel.x/pixel.y,sin(a))*radius*(.21+float(j)*.095);
   float delta=nearZ-zAt(uv+off);
   occ+=smoothstep(.012,.13,delta)*(1.-smoothstep(.21,1.46,delta));
  }
  raw*=1.-occ*.057;
 }
 vec3 glow=halo(uv,1.)*.22+halo(uv,2.)*.18+halo(uv,3.)*.25+halo(uv,4.)*.29+halo(uv,5.)*.31;
 vec2 shaft=sunSpot.xy-uv;
 if(sunSpot.z>0. && studio<.5){
  vec3 ray=vec3(0.);
  for(int i=0;i<14;i++){
   float s=(float(i)+grit)*.048;
   ray+=textureLod(bloom,uv+shaft*s,2.1).rgb*(1.-s);
  }
  glow+=ray*.035*smoothstep(.84,.05,length(shaft));
 }
 vec3 col=raw+glow*amount;
 if(scattering>.0&&nearZ>2.317){
  // Sample an advected mist volume along the camera ray, stopping at scene depth.
  vec3 ray=(rayMatrix*vec4(uv*2.-1.,1.,1.)).xyz;
  float span=min(62.,nearZ);
  vec3 vapor=vec3(0.);
  for(int j=0;j<6;j++){
   float t=(float(j)+grit)*.166667*span;
   vec3 at=origin+ray*t;
   vec2 slope=at.xz+.193*at.y;
   float n=textureLod(grain,slope*.018+vec2(time*.00421,-time*.0033),1.41).r;
   float f=textureLod(grain,(at.xy+at.z*.278)*.021+vec2(.262-time*.0027,.132),.94).r;
   float mass=smoothstep(.329,.776,n*.524+f*.476);
   float height=1.-smoothstep(-2.,12.,at.y-6.*(f-.5));
   float shaft=exp(-abs(at.x+at.y*.382+at.z*.134-3.)*.244);
   vec3 occult=vec3(.024,.043,.049)*height+vec3(.047,.054,.056)*shaft*chasm;
   float fall=smoothstep(3.,24.,t);
   vapor+=(.063+.96*mass)*fall*occult;
  }
  col+=vapor*scattering*(span/42.)*(1.-smoothstep(42.,170.,nearZ)*.62);
 }
 if(warp>.01){
  col.r=mix(col.r,texture2D(hdr,uv+warp*q*.014).r,.56*warp);
  col.b=mix(col.b,texture2D(hdr,uv-warp*q*.014).b,.56*warp);
 }
 float edge=smoothstep(.20,.75,len);
 col*=1.-edge*vignette;
 col+=vec3(.88,.027,.009)*burn*(.07+edge*1.7);
 col=tonemap(max(vec3(0.),col*exposure));
 col=pow(col,vec3(.4545));
 col=mix(vec3(dot(col,vec3(.23,.71,.06))),col,.868);
 col=(col-.39)*contrast+.39;
 col*=vec3(1.03,.944,.983);
 col.rb+=vec2(.014,.028)*clamp(col.r-col.g,0.,1.);
 col+=vec3(.008,.015,.022)*(1.-col)*.68;
 if(sever>.001){
  float grey=dot(col,vec3(.22,.7,.08));
  float hot=smoothstep(.021,.34,col.r-col.g)*smoothstep(.26,.64,col.r);
  vec3 freeze=vec3(.68,.796,.824)*grey;
  freeze+=vec3(.058,.096,.103)*smoothstep(.1,.59,grey);
  col=mix(col,mix(freeze,col*vec3(1.149,.967,.83),hot),sever);
  col*=1.-edge*.324*sever;
 }
 if(listening>.002){
  float light=dot(col,vec3(.266,.621,.113));
  float vessel=smoothstep(.217,.644,col.r-max(col.g,col.b))*.936;
  vec3 dark=light*vec3(.49,.703,.773)+vec3(.001,.007,.018);
  col=mix(col,mix(dark,col*vec3(1.165,.812,.84),vessel),listening);
 }
 if(reversal>.001){
  // The passing wave brings the actual rims of nearer masonry into relief.
  // Leave the red thread legible, with a warmer line where each depth breaks.
  vec2 stepv=pixel*1.03;
  float dz=max(abs(zAt(uv+vec2(stepv.x,0.))-nearZ),abs(zAt(uv+vec2(0.,stepv.y))-nearZ));
  float rim=smoothstep(.021,.18,dz/max(.39,nearZ));
  vec2 radius=q*vec2(pixel.y/pixel.x,1.);
  float t=length(radius)+.008*(grit-.5);
  float etching=pow(.5+.5*cos(197.*t+time*8.92),31.)*smoothstep(.31,.694,t);
  float grey=dot(col,vec3(.236,.683,.081));
  vec3 ice=vec3(.43,.88,.95)*grey+vec3(.004,.016,.027);
  float ember=smoothstep(.082,.45,col.r-col.b);
  col=mix(col,mix(ice,col*vec3(1.11,.99,.86),ember),reversal*.754);
  col+=reversal*(.067*etching+.11*rim*(.7+edge))*mix(vec3(.39,.91,1.),vec3(1.24,.72,.24),ember);
 }
 col+=(grit-.5)*grainPower;
 gl_FragColor=vec4(col,1.);
}
`
function surface(vertexShader,fragmentShader,uniforms,opts={}){return new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,...opts})}
const flat=(scene,mat)=>{let quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;scene.add(quad);return quad}
export class Renderer {
 constructor(canvas){
  const renderer=this.r=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance',stencil:false})
  renderer.autoClear=false;renderer.info.autoReset=false
  const scene=this.world=new T.Scene(),camera=this.camera=new T.PerspectiveCamera(45,1,.075,300)
  this.skyScene=new T.Scene();this.postScene=new T.Scene();this.effects=new T.Scene()
  this.lightCam=new T.OrthographicCamera(-28,28,28,-28,.1,152)
  const hdrType=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
  this.float=hdrType===T.HalfFloatType
  const depthTex=new T.DepthTexture(2,2,T.UnsignedIntType)
  this.hdr=new T.WebGLRenderTarget(2,2,{type:hdrType,depthTexture:depthTex,samples:0})
  this.halo=new T.WebGLRenderTarget(2,2,{type:hdrType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter})
  this.depth=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)})
  this.depthMat=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
  const skin=new T.Texture(document.getElementById('hide'))
  skin.wrapS=skin.wrapT=T.MirroredRepeatWrapping;skin.magFilter=T.LinearFilter;skin.minFilter=T.LinearMipMapLinearFilter
  skin.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  if(skin.image.complete)skin.needsUpdate=true
  else skin.image.addEventListener('load',()=>{skin.needsUpdate=true})
  const carving=new T.Texture(document.getElementById('carving'))
  carving.wrapS=carving.wrapT=T.RepeatWrapping;carving.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  if(carving.image.complete)carving.needsUpdate=true
  else carving.image.addEventListener('load',()=>{carving.needsUpdate=true})
  const glass=new T.Texture(document.getElementById('coro'))
  glass.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  if(glass.image.complete)glass.needsUpdate=true
  else glass.image.addEventListener('load',()=>{glass.needsUpdate=true})
  const portrait=new T.Texture(document.getElementById('foundry'))
  portrait.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  if(portrait.image.complete)portrait.needsUpdate=true
  else portrait.image.addEventListener('load',()=>{portrait.needsUpdate=true})
  const paving=new T.Texture(document.getElementById('setts'))
  paving.wrapS=paving.wrapT=T.MirroredRepeatWrapping;paving.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  if(paving.image.complete)paving.needsUpdate=true
  else paving.image.addEventListener('load',()=>{paving.needsUpdate=true})
  this.mirror=new T.WebGLRenderTarget(2,2,{type:hdrType});this.refCam=camera.clone()
  camera.layers.enable(1);this.lightCam.layers.enable(2);this.refCam.layers.enable(2)
  this.reflectTick=0
  let u=this.u={
   streets:data(0),foundry:data(portrait),vitrail:data(glass),setts:data(paving),mirrorMap:data(carving),mirrorVP:data(M()),reflected:data(0),reflectingPass:data(0),drizzle:data(1),
   planeY:data(0),footfall:data(Array.from({length:4},()=>new T.Vector4(0,0,-88,0))),
   lamps:data(Array.from({length:7},()=>new T.Vector4(0,0,0,0))),pigment:data(Array.from({length:7},()=>V())) ,
   scaleMap:data(skin),carveMap:data(carving),
   grain:data(grainAtlas()),weather:data(weatherMap()),clockTime:data(0),shadowVP:data(M()),depthLight:data(this.depth.depthTexture),shadowOn:data(1),shadowPixel:data(1/1536),
   key:data(V(.56,.85,-.44).normalize()),sun:data(V(.31,.28,-1).normalize()),sunSize:data(.143),skyMid:data(V(.019,.032,.043)),
   skyHigh:data(V(.003,.012,.023)),skyLow:data(V(.003,.007,.012)),mist:data(.032),warmth:data(1),chasm:data(0),museum:data(0),studio:data(0),
   lightA:data(new T.Vector4(0,0,0,0)),lightB:data(new T.Vector4(0,0,0,0)),lightC:data(new T.Vector4(0,0,0,0)),
   colA:data(V(.07,.96,1.25)),colB:data(V(1.7,.32,.052)),colC:data(V(1.75,.565,.109)),rayMatrix:data(M())
  }
  this.material=surface(vert,frag,u,{side:T.DoubleSide})
  const opts={depthTest:false,depthWrite:false}
  flat(this.skyScene,surface(screen,sky,u,opts))
  let v=this.post={chasm:u.chasm,scattering:data(0),origin:data(camera.position),grain:u.grain,rayMatrix:u.rayMatrix,sever:data(0),reversal:data(0),focal:data(6),aperture:data(0),hdr:data(this.hdr.texture),bloom:data(this.halo.texture),distMap:data(depthTex),pixel:data(new T.Vector2()),time:data(0),
    edgeFilter:data(1),vignette:data(.661),contrast:data(1.064),exposure:data(.697),burn:data(0),warp:data(0),shadowAO:data(1),sunSpot:data(V()),amount:data(.367),grainPower:data(.023),studio:u.studio,listening:data(0)}
  this.passA=surface(screen,bright,{hdr:v.hdr,pixel:v.pixel},opts);this.passB=surface(screen,final,v,opts)
  this.plane=flat(this.postScene,this.passA)
  this.focus=V(0,6,-6);this.lastQuality=-1
 }
 size(w,h,q=2,dpr=1){
  const cap=[800,1220,1740,2304,3800][q]
  const factor=Math.min(dpr,cap/Math.max(w,h),Math.sqrt(cap*cap*.63/(w*h)))
  let W=Math.max(2,2*Math.round(w*factor/2)),H=Math.max(2,2*Math.round(h*factor/2))
  if(W!==this.width||H!==this.height||q!==this.lastQuality){
   this.width=W;this.height=H;this.r.setSize(W,H,false)
   const samples=q>=3&&this.float?Math.min(4,this.r.capabilities.maxSamples):0
   if(this.hdr.samples!==samples){this.hdr.dispose();this.hdr.samples=samples}
   this.mirror.setSize(Math.max(8,Math.floor(W*(q>2?.648:.371))),Math.max(8,Math.floor(H*(q>2?.648:.371))))
   this.hdr.setSize(W,H);this.halo.setSize(W/2,H/2)
   let sm=[512,1024,1800,2304,3072][q];this.depth.setSize(sm,sm)
   // On low, keep the shadow target unbound. Sampling an unallocated depth
   // texture would cache it at the old size before its first shadow pass.
   this.u.depthLight.value=q>0?this.depth.depthTexture:this.u.grain.value
   this.u.shadowPixel.value=1/sm;this.u.shadowOn.value=+(q>0);this.post.shadowAO.value=+(q>=2)
   this.post.pixel.value.set(1/W,1/H);this.post.edgeFilter.value=+(samples===0&&q>0);this.lastQuality=q
  }
  this.aspect=this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
 }
 look(p,target,fov=45,roll=0,shift=0,drop=0){
  let c=this.camera
  c.position.copy(p);c.fov=fov;c.lookAt(target);c.rotateZ(roll)
  c.clearViewOffset()
  if(shift||drop)c.setViewOffset(this.aspect,1,this.aspect*shift,drop,this.aspect,1)
  c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 lamp(id,p,intensity,color){let u=this.u;u['light'+id].value.set(p.x,p.y,p.z,intensity);if(color)u['col'+id].value.copy(color)}
 draw(time){
  let r=this.r,u=this.u,c=this.camera,v=this.post,l=this.lightCam
  r.info.reset();u.clockTime.value=v.time.value=time
  l.position.copy(this.focus).addScaledVector(u.key.value,73);l.lookAt(this.focus)
  l.updateMatrixWorld();u.shadowVP.value.multiplyMatrices(l.projectionMatrix,l.matrixWorldInverse)
  u.rayMatrix.value.copy(c.matrixWorld).setPosition(0,0,0).multiply(c.projectionMatrixInverse)
  v.sunSpot.value.copy(u.sun.value).multiplyScalar(44).add(c.position).project(c)
  let a=v.sunSpot.value;a.set(.5+.5*a.x,.5+.5*a.y,a.z<1?1:-1)
  if(u.shadowOn.value>.5){
   this.world.overrideMaterial=this.depthMat
   r.setRenderTarget(this.depth);r.clear();r.render(this.world,l);this.world.overrideMaterial=null
  }
  u.reflected.value=0
  if(u.streets.value>.5&&this.lastQuality>=1&&c.position.y<18){
   const f=this.refCam
   const target=c.getWorldDirection(V());target.y=-target.y
   const near=Math.min(1,Math.max(0,(6.71-Math.abs(Math.abs(c.position.x)-21.5))/3.469))
   const plane=u.planeY.value=-1.637*near*near*(3-2*near)
   f.position.copy(c.position);f.position.y=2*plane-f.position.y
   f.up.copy(V(0,1,0).applyQuaternion(c.quaternion));f.up.y=-f.up.y
   f.lookAt(target.add(f.position));f.fov=c.fov;f.aspect=c.aspect;f.updateProjectionMatrix();f.updateMatrixWorld()
   u.mirrorVP.value.multiplyMatrices(f.projectionMatrix,f.matrixWorldInverse)
   u.rayMatrix.value.copy(f.matrixWorld).setPosition(0,0,0).multiply(f.projectionMatrixInverse)
   u.mirrorMap.value=u.carveMap.value;u.reflectingPass.value=1
   r.setRenderTarget(this.mirror);r.clear();r.render(this.skyScene,f);r.render(this.world,f)
   u.rayMatrix.value.copy(c.matrixWorld).setPosition(0,0,0).multiply(c.projectionMatrixInverse)
   u.mirrorMap.value=this.mirror.texture;u.reflectingPass.value=0;u.reflected.value=1
  }
  r.setRenderTarget(this.hdr);r.clear();r.render(this.skyScene,c);r.render(this.world,c)
  r.render(this.effects,c)
  r.setRenderTarget(this.halo);this.plane.material=this.passA;r.render(this.postScene,c)
  r.setRenderTarget(null);this.plane.material=this.passB;r.render(this.postScene,c)
 }
}

