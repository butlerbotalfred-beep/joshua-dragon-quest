# Pictures: look, light, people, movement and how to make them

## The look in five sentences

A storybook that takes itself seriously. Real materials, real light, natural proportions, and a hand that knew what to leave out. Big shapes first: one bright thing, one dark thing, and a path between them. The family is always small, warm and readable against something enormous. Purple belongs to the Binding and to nothing else until Samson hatches, and then it changes sides.

Three frames show it: `art/target-woods.jpg` and `art/target-family.jpg` (the redwood path of 1.1, from behind and from the front, with the new cast) and `art/target-ending.jpg` (chapter 6.7, still with the old models). They were drawn by the real engine, not painted. **They are the standard to beat, not the ceiling.** Their code is in `art/reference/look`. Three things in them are not to be copied: the Bear does not stand in the mist until 1.6, nobody has a cape or anything in their hands yet, and the boy in green is the old Joshua. Seen from the front he shows exactly what the new style is not.

| Do | Never |
| --- | --- |
| Light from behind or beside, so edges glow | Flat light from over the camera |
| Three depths in every view, with air between them | A wall of detail at one distance |
| Quiet ground, detail where the eye should go | The same noise everywhere |
| Dirt, wear, weather, repairs | Plastic, candy colors, clean edges |
| One idea in a scene, repeated at three sizes | A shop window of objects |
| Real darkness, with something warm in it | Gray everywhere in the name of being able to see |
| Something moving in every shot | A still picture with characters sliding over it |

## What the hardware can and cannot do, plainly

A browser on a Mac mini and an iPad can show the target frames. What it cannot do is film lighting: no ray-traced reflections, no bounced light worked out live, no crowds of unique people in close-up. The art direction is built around that. Bounced light is baked or painted in, reflections are kept to water and ice where a mirrored view or a screen-space trick is enough, and big crowds are far away or in glass.

**The frames were drawn by software, slowly. How fast they run on the family's own machines has not been measured.** That is why the first milestone is one finished scene on his hardware (`11-milestones.md`). If it is too slow the ladder of settings below is used, in that order, and the numbers go in the log. If the Mac cannot hold 30 frames a second at the lowest step of the ladder, stop and tell Michael before building further.

## The renderer

three.js r188, WebGL2. Versions and reasons are in `09-tech.md`.

**Order of work for a frame:** shadows; the scene into a half-float target; N8AO; depth of field (scenes only); bloom; tone mapping (ACES); color grade, vignette, a little grain; edge smoothing.

**Light.** One key light with shadows, one weak cool fill, a sky picture for reflections, and at most four small lights near the player with no shadows. Point lights with shadows only in scenes. `data/looks.json` holds starting values for all 28 kinds of light and says which chapters use each. Two of them are proved. The rest are to be matched by eye to the chapter's *Look* line.

**Air.** Height fog that takes its color from the direction you look: dark and cool away from the sun, warm toward it. It does more for the picture than any other single thing here. The shader is `FOG` in `woods.js`. Every material must use it, plants and particles included.

**Surfaces.** Color, normal, and one map holding occlusion, roughness and metal. Kits use a small set of tiling surfaces, mapped by position where they can be (`tri` in `heart.js`), and blended by height and slope: moss on top of rock, snow on top of roofs, wet stone near water, ash in corners. Nothing is one flat color, ever.

**Plants.** Leaf cards on instanced clumps, with normals borrowed from the shape of the whole crown and light coming through the leaf (`leafy` in `woods.js`). Ferns and grass as in the frame. All of it bends with the wind value the game already uses, so that leaves tell the truth about gusts.

**Shadows.** Three cascades to 60 m on the Mac, two to 35 m on the iPad, texel-snapped so that they do not crawl. Far trees get a painted blob.

### Settings, and the ladder

