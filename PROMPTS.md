# VÆRKH · Prompt notebook

The project grew through playable builds and successive feedback. The first section condenses the Spanish creative brief, with spelling normalised and account instructions removed. The English version is a working translation. The later sections preserve the generation prompts for the art and sound. Early prompts refer to a discarded working title.

## Dirección del juego

Quiero un videojuego 3D jugable donde se pueda destruir todo y los seres vivos sean robóticos. Que los humanos tengan cables como venas. Quiero dragones mecánicos y una temática steampunk, cibernética y oscura. Que predomine el detalle en las armaduras.

Más oscuro y realista. Niebla, misterio. No lo hagas infantil. Haz muchísimos detalles. Los soldados tienen que dar miedo.

El dragón parece un juguete o un robot de piezas. Quiero una bestia realista, orgánica y aterradora, con metal bajo las escamas. La mandíbula es demasiado larga y los dientes demasiado pequeños. Quiero un nombre más misterioso o una palabra que no signifique necesariamente nada.

Se ve genérico. Hagamos un sandbox que no sea un nivel lineal. Empieza desde una perspectiva humana, con pocas acciones para interactuar con otros humanos, y permite hacer cosas más grandes a medida que progresas. Combate cuerpo a cuerpo, romper y robar armaduras, sangre y desmembramientos. Quiero libertad para actuar y ese mismo grado de destrucción para las estructuras y los edificios.

Mejora el combate, el realismo de los personajes y los derrumbes.

## Design brief in English

Build an original, playable 3D sandbox in a dark, fogbound industrial city. Start at human eye level. Give me just enough actions to talk, bargain, help someone or rob them. Let those choices grow into the ability to tear down buildings, put them back together and fly. Everyone is biomechanical, with blood, cables in place of veins and armour you can break, steal and wear. I want weighty close combat, damage to individual limbs and buildings that come apart just as precisely. Give people their own loyalties and a memory of what I did. Leave the order of events to me.

Make the dragon a terrifying animal with metal beneath the scales. Shorten the lower jaw and give it fewer, larger teeth. Keep the armour intricate, the streets wet, and the tone ominous. Avoid a toy-like finish. Give the world a mysterious name.

Improve close combat, make the people more convincing and give the collapses more weight.

## What changed when we played it

The idea that emerged in playtesting was a city where every house keeps a second heart. Connect two people with the surgeon’s wire to exchange wounds and houses. That means a dead guard can come back at somebody else’s expense. A face can pass for its owner until a witness sees both of you. The glass that falls out of the belfries is the dragon’s missing wing armour. Each of the 80 panes goes back to one socket.

The first build staged a single siege. We kept that set piece as a film you can take over, then built an explorable district around the prisoner. The single opening question became “Who pays for the next drop of blood?” One wire connects what started as separate experiments in precision cutting, structural collapse, anatomy and identity.

The Last Pillar puts the collector in front of the last column of Iria’s house. Throw him through it with a magnetic gauntlet and the shock brings Iria down. First exchange their wounds and cut that same pillar with the wire, and it is Orso whose second heart stops. Parry the blade and take the helmet, and the house can stay standing. These are starting positions in the playable city. The three images in the duel picker are frames from the WebGL scene.

The street fight exposed two problems. A sword could connect after the player stepped away, and a collapse looked like a scatter of unrelated stones. We now sweep the moving attack against posed bodies and obstacles, let floors pivot as a group and keep track of the pieces when they land. If you rebuild, follow a single stone from the rubble back into the wall. Up close, the characters blink, follow a gaze, and move their jaws to the recorded Spanish dialogue.

## Contrapulso · Rewind

### Encargo de diseño

Haz que el mismo derrumbe pueda contar dos historias. Orso viene a llevarse el corazón de Iria. Si el jugador arroja a Orso contra el último pilar, que sea ella quien se desplome. Devuelve cada piedra a su sitio, detén la ciudad y deja que las dos personas cambien de corazón. Al repetir el golpe, conserva su trayectoria. Iria tiene que recordar ambas caídas. Que el jugador pueda dar su sangre, robar la coraza que acaba de abollar o largarse.

