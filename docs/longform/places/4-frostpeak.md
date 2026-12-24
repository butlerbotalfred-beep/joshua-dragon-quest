# Place 4: Frostpeak

**What this place is for.** Joy, then weather, then beauty, then quiet. It is where the grown-ups get their turn, and where the Keeper finally tells the truth. **Plays like** speed (skates, sledge) and stillness (a storm you can only survive slowly, a giant you can only help by doing nothing). **Palette:** white that is never plain white: blue in shade, rose at dusk, green at midnight. **Sound:** snow swallows everything. Use that.

---

## 4.1 First Snow

**Idea.** They come out of a mountain into the brightest thing they have ever seen, and somebody throws a snowball.

**Look.** After two hours of firelight, white. The exposure takes three seconds to settle. Blue shadows, a sky like a bell, and a black wall of cloud sitting on the summit.

**Route.** (1) **The snowball fight.** Boys against parents, then everyone against Vanessa, who has been the ice queen all along and has been waiting for this. It is a real one-minute game with a score nobody admits to. (2) The cloud comes down. In twenty seconds there is no world past six meters. (3) **White-out.** Flags on poles, each just visible from the last, until one is missing. Then a howl, ahead and to the left. The Gray Mother did not have to come this far up. Follow the pack: they are shapes at the edge of sight and they wait if you lag. (4) **Snowlings**, small, round, bound and very pleased with themselves, are the drifts that giggle. Daniel's fire shows which ones. (5) A buried village: chimneys sticking out of the snow. Michael digs a door out with the wheel; inside, a shepherd in crystal by a cold stove, and a map with something crossed out on it. **Chimney Street:** three buried houses are joined by tunnels that somebody dug to visit the neighbors. A cradle with two dolls asleep in it. A game of checkers that was going badly for one side. Six pairs of boots, drying. Then climb up through the last house and out of the chimney. (6) The cloud tears for a moment. High on the ridge, a hall with a hundred windows.

**Hidden.** The mitten that went missing (keepsake, Vanessa). A stone in the shepherd's hearth.

**Easy and Hard.** Easy: the howl comes every five seconds. Hard: every fifteen, and the snowlings imitate it.

```json
{"id":"4.1","name":"First Snow","place":"frostpeak","hour":"white noon, then nothing","music":"frost, bright","learn":[],
"beats":[
{"k":"set","s":75,"note":"the snowball fight, playable"},
{"k":"scene","id":"4.1a","s":20,"note":"the cloud comes down"},
{"k":"puzzle","kind":"path","stage":"press","steps":4,"needs":[],"who":["joshua","daniel","vanessa","michael"],"note":"flags, then howls","hints":["You have friends up here. Listen.","Walk toward the howl, and wait when it stops."]},
{"k":"fight","id":"4.1F1","foes":{"snowling":7},"twist":"the drifts are giggling, warm them out"},
{"k":"puzzle","kind":"climb","stage":"practice","steps":3,"needs":["lift","upYouGo"],"who":["michael","joshua"],"note":"dig in, up through the house, out of the chimney","hints":["There is a door under there. Michael has a very good shovel.","Up through the roof. Somebody small first."]},
{"k":"explore","s":90,"note":"Chimney Street, three buried houses"},
{"k":"talk","id":"4.1b"},
{"k":"walk","m":140,"note":"the ridge, the hall far above"}],
"extras":[{"k":"berries","n":3},{"k":"stone","id":"garden"},{"k":"keepsake","id":"mitten"}],
"jobs":{"joshua":"starts the snowball fight","daniel":"finds the giggling ones","vanessa":"wins it","michael":"digs"}}
```

---

## 4.2 The Skating River

**Idea.** The fastest the game has been, and it is a mother and her son.

**Look.** A canyon of blue ice with a river frozen in mid-wave down the middle of it. Under the surface, slow green light and the shapes of fish asleep. Spray hangs like glass.

