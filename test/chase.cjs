require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  fresh(1)
  window.timer=n=>{
   for(let j=0;j<90*n;j++){
    r.time+=1/90;r.tickno++
    qa.roads.stepPeople(r,1/90)
   }
  }
  window.initClimb=id=>{
   for(const p of a)p.hidden=true
   const b=window.b=w.sites[id],c=Math.cos(b.angle),s=Math.sin(b.angle)
   window.Z=(x,z,y=0)=>({x:b.x+c*x+s*z,z:b.z-s*x+c*z,y})
   window.reportPos=p=>[(p.x-b.x)*c-(p.z-b.z)*s,(p.x-b.x)*s+(p.z-b.z)*c,p.y].map(n=>Math.round(n*100)/100)
   window.pos=()=>[reportPos(m),reportPos(r),m.route.slice(0,2).map(p=>reportPos(p)),m.route.length,m.stuck]
   window.m=a[4]
   Object.assign(m,Z(-1.521,4.87),{station:false,dead:false,follow:true,friend:true,injured:false,hidden:false,lastPath:-37,wait:2,stuck:0,focus:null,target:null,route:[],swing:null,vy:0,angry:false,yaw:Math.PI+b.angle,navVersion:0})
   Object.assign(r,Z(-.988,-.75,(b.levels.length-1)*3.411))
   r.yaw=-b.angle+Math.PI;r.pitch=-.271;r.camera()
  }
  const fails=[]
  for(let id=0;id<40;id++){
   initClimb(id)
   const target=r.y
   timer(8*(b.levels.length-1)+2)
   if(Math.abs(m.y-target)>.843||qa.sight.dist(r,m)>2.79){fails.push([id,'up',...pos()]);continue}
   check(true,'followed to upper room '+id)
   Object.assign(r,Z(-1.511,5.186))
   timer(8*(b.levels.length-1)+2)
   if(Math.abs(m.y-r.y)>.843||qa.sight.dist(r,m)>2.79){fails.push([id,'down',...pos()]);continue}
   check(true,'back down '+id)
  }
  say('fails',fails.length, fails.slice(0,9))
  check(!fails.length,'all forty companion trips')
  fresh(2);initClimb(1)
  let p=w.nodes[b.steps[0]].support[0]
  r.impact(p,p.p,10)
  timer(17)
  say('interrupted',pos())
  check(m.y<.14&&qa.sight.dist(m,r)<4.4,'interrupted by damaged stair')
  grant('core');grant('ore',12)
  check(qa.edifice.restoreHouse(r,b),'rebuild stair')
  step(2.6);timer(24);say('reconnected',pos())
  check(Math.abs(m.y-r.y)<.86&&qa.sight.dist(m,r)<2.78,'reconnect after repair')
 })
 await shot('chase0',()=>{lookAt(V(m.x,m.y+1.384,m.z))})
 await page.evaluate(()=>{
  fresh(2);initClimb(0)
  Object.assign(m,{follow:false,friend:false,angry:true,target:-1,grudge:true,alert:r.time+100,focus:-1})
  timer(27);say('attack',pos(),r.self.hp)
  check(r.self.hp<r.self.max,'guard attacked upstairs')
 })
})