### Implementation brief in English

Let players rewind any eligible magnetic throw for eight seconds. Restore the release state, random streams, independent witnesses, ownership, combat, supports and ongoing debris. During the freeze, run the actual blood-wire gesture against visible people. Use the same input path for a two-tap link. Let the body resume its original flight. The second impact should emerge from the changed ownership. Preserve older charges. Keep reduced motion, portrait layouts and previously saved lives playable.

### Make the consequences visible

Give Iria a surgical aperture connected to the heart in her house. Set the brass index from the current house address. Give the shutter eight overlapping leaves that follow the heartbeat and go dark if the house breaks. Leave it steady under reduced motion. Give Iria a second audible and visible beat after the reversal. Move the neck cables behind the jaw so they clear speech. Give her a moment to look away before she asks the player to choose.

Let either outcome carry into a full life only after the player selects an empty save slot. Keep previous lives intact, even if an old record is unreadable or a different tab occupied the slot in the meantime. Compare both falls from one fixed camera at the same simulation steps. Report the actual launch velocity and number of structural components that lost support.

### From the game to an interactive film

The paused title encounter is an entry into the simulation. The web film is a separate recording made with the in-engine camera. The two cuts share the first 660 frames at 30 fps. Their last frames show different choices in the same scene. At that branch the viewer can spend blood or take a breastplate, then revisit the choice. Spoken lines use the same fictional cast as the game. The score follows the reversal and the consequences of the choice.

### Sound · Iria remembers

One continuous quiet speech in Castilian Spanish. She is addressing the same person one step away. Stay on her single, unwavering voice as in the reference through every pause. She is trying to understand what she witnessed. She confides breathlessly, resolute even in pain, and asks one very practical question with grim irony. It's the same intimate address all the way through, quiet but voiced, clear final syllables, precise consonants, natural and understated, short thoughtful pauses. Clean and very dry close studio speech, consistent mic distance, silence before and after each thought.

19.9 s

- `0.33–4.16 s` [Iria, quietly shaken] He oído caer mi casa... [very softly] dos veces.
- `5.09–11.09 s` [Iria, in the same hushed voice] La primera vez se me paró el corazón. [brief breath] Ahora oigo el suyo.
- `11.58–15.13 s` [Iria, grimly] ¿Lo remendamos o le arrancamos la coraza?
- `16.05–19.37 s` [Iria, with quiet urgency] Ya está. Corre. Que no te vea la cara.

### Sound · Orso takes a vow

One continuous quiet speech entirely in Castilian Spanish. He addresses the same bystander throughout. One single voice, the exact same timbre, register and projection as the reference from the very first syllable to the end even across pauses. He confesses a secret in a weary undertone, then makes a promise with his usual unhurried authority. As recognition dawns he becomes quietly menacing. Understated and matter of fact, a controlled breath. Same clean and completely dry close studio microphone throughout, brief silences between thoughts.

17.5 s

- `0.39–5.64 s` [Orso, quietly incredulous] Esa casa era de ella. [pause] ¿Por qué la oigo dentro de mí?
- `6.62–11.95 s` [Orso, a quiet promise] Me has dado tu sangre. No volveré a cobrar la suya.
- `13.12–16.95 s` [Orso, with a quiet threat] Conozco ese ruido. Llevas mi coraza.

### Sound · instrumental score

Original instrumental score for a rain-soaked gothic game about a surgeon whose clockwork heart survives its own death. 66 BPM, crooked three-note descending figure in D minor. Authentic live chamber orchestra with an unsettling industrial pulse, richly textured real low strings, dark brass breath and a single resonant bowed bronze. Ominous weight with space and human timing. Full natural stereo orchestral recording, cello on the right, low strings on the left, cavernous real stone reflections, clear transients, controlled dynamics and wide dark soundstage. Brooding quiet tension, sudden physical violence then intimate sorrow. No speech, singing, choir or voices. Standalone musical underscore, no scene sounds.