| | High | Medium | Low |
| --- | --- | --- | --- |
| Meant for | Mac mini | iPad, older Macs | Whatever is left |
| Pixels | Up to 1440p | 1.5 times screen points | 1.0 times |
| Resolution can drop to | 70% | 65% | 60% |
| Shadows | 3 × 2048 | 2 × 1024 | 1 × 1024 |
| Ambient occlusion | Half size, good | Half size, quick | Off, darker corners painted in |
| Bloom | 5 steps | 4 | 3 |
| Depth of field | Scenes | Scenes, simple | Off |
| Grass and leaves | 100% | 55% | 30% |
| Draw calls | 250 or fewer | 150 | 110 |
| Triangles on screen | 1.5 million or fewer | 700,000 | 400,000 |
| Texture memory | 600 MB or less | 300 MB | 180 MB |
| Characters | 20,000 triangles, 60,000 in scenes | 10,000 and 20,000 | 6,000 and 10,000 |

The game starts on High on a Mac and Medium on an iPad, measures itself during the first scene, and steps down this ladder one rung at a time until it holds the target: resolution scale, grass, ambient occlusion, shadow distance, bloom steps, character detail. It never steps in the middle of a scene and never back up in the same chapter.

## Places

Each place has a kit made by our own scripts (`data/assets.json`, kind `kit`), its light, and one thing that no other place has.

| Place | Colors | Only here | Its big shape |
| --- | --- | --- | --- |
| Meadow and festival | Spring green, white, blue roofs, amber | Hundreds of small moving things | The castle across a valley |
| Great Woods | Bark brown, moss, gold | Light shafts through trunks 46 m high | Towers that are trees |
| Canopy | Pearl, leaf green, rope yellow | Clouds below you | One trunk, always in view, 60 m across |
| Caverns | Black, bronze, orange | Light from below | Wheels, bells and pipes too big to be for people |
| Frostpeak | Blue, white, one lantern | Tracks that stay, breath, aurora | A long white slope and a hall of tall windows |
| Craglands | Dust, rust, violet | Crowds in smoked glass, black mirrors | Broken towers against a low sun |
| Beneath the castle | Violet, ink, candle | The roof of sleeping voices | A low roof, then no roof at all |
| The dragon's drawings (5.35) | Plaster and chalk, gold | No light, only line | A scribbled castle, enormous |

**Textures** are made by the scripts in `art/reference/look` (`texgen.py`, `texgen2.py`, `leafgen.py`), which made everything on the ground, trees and rocks in the woods frame. Add a surface at a time: bark, planks, rope, thatch, plaster, cut stone, slate, bronze with verdigris, basalt, ash, snow, blue ice, ribbed ice, tile, cloth, paper. Each surface is looked at on a sphere and a plane, in its place's light, before it is used.

**Set dressing tells the story.** Every chapter has three small things that nobody points at, taken from its own text (a cup still warm, a second set of small footprints, a lantern hung for somebody). Write them down in the chapter's file as they are placed.

**The four things that must be beautiful,** because the story leans on them: the road of sleepers (1.1), the lamps of Owl Village coming on (2.3), the Ice Hall (4.4), and the sky of lanterns (7.1). Each gets double the time of an ordinary chapter.

## The Binding, the sleepers and the Hollows

The game is about this one material, so it is made first and made well.

- **Thread.** Curves that grow along edges, roofs, roots and people. Each is a thin tube with a pulse traveling along it and a soft glow. It searches. It never moves in straight lines.
- **Crystal.** Six-sided spikes with bevels, dark violet, wet, with a brighter core. It rises with a small crunch. Cracks run through it in gold, and gold means *now, somebody else*.
- **Sleepers.** The person inside is a real, still model, seen through one layer of glass with bent light and warm light from within. They breathe very slowly. Far away they become simple shapes.
- **Hollows.** Any body can be one: smoked glass you can almost see through, violet thread moving inside like a slow drawing of nerves and seams, a bright edge. No face. A crack is a real line of gold on the surface where it was struck. When it shatters, the pieces fall, turn to thread and are gone in a second and a half.
- **Gold is the family's color** for "this can be broken". Violet is never used for anything the player may touch safely until 5.7.

## People and creatures

### Where they come from

**The main cast exists, except Joshua:** five people, six dragons, five guardians and the wolf. On December 24 a separate thread made those 17 characters and 40 movements with Meshy, for 901 credits, and looked at each from all sides. They are in `/mnt/project-files/longform-plan/cast/`: `cast.jpg` shows everybody, `cast.md` says what is good and what is not, and the `made` part of each row in `data/assets.json` says what is still to be done to it. Michael, Vanessa, Daniel, the Keeper and the Bear have been drawn in the woods straight from those files, the people in the middle of their own walk (`art/target-family.jpg`). They hold up. The other twelve have only been looked at on a plain background. **Townspeople, small creatures, Hollows and things to hold do not exist yet** (every row of `data/assets.json` without `made`).

