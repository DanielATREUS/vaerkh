import {Game, STEP} from './game.js'
import {Interface} from './interface.js'
import * as goods from './goods.js'
import * as combat from './combat.js'
import * as edifice from './civic.js'
import * as sight from './sight.js'
import * as actors from './actors.js'
import * as pulse from './pulse.js'
import * as roads from './roads.js'
import * as fencing from './fencing.js'

const startup=document.getElementById('startup'), world=document.getElementById('world')
let stopped=false
function failed(error){
 if(stopped)return
 stopped=true
 console.error(error)
 const lang=new URLSearchParams(location.search).get('lang')
 const es=lang==='es'||lang!=='en'&&(document.documentElement.lang==='es'||navigator.language.toLowerCase().startsWith('es'))
 const explanation=es?'No se ha podido iniciar la escena 3D. Prueba en un navegador con WebGL 2 y aceleración gráfica.':'The scene could not start. Try a browser with WebGL 2 and hardware acceleration.'
 startup.hidden=false;startup.innerHTML='<strong>✧</strong><p>'+explanation+'</p><button>'+(es?'Reintentar':'Try again')+'</button>'
 if(location.protocol!=='file:'&&document.querySelector('meta[name=vaerkh-studio]')){
  const alternate=(path,text)=>{
   const link=document.createElement('a')
   link.href='./'+path+'/?lang='+(es?'es':'en');link.className='alternate';link.textContent=text;startup.appendChild(link)
  }
  alternate('pulse',es?'Elegir el final de Contrapulso en vídeo':'Choose the ending of Rewind on film')
  alternate('making-of',es?'Ver el tráiler y el código':'Watch the trailer and view the source')
 }
 startup.querySelector('button').onclick=()=>location.reload()
}
function run(){
 let game=new Game(world),ui=new Interface(game)
 const manual=__CHECK__&&new URLSearchParams(location.search).has('qa')
 if(__CHECK__){
  let last=0
  window.game=game;window.ui=ui;window.qa={goods,combat,edifice,sight,actors,pulse,roads,fencing}
  window.frame=(t=1.5,mode='menu',re={})=>{
   if(re.lang){ui.lang=game.lang=re.lang;ui.draw()}
   if(re.quality!==undefined){ui.performance=re.quality;ui.resize()}
   if(game.mode!==mode||t<last||re.reset){ui.hard=!!re.hard;ui.enter(mode);last=0}
   if(mode==='lab'){
    if(re.sub!==undefined)game.chooseModel(re.sub)
    Object.assign(game.inspect,re);ui.draw()
   }
   if(game.realm&&re.pose){const [x,y,z,yaw,pitch,third]=re.pose;Object.assign(game.realm,{x,y,z,yaw,pitch,third});game.realm.camera()}
   if(re.skip&&game.phase==='siege')game.change('flight')
   if(re.input)Object.assign(game.input,re.input)
   if(re.cut)game.wire.direct(re.cut.map(v=>game.keeper.p.clone().fromArray(v)))
   if(re.pen){game.wire.begin(...re.pen[0]);for(const p of re.pen.slice(1))game.wire.extend(...p)}
   if(re.up)game.wire.end()
   game.render()
   const n=Math.round(t*90)
   for(let j=Math.round(last*90);j<n;j++){
    game.sfx.simTime=j*STEP
    game.tick(STEP)
    if(j%3===0){game.camera(0);game.bank.begin();game.fx.begin();game.paintActors()}
   }
   last=t;game.render();ui.update()
   if(re.action)ui.go(re.action,re.val)
   return game.info()
  }
 }
 game.render();ui.update();startup.hidden=true
 let now=0,carry=0,windowTime=0,windowFrames=0,stable=0,resetTime=2,contextLost=false
 world.addEventListener('webglcontextlost',e=>{
  e.preventDefault();contextLost=true;ui.clear()
  if(game.inPlay)ui.pause(true)
  startup.hidden=false
 })
 world.addEventListener('webglcontextrestored',()=>{
  contextLost=false;ui.resize();startup.hidden=true;now=0
 })
 document.addEventListener('visibilitychange',()=>{now=carry=0})
 function animate(ms){
  if(stopped)return
  try{
   if(document.hidden||contextLost){now=0;requestAnimationFrame(animate);return}
   const diff=now>0?(ms-now)*.001:0
   now=ms;carry+=Math.min(.147,Math.max(0,diff))
   if(resetTime>0)resetTime-=diff
   if(resetTime<=0&&diff>0&&ui.performance===-1&&!game.paused&&!game.photo){
    // A slow renderer can take longer than a quarter second per frame.
    // Count those frames too, but bound a single stall after a resize.
    windowTime+=Math.min(.5,diff);windowFrames++
    if(windowTime>=2.4){
     const rate=windowFrames/windowTime
     if(__CHECK__)window.measuredFPS=rate
     let q=ui.autoQuality
     if(rate<(ui.touch?27:33)&&q>0){q--;stable=0}
     else if(rate>56&&!ui.touch&&q<2&&++stable>=6){q++;stable=0}
     else if(rate<52)stable=0
     if(q!==ui.autoQuality){ui.autoQuality=q;ui.resize();resetTime=1.2}
     windowTime=windowFrames=0
    }
   }
   while(carry>=STEP){game.tick(STEP);carry-=STEP}
   game.render();ui.update()
   requestAnimationFrame(animate)
  }catch(e){game.sfx.suspend(true);failed(e)}
 }
 if(!manual)requestAnimationFrame(animate)
}
try{run()}catch(e){failed(e)}