39.2 s

- `0–4.2 s` Cut straight into a muscular dissonant bowed cello phrase, a syncopated low brass answer and one enormous muted bass drum hit at 1.8 seconds. Three-note motif.
- `4.2–8.6 s` Drop away to a reverse-like swell of bowed bronze and an exposed, fragile harmonic. Ratchet-like col legno on the lower strings builds toward the same accent.
- `8.6–11.1 s` The opening hit repeats with trombones grinding a semitone down, then receding quickly.
- `11.1–22 s` Space for conversation. Very quiet, sparse and mournful solo bowed cello restates those three falling notes, unresolved, against barely breathing dissonant bass pedals.
- `22–29 s` First short ending. A warm, hesitant viola answer with soft deep brass and a gentle minor chord resolving to open fifths. Tail slips into stillness by 28.7.
- `29–39.2 s` Alternate violent ending of the same motif. Stabbing low strings in a galloping ostinato and great iron drum. Rises in menace with one sharp sforzando at 35 seconds then a final orchestral stab, let it ring to silence.

## Image prompts

Concept art guided a sculpt made in code. The running game uses five generated surface maps on original 3D geometry. The concept painting is outside the build. The dragon’s rig, silhouette, jaw, teeth, horns and wing sockets all come from the models in the source.

### Creature study, early brief

Use case: stylized-concept. A landscape frame of terrifyingly photoreal original creature design, the anatomy reference and possible key art for the mature gothic 3D survival game The Cathedral That Flew. Landscape 16:9 horizontal cinematic aspect ratio. A real, colossal predatory coal-black dragon from just below its shoulders to its snout, emerging from cold blue-gray banks of heavy wet night fog in a ruined iron cathedral. Head dominates the right two thirds of the frame, turned in a slight 3/4 with long muzzle lowered and pointing left toward the viewer, one small intensely watchful molten amber eye with crocodile slit pupil deep in shadow under a strong low furrowed scaly brow. Preserve quiet dark negative space on the left. Lethal, cruel, predatory, old, almost demonic. Muscular sweeping neck, slender low wedge of a skull with sloping blunt nose and visible nostrils, mismatched curved backward sweeping ridged black horns continuous with the natural bony brow, smaller jagged cheek spines. Jaws barely parted in an animal snarl, dozens of wet crooked ivory teeth of irregular sizes interlocking through dark leathery lips, small strands of saliva, wet, scarred charcoal hide with minute irregular pebbled wrinkles and thousands of organic overlapping black scales and angular dorsal scutes. It's almost totally organic, except at two subtle seams beneath the scales one can glimpse old tarnished raw iron bone, dark braided copper tendon strands and a tiny line of dying furnace heat deep in the cracked skin. A few faint indistinct flying buttresses vanish into the mist. Cold diffused silver rimlight over wet scaly ridges, deep dark shadows with preserved texture, almost black desaturated color grade, sparse drifting embers in the rain. Restrained dread of live action gothic body horror, captured on a high-end cinematic lens, impeccably believable macro anatomy, realistic natural wildlife textures, tactile detail. No writing or UI, no people, no visible gears, no geometric armor or body panels, no robots or machinery on the surface, no glowing lines or bright neon, no halo, no ornaments, no floating weapons, no round medallions, no crown, no cartoon or smooth plastic.

### Scale surface

Use case: stylized-concept. A technical square seamless 3D game texture tile of the hide on the black drake shown in the reference. Reference image defines its surface material. Show ONLY the flat expanse of exquisitely realistic ancient black dragon skin, a seamless full-bleed tile occupying every pixel edge to edge, viewed exactly orthogonally at high magnification. Predominantly matte charcoal / gunmetal and lighter ash, restrained contrast with visible midtones. 15-24 interlocking irregular flattened jagged scutes across, larger raised variegated plates interspersed with clustered tiny rounded pebbly crocodile scales tucked between. Texture of weathered charcoal stone and ridged worn keratin that spills back toward the right. Cracks, pits, creases, tiny natural fracture lines and scarred edges; small irregular overlapping scales of an ancient wet reptile. Physically plausible photoreal. Diffuse neutral soft gray flat capture, some occlusion inside the seams, crisp micro relief in all directions. All scales are natural and varied, organic. No large horns, no cones sticking up, no spines, no outline of a creature, no eye, no mouth, no background, no fantasy lighting, no graphic pattern, no regular grid or perfect rows. No words, borders, elements, symbols or watermark. Intended as a PBR skin material.