| Who | Still to do before they can act |
| --- | --- |
| Michael, Vanessa, Daniel, Renee, the Keeper, the Yeti | Make smaller, add faces and cloth |
| The Golem | The same, and the glow in his cracks, which is only painted: make it in the shader, so that it can breathe |
| The Bear, the wolf | Make smaller. They have a four-legged skeleton, a walk and a run. Everything else they do is ours |
| The Great Dragon | A skeleton from our own code. It was proved on the old model (44 joints, `art/reference/rig`), and the joints must be placed again for the new one. **First thing in Milestone 1, because she matters most** |
| Speedy, Ember, Frosty, Samson, the small black dragon | One skeleton for all five from the same code. Frosty and the black one were modeled with wings up, the others with wings down, so give each its own resting pose. The black one is Frosty's body in another color: make it smaller and thinner with shorter horns |
| Old Vine | A skeleton for head and arms from our own code |
| The Long Watch | One wing follows his arm and tears. Give the wings joints of their own. Glow in the eyes from the shader |
| **Joshua** | **Not made.** See below |

If our own skeleton does not work on a dragon, Meshy can give any four-legged model one for 5 credits (it says nothing about wings, so those would still be ours).

**Joshua.** Meshy's safety check declined to draw him, twice, and gave no reason. How to go on is Michael's choice, and he has a card about it. Do what he answers. Until then ask no service for him, and use the old model with new materials, so that nothing waits. If his choice leads nowhere, there is a way that asks nobody: Daniel is his brother. Take Daniel's new body, lengthen the legs and arms by the joints, make the head a little smaller, and paint the coat emerald, the hair dark brown, and freckles. Show Michael a picture before it is final. The hero of the game must not be the one who does not fit.

### Getting a model ready

One script, `tools/art/prepare.mjs`, does all of this from a raw GLB and can be run again at any time:

1. Check: whole, faces +Z, feet on the ground, one skin, joint names known, color, normal and roughness maps present. The new files are 28 to 48 MB with 4K maps. The still ones are centered on zero, the ones with a skeleton stand on it.
2. Scale to the height in `data/tuning.json`.
3. Weld, remove what is hidden, and make three levels of detail with meshoptimizer (60,000 / 20,000 / 6,000 triangles for people).
4. Pack occlusion, roughness and metal into one map. Color at 2048 for the four heroes, the Keeper, Renee, the dragon and guardians, 1024 for the rest. Normals half that. iPad copies are half again.
5. Add the face (below), the points where things are held, and the capsules used by cloth and collision.
6. Quantize with meshopt and write WebP textures. Large files are never committed: the raw model stays in the shared folder, and the game copy is under 5 MB.
7. Draw the review sheet: front, side, back, face, and three moments of a walk (`art/tools/look.mjs`).

Tools: `@gltf-transform` 4.5, `meshoptimizer` 1.3 (both MIT) and `sharp` 0.35 (Apache-2.0), in the cloud workspace only.

**Compressed textures (KTX2) have not been tested** and are not relied on. They would cut texture memory to about a quarter. Without them the sizes above keep a chapter inside its memory limit. If the build wants them, `babylonpress-ktx2-encoder` (MIT) and `@babylonjs/ktx2encoder` (Apache-2.0) are candidates.

### Faces

The story is played on faces, and the models have painted ones. So each speaking character gets:

- **Eyes that look.** A small curved eye set just in front of the painted one: iris with depth, one catchlight, and a direction. People look at whoever is speaking, at what they are afraid of, and sometimes away.
- **Lids that blink,** colored from the skin around them. Every 2 to 6 seconds, on a change of thought, and slower when tired.
- **A jaw.** Landmarks are marked once by hand on a small tool page (eyes, brows, mouth line, jaw joint). The script makes the mesh finer around the mouth, moves what is below the mouth line with the jaw, and colors the opening dark in the shader. Six small shape changes: open, smile, press, brows up, brows down, cheeks.
- **Speech.** The jaw follows a loudness curve worked out from each voice file ahead of time. Not perfect lip movement: enough to be alive at the distances we use.
- **Dragons** get eyes, lids, jaw, brow ridge, ears or crest, and nostrils. Theirs is the most important face in the game.