**Route.** (1) **Skate.** Vanessa lays the ribbon at a run, Joshua pulls. Curves, a wall, a loop. She laughs out loud for the first time in the game. (2) The river gate is locked and the key hangs in the middle of a wide pool of thin ice. Only somebody light. Joshua goes on his toes, and every step draws a line. Speedy lands beside him, helpfully. Run. (3) **Curling.** Ice Blocks as stones on a rink with walls: shove one so that it knocks another onto the plate. Three shots, any number of tries, and the rink resets itself. (4) Runners on both banks and on the ice. Nobody can stop: the whole fight is moving at the speed of the river. (5) **The river run.** Ninety seconds of canyon at full tilt with the ice breaking up behind.

**Hidden.** Half of a dance card (keepsake, Vanessa) frozen in the river: Great Flame opens it. Two berries on the high line of the run.

**Easy and Hard.** Easy: the ribbon follows the good line. Hard: curling in two shots.

```json
{"id":"4.2","name":"The Skating River","place":"frostpeak","hour":"afternoon, blue ice","music":"frost, waltz at speed","learn":["skate"],
"beats":[
{"k":"puzzle","kind":"timing","stage":"practice","steps":3,"needs":["skate"],"who":["vanessa","joshua"],"note":"first ribbon, a wall, a loop","hints":["She draws the road. He is the horse.","Vanessa and Joshua together, and do not brake."]},
{"k":"puzzle","kind":"timing","stage":"mix","steps":3,"needs":["dash"],"who":["joshua"],"note":"the key across thin ice","hints":["Somebody light, on tiptoe.","Go gently out, and do not go gently back."]},
{"k":"talk","id":"4.2a"},
{"k":"puzzle","kind":"weight","stage":"practice","steps":3,"needs":["iceBlock"],"who":["vanessa","michael"],"note":"curling, one block knocks another onto the plate","hints":["You do not need to put it there. You need to send something that will.","Off the wall, into the other one."]},
{"k":"fight","id":"4.2F1","foes":{"runner":7,"archer":2},"twist":"everyone is moving at the speed of the river"},
{"k":"gate","needs":["greatFlame"],"who":["daniel"],"note":"thaw the river gate"},
{"k":"ride","s":95,"m":1100,"note":"the river run"}],
"extras":[{"k":"berries","n":4},{"k":"keepsake","id":"dancecard"}],
"jobs":{"joshua":"pulls","daniel":"thaws the gate and keeps score","vanessa":"lays the ribbon and laughs","michael":"curls, competitively"}}
```

---

## 4.3 Keep the Flame

**Idea.** Night, storm, and one flame that must not go out. Nobody is the hero of this one. All of them are.

**Look.** Lantern light on flying snow, and nothing beyond it. Five stone braziers up a pass, each a small gold room in the dark once it is lit.

**Route.** (1) The Keeper is hard to hear up here. Half a sentence: "...keep the flame..." (2) **Walking as a family.** The lantern shrinks in the open. Michael in front breaks the wind, Vanessa raises low walls to rest behind, Daniel holds the light inside his cape, Joshua runs ahead to find the next brazier and comes back to say. Whoever you play has that job. (3) First brazier: easy. Second: across a snow bridge, one at a time. Third: moths out of the storm. They only want the light. Stand round it, facing outward. (4) Between the third and the fourth Michael is carrying Daniel, the wheel, and the pack. He stumbles. "I've got it." He has not. Vanessa takes Daniel from him without a word, and he lets her, and it is not yet the lesson, only its shadow. **The organ pass.** A row of stone pipes stands across the road and the wind plays them, and the lowest note is the gust that keeps putting them out. Listen for which, stop it with ice, cross while it is dumb, and do it again with the next. (5) Fourth: snowlings and moths, and the brazier is wet. Forge it dry. (6) Fifth: at the top. **Ember.** Great Flame, straight up. Far off along the ridge another beacon answers, and another, and another, all the way to a hall with a hundred windows.

**Hidden.** The pocket flask (keepsake, Michael) in a snow-hole only seen from the bridge.

**Easy and Hard.** Easy: three braziers and the flame cannot go out, it only shrinks. Hard: if it goes out, back to the last brazier.