### Metal relief

Use case: stylized-concept. A technical square seamless 3D game texture tile for VÆRKH. Straight, orthographic, front-on scan of a dense shallow bas-relief panel of deeply weathered blackened bronze on dark grey stone. Intricately detailed ruined gothic ecclesiastical blind tracery. The repeating design could clad a colossal haunted clock tower. Edge-to-edge narrow vertical carved fluted pilasters, nested slender lancet arches with trefoils and quatrefoils set in recessed blind panels, very fine ribbed mouldings and elongated grotesque thorns. Two dominant vertical lancet pairs across the width, repeated above and below. Most of the image is finely patinated charcoal, ashen graphite with a very faint blue green verdigris in pits, glints of bruised dull antique brass on raised lines. The dark recesses are very deeply shadowed, silvery worn raised central details, strong value definition but NO glow. Dust, centuries of rain runoff, raised edges rubbed raw, minute scars and dents. Captured like a sharp perfectly square flat PBR albedo texture with readable relief and soft diffuse ambient light, evenly exposed across all areas. No photographic perspective, no light source, no scenery, no building exterior, no surrounding frame or borders, no logos, no text, no writing, no neon. The entire wall efficiently fills the entire texture and continues out of the sides. Seamless repeated tile. No 3/4 view.

### Wet street surface

One exceptionally realistic, game-ready, seamless TILEABLE material texture. A square 1:1, flat orthographic overhead scan of the damp street in a dark, sophisticated, gothic industrial city: a rough hand set pavement made from ancient worn dark graphite and warm gray blue granite setts with naturally bevelled broken edges, broadly laid in irregular staggered rows like a Belgian block street. Approximately 14 stones across and 23 rows. Weathered old chipped rock, fine micro cracks, minuscule pale specks, pitch-dark earth in narrow gaps with traces of grime and a few very tiny glints of coppery aggregate. Some slightly lighter irregular variation in individual setts. Repeating stonework extends right up to all edges of frame, each opposite edge matches perfectly for tiling. High-end photogrammetry quality, dense fine microscopic tactile detail and ambient occlusion, diffuse overcast perfectly even illumination. Strictly an albedo surface swatch. No text, grout grid, shops, scene, reflections of architecture, puddles, sun, markings, lines drawn on the road, decoration, borders, prominent stains, objects, perspective, side views, vignetting or interface. No mortar, no rain falling, no shadows cast from outside.

### Leadlight triptych

Use case: game material, all original. Deliver a single perfectly square 1:1, flat, orthographic, front-on high resolution texture atlas to map onto gothic windows in the haunted biomechanical city VÆRKH. Three equal-width vertical, rectangular, edge-to-edge stained glass light panels side by side exactly occupying one third of the width each, like three different textures in a production material library. Absolutely no outside or surrounding frame. Each vertical panel is exactly three times taller than wide and extends from the very bottom to the very top of the image. All imagery composed INSIDE EACH THIRD.
Richly detailed authentic weathered late medieval stained glass crossed with occult mechanical anatomical diagrams. Near-black hand assembled irregular lead came outlines, dense mosaic of tiny hand-painted irregular glass shapes, golden amber light, touches of smoke-gray patinated turquoise, fragile rolls of gold filigree. A restrained, intricate, dreadful and mournful sacred relic. Each panel built around ONE strong large central totem so it reads at small scale. LEFT one huge frontal skull-like death mask of a severe porcelain saint, a ring of the faintest pale flame, elongated many-beaded chains draped down in its lower half. MIDDLE a full, powerful horned dark fleshy wyvern curled around a red human heart, its wings also rendered in small pieces of translucent leaded glass. RIGHT a vaulted ritual astronomical clock of many layers, held above three black arches by two long bony mechanical hands, a deep red vertical pupil at its center. Highly legible compositions, deep crimson glass representing wire-blood woven between the tiny facets. Focus on the most believable luminous glass texture, small micro bubbles, scars and dirt, painted tempera face details. Edges should stay dark. No perspective, no actual view of windows or light hitting other things. No backdrop or surroundings, no character outside, no typography or writing whatsoever, no artist marks, no room or architecture, no stone window frames, no gradients or white between panels. This is purely the stained glass pattern surface for a shader.