**Test it on Michael and on the dragon in Milestone 1.** If a face does not hold up in close-up, do not show it in close-up: play the line on the hands, over a shoulder, from behind, on the listener. That is good direction anyway. Never ship a face that is unpleasant to look at.

### Cloth, hair and fur

- **Capes are cloth.** Michael's, Vanessa's, Daniel's and the Keeper's cloak are 9 by 13 points hung from the shoulders, pushed by wind and legs (6 by 9 on the iPad). They are the reason the family looks alive from behind, which is where the player sees them.
- **Hair** moves as three to five loose joints with a little spring. Vanessa's most.
- **Fur** on the Bear, the Yeti and the wolves: a soft, noisy edge toward the light everywhere, and on High ten thin shells over the 20,000 triangle body for the guardians only.
- **Wings** let light through, with veins.

## Movement

**Sources, in this order:** the shared library (40 movements, made: `cast/motion/movements.glb`), more from Meshy, the 8 CC0 clips by Quaternius, and our own code. The library was made on Michael and plays as it is on Daniel and Renee, because the skeletons are the same. The other two-legged characters have not been tried. Multiply the movement of the hips by the character's hip height divided by 1.017, or short people float. Each two-legged character also has its own walk and run. `retarget.js` is there for clips from elsewhere. Everybody gets a different speed, size of step and posture: Joshua leans forward, Daniel's steps are quick and wide, Vanessa keeps her head still, Michael rolls his shoulders.

**What each hero needs:** stand (3), walk, run, sprint, turn, stop, jump, fall, land, glide, climb, hang, crouch, crawl (Daniel), push, pull, lift, carry, throw, be carried, sit, sleep, wake, wave, point, listen, talk (3), cheer, laugh, shiver, strikes (4), heavy, four gifts, dodge, brace, hurt, caught, freed, hold hands, dance. Rows not in the library are made in code or mixed from halves.

**Layers.** Legs and top halves are separate, so a hero can run and throw. On top of those come: looking, breathing, leaning into turns, feet that find the ground on slopes and stairs, and hands that reach real things: the lantern, the wheel, a rope, **another hand**. Holding hands is the heart of the game, so the two hands must truly meet, at any difference in height, walking or standing.

**Weight.** Every strike has a wind-up, a snap and a recovery. Two to four frames of stillness on a crack, six when a pair shatters something. The camera moves a little toward it. Feet do not slide: the speed of the clip follows the speed of the body.

**Dragons** are moved by code, as in `art/reference/rig` (44 joints for the big one): a walk made of four legs and a delayed spine, wing beats with folding, a neck that aims, a tail that follows. The five small ones share one skeleton and one set of about 18 movements: stand, walk, trot, hop, flap, hover, glide, land, sit, sleep, stretch, yawn, sneeze, sniff, nuzzle, shiver, breathe out, look up. Each does them in its own way (the table in `02-story-bible.md`).

**People at rest do things.** Every hero has eight small idle actions tied to where they are (warm hands at a fire, look over the edge, pick up a stone). They are never all standing the same way.

## Scenes

100 scenes and talks (90 of them in the main story), all played by the real characters in the real place. Most are talks that happen while walking. The rules for the ones that take the camera:

- Written in data: who stands where, looks where, does what, and when; which lens, from where, moving how. `script/` has the stage directions.
- **A shot has a reason.** Wide to say where we are. Medium for two people. Close only for a change of mind. Cut on movement or on a look.
- Lenses: 24° to 50° of view. The camera is never above a child's eye line without a reason, and never lower than Daniel's.
- Nobody recites. They walk, work, eat and fold blankets while they talk.
- The player can move whenever the story allows it. Controls come back while the last line is still being spoken.
- **Four scenes get as much care as a chapter:** the opening film, the confession on the ridge (4.7), the Heart (6.7) and the ending (7.1).

## Effects