```json
{"id":"4.3","name":"Keep the Flame","place":"frostpeak","hour":"storm, night","music":"frost, two notes","learn":[],
"beats":[
{"k":"puzzle","kind":"flame","stage":"press","steps":3,"needs":["frost","crawl"],"who":["joshua","daniel","vanessa","michael"],"note":"to the first and second braziers, everyone with a job","hints":["Keep it out of the wind. Keep each other out of the wind.","Walls to rest behind, Vanessa. Joshua, find the next one."]},
{"k":"fight","id":"4.3F1","foes":{"moths":5},"twist":"stand round the light and face outward"},
{"k":"walk","m":90,"note":"he stumbles"},
{"k":"scene","id":"4.3a","s":25,"note":"she takes Daniel from him"},
{"k":"puzzle","kind":"sound","stage":"press","steps":3,"needs":["iceBlock","frost"],"who":["vanessa","joshua"],"note":"the organ pass: stop the pipe that blows you out","hints":["Every gust has its own note. Which one puts you out?","Ice in the low pipe. Then run while it is dumb."]},
{"k":"puzzle","kind":"flame","stage":"mix","steps":3,"needs":["forge","frost"],"who":["daniel","michael","vanessa"],"note":"the wet brazier","hints":["Wet stone will not take a flame. Hot stone will.","Daniel and his father. Then the lantern."]},
{"k":"fight","id":"4.3F2","foes":{"snowling":5,"moths":3},"twist":"protect the lamp while it dries"},
{"k":"set","s":40,"note":"the beacons answer"}],
"extras":[{"k":"berries","n":2},{"k":"keepsake","id":"flask"}],
"jobs":{"joshua":"goes ahead and always comes back","daniel":"holds the flame","vanessa":"makes the shelter, and takes the weight","michael":"is the wall, until he is not"}}
```

---

## 4.35 The Visitor

**Idea.** They have just lit every beacon on the mountain. Somebody saw.

**Look.** The outer gallery of the Ice Hall: a hundred tall windows down one side, pillars, statues in long coats, moonlight in bars across the floor. Outside, five small gold fires along the ridge. One of them winks. Then the next one along winks. Something is passing in front of them, and it is coming this way.

**Why it is here.** The dragon has been a shadow, a voice and a comedy. This is the one time before the end that she is in the same building, and it must be frightening. It is also the first time an attentive player begins to wonder.

**Route.** (1) They fall in out of the storm laughing. Then the beacons. Then the weight of her on the roof: every icicle in the gallery rings, snow slides past the windows, dust comes down in lines. Michael, mouthing it: *lantern*. (2) **A hundred windows.** An eye as tall as a boy fills one of them, looks, and moves to the next. Cross between her looks: pillar to statue to shadow. Vanessa can frost a pane blind for four seconds. Speedy has to be held. Ember has hiccups. (3) At the far end the inner doors are frozen shut and she is three meters away on the other side of the glass, looking past them, at the dancers. She clears her throat. **"Good evening,"** says the most frightening thing in the world, to a room full of people who cannot hear her. (4) Ember hiccups. **The gallery run,** toward the camera, with a hundred windows going in one after another behind them, over a table, down a frozen fountain, through a hole. (5) A wine cellar, too small for her by about a hundred times. One claw comes in after them and feels about in the dark. It is terrible and it is careful. Move when it moves. It finds one very small mitten. (6) Nothing, for a long time. When they look out there are wing marks in the snow, and the mitten is on the sill, the right way up.

**Easy and Hard.** Easy: the eye rests longer on each pane, and the claw taps before it moves. Hard: she doubles back.