### Facial albedo atlas

A single perfectly square skin texture atlas for an original photorealistic dark gothic 3D open world video game called VAERKH, production-ready asset for texture projection on 3D models. Output a single square grid of FOUR tightly cropped photoreal straight-on faces dividing the image into exactly four perfectly equal square quadrants, joined seamlessly, NO GUTTERS NO BORDERS NO LETTERS OR LABELS. Each quadrant is one different entirely fictional adult in a black high-necked garment and hair fully slicked back away from forehead and cheeks against charcoal. Each is perfectly frontal, orthographic face scan with zero tilt or rotation, straight to camera, eyes open looking straight ahead, no smile, lips closed, calm yet haunted, ear tips visible, brows relaxed, face filling most of the entire square tile height from top of forehead to tip of chin. Match alignment of pupils horizontally across tiles, chin just inside bottom of each tile, strictly 1 subject per quadrant. No shoulders visible. Cinematic live-action dramatic casting but *flat diffuse cross-polarized light*, even across the faces, no directional shadows, no highlights, no dramatic light, no rim light. Neutral photographic color, very fine sharp detailed pores and realistic natural variations in skin, dry lips faintly cracked, realistic subtle mottling, sunspots, nasolabial and forehead lines, lightly weathered, genuine human actors in a haunted gothic industrial city. No glamour, no makeup, no smoothing, no digital illustration, no lens blur, no props, no machinery or tattoos on faces, no hair covering the cheeks. Only albedo. Top LEFT: Iria, a tired striking 38-year-old woman with olive ivory skin, defined cheekbones, thin uneven dark eyebrows, grey-green eyes, severe under-eye shadows and barely visible freckles across nose, an old diagonal healed cheek scar, dark hair pulled tightly back. Top RIGHT: Orso, menacing stern 51-year-old grizzled gaunt man with a broken nose, deep forehead wrinkles, strong furrowed black brows, rough pale skin, hazel eyes, a few days of short dark greying stubble, a fine old vertical scar. Bottom LEFT: a beautiful severe 42-year-old woman with warm deep brown copper complexion, strong nose, faint freckles, dark eyes, pulled back black hair, weary eyes and beautiful strong adult bone structure. Bottom RIGHT: an imposing middle-aged swarthy weathered man with North African features, sun-worn ochre olive skin, prominent cheekbones, severe deep-set dark eyes, unkempt dark stubble, hollow temples, receding dark hair. Each face distinct but precisely aligned for texture registration. Ultra sharp centered square 2 by 2 sheet. No text.

## Stereo Sound sessions

We trimmed the recorded cues, mixed the levels and mapped actions to intervals in `sound.js`. The two fictional voices are original performances in Castilian Spanish. Only selected lines are voiced. The dialogue prompts include unused takes. Private profile identifiers, account data and generation links are excluded.

### Original score

Original instrumental score for a cinematic dark-fantasy game about a clockwork cathedral unfolding into a brass dragon. A poignant, instantly hummable four-note theme in D minor, rising to defiant hope. 90 bpm, 4/4. Close intimate music box and distant great bell, rich staccato and lyrical bowed strings, massive but clear low horns, a heartbeat of precise struck steel and deep concert drums, pipe organ pedal. Organic spacious real stereo orchestral recording. A single continuous coherent arc with room for game effects, compelling on small speakers. Entirely instrumental, no voices.

