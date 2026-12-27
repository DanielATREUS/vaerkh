require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  window.enterSite=i=>{
   const b=window.b=w.sites[i],co=window.co=Math.cos(b.angle),si=window.si=Math.sin(b.angle)
   window.C=(x,z)=>[b.x+co*x+si*z,b.z-si*x+co*z]
   window.place=(x,z,angle=0,pitch=0,h=0)=>pose(...C(x,z),angle-b.angle,pitch,h)
   window.point=()=>[co*(r.x-b.x)-si*(r.z-b.z),si*(r.x-b.x)+co*(r.z-b.z),r.y].map(x=>+x.toFixed(3))
   window.walk=(code,seconds)=>{r.keys.add('Key'+code);step(seconds);r.keys.clear();say(code,seconds,point())}
   window.path=(x,z)=>{
    const dest=C(x,z)
    for(let i=0;i<180;i++){
     let dx=dest[0]-r.x,dz=dest[1]-r.z,h=Math.hypot(dx,dz)
     if(h<.042)return
     r.yaw=Math.atan2(dx,-dz)
     r.keys.add('KeyW');step(1/90);r.keys.clear()
    }
    const fail=r.blocked(dest[0],dest[1],r.y,.287,1.75)
    throw Error('Failed to step '+b.x+', '+b.z+' to xz '+x+','+z+' at '+point()+' w '+fail?.name+'-'+fail?.id)
   }
  }
  enterSite(1);step(.46);place(-1.526,4.257)
  say('stairs',w.nodes.length,w.joints,b.levels.map(n=>[n.id,n.p.toArray()]),b.stairDoors)
 })
 await shot('in0')
 await shot('in1',()=>{walk('W',.579);check(point()[1]<2.32,'entered doorway');r.yaw+=1.271;r.pitch=-.143})
 await shot('in2',()=>{path(.792,1.941);r.yaw=-b.angle;r.pitch=.129})
 await shot('in3',()=>{path(.792,-.731);say(point())})
 await shot('in4',()=>{path(.792,-2.131);path(2.139,-2.131);r.yaw=Math.PI-b.angle;r.pitch=.169;check(r.y>1.653,'first landing')})
 await shot('in5',()=>{path(2.138,2.127);r.yaw=-2.21-b.angle;r.pitch=-.333;check(r.y>3.395,'second floor')})
 await shot('in6',()=>{path(-1.119,2.162);r.yaw=-b.angle;r.pitch=-.142})
 await shot('in7',()=>{path(-1.368,-.636);r.yaw=Math.PI-b.angle;r.pitch=.01;step(.123)})
 await shot('in8',()=>{say(point());r.under=null;let arch=w.nodes.find(n=>n.aperture&&n.building===1&&n.cy>4&&n.cy<6&&Math.abs(n.cz-C(-1.523,3.04)[1])<.09&&n.cx>b.x+2.581)
  check(arch,'balcony selected');window.arch=arch
  lookAt(arch.aperture.origin);let ray=qa.sight.aimRay(r),hit=w.cast(ray,5,.021);say('before',hit?.node.name,hit?.node.id,hit?.d,arch.id,arch.aperture.id);check(hit?.node===arch.aperture,'glass can be hit from the inside')
  r.impact(arch.aperture,arch.aperture.p,3.2);step(.588)
  lookAt(arch.aperture.origin);hit=w.cast(qa.sight.aimRay(r),5,.021)
  say('after',hit?.node.name,hit?.node.id,hit?.d);check(hit?.node!==arch&&hit?.node!==arch.aperture,'window opening to the street')
 })
 await shot('in9',()=>{path(-1.528,2.316);r.yaw=Math.PI-b.angle;r.jump();walk('W',.394);step(.47);say('outside',point());check(point()[1]>3.44,'fallen glass is traversable')})
 await page.evaluate(()=>{
  fresh(1);for(let n of a)n.hidden=true
  for(const id of Array.from({length:40},(_,i)=>i)){
   enterSite(id)
   place(-1.516,3.824);step(.067);path(-1.529,2.181)
   for(let j=1;j<b.levels.length;j++){
    path(.791,2.044);path(.793,-2.127);path(2.139,-2.126);path(2.133,2.111);path(-1.316,2.118)
    check(Math.abs(r.y-j*3.411)<.121,'site '+id+' floor '+j)
   }
  }
 })
})