```json
{"id":"4.35","name":"The Visitor","place":"frostpeak","hour":"blue night, five fires","music":"none, then the Dragon at full size, then none","learn":[],
"beats":[
{"k":"walk","m":50,"note":"in out of the storm"},
{"k":"set","s":35,"note":"the beacons wink; she lands on the roof"},
{"k":"puzzle","kind":"hide","stage":"press","steps":5,"needs":["frost","holdHands"],"who":["vanessa","joshua","daniel","michael"],"note":"a hundred windows and one eye","hints":["She can only look through one at a time.","Frost the window. Then go to the next pillar."]},
{"k":"scene","id":"4.35a","s":45,"note":"good evening"},
{"k":"ride","s":70,"m":330,"note":"the gallery run, windows going in behind"},
{"k":"puzzle","kind":"hide","stage":"mix","steps":3,"needs":[],"who":["joshua","daniel","vanessa","michael"],"note":"the claw in the cellar","hints":["She cannot see in here. She is listening.","Move when it moves. Stop when it stops."]},
{"k":"scene","id":"4.35b","s":45,"note":"the mitten"}],
"extras":[],
"jobs":{"joshua":"holds a dragon's mouth shut","daniel":"covers the lantern, and has a hiccuping friend","vanessa":"frosts the windows, and listens to what was said","michael":"is the last one down the hole"}}
```

---

## 4.4 The Ice Hall

**Idea.** A ballroom at the top of the world, stopped in the middle of a waltz.

**Look.** Blue dusk through a hundred tall windows, then aurora. Dancers in crystal in long skirts and long coats, mid-turn. A chandelier of icicles the size of a ship. This is the most beautiful room in the game. Give it time.

**Route.** (1) Up a cellar stair and through a small door behind the musicians, and there is no sound at all. (2) **The frieze.** Every festival there has ever been, painted round the walls. In each, the gate of the castle stands open and people are dancing through it. Then one where it is shut. By its foot is a scorch mark no bigger than a dog. The year is one Michael can work out. He stands there a long time. Nobody asks. (3) **Aurora light.** Three beams come through the roof. Ice Blocks bend them: a clear block turns the beam, a frosted one spreads it. Bring all three to the musicians' stand. (4) Lit, the stand plays, and there are footprints of light on the floor. **The dance.** Vanessa and Michael, following the steps (stick and one button; two players may each take one). The boys watch through their fingers. It opens the inner doors, and it ought to be hard to look away from. (5) The other dancers. A few were never people. **They fight in time:** every blow lands on the beat, so dodge on the beat, and strike on the three. (6) The sledge room.

**Hidden.** The musicians' stone. The thumb-harp (keepsake, Vanessa) up on the chandelier.

**Easy and Hard.** Easy: the dance cannot be got wrong, only got less right. Hard: the fight changes tempo.

```json
{"id":"4.4","name":"The Ice Hall","place":"frostpeak","hour":"blue dusk, then aurora","music":"the Lantern Song as a waltz","learn":[],
"beats":[
{"k":"walk","m":50},
{"k":"scene","id":"4.4a","s":45,"note":"the frieze, the shut gate"},
{"k":"puzzle","kind":"light","stage":"mix","steps":5,"needs":["iceBlock"],"who":["vanessa","michael"],"note":"turn and spread three aurora beams","hints":["Ice bends light. Clear ice, cloudy ice, two different ways.","Turn the first with a clear block. Spread it with a cloudy one."]},
{"k":"puzzle","kind":"sound","stage":"mix","steps":3,"needs":[],"who":["vanessa","michael"],"note":"the dance","hints":["Put your hand on his shoulder. It will come back to you.","Follow the lit steps, in time."]},
{"k":"fight","id":"4.4F1","foes":{"guard":4,"weaver":2},"twist":"they fight in time with the music"},
{"k":"talk","id":"4.4b"},
{"k":"climb","m":25}],
"extras":[{"k":"berries","n":3},{"k":"stone","id":"dance"},{"k":"keepsake","id":"thumbharp"}],
"jobs":{"joshua":"groans","daniel":"asks why the gate is shut in that one","vanessa":"remembers the steps","michael":"remembers something else"}}
```

---

## 4.5 The Great Sledge

**Idea.** An avalanche, a royal sledge, and three riders who will not stop following you.

**Look.** Moonlit snowfields at an absurd angle. The avalanche is a white wave with its own light. Trees are a flicker. Crevasses open like mouths.