64 s · Seed 762451

**instruments**  
music box, cellos, French horns, pipe organ, orchestral drums

**genres**  
orchestral, steampunk fantasy, game soundtrack

- `0–10.7 s` A delicate mechanical pluck plays the motif twice over dark shimmering low strings and one bell. An insistent steel tick starts.
- `10.7–32 s` The cellos take up the theme, urgent triplet ostinato, weighty spare drums, horns answer, mounting pressure.
- `32–53.3 s` Heroic peak. Broad legato soaring strings sing the original motif with bold horns and organ, grounded by propulsive ticking percussion.
- `53.3–64 s` A strong resolving downbeat. Let the mechanical pluck and strings linger in the same hushed texture and key as the opening for a natural loop.

### Weather and room tone

Immersive seamless continuous stereo environmental game ambience, outdoors high on a ruined gothic clock tower in a cloud sea at blue hour. Steady hushed whistling wind through stone arches, far below a huge softly rumbling industrial engine with a distant rhythmic metallic creak and soft puffs of steam, chains gently rattling occasionally. Very distant thunder. Same gentle volume, density and perspective throughout, first and last second match to loop seamlessly. Pure environmental field recording without music, voices or animals.

20 s


### Movement and wings

A professional game sound-effects library. Sequence of isolated, punchy fantastical industrial mechanical sounds in a very quiet space separated by short complete silences. Detailed brassy clanks and low impact, steampunk sci-fi, crisp transients and air, natural stereo, studio game foley. No music, no voice, no background ambience.

32 s · Seed 901917

- `0–2 s` One powerful short electric harpoon gun firing, percussive magnetic crack followed by a cable whizzing then silence.
- `2–4 s` Metal armour plate snapping in half and smaller metal fragments pinging briefly, then silence.
- `4–7 s` A mighty resonant bronze cathedral bell single strike, shimmering tail.
- `7–10 s` Huge tower collapse, low crashing boom, cascading heavy stone and metal debris fading away.
- `10–13 s` Sucking magnetic whoosh, metallic pieces flying past and locking into place in a quick flurry, sudden clunk.
- `13–17 s` One terrifying great robotic dragon roar with metallic overtones, grinding and a resonant low animal growl finishing.
- `17–20 s` Incendiary burst of dragon breath rushing outward with a fiery impact.
- `20–22 s` A quick hydraulic dash, sharp zip of a piston, venting steam.
- `22–24 s` A short sharp steel hit, a wounded robot sparks and glitches then silence.
- `24–26 s` A precise double click and ratchet of small clockwork gears, quiet and close up, then silence.
- `26–29 s` Two massive whooshing wingbeats from giant mechanical wings, air billowing, leather, creaking metal.
- `29–32 s` A rising energizing golden crystalline shimmer like clock chimes, bright reward sound with a tail.

### Siege

Cinematic stereo sound design for destruction in a mechanical gothic city. A sequence of distinct high definition effects separated by short silences. Massive realistic collapse, bright shattering window, clanging steel, huge actual church bell. Detailed upper mids and warm lows. Sound effects only, no music and no voices.

21 s · Seed 591711

- `0–5.5 s` Immediate deafening detonation and a stone tower collapses into heavy cascading rubble, thick rumbling rolling debris, quickly dies down.
- `5.5–8 s` A big stained glass window shatters, tinkling thousands of shards fall.
- `8–11 s` A heavy metal chain under tension breaks suddenly like a whip and rattles, dies away.
- `11–14 s` Short massive steam release with a piston slamming shut.
- `14–21 s` Real recording of one low pitched church bell striking, huge and resonant, long natural metallic decay into a quiet tail.

### Armour

