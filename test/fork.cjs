// Deterministic fixtures shared by the reversal and testimony probes.
module.exports=async page=>{
 await page.evaluate(()=>{
  window.opening=({reduced=false,perspective=false,mode='lift',w0=1,previousFine=false}={})=>{
   ui.lang=g.lang='es';ui.touch=false;g.reduced=reduced
   ui.enter('realm',false,mode)
   window.r=g.realm;window.a=r.actors;window.w=r.world;window.i=a[0];window.o=a[1];window.b=w.dwellings[0];window.post=b.feet[3]
   r.third=perspective;step(w0);show()
   r.primary();step(1.11);show()
   if(r.gripped!==o)throw Error('Grip missed')
   if(previousFine)r.wanted[1]=7
   r.primary()
   if(!r.take)throw Error('No branch point')
  }
  window.advance=(n=78,every=3)=>{
   for(let j=1;j<=n;j++){
    step(3/90)
    if(every&&j%every===0)show()
   }
  }
  window.sample=()=>{
   const p=r.faults.debris
   const vector=x=>[...x.toArray()].map(j=>Math.round(j*10000))
   const piece=x=>[x?.id,x.state,...vector(x.p),...vector(x.q)]
   const frozen=a=>[a.id,!!a.dead,a.hp,a.x,a.y,a.z,a.stun,a.plate.slice(),a.iron&&{...a.iron}]
   return {time:r.time,stamp:r.tickno,houses:w.sites.map(s=>s.owner),broken:w.broken,toppled:r.toppled,post:post.state,
    a:frozen(i),b:frozen(o),random:w.rand.state(),citizen:r.r.state(),
    states:w.nodes.filter(x=>x.state||x.hp!==x.max).map(piece),chips:p.rest.map(piece),loose:p.flying.map(piece)}
  }
  window.compare=(old,keys,label)=>{
   const next=sample(),fields=keys||Object.keys(old)
   const bad=fields.filter(k=>JSON.stringify(next[k])!==JSON.stringify(old[k]))
   for(let k of bad){
    let A=old[k],B=next[k]
    let m=Array.isArray(A)?A.findIndex((x,i)=>JSON.stringify(x)!==JSON.stringify(B[i])):-1
    say('difference',k,m,m<0?[A?.length,B?.length,typeof A==='number'&&A,typeof B==='number'&&B]:[A[m],B[m]])
   }
   check(bad.length===0,label+' '+bad.join(','))
  }
  window.reverse=()=>{
   ui.town.handle('rewind')
   if(r.back)step(Math.ceil((r.back.length-r.back.age)*90)/90)
   if(r.back)step(.011)
   step(.556);show()
  }
  window.drag=(x,y)=>{
   const pick=id=>r.hooks.find(v=>v.a.id===id)
   const u=pick(x),v=pick(y)
   if(!u||!v)throw Error('No marker '+x+'-'+y)
   const wire=g.wire
   wire.begin(u.x/g.asp,u.y)
   for(let j=1;j<=12;j++)wire.extend((u.x+(v.x-u.x)*j/12)/g.asp,u.y+(v.y-u.y)*j/12)
   r.endPrimary()
   if(r.suspended&&(r.sutured||0)>r.suspended.start)ui.town.handle('rewind')
  }
 })
}