**Route.** (1) The sledge room is a hundred years of royal sledges, and between them there is one good one. Runners from the swan, a seat from the one with the harp on it, a brake (Michael checks it) from the nursery sledge. Straighten the runner (Forge), get the balance right so that the nose lifts (Ice Block, and who sits where), and open a door that has not been opened since the last ball. (2) The door opens onto a slope. Behind the hall, something lets go of the mountain. (3) **The ride,** three stretches. *The trees:* steer, and Samson is not here yet to push them over, so mind them. *The field:* **Riders**, tall and silent, standing on long blades of dark glass that skim the snow, drawing level with lances down. You can see the line they will take. Put a tree on it. *The edge:* a crevasse with one ramp of ice, and Vanessa has to build it as they arrive. "Hold on tight." Daniel: "Not too tight." (4) They come to rest on a frozen tarn, upside down, laughing in the way people do. Two Riders come down off the ridge. On foot: they charge along a line you can read. Stand in front of a boulder. Then don't. (5) Beyond the tarn it is suddenly, completely quiet. Then, very faintly, a bell.

**Hidden.** Four berries on the lines nobody sensible would take. A snowling stuck headfirst in a drift beside the tarn, waving its feet (friend; Michael lifts it out by one of them).

**Easy and Hard.** Easy: the sledge cannot tip. Hard: three Riders, and they learn.

```json
{"id":"4.5","name":"The Great Sledge","place":"frostpeak","hour":"moonlight","music":"frost, full gallop","learn":[],
"beats":[
{"k":"puzzle","kind":"weight","stage":"mix","steps":5,"needs":["forge","iceBlock","lift"],"who":["daniel","michael","vanessa","joshua"],"note":"build one good sledge out of six","hints":["Six sledges. What does each of them still have?","Mend the runner, then sit where the nose comes up."]},
{"k":"ride","s":170,"m":2100,"note":"trees, field, edge"},
{"k":"fight","id":"4.5F1","foes":{"rider":2,"snowling":3},"twist":"stand in front of something solid, then do not"},
{"k":"talk","id":"4.5a"},
{"k":"walk","m":110,"note":"the quiet, and a bell"}],
"extras":[{"k":"berries","n":4},{"k":"friend","id":"upsidedown"}],
"jobs":{"joshua":"leans","daniel":"calls the Riders","vanessa":"builds the ramp as they reach it","michael":"steers, and this time he really does"}}
```

---

## 4.6 The Yeti Who Wanted Quiet

**Idea.** A fight that gets worse the harder you fight, and ends when you stop.

**Look.** A bowl of snow raked into perfect rings, like a stone garden. In the middle something white and enormous has its hands over its ears. Tied to its back with purple thread is a bronze bell as big as a cottage, and every movement rings it. The rings are ruined. Somebody has tried to rake them again, over and over.

**The way in, The Listening Wood.** Iced pines hung with chimes, and Bellmen standing among them with their heads on one side. A ring under each hero's feet shows how loud they are, and this is where the player learns it, before it matters: snow is quiet, crust is not, holding hands makes one set of footsteps out of four.

**Act one, Too Loud.** He throws storms at noise. Running is noise, landing is noise, heavy blows are very loud, and the ring under each hero's feet shows it. Lure him: a thrown block, a struck chime, a barking family member on the other side. While he is turned away, cut a chain (two people, softly).

**Act two, Can't Hear You.** The bell is loose and swinging and he is blind with it. White-out. Frost on the clapper buys ten seconds of silence, and in the silence you can climb. Three knots up his back, each louder to break than the last. Great Flame drops the ice he throws. The last chain goes, and the bell goes down the mountain, and it takes a very long time to stop.

**Act three, Quiet.** The storm is still turning round him. No prompt. Everyone puts everything down. Then nothing. Any button makes a ripple in the snow and the wind lifts a little. **Take your hands off the controls.** The music has stopped, the wind drops, and for perhaps thirty seconds there is only breathing. He takes his hands from his ears. Vanessa sits down next to him, not very near. She says four lines, not much above a breath. He hands Daniel the rake.

**Easy and Hard.** Easy: twenty seconds, and small movements are forgiven. Hard: he hears you breathe.

