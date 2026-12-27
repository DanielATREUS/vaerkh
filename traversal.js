// The street grid has a single height per column. Join it to the real landings
// and treads by their node IDs, including on the way back out of a house.
const height=3.411
const climb=Math.abs
function stations(r,b){
 if(b.paths)return b.paths
 const c=Math.cos(b.angle),s=Math.sin(b.angle)
 const pt=(x,z,y=0,id=-1)=>({x:b.x+c*x+s*z,z:b.z-s*x+c*z,y,id,climb:true})
 const points=[pt(-1.529,4.282),pt(-1.529,2.117),pt(.792,2.117)]
 const hallways=[1],rooms=[points[1]]
 for(let j=0;j<b.stairDoors.length;j++){
  const [landing,top]=b.stairDoors[j],high=height*(j+1)
  for(let k=0;k<16;k++){
   let n=r.world.nodes[b.steps[j*16+k]]
   points.push({x:n.origin.x,z:n.origin.z,y:n.origin.y,id:n.id,climb:true})
   if(k===7){
    points.push(pt(.792,-2.116,high-height*.5,landing))
    points.push(pt(2.133,-2.116,high-height*.5,landing))
   }
  }
  points.push(pt(2.133,2.117,high,top))
  points.push(pt(.792,2.117,high,top))
  hallways.push(points.length-1)
  rooms.push(pt(-1.323,2.117,high,b.levels[j].id))
 }
 return b.paths={points,rooms,hallways,c,s}
}
function link(r,p){
 if((p.y||0)<.181)return null
 for(const b of r.world.sites){
  let dx=p.x-b.x,dz=p.z-b.z
  if(Math.abs(dx)>3.879||Math.abs(dz)>3.879||p.y>(b.levels.length-1)*height+1.51)continue
  const road=stations(r,b),x=dx*road.c-dz*road.s,z=dx*road.s+dz*road.c
  let row=Math.round(p.y/height)
  if(x<.138&&row>=1&&row<road.rooms.length&&climb(p.y-row*height)<1.511)
   return {road,k:road.hallways[row],side:road.rooms[row]}
  if(x<.12||Math.abs(z)>3.56)continue
  let best=Infinity,k=0
  for(let i=2;i<road.points.length;i++){
   const q=road.points[i]
   const d=(p.x-q.x)**2+(p.z-q.z)**2+2.896*(p.y-q.y)**2
   if(d<best){best=d;k=i}
  }
  if(best<4.557)return {road,k}
 }
 return null
}
function floorRoute(a,from,to){
 let steps=a.road.points.slice(Math.min(from,to),Math.max(from,to)+1)
 return from<=to?steps:steps.reverse()
}
export function stairs(r,start,end){
 const a=link(r,start),b=link(r,end)
 if(!a&&!b)return null
 let route=[]
 if(a?.side)route.push(a.side)
 if(a&&b&&a.road===b.road){
  route.push(...floorRoute(a,a.k,b.k))
 }else{
  const x=a?a.road.points[0]:start,z=b?b.road.points[0]:end
  if(a)route.push(...floorRoute(a,a.k,0))
  const path=r.road.plan(x,z)
  if(!path.length&&Math.hypot(x.x-z.x,x.z-z.z)>1.36)return []
  route.push(...path)
  if(b)route.push(...floorRoute(b,0,b.k))
 }
 if(b?.side)route.push(b.side)
 // A cut stringer makes eight treads disappear in one frame. A guard may
 // reach the gap but cannot cross it until the corresponding timber is reset.
 const hole=route.findIndex(p=>p.id>=0&&r.world.nodes[p.id].state!==0)
 if(hole>=0)return route.slice(0,hole)
 route.push({x:end.x,z:end.z,y:end.y||0})
 return route
}
