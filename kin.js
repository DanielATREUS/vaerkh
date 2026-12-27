// Two people may belong to opposite factions. Their shared history and
// possessions are independent of district loyalty and of the houses they own.
import {sq,line} from './sight.js'
const portraits=[
 ['Cirujana','Surgeon','Ivo cruza la aduana con ampollas bajo la lengua. Una lleva la última gota de mi madre. No le digas que te lo he contado.','Ivo smuggles vials under his tongue. One holds the last drop of my mother. Don’t tell him I told you.'],
 ['Recaudador','Tithe collector','Mara me enseñó a cobrar el diezmo contando los latidos. Siempre se salta el séptimo. Yo era ese séptimo.','Mara taught me to count out the tithe in heartbeats. She always skips the seventh. I was the seventh.'],
 ['Mercader de caras','Face dealer','Serna hizo el molde de mi cara. Le pagué para que lo rompiera. Ayer me vi en un puesto de las dársenas.','I paid Serna to break the cast of my face. Yesterday I saw myself for sale down on the docks.'],
 ['Maestra cantera','Stonemason','Resso es mi hermano. Le hice una pierna de piedra, tan buena que le arrastró al fondo del canal.','Resso is my brother. I made him a stone leg. A good one. It dragged him to the bottom of the canal.'],
 ['Vigía del diezmo','Tithe watch','Casia hace un nudo en la cuerda por cada muerto. Ayer empezó una cuerda nueva. La vieja medía dos calles.','Casia knots a cord for every death. She started a new cord yesterday. The last one ran the length of two streets.'],
 ['Contrabandista','Smuggler','Iria me cosió la boca de oreja a oreja. La abre cuando llega el cargamento. Si aún respira, llévame hasta ella.','Iria stitched my mouth from ear to ear. She opens it for deliveries. If she’s still breathing, take me to her.'],
 ['Anudadora','Knot keeper','Silo y yo enterramos a la misma persona tres veces. Si vuelven a levantarla, esta vez uno de los dos se va con ella.','Silo and I buried the same person three times. If they raise her again, one of us is going with her.'],
 ['Portero del sur','South gate watch','Cuando Tersa canta, el hierro de mi garganta se mueve. Nunca me dijo de quién era antes.','When Tersa sings, the iron in my throat moves. She never told me who it used to belong to.'],
 ['Cantora del Coro','Choir singer','A Oren le di la voz de mi marido. Ahora tengo que pasar por la aduana para oírle decir mi nombre.','I gave Oren my husband’s voice. Now I have to go through customs to hear him say my name.'],
 ['Carcelero','Gaoler','Daro sabe que hay dos tensores rojos bajo cada torre. Me ve aflojarlos una vuelta cada noche. Nunca ha dicho nada.','Daro knows there are two red locks under each tower. He sees me loosen them a turn every night. Never says a word.'],
 ['Albacea de hierro','Iron executor','Aran me robó una mano. Si alguna vez la ves firmar una sentencia, dímelo. Todavía me pagan por cada una.','Aran stole my hand. Tell me if you see it sign a death warrant. I still get paid for each one.'],
 ['Maestra armera','Armourer','Sev y yo forjamos una coraza con dos pulsos. Por dentro grabamos nuestros nombres. Aún nos buscan por ello.','Sev and I forged a breastplate with two pulses. We put our names on the inside. They’re still looking for us.'],
 ['Vigía de la escoria','Slag watch','Dara y yo compartimos un ojo de cristal. Una semana veo yo. La siguiente veo lo que ella hace en la Guardia.','Dara and I share a glass eye. One week I see. The next I see what she does for the Guard.'],
 ['Maestra de las fraguas','Mistress of the forges','Lua encendió el primer horno con su corazón. El de su casa empezó a latir por dos. Ahora me toca pagar a mí.','Lua lit our first furnace with her heart. The one in her house began beating for two. Now it’s my turn to pay.'],
 ['Guarda de la colada','Furnace watch','Elda tapió la puerta de mi casa desde dentro. Tres inviernos llevo calentando el muro por si aún tiene frío.','Elda bricked up my door from the inside. For three winters I’ve kept that wall warm in case she still feels the cold.'],
 ['Vaciadora de rostros','Mask caster','Nes cree que vendí su cara. Le vendí a otro la mía para poder pagar la suya. A veces todavía las confundo.','Nes thinks I sold his face. I sold mine to pay for his. Sometimes I still get them mixed up.'],
 ['Buscador de reliquias','Relic digger','Penda encontró mi diente en un montón de ceniza. Desde entonces separo uno por uno los dientes de cada cuba.','Penda found my tooth in the ashes. Since then I’ve picked the teeth out of every boiler, one by one.'],
 ['Guardiana de cenizas','Ash keeper','Galen vuelve de la fundición oliendo a pelo quemado. Ya nadie tiene pelo. ¿Qué están echando ahí dentro?','Galen comes home from the foundry smelling of burnt hair. Nobody has hair any more. What are they putting in there?'],
 ['Albañil de hornos','Kiln mason','Si Uro te dice que sigo detrás del muro, pídele que lo derribe. Llevo años intentando que vea la calle de este lado.','If Uro says I’m still behind that wall, ask him to bring it down. I’ve been trying for years to show him this side.'],
 ['Buzo de los Ascua','Ember diver','Bruna sigue echando piedras al canal para que yo suba. No sabe que llevo las dos piernas de vuelta.','Bruna still drops stones into the canal to help me climb out. She doesn’t know I’ve got both legs back.'],
 ['Guardiana del rescoldo','Coal bearer','Thais tiene mi corazón en un horno. Si lo apaga, cuarenta casas se quedarán a oscuras. Aun así quiero pedírselo.','Thais keeps my heart in a furnace. Forty houses will go dark if she puts it out. I still want to ask for it back.'],
 ['Herrero de la Guardia','Guard smith','A Mina le gustaba oír los golpes a través del yunque. Dos cortos y uno largo significaban que la calle estaba vacía.','Mina used to listen through the anvil. Two short taps and one long meant the street was empty.'],
 ['Capitana del dique','Dock captain','A Orso lo saqué de la cuba antes de que cuajara. Aún tiene mi pulgar impreso entre los omóplatos.','I lifted Orso out of the vat before he set. My thumbprint is still there between his shoulder blades.'],
 ['Tasador de médulas','Marrow broker','Le compré a Cas el derecho a su próximo entierro. Han pasado once años y empiezo a creer que me estafó.','I bought the rights to Cas’s next funeral. It’s been eleven years. I’m beginning to suspect a swindle.'],
 ['Confesor','Confessor','Vidal confesó que el Coro lleva años cantando con voces robadas. Yo mismo le presté la suya.','Vidal confessed the Choir has been singing with stolen voices for years. I lent him his.'],
 ['Guardia del ojo','Eye watch','Cuando duermo, Bast ve mis sueños. Esta noche pienso enseñarle dónde guardamos los moldes.','Bast sees my dreams when I sleep. Tonight I’ll show him where we keep the moulds.'],
 ['Peregrina del norte','Northern pilgrim','Arvus me deja pasar porque sigo llevando el yelmo de mi padre. No tiene valor para pedirme que me lo quite.','Arvus lets me through because I still wear my father’s helm. He can’t bring himself to ask me to take it off.'],
 ['Tallista de puentes','Bridge carver','Haro cortó el puente mientras yo dormía encima. Le buscaría para darle las gracias. Iban a cobrarme el diezmo.','Haro cut the bridge while I was asleep on it. I’d like to thank him. They were coming to collect my tithe.'],
 ['Centinela del canal','Canal sentry','Duva podía tallar una escalera entera de un bloque de sal. Nunca debimos llevarla a trabajar bajo la lluvia.','Duva could carve a whole staircase from one block of salt. We should never have put her to work in the rain.'],
 ['Campanera','Bell ringer','Tael me puso un badajo de cobre en el pecho. Cada vez que me asusto, dobla una campana en el cuartel.','Tael fitted a copper clapper in my chest. Whenever I’m afraid a bell tolls in the barracks.'],
 ['Escucha del cuartel','Barracks listener','Sé cuándo Gora tiene miedo. Últimamente no puedo dormir. Necesito verla y preguntarle qué sale del agua.','I know when Gora is afraid. These days I can’t sleep. I need to ask her what comes out of the water.'],
 ['Testigo del Coro','Choir witness','Silas me hizo jurar que no pronunciaría su verdadero nombre. Lo tengo grabado en cada uno de los dientes.','Silas made me swear never to speak his real name. It’s engraved on every one of my teeth.'],
 ['Recuperadora','Salvager','Rit me enseñó a oír los corazones de las casas con la frente en la piedra. El mío está dos pisos más arriba de lo que debería.','Rit taught me to hear the hearts in the walls by pressing my forehead to stone. Mine is two floors too high.'],
 ['Falsificador','Forger','La mano de Ruan firma sola. Una noche la dejé en un cajón y al volver había condenado a todo el barrio.','Ruan’s hand signs on its own. I left it in a drawer one night. When I got back it had sentenced the entire district.'],
 ['Bordadora de sudarios','Shroud maker','A Sien le hice un sudario con bolsillos. Me dijo que había cosas que no pensaba dejar en este mundo.','I made Sien a shroud with pockets. Some things, she said, she wouldn’t leave in this world.'],
 ['Guardián de la niebla','Mist warden','Yna entra con la armadura de su padre. La reconocí el primer día. Él jamás se habría detenido a mirar las flores.','Yna wears her father’s armour. I knew her the first day. He would never have stopped to look at the flowers.'],
 ['Sepulturero','Gravedigger','Teo compró mi entierro a plazos. Cada vez que viene a pagar le enseño otra forma de burlar la muerte.','Teo is paying for my funeral in instalments. Every time he comes to pay I show him another way to cheat death.'],
 ['Guardiana de llaves','Key keeper','Kora pregunta qué guardo en el sudario. Son cuarenta llaves. Sólo puedo devolverlas si encuentro la puerta correcta.','Kora asks what’s in my shroud. Forty keys. I can only hand them back if I find the right door.'],
 ['Custodio de Elia','Elia’s warden','Jano cree que la dragona duerme. Yo veo cómo sigue su mano con los ojos cuando afloja los tensores.','Jano thinks the dragon sleeps. I see her eyes follow his hand as he loosens the locks.'],
 ['Buscador de pulsos','Pulse finder','Mika oye dos corazones en la misma casa. No se atreve a preguntarme de quién es el otro.','Mika hears two hearts in one house. She won’t ask me who the other one belongs to.']
]
const pairs=[
 [0,5,'heal',3],[1,22,'falx'],[2,15,'crown'],[3,19,'ore',12],[4,6,'brace'],[7,8,'wire'],[9,38,'visor'],[10,33,'coin',7],[11,21,'coat'],[12,25,'heal',3],
 [13,20,'fist'],[14,18,'core'],[16,17,'ore',12],[23,36,'coin',7],[24,31,'crown'],[26,35,'visor'],[27,28,'core'],[29,30,'boot'],[32,39,'wire'],[34,37,'brace']
]
const byId=[]
pairs.forEach(([left,right,type,count=1],n)=>{
 byId[left]={id:right,type,count,key:'pair'+n}
 byId[right]={id:left,type,count,key:'pair'+n}
})
export const titleOf=(r,a)=>r.say(...portraits[a.id].slice(0,2))
export const otherId=id=>byId[id]?.id
export const kinOf=(r,a)=>r.actors[otherId(a.id)]
export const tale=(r,a)=>r.say(...portraits[a.id].slice(2))
export const met=(r,a)=>r.deeds[byId[a.id].key]
export function together(r,a,b=kinOf(r,a)){
 return !b.hidden&&!b.dead&&Math.abs(a.y-b.y)<1.86&&sq(a,b)<39.7&&line(r,a,b,b.kneel>.5?.79:1.291)
}
export function history(r,a,mask){
 const b=kinOf(r,a),v=met(r,a),t=(s,u)=>r.say(s,u)
 if(!b)return ''
 if(v?.fraud===a.id&&v.exposed)return t('Esas manos… Te llevaste lo que le guardé a '+b.name+'. Ya puedes quitarte la cara.','Those hands… You took what I kept for '+b.name+'. You can take the face off now.')
 if(mask===b&&together(r,a,b))return t('Veo a dos de vosotros. Dime cuál tiene la sangre caliente.','There are two of you. Tell me whose blood is warm.')
 if(mask===b&&!v?.done)return t(b.name+'… Llegas tarde. He guardado lo tuyo. ¿Te lo llevas?','You’re late, '+b.name+'. I’ve kept your things. Will you take them?')
 if(v?.done&&v.fraud==null&&b.dead)return t('A veces todavía pongo dos platos. Y tú me habías devuelto a '+b.name+'…','Sometimes I still set two places. You brought '+b.name+' back to me once…')
 if(!v?.done&&together(r,a,b)&&v)return t('Ahí está '+b.name+'. Dame la mano. Quiero saber si los dos sentimos lo mismo.','There’s '+b.name+'. Give me your hand. I want to know whether we feel the same thing.')
 if(v&&!v.done&&b.dead)return t('El hilo de '+b.name+' se ha quedado frío. Si aún late el corazón de su casa, llévale sangre y hierro.',b.name+'’s thread has gone cold. If the heart in the house still beats, bring it blood and iron.')
 return ''
}
export function familyChoices(r,a,mask,mark,api){
 const b=kinOf(r,a)
 if(!b)return
 const {type,count,key}=byId[a.id]
 const entry=r.deeds[key],near=together(r,a,b),t=(s,u)=>r.say(s,u)
 const tag=api.label(r,type)+(count>1?' ×'+count:'')
 const track=()=>{
  r.g.sfx.hush()
  r.deeds[key]??={by:a.id}
  if(!b.dead){
   r.pin={x:b.x,z:b.z,title:b.name,tracking:b.id}
   r.actionLine=tale(r,a)
  }else{
   const h=r.world.dwellings[b.id]
   r.pin={x:h.door.x,z:h.door.z,title:t('Casa de ','Home of ')+b.name,hearth:b.id}
   r.actionLine=h.pulse.state?t('El corazón de la casa está roto. Reconstruye la casa antes de intentar devolverle la vida.','The house heart is broken. Rebuild the house before you try to bring them back.'):t('La muerte se llevó a '+b.name+'. Lleva una ampolla y tres de chatarra al corazón de su casa. Aún podemos traerle de vuelta.',b.name+' is dead. Bring a vial and three scrap to the heart in the house. We can still bring them back.')
  }
  if(!entry)r.record(a.name+' busca a '+b.name+'. Reúnelos o suplanta su identidad.',a.name+' is looking for '+b.name+'. Reunite them or impersonate the missing person.')
  r.menuRevision++;r.changed()
 }
 const claim=(lie=false)=>{
  if(r.deeds[key]?.done||(!lie&&!together(r,a,b))||(lie&&together(r,a,b)))return
  const p=r.deeds[key]={by:a.id,done:true}
  if(lie){
   p.fraud=a.id
   r.crimes++
   r.record('Con la cara de '+b.name+' le quitaste a '+a.name+' lo que guardaba para su regreso.','Wearing '+b.name+'’s face, you took what '+a.name+' was saving for their return.')
  }else{
   for(const n of [a,b]){
    n.trust=Math.max(n.trust,2);n.known=true
    api.rep(r,n.faction,6)
    if(!n.angry&&!n.grudge)n.friend=true
   }
   r.record('Reuniste a '+a.name+' y '+b.name+'. Ahora reconocen tu cara.', 'You brought '+a.name+' and '+b.name+' back together. They now know your face.')
  }
  if([a.id,b.id].includes(r.pin?.tracking)||[a.id,b.id].includes(r.pin?.hearth))r.pin=null
  const duplicate=r.tools.has(type)?5:type==='falx'&&r.weapons[2]?3:0
  api.grant(r,type,count,true);r.g.sfx.play(lie?'take':'chime',.927,.883)
  api.close()
  r.banner(duplicate?api.label(r,'ore')+' ×'+duplicate:tag,lie?t('Bajo el nombre de ','In the name of ')+b.name:a.name+'   ·   '+b.name)
 }
 if(!entry?.done&&mask===b&&!near)mark('passForKin','Llevarme lo de '+b.name,'Take '+b.name+'’s keepsake',()=>claim(true),tag,false,'crime')
 else if(!entry?.done&&near&&!b.angry&&!b.injured&&b.stun<=0&&!a.injured&&!mask&&(entry||a.follow||b.follow))
  mark('reunite','Reunir a '+a.name+' y '+b.name,'Reunite '+a.name+' and '+b.name,()=>claim(false),tag)
 if(!entry?.done&&mask!==b){
  if(entry&&!near&&!b.dead&&!mask&&!a.injured&&!a.follow&&!(a.removed&48)&&!a.grudge&&a.commandedBy==null&&(!a.role||!['tax','captain','chief','gaoler'].includes(a.role)||a.friend||a.trust>0))
   mark('escortKin','Te llevaré hasta '+b.name,'I’ll take you to '+b.name,()=>{track();api.join(r,a)},t('Acompañar','Guide'))
  mark('kin','Preguntar por '+b.name,'Ask about '+b.name,track,b.dead?t('Casa','House'):t('Plano','Map'))
 }
}


export function unmask(r,a,mask,rep){
 const record=met(r,a),b=kinOf(r,a)
 if(!record||record.fraud!==a.id||record.exposed||mask!==b||!together(r,a,b))return false
 record.exposed=true
 a.seen=true;a.known=true;a.friend=false;a.follow=false
 a.grudge=true;a.angry=true;a.target=-1;a.alert=r.time+21
 a.flee=!a.weapon
 rep(r,a.faction,-17)
 r.record(a.name+' os vio juntos. Ya sabe quién robó el legado de '+b.name+'.',a.name+' saw you together. They know who stole '+b.name+'’s keepsake.')
 return true
}