Professionally recorded stereo game sound effects library for an adult dark fantasy city. Distinct individual isolated action cues separated by short periods of real silence, clear attacks, immersive dynamics and true stereo. No speech, no music and no background bed. Close crisp impacts, believable heavy materials. Each separate sample is short and starts immediately at the beginning of its time slot.

31 s · Seed 712929

- `0–2 s` Three separate bootsteps at walking speed, damp cobblestones, jangling chainmail.
- `2–4 s` Three faster deep metallic heel footfalls landing in a puddle, splashes.
- `4–6 s` A very fast short steel sword cutting through the air, a clean whoosh and silence.
- `6–8 s` One mighty iron axe clashing with a plate of armour, loud sharp crunchy impact followed by a short ring.
- `8–10 s` A brutal wet slash through a leather strap, sharp rip and small liquid spray.
- `10–12 s` An iron breastplate splitting and tumbling onto stone in loose pieces.
- `12–14 s` A defence parry, sword on sword, one piercing harsh clash with a high sustained metal ring.
- `14–16 s` A short mechanical wound up piston snaps, leather creaks and a soft hiss of steam.
- `16–18 s` Old lock tumblers turning and unlocking. Three precious coins jangling in a purse.
- `18–20 s` A heavy blade drawn from its leather scabbard with a zing then silence.
- `20–22 s` A collapsed heavy suit of armour thuds to the cobblestone floor.
- `22–24 s` Metal buckles tightening with a firm clunk of mechanical pieces slotting into place and soft cloth movement.
- `24–26 s` Two hammer blows on the glowing forge, deep, high harmonics.
- `26–31 s` A single heavy low explosion of a nearby industrial steam boiler, low rumble and falling debris.

### Pulse, water and fractures

Original stereo location Foley library with sharply separated, isolated, distinct spot sounds for an eerie realistic first-person game. Each sound starts on its cue, breathes, and decays into silence. A clean foreground, wide stereo detail, deep lows and clear bright transients. Natural unmusical recordings, no voices, no speech, no music and no continuous background.

28 s · Seed 921737

- `0–5.4 s` A human heartbeat close through a stethoscope. The chest sounds deep and intimate. Four distinct soft double THUMP-thumps against pure silence, evenly spaced about once a second.
- `5.4–8.6 s` One sudden splash of a heavy body landing in a cold shallow canal. Wide stereo splatter, plopping spray falling back into water.
- `8.6–12.9 s` Someone walking in ankle deep water. Four separate footsteps with very distinct splashes and silences between. Close and crisp.
- `12.9–16.5 s` Quick ascent of creaking wood stairs. Distinct leather bootfalls and timber squeaks, slight natural indoor reverb.
- `16.5–19.2 s` A steel hawser under extreme tension snaps and whips through air, sharp, resonant, then dies away.
- `19.2–22.3 s` Rattling mechanical lockwork. Three distinct ratchets with tiny creaks, a click, a hiss of steam.
- `22.3–28 s` Shuddering old stonework cracks, a wooden lintel splinters and a heavy stone wall collapses with an immense, hollow low rumble and clattering grit, fading away.

### Iria · character direction

Iria. Original fictional adult woman, native Peninsular Spanish of northern Castile with clear distinción, aged about thirty-eight. A field surgeon speaking in a private, close, very natural conversational register. Low, dusky, warm, slightly grainy mezzo, intensely present, with a thread of air at the end of each breath. Worn down by cold and pain, lucid and stubborn, holding her voice steady. Speaks at a measured pace, quiet but voiced, clear final syllables, without theatrics. Dry close microphone, clean and unprocessed.

Sample line  
Acércate un poco más y escucha cómo suena el agua en las cañerías cuando el último farol del puerto se apaga y la guardia vuelve a cruzar el puente de piedra.


### Iria · dialogue

Four isolated dialogue takes for a dark dramatic video game. Natural close-miked studio speech in Castilian Spanish. Intimate, truthful, full consonants, lucid even in pain, breath catches in the first two takes. First line addressed to a passing stranger, the second is a bargain. Recover resolve toward the end of the second, warn urgently in the third, share a secret and a touch of dry humour in the last. Clean and very dry. Each take begins after silence and ends in silence. No background sounds, no effects, no music, no other voices.

