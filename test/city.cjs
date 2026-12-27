const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const size=(process.env.SIZE||'1360x768').split('x').map(Number)
const url=pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href
async function start(run,sizeOverride=size){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--disable-background-networking','--enable-gpu',...(process.platform==='win32'?['--use-angle=d3d11']:[])]})
 try{
 const page=await b.newPage({viewport:{width:sizeOverride[0],height:sizeOverride[1]},deviceScaleFactor:1,locale:'es-ES'})
 const errors=[]
 page.on('console',m=>{if(!m.text().includes('ReadPixels')){console.log(m.text().slice(0,930));if(m.type()==='error')errors.push(m.text())}});page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)})
 await page.goto(url+'?qa')
 await page.waitForFunction(()=>window.frame!=null,null,{timeout:30000})
 await page.evaluate(()=>document.fonts.ready)
 await page.evaluate(()=>{
  window.g=game
  window.fresh=(q=2)=>{
   ui.performance=q;ui.resize();ui.hard=false;ui.enter('realm')
   window.r=g.realm;window.a=r.actors;window.w=r.world;window.V=(...v)=>new r.eye.constructor(...v)
   g.sfx.capture=true
   g.render();ui.update()
  }
  window.step=(seconds,draw=false)=>{
   const n=Math.round(90*seconds)
   for(let j=0;j<n;j++){
    g.sfx.simTime=g.t
    g.tick(1/90)
    if(draw&&j%3===0){g.camera();g.bank.begin();g.fx.begin();g.paintActors()}
   }
  }
  window.pose=(x,z,yaw=0,pitch=0,y=0,third=false)=>{
   Object.assign(r,{x,z,y,yaw,pitch,third});r.camera()
  }
  window.lookAt=p=>{
   let d=p.clone().sub(r.eye).normalize()
   r.yaw=Math.atan2(d.x,-d.z);r.pitch=Math.asin(d.y);r.camera();r.hover=qa.sight.focus(r)
  }
  window.aimAt=(i,id=1,part=0,u=.47)=>{
   const who=a[i];qa.actors.actorPose(who,r.time)
   const limb=who.hit.filter(c=>c.id===id)[part]
   if(limb)lookAt(limb.p.clone().lerp(limb.q,u));else lookAt(V(who.x,who.y+.75,who.z))
   let hit=qa.sight.visibleHit(r,qa.sight.aimRay(r),2.77,.179,true)
   return [hit?.a?.id,hit?.id,hit?.node?.name]
  }
  window.grant=(k,n)=>qa.goods.grant(r,k,n,true)
  window.show=()=>{g.render();ui.update()}
  window.say=(...args)=>console.log(JSON.stringify(args))
  window.check=(ok,name)=>{if(!ok)throw new Error('Failure: '+name);console.log('PASS '+name)}
  fresh()
 })
 const shoot=async(name,setup,dt=0)=>{
  if(setup)await page.evaluate(setup)
  await page.evaluate(dt=>{step(dt);show()},dt)
  if(name&&process.env.VAERKH_SHOTS)await page.screenshot({path:path.resolve(__dirname,name+'.jpg'),quality:96})
 }
 await run(page,shoot)
 if(errors.length)throw Error('Errors '+errors.length)
 }finally{await b.close()}
}
module.exports={start}