```json
{"id":"4.6","name":"The Yeti Who Wanted Quiet","place":"frostpeak","hour":"after midnight","music":"a bell, and then nothing","learn":[],
"beats":[
{"k":"walk","m":40},
{"k":"puzzle","kind":"hide","stage":"press","steps":3,"needs":["holdHands"],"who":["joshua","daniel","vanessa","michael"],"note":"the listening wood","hints":["Watch the ring under your feet. That is how loud you are.","Four people holding hands have one set of footsteps."]},
{"k":"scene","id":"4.6a","s":25,"note":"hands over his ears"},
{"k":"boss","act":1,"s":105,"needs":["iceBlock","frost"],"note":"noise draws the storm"},
{"k":"boss","act":2,"s":120,"needs":["frost","upYouGo","greatFlame"],"note":"freeze the clapper, climb"},
{"k":"boss","act":3,"s":45,"needs":[],"note":"take your hands off the controls"},
{"k":"scene","id":"4.6b","s":60,"note":"the rake; lessons; the Keeper, faint"}],
"extras":[{"k":"berries","n":1}],
"jobs":{"joshua":"makes a noise somewhere else","daniel":"is given the rake","vanessa":"sits down beside him","michael":"catches the last chain so that it does not clang"}}
```

---

## 4.7 The Quiet Egg

**Idea.** Vanessa's chapter. The calmest person in the family raises her voice.

**Look.** The last ridge under a green sky. Below, cloud; above, stars so thick they have texture. The nest is a hollow in the snow at the very top, inside a ring of standing wind.

**Route.** (1) The ridge, single file. Nobody speaks. Aurora moves on the snow like water. (2) The wind ring. Only she can quiet it: an Ice Path up into it, a wall, a second path, walking into weather that takes everybody else off their feet. Mid-way, the player is only Vanessa. (3) The Binding has come up the other side of the mountain. It pours over the lip toward the nest. She gets there first and puts herself round the egg. It closes over her back, and she stands up inside it. "No. Not this one." Hold the button. Hold it. The thread cracks from the inside, which nobody has ever seen it do, because she was not alone in there. (4) **Frosty.** (5) **The Keeper's confession.** The others are asleep in a heap. Joshua is not. The voice is faint, right at the edge of the roots. Six sentences. The boy thinks about it, and says something the Keeper has been waiting thirty years for. (6) **The bridge.** Dawn on the far side of the world. Frosty breathes, and an arch of ice goes out across the sky toward the Craglands. They skate it.

**Hidden.** Three berries along the underside of the arch. A stone set in the summit cairn.

**Easy and Hard.** Easy: the wind pushes gently. Hard: walls last three seconds.

```json
{"id":"4.7","name":"The Quiet Egg","place":"frostpeak","hour":"deep night, aurora, dawn","music":"egg, voice alone, then hatchling","learn":["greatFreeze"],
"beats":[
{"k":"walk","m":90,"note":"single file"},
{"k":"puzzle","kind":"timing","stage":"mix","steps":4,"needs":["icePath","frost"],"who":["vanessa"],"note":"up through the ring of wind","hints":["It is only a storm. You have two small boys.","A wall to rest behind. A path to the next one."]},
{"k":"set","s":45,"note":"'Not this one'"},
{"k":"scene","id":"4.7a","s":55,"note":"Frosty hatches"},
{"k":"scene","id":"4.7b","s":85,"note":"the Keeper tells Joshua"},
{"k":"puzzle","kind":"water","stage":"mix","steps":2,"needs":["greatFreeze"],"who":["vanessa"],"note":"stop the falling snow to climb it","hints":["She can stop a river, if you ask her nicely.","Hold the hatchling's button. Then climb."]},
{"k":"ride","s":80,"m":900,"note":"the bridge of ice across the sky"},
{"k":"scene","id":"i4","s":80,"note":"at the castle: Again"}],
"extras":[{"k":"berries","n":3},{"k":"stone","id":"nightoffive"}],
"jobs":{"joshua":"asks, and listens","daniel":"announces that Mommy has a dragon","vanessa":"stands up","michael":"holds the boys, and watches his wife walk into a storm"}}
```