33.9 s

**language**  
es

- `0.46–3.85 s` [Pained, a frightened near whisper] Si me quita otra gota, me apago.
- `5.35–16.87 s` [A ragged half breath, gathering strength] Orso ya se ha cobrado dos veces. Me falta una ampolla para volver a andar. [Offering a deal] Te daré mi cuchilla y el hilo con el que cosía esta ciudad.
- `18.33–21.01 s` [Urgently, clear and firm] Corta los soportes rojos bajo las vidrieras.
- `22.45–33.26 s` [Quietly, as if sharing a secret] Cada una de esas vidrieras lleva una escama de Elia. Si tiras los dos campanarios, volverán a sus alas. [Very dry wit] Yo puedo zurcir lo que quede de ti.

### Orso · character direction

Orso. An original fictional male voice, aged about fifty, native mainland Spanish of Madrid, clear Peninsular Spanish pronunciation with distinción. A veteran customs officer completely at ease with menace. Resonant low bass-baritone, dark and chesty with a fine rough edge, clipped, precise consonants and very restrained breath. Understated authority, dry sardonic inflections, deliberate pauses. He speaks quietly as if talking to one person nearby, naturally at a moderate pace, with cold matter-of-fact finality. Clean close mic, completely unprocessed.

Sample line  
Cierra el libro y vuelve mañana por la mañana, cuando hayan cambiado la guardia y pueda contarte lo que ocurrió en el puente.


### Orso · first reading

Six isolated dialogue takes of natural Castilian Spanish speech for a dark dramatic game. A close studio mic with crisp words and dry silence between takes. Address a stranger with cold unhurried authority, making a reply sound like an administrative formality. The later takes are separate personal admissions, the breath a little harder after a defeat. Underplay. Leave space between each take, start and finish cleanly in silence. No effects, no crowd, no music, no other sounds.

32.3 s

**language**  
es

- `0.38–3.63 s` [Dismissively] La sangre de esta calle paga la guerra.
- `4.97–12.96 s` [As if stating a routine fact] Iria le debe sangre al Coro. Cúbrela, cóbrale tú o sigue andando. [A quiet threat] Siempre queda alguien a quien sangrar.
- `14.3–16.95 s` [Resigned] Quédate la hoja. Ya no hará falta.
- `18.24–22.33 s` [Bluntly] Iria está muerta. La sangre de los muertos no paga deudas.
- `23.56–26.65 s` [In pain, out of breath] Basta. Llévate el metal y déjame el pulso.
- `27.83–31.89 s` [Recognizing someone, quietly menacing] Recuerdo tus manos. Ni todas las máscaras del puerto podrían ocultarlas.

### Orso · second reading

One continuous quiet speech, entirely in Castilian Spanish. Stay in the same hushed, understated performance throughout the whole passage, the same close microphone, timbre and projection even across pauses. Reply to a woman pleading to be spared one more blood tax, then consider the bystander, speaking unpleasant truths with cold, unhurried authority. Give the first words a rough, weary near-whisper, as if you just exhaled and are speaking at the end of that breath. Allow silence between thoughts. Only clean dry speech, still air. No other sound.

32.3 s

**language**  
es

- `0.38–3.63 s` [Sotto voce, barely above a whisper] La sangre de esta calle paga la guerra.
- `4.97–12.96 s` [In the same low intimate voice] Iria le debe sangre al Coro. Cúbrela, cóbrale tú o sigue andando. Siempre queda alguien a quien sangrar.
- `14.3–16.95 s` Quédate la hoja. Ya no hará falta.
- `18.24–22.33 s` Iria está muerta. La sangre de los muertos no paga deudas.
- `23.56–26.65 s` Basta. Llévate el metal y déjame el pulso.
- `27.83–31.89 s` Recuerdo tus manos. Ni todas las máscaras del puerto podrían ocultarlas.


