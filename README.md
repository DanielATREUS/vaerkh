[![VÆRKH. Elia roars. Two blades meet. A magnetic gauntlet throws the collector through the last pillar of a house.](preview.webp)](https://vaerkh.atreus.chatgpt.site/)

[**Play in your browser**](https://vaerkh.atreus.chatgpt.site/) · [**Rewind the throw**](https://vaerkh.atreus.chatgpt.site/?lang=en&rewind=1) · [**Choose an ending**](https://vaerkh.atreus.chatgpt.site/pulse/?lang=en) · [Compare the two falls](https://vaerkh.atreus.chatgpt.site/making-of/?lang=en#twins) · [Play The Last Pillar](https://vaerkh.atreus.chatgpt.site/?duel=1&lang=en) · [Watch the 59-second trailer](https://vaerkh.atreus.chatgpt.site/making-of/?lang=en) · [Astra Games](https://astra-games.ycombinator.com/g/vaerkh-26j) · [Creative and production prompts](PROMPTS.md) · [Offline download](https://vaerkh.atreus.chatgpt.site/making-of/VAERKH-offline.zip)

# VÆRKH

**Every house holds a second heart.**

Iria can barely stand. Orso has come to collect a blood tax for the third time. You have one vial, three coins and no weapon. You can spend the vial, settle her debt, collect it yourself, steal the surgeon’s wire or walk away. There is no required route.

This is a bilingual 3D sandbox built with Codex, Three.js and WebGL 2. Original material studies were generated with ImageGen. Music, environmental recordings, sound effects and the two fictional Spanish voices were made with Sound. The source includes the [creative brief and production prompts](PROMPTS.md).

## Play

In the city, talk to Iria with **E**, take her wire and press **5**. Start on her pulse, drag to Orso and release. Their wounds and their houses change places. Use **Other lives** in the pause menu to try the same moment another way.

**Try [Rewind](https://vaerkh.atreus.chatgpt.site/?lang=en&rewind=1) or [choose the ending of a short film](https://vaerkh.atreus.chatgpt.site/pulse/?lang=en).** Orso is already in your grip. Throw him through the last pillar. Iria drops. You have eight seconds to press **6** or tap the clock. As the house rises, look for the pulses on their chests.

- Drag between the two pulses, tap them in succession, or use **F** when the pair is in reach. Iria and Orso trade wounds and houses. The same throw falls on a different heart. Press **6** again without joining them to see the original outcome.
- Listen to Iria, then press **E** or tap **Talk**. Give Orso your blood and rebuild his house, steal the dented plate he was wearing, or walk away. The guard remembers other crimes. Watch the aperture on Iria’s cheek. The brass leaves follow the pulse of the house bound to her.
- Rewind uses a throw in the running simulation. In a saved life, acquire the gauntlet and the wire to try it on someone else. The last throw expires after eight seconds of play or when you open a panel. Only the resulting world is saved. You can leave a memory without saving.
- **Keep this life.** After making the pact or taking the breastplate, open Pause or press **K** and explicitly choose an empty slot. The running city becomes your active saved life. Occupied slots stay protected. Save the other outcome in another empty slot to visit both futures later. You can play the whole scene without choosing a slot.

[Compare the two falls side by side](https://vaerkh.atreus.chatgpt.site/making-of/?lang=en#twins). For this throw, Orso leaves at 16.67 m/s in both runs. The last pillar gives way and 102 additional parts lose support. The test in [twins.cjs](test/twins.cjs) samples the city every three simulation ticks. It compares each loose structural member’s identity, state, position and rotation over 76 paired samples. Dust, lighting and actors are free to differ.

**Try The Last Pillar.** Select **Duel** on the title screen, or open [the playable encounter](https://vaerkh.atreus.chatgpt.site/?lang=en&duel=1). Orso is standing between you and the last column of Iria’s house. The three openings give you different tools and a few seconds to act. You can move, change tools, leave, or play out the consequences anywhere in the district. Replaying a duel leaves all three saved lives intact.

- **Magnet** — With your aim on Orso’s chest, click once to pull him in and again to throw him. A closed diamond means his path crosses the column. Right click to put him down. When the house falls, watch Iria.
- **Steel** — Right click on the flash of his blade or tap the shield when it lights up. The first incoming strike briefly slows down. Aim at the helmet and click quickly to take it. Hold the attack for a heavy counter instead. An early block costs breath. A heavy blow still hurts through bare fists.
- **Wire** — Drag from Iria’s pulse to Orso’s. Press 2 and cut across the diamond on the column. The same building falls. Watch whose heart stops this time. Open Q near the wreckage to call the pieces back with a mould and five scrap.

**Start a life** to enter the full sandbox with empty hands and make your own choices.

- **Move** with WASD. Look with the mouse. Drag to turn if the browser blocks pointer lock. Shift runs and Space jumps. Use V to change perspective.
- **Act** with E. C crouches. C then E attempts a theft. F or a left click strikes. Tap in rhythm to chain cuts and a thrust. Hold to charge. A timed right click parries. H spends a vial.
- **Choose tools** with Q. I opens gear. M opens a map where you can place a marker. J opens your ledger. K saves. Esc pauses. P opens the in-game camera.
- **Use the wire** with 2 for a material cut or 5 to hear blood. Listening frees the pointer. Turn with the arrow keys or a middle-button drag. Draw across a vein to stun its owner. Start on a pulse marker and drag to another to swap wounds and houses. Release away from a second marker to cancel a join.
- **Reshape the district** with 3 after finding the gauntlet or 4 after acquiring a mould. A breastplate, a wall and a loose stone can all become projectiles. Turn with R and change plans with B or the wheel. The shield button or right click returns to melee.
- **Free Elia** by bringing down the two belfries and breaking the eye of the rose window. G calls her once all 80 panes have reached her wings. Fly with WASD, climb with Space, descend with Shift and hold the primary action to breathe fire. G or E lands.

On touch screens use the left pad for movement and the right side for looking. Tap a name to talk and use Actions for tools. When drawing a cut, look with two fingers. The opening, settings and instructions are available in Spanish and English. Turn off blood and flying limbs in Settings for a less graphic presentation. The functional loss of a limb still affects its owner.

Open **Other lives** from Pause to copy the active city into an empty slot. Give the vial to Iria in one, steal the wire in another and keep a third life for later. You can return to a different life at any time. Starting over requires confirmation for the selected slot. Each city saves independently in local browser storage. Clearing that storage or switching origin, browser or device changes which save is available. Browser support for local files varies. The landscape beyond the boundary and the friendly dragon are scenery and companion respectively. Structural destruction operates on the interactive district. Some loose debris and short effects are transient.

## Build a single offline file

Use a current Node.js installation with npm in the directory containing `package.json`.

```sh
npm install
npm run build
```

Open `dist/index.html` in a current browser with WebGL 2 and graphics acceleration. The build embeds its assets and runs without an application server or API keys. If your browser restricts local files, serve only the dist folder with a static HTTP server. For example, with Python installed run `python -m http.server 8080 --bind 127.0.0.1 --directory dist` and visit [the local build](http://127.0.0.1:8080/).

`npm run dev` writes an unminified inspection build. Add `?qa` to its URL to pause the animation loop and call the frame driver from the browser console. The release excludes those test hooks.

```js
window.frame(1.7, 'realm', {lang: 'en', quality: 2})
window.game.realm.world.nodes.length
window.game.realm.world.sites.map(house => house.owner)
```

## Four experiments

1. **Who pays?** Start with Iria. Steal the wire, select 5, join her marker to Orso’s and release. Their levels of injury change places. Compare the house numbers before and after. Visit one of the marked houses and break its clockwork heart. The new owner feels the shock.
2. **Whose face?** Ask Bruna about Resso. Lead one to the other. In another city, attempt the same meeting while wearing the missing person’s likeness. Collect their keepsake and let the person you fooled see both faces together. The results are mutually exclusive.
3. **What holds it up?** Try the same cut at different heights on a house. Individual pieces fall as paths to the foundations disappear. Take a mould and five scrap to the ruins to call the iron back. A repaired staircase restores a route for companions too.
4. **Which future?** Choose Ruin lab on the title screen, draw a cut, move backwards on the timeline and cut somewhere else. This is a separate, reversible experiment. It does not erase the city.

## Under the iron

| Modules | What to look for |
| --- | --- |
| `realm`, `population`, `kin`, `deals`, `names` | Forty inhabitants, three factions, twenty linked stories, witness knowledge, identity theft, trade and recruitment |
| `pulseMesh`, `pulse`, `sutures`, `ledger`, `futures` | A physical organ per house, occlusion-tested veins, nearest-stroke intersections and a persisted permutation of owners |
| `hourglass`, `backspin`, `rewind`, `escapement`, `beatDial` | A reversible throw, bounded rendering history and the projected clock in the frozen city |
| `secondfall`, `threshold` | Iria’s testimony, the price of an escort, witnesses and the collector’s stolen breastplate |
| `actors`, `features`, `masks`, `hands`, `optics` | Four facial texture regions, facial proportions, eyelids, gaze, speech motion, wound reactions and jointed grips |
| `combat`, `duel`, `fencing`, `sight` | Swept attacks against posed hit capsules and buildings, sidesteps, deflections, separate plate and tissue damage, equipment provenance |
| `pillar`, `lodestone`, `ragdoll` | Three unsaved entry points into one simulation, a spring for a captured breastplate, predicted impacts and a 15-point body on death |
| `borough`, `houses`, `ruin`, `civic` | A directed support graph, building plans, broken staircases and salvage |
| `downfall`, `masonry`, `dust`, `settle`, `repair` | Hinged sections, separation under load, fracture surfaces, walkable debris and individual fragments returning to saved sockets |
| `roads`, `traversal` | Ground pathfinding, revision after damage and explicit routes through each surviving staircase |
| `wire`, `fracture`, `echo` | A camera-space gesture, world-space tests and bounded mesh splitting with new cut surfaces and branching time in the laboratory |
| `anatomy`, `beast`, `wing`, `roost` | Procedural animal anatomy, 80 unique pane sockets, articulated membranes, flight and fire |
| `forge`, `far`, `render`, `effects` | Indexed meshes, instancing, distance-dependent detail, lighting, wet surfaces, shadows and fog |
| `sound`, `interface`, `handsOn`, `streets` | A stereo mix, mouth motion from filtered voice samples, camera controls, bilingual menus and adaptive controls |

Buildings use authored parts and a connectivity model. A few beams can carry a load until the last route to the ground disappears. It is an interactive structural approximation. The engine does not model real construction or material safety. The most visible cut bodies receive a new surface within a per-stroke geometry budget. Background reactions and distant pieces use cheaper rigid fragments.


## Reproduce the checks

The 25 suites are optional, local browser tests against the game itself. A browser with working WebGL 2 is required. Install Playwright separately if you want to run the suite.

```sh
npm install --no-save playwright
npx playwright install chromium
npm test
```

To use an installed Chromium-based browser, set `CHROMIUM_PATH` to its executable. Pass test names to run a subset such as `npm test -- twins rewind testimony continuum iris afterlife`. The script builds a temporary inspection version, checks the game through its own simulation and restores a release build on exit. The tests stage particular world states to exercise collisions, ownership, pursuit, conversation, save/load and damage deterministically. They do not measure graphics performance or real hardware compatibility.

## Credits and distribution

The characters, story and city are original. The art direction included a user-supplied armour reference, which is not distributed in this package. The models are generated from the geometry code. The built-in recordings, five material maps and three duel stills captured in the game are included. No account identifiers or voice profiles are required.

Third-party notices are in [licenses](licenses/). Three.js is distributed under MIT. Cinzel, Barlow Semi Condensed and EB Garamond are distributed under the SIL Open Font License. Those terms apply to their respective components. The project is shared for inspection and local play. No additional licence is granted here for the original characters, music, voice recordings or art.