The 19 families are in `data/assets.json`. Budgets: 2,000 soft particles on screen on the Mac and 700 on the iPad, 12 kinds of material, no more than 25% of the screen covered twice over. Every effect has three parts, a flash, a body and something left behind, and every one can be recognized with the sound off and the color removed.

**Signature shots that need their own work:** the shadow passing over the hill (0), the pearl mist (2.2), the works waking (3.3), the painted cavern seen in one breath of fire (3.7), an eye at a window (4.35), the avalanche (4.5), three hundred soldiers (5.1), black water (5.5), the Bear through the wall (5.55), the wings closing (6.8).

## Meshy, exactly

Everything was checked against Meshy's own pages on December 23, 2026: [move to v2](https://docs.meshy.ai/en/api/migrate-to-v2), [tasks](https://docs.meshy.ai/en/api/v2/tasks), [rigging](https://docs.meshy.ai/api/v2/rigging.md), [animation](https://docs.meshy.ai/en/api/v2/animation), [prices](https://docs.meshy.ai/en/api/pricing), [limits](https://docs.meshy.ai/en/api/v2/rate-limits).

- **API v2 only.** Every v1 call that has a v2 stops on March 15, 2027, and the key is limited to v2 anyway. Meshy's own coding-agent and MCP setup uses v1 with full access, so it is not used. `art/meshy/meshy.mjs` calls v2 directly.
- **The key** is a network secret for `api.meshy.ai` in the cloud environment `joshua-dragon-quest`. It can read tasks, create tasks and download files. It cannot delete, or read the balance or usage. So the tally is kept from the `consumed_credits` returned with each task, with a cap set in the job list. Never ask for the key, print it, or put it in a file.
- **Three days.** Files and skeletons can only be used for three days. Download at once, and order all movements in the same sitting as the skeleton. The skeletons of the new cast take new movements until **December 27, 00:31 UTC**. After that a character needs a new skeleton first: 5 credits, with our own GLB sent along, up to 100 MB. A movement is 3.
- **Credits.** On December 23 Michael reported 1,680, of which 1,000 lapse on December 24. The cast took 901, so about 780 are left at most, and perhaps 680. Unused monthly credits do not carry over; [they are refilled on the plan's reset date](https://help.meshy.ai/en/articles/9991991-when-will-my-credits-reset) if the plan renews. The build may spend what is there. **It may not buy credits or renew the plan. Ask first.**

| | Credits | When |
| --- | ---: | --- |
| Batch 1: the cast and 40 movements | 901 spent | Done, except Joshua (49) |
| Batch 2: creatures, Hollows, townspeople, things held in the hand | 1,145 | During the first two places. Rows marked A first. If the plan has not renewed, only what is left (about 680) |
| Batch 3: props and pictures for the later places | 784 | As each place is dressed |
| All that is still to make | 1,978 | About 2,280 with second tries |
| **Only what is needed (rows marked A)** | **1,057** | **About 1,220 with second tries** |

So what is left pays for a little more than half of what is needed. Spend it in this order: Joshua if Michael says so, tickler, guard, archer, the four townspeople, wheel and lantern, clinker, snowling. Then look whether the plan has renewed.

If the key stops working or the credits run out, nothing stops: every row has a fallback, and the game is finished with those.

## Judging it

**Two bookmarked views in every chapter,** one wide and one in ordinary play, are drawn at 1920 by 1080 on every build into `evidence/frames/`. For each, somebody other than the maker (a fresh `audit` agent that is given only the picture, the chapter's *Look* line and the target frames) answers:

1. Is there one clear thing to look at, and can you see where to go?
2. Three depths, with air between them?
3. Is the light doing something, or is it only on?
4. Can you find every family member in half a second?
5. Does any surface look like plastic, or stretched, or repeated?
6. Is anything floating, cut through, or cut off?
7. Does it match its *Look* line?
8. Could it be mistaken for any other place?
9. Is something moving that would make a still from it look alive?
10. Next to the target frame, is it worse?

A view passes with no "no" on 1, 4, 6, 7 and 10, and at most one "no" on the others. A failed view goes back. Results, with pictures, go into `evidence/art.md`. **This is the build's own judgment. Only Michael can say that it looks good,** and the matrix keeps the two apart.
