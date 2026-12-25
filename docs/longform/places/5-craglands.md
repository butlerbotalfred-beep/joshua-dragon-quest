# Place 5: The Craglands

**What this place is for.** War, wit and consequences. The Hollows have been practicing, and now they look like people. Three towers can be taken in any order. Two parents learn something. **Plays like** a siege, a set of large clever machines, and a mirror. **Palette:** rust, bone, long red sun, storm violet. **Sound:** wind through empty windows, iron, a tower bell with nobody at the rope.

---

## 5.1 The Broken Road

**Idea.** An army standing guard over nobody, facing the wrong way.

**Look.** A causeway of broken arches in morning light toward a city of towers. On it, rank on rank, three hundred Hollow soldiers. They do not move. They face outward, to the empty road, waiting for somebody to come. Three hundred cannot be fought, so the chapter is how you get past them.

**Route.** (1) From above: it is laid out like a board. (2) **Your way.** Sections of the army wake if disturbed, and there are three honest approaches, which can be mixed: *quietly* (Cloud, arches underneath, patience), *cleverly* (roll an Ice Block down a rank, cut the rope on a hanging arch, bring a statue down), or *loudly*. Each gives a different walk to the same gate. (3) The chasm in the middle of the road, with archers on the far lip. **Great Freeze** stops the waterfall that pours into it and the spray is a bridge for eight seconds, twice. (4) **Hold the gatehouse.** Joshua is through the bars and up the stair to the windlass. Everyone else holds the bridge-end for ninety seconds: three waves, catapults to load with whatever Michael can lift. (5) The gate goes up, and in the first quiet moment, a **ledgeling** the size of a cat drops off the arch, takes Dad's sandwich out of the pack, looks him in the eye, and goes.

**Hidden.** The old drum (keepsake, Joshua). A berry in the helmet of the one soldier who has been given a flower.

**Easy and Hard.** Easy: 120 soldiers wake never. Hard: the waves overlap.

```json
{"id":"5.1","name":"The Broken Road","place":"craglands","hour":"day 5, red early sun","music":"crag, war drums far off","learn":[],
"beats":[
{"k":"scene","id":"5.1a","s":25,"note":"three hundred, facing the wrong way"},
{"k":"puzzle","kind":"think","stage":"mix","steps":4,"needs":["cloud","iceBlock"],"who":["daniel","vanessa","michael","joshua"],"note":"past the army: quiet, clever or loud","hints":["They wake when they are touched. What is under the road?","A cloud to cross in, or a block to send first."]},
{"k":"fight","id":"5.1F1","foes":{"guard":3,"archer":3,"runner":3},"twist":"one rank at a time, choose which"},
{"k":"puzzle","kind":"timing","stage":"press","steps":2,"needs":["greatFreeze"],"who":["vanessa"],"note":"the chasm, a bridge of frozen spray","hints":["Frosty could stop that whole river, for a moment.","Freeze, run, wait on the pier, freeze again."]},
{"k":"fight","id":"5.1F2","foes":{"runner":6,"guard":4,"rider":1},"twist":"hold the gatehouse, load the catapults"},
{"k":"scene","id":"5.1b","s":18,"note":"the sandwich"},
{"k":"explore","s":100,"note":"the city square: three dark lamps, eleven streets, nobody"}],
"extras":[{"k":"berries","n":3},{"k":"keepsake","id":"drum"}],
"jobs":{"joshua":"goes for the windlass","daniel":"makes the cloud","vanessa":"freezes a river in the air","michael":"loads catapults and loses his lunch"}}
```

The square behind the gate is a hub. A door as tall as the city wall has three dark lamps over it. One for each tower, **any order**. The square changes as each is lit: water runs, a street opens, someone's laundry comes loose in the new wind.

---

## 5.2 The Lamp Tower

**Idea.** Things that only move when you are not looking.

**Look.** A lighthouse for a pass, not a sea. Spiral floors of smoked mirrors, dust in every beam, small stone figures crouching on every ledge. There were eleven of them a moment ago.

**Route.** (1) **Ledgelings**: stone when watched, quick when not. One person cannot watch two ways. Put the family back to back and walk. (2) Mirrors on tracks. Bring the one beam from the roof down four floors: turn, raise, split. A beam on a ledgeling keeps it stone, so the beam is a weapon and a key by turns, and never both. (3) A lens is missing. Ice Block, clear side down, and it melts: twenty seconds. (4) **Great Flame** across the light well to three cold lamps, the far one round a corner by way of a mirror. (5) The lantern room. Light the great lamp. The beam swings out over the city, and wherever it crosses the ranks on the road, they stop.

**Hidden.** A stone in the keeper's cupboard. The jar of fireflies that are not fireflies (keepsake, Daniel).

**Easy and Hard.** Easy: two floors, one mirror each. Hard: ledgelings move the mirrors.

```json
{"id":"5.2","name":"The Lamp Tower","place":"craglands","hour":"morning gold in dust","music":"crag, glass","learn":[],
"beats":[
{"k":"fight","id":"5.2F1","foes":{"ledgeling":4},"twist":"stone when watched, look two ways"},
{"k":"puzzle","kind":"light","stage":"mix","steps":5,"needs":["lift"],"who":["michael","joshua"],"note":"bring one beam down four floors","hints":["There is only one beam. Where was it going before the mirrors moved?","Start at the top. Turn each mirror to face the next."]},
{"k":"climb","m":45},
{"k":"puzzle","kind":"light","stage":"press","steps":3,"needs":["iceBlock","greatFlame"],"who":["vanessa","daniel"],"note":"a lens of ice, three far lamps","hints":["The lens is gone. What else is clear?","Ice for the lens. Then all of Ember's fire, at the mirror."]},
{"k":"fight","id":"5.2F2","foes":{"ledgeling":5,"weaver":1},"twist":"the great beam sweeps, and it is on your side"},
{"k":"set","s":35,"note":"the beam goes out over the city"},
{"k":"talk","id":"5.2a"}],
"extras":[{"k":"berries","n":2},{"k":"stone","id":"watchcity"},{"k":"keepsake","id":"fireflies"}],
"jobs":{"joshua":"looks one way","daniel":"lights the great lamp, and looks the other","vanessa":"is the lens","michael":"turns mirrors his own size"}}
```

---

## 5.3 The Bell Tower

**Idea.** The inside of a clock, and three voices you must not listen to.

**Look.** Gears like carousels, a pendulum as long as a street swinging through six floors, sun and moon plates turning, and the whole city seen backward through a clock face made of milky glass.

**Route.** (1) Climb through a working clock: ride a tooth, jump at the top, wait on the pendulum. Great Freeze stops all of it for eight seconds, which is not always what you want. (2) **The Choir.** Three tall robed Hollows on a turning stage, singing, and it is beautiful. Stand and listen and your heroes nod. Each voice shields the next: break high, then low, then middle. Ringing any bell breaks the spell for a moment. (3) Four bells and a hammer, too far apart for one person. The first line of the song again, but now the family plays it: one hero a bell. In solo the companions strike when you point. (4) It rings out over the city and over the mountain. A long way off, one after another, four very large heads are lifted. And under the last note there is another voice, much nearer, humming along. It seems to be coming from behind the clock face.

**Hidden.** The tuning fork (keepsake, Joshua).

**Easy and Hard.** Easy: the clock runs slowly. Hard: it runs backward when the Choir sings.

```json
{"id":"5.3","name":"The Bell Tower","place":"craglands","hour":"midday, through a clock face","music":"crag, ticking","learn":[],
"beats":[
{"k":"puzzle","kind":"gears","stage":"press","steps":4,"needs":["windRun","greatFreeze"],"who":["joshua","vanessa"],"note":"up through a working clock","hints":["Ride it. Do not fight it.","Frosty can stop the clock, but only for a moment."]},
{"k":"climb","m":60},
{"k":"fight","id":"5.3F1","foes":{"choir":1,"bellman":1,"guard":2},"twist":"break the harmony in order, and do not listen"},
{"k":"puzzle","kind":"sound","stage":"press","steps":4,"needs":["stay"],"who":["joshua","daniel","vanessa","michael"],"note":"four bells, four people","hints":["Too far for one. How many of you are there?","One of you to each bell. She knows the order."]},
{"k":"set","s":25,"note":"somebody hums along"}],
"extras":[{"k":"berries","n":2},{"k":"keepsake","id":"fork"}],
"jobs":{"joshua":"rides the pendulum","daniel":"covers his ears and shouts","vanessa":"freezes the clock","michael":"rings the bell nobody else can move"}}
```

---

## 5.35 The Small Black Dragon (a memory)

**Idea.** Seven minutes in which you are the monster. There are no words in it. Protect this chapter above any other in the game except 6.7.

**Look.** Behind the clock face, out of the wind, every wall is bare above the height of a child, and covered below it. A castle hung with lights, scratched with one claw. The same castle, again and again, thirty years of it, better drawn every year. Daniel finds the oldest, low down, and puts his finger on a very small black shape. **And the drawing moves.** From here the game is made of claw lines: white scratches on dark plaster, no color at all except gold, and gold only where there is lamplight. Everything looks the way she understood it. People are tall scribbles with a light in the middle. The castle is enormous and perfect.

**Route.** The player has her: the stick, a hop, a flutter, and a very small puff of fire. No HUD and no prompts beyond the shape of a button. (1) A ledge, a cold nest with five hollows, and far below, on a mountain otherwise completely black, one small patch of gold. Down is the only way. Hop, slide, flutter. The gold gets bigger. (2) The woods. A wolf with four cubs lifts her head, looks, and moves the cubs a little farther off. Two owls make room on a branch, for each other. Everybody has somebody. (3) The road. Somebody has dropped a paper lantern. She has seen, from the bushes, that this is what one does: one brings a light. She picks it up in her teeth. She puffs. It lights. The wind does not care for it, and the player learns to carry it on the lee side with one wing around it. (4) The gate. It is open. There is music. She stops exactly where the light stops, and sits down, and puts her feet together. **Hold the lantern up.** Nobody looks. **Hold it higher.** In a window there is a boy with a crown. He sees her. He sees her! Hold it as high as you can. He runs away from the window, and she looks at the door, because he must be coming down. Wait. The player can only wait. Then a shout, and it is not that kind of shout, and the gate comes down. The lantern is under it. (5) She runs, and there is less and less drawn, and then the wall is bare. **We are in the tower again.** Daniel has his finger on the plaster. Vanessa says it. "Nobody asked her."

**The family sees only drawings.** The player knows more than they do. That is the point, and nobody ever remarks on it.

**Hidden.** A stone on the pendulum's weight, on the way in.

**Easy and Hard.** Identical. It cannot be failed.

```json
{"id":"5.35","name":"The Small Black Dragon","place":"craglands","hour":"a drawing of night","music":"one music-box note, and wind","learn":[],
"beats":[
{"k":"walk","m":40,"note":"behind the clock face, out of the wind"},
{"k":"scene","id":"5.35a","s":35,"note":"thirty years of drawings"},
{"k":"set","s":75,"note":"the drawing moves: down the mountain toward the light"},
{"k":"set","s":70,"note":"the woods, where everybody has somebody"},
{"k":"puzzle","kind":"flame","stage":"press","steps":3,"needs":[],"note":"a lantern of her own, carried through wind","hints":["(no words: her wing lifts a little on the windy side)","(no words: the button that spreads the wing glows)"]},
{"k":"set","s":95,"note":"the gate"},
{"k":"scene","id":"5.35b","s":40,"note":"nobody asked her"}],
"extras":[{"k":"stone","id":"smalldragon"}],
"jobs":{"joshua":"asks who that is","daniel":"finds the drawings, because they are at his height","vanessa":"says what nobody wants to","michael":"recognizes the window"}}
```

---

## 5.4 The Weighing House

**Idea.** Michael's chapter. The heaviest thing in the world, and a man who has never asked for help.

**Look.** The city's great scales: a hall with a beam across it like a fallen tower, two pans the size of courtyards hanging over a drop, and light coming up from below. Everything in the room tilts when you walk.

**Route.** (1) The whole floor is a balance. Where the family stands matters: Michael weighs three, Vanessa two, a boy one, an Ice Block four for a while. Cross by sending people the right way. (2) Three scales, one after another, set by thinking and not by trying: the last has an empty pan and a small dragon asleep in it, who also weighs one. (3) Guards pour onto one pan. Tip it. Then a Rider, on a floor that leans toward wherever the most feet are: charge him downhill. (4) **The stone.** The mechanism is jammed by a block that he can lift. He lifts it. The chain above it snaps. Now he is holding up the beam, and the pans, and the floor his children are on. "I've got it." The strain ring appears, as it has before. This time it runs out. The screen darkens at the edges. There is no button that works. He goes down on one knee. "I haven't got it." And then, which is harder: "Help me." **Now** four prompts appear, and they are all other people. Joshua, fast, with a chain. Daniel, a hot rivet. Vanessa, ice under the beam. It lifts as if it weighed nothing. (5) What he says to them, sitting on the floor afterward.

**Hidden.** A ledgeling asleep in the smallest pan of the third scale, who would like to be carried down without being woken (friend). Under it, the brass weight stamped with a leaf (keepsake, Michael).

**Easy and Hard.** Easy: scales show numbers. Hard: they do not, and Ice Blocks melt faster.

```json
{"id":"5.4","name":"The Weighing House","place":"craglands","hour":"afternoon, light from below","music":"crag, one low string","learn":[],
"beats":[
{"k":"puzzle","kind":"weight","stage":"mix","steps":4,"needs":["iceBlock","stay"],"who":["joshua","daniel","vanessa","michael"],"note":"a floor that balances","hints":["Everybody weighs something. Even you, Daniel.","Michael one side. Everyone else the other."]},
{"k":"puzzle","kind":"weight","stage":"press","steps":4,"needs":["lift","iceBlock"],"who":["michael","vanessa"],"note":"three scales, by thinking","hints":["Three, two, one, one. And ice is four, until it is not.","Count the dragon."]},
{"k":"fight","id":"5.4F1","foes":{"guard":4,"clinker":3},"twist":"tip them off"},
{"k":"fight","id":"5.4F2","foes":{"rider":1,"guard":2,"runner":3},"twist":"the floor leans toward the most feet"},
{"k":"set","s":80,"note":"'I haven't got it'"},
{"k":"scene","id":"5.4a","s":40,"note":"on the floor, afterward"},
{"k":"walk","m":70}],
"extras":[{"k":"berries","n":2},{"k":"friend","id":"sleepyledgeling"},{"k":"keepsake","id":"weight"}],
"jobs":{"joshua":"brings the chain","daniel":"sets the rivet","vanessa":"puts ice under the beam","michael":"asks"}}
```

---

## 5.5 The Mirror Court

**Idea.** The dragon has been watching them. This is what she has learned to make.

**Look.** Three lamps lit, the great door open, and behind it a courtyard with a floor like black water. On the far side a family of four is standing, holding hands. They let go when you do.

**Route.** (1) A door. Joshua gets there first. He stops, turns round, and waits for the others. Nobody remarks on it. (2) **The maze of glass.** Your reflection walks where you walk, mirrored. Use it: it stands on the plate you cannot reach. A twin will not step on what you would not. **The second court** has older glass, and its reflections are late. What you did ten seconds ago, it is doing now. Stand on a plate and walk away, and you are still standing on it. Four plates, two doors, and one family cooperating with itself. (3) **The Twins.** They are fast, they are strong and they know everything the family knows, one gift at a time. They have the dash and the frost and the wheel. What they do not have is each other. They never set up, never finish, never come for the one who is caught. So win the way they cannot: every reaction in the book. This is the hardest honest fight before the finale. (4) The last two are cracked and standing. The small one puts out a hand to the tall one. They reach. They do not know how it is done. They go to glass. Nobody cheers. (5) "She just wanted to see what it looked like," says Vanessa.

**Hidden.** The hand mirror (keepsake, Daniel).

**Easy and Hard.** Easy: two at a time. Hard: all four, and they start to copy your most used move.

```json
{"id":"5.5","name":"The Mirror Court","place":"craglands","hour":"late afternoon on black water","music":"the family theme, backward","learn":[],
"beats":[
{"k":"scene","id":"5.5a","s":30,"note":"he waits at the door; the other family"},
{"k":"puzzle","kind":"think","stage":"press","steps":4,"needs":["dash"],"who":["joshua","daniel"],"note":"your reflection stands where you cannot","hints":["It goes where you go, the other way about.","Walk left, so that it walks right, onto the plate."]},
{"k":"puzzle","kind":"think","stage":"mix","steps":5,"needs":["dash"],"who":["joshua","vanessa","michael"],"note":"the second court: the reflections are ten seconds late","hints":["That is you, ten seconds ago. What do you wish you had been doing?","Stand on the plate and count to ten. Then go to the door."]},
{"k":"fight","id":"5.5F1","foes":{"twin":4},"twist":"they have your gifts and not each other"},
{"k":"scene","id":"5.5b","s":35,"note":"they reach"},
{"k":"walk","m":60},
{"k":"talk","id":"5.5c"}],
"extras":[{"k":"berries","n":2},{"k":"keepsake","id":"handmirror"}],
"jobs":{"joshua":"waits","daniel":"waves at himself","vanessa":"understands who made them","michael":"fights the man he was this morning"}}
```

---

## 5.55 Three Hundred

**Idea.** This morning there were three hundred of them and it could not be done. It is evening now, and somebody heard the bells.

**Look.** The city square with all three lamps burning over it, a storm at one end of the sky and the last of the sun at the other. Every street that leads into it is full. It is the biggest crowd in the game and the loudest music, and the player has earned both.

**Route.** (1) Out of the Mirror Court, and the way back is not there any more. The army has turned around. All of it. (2) **Hold the fountain.** Backs in, four facings, everything the player knows. It cannot be won. Shells mend because there are too many of them, and the ring gets smaller. It should feel like losing for about fifteen seconds longer than is comfortable. (3) The paving stones jump. Again. The west wall falls in, all forty meters of it, and it is **the Bear.** The player is on his shoulders, down the longest avenue in the city, steering eight meters of bad temper with a scarf of wolves on either side. (4) Up through the fountain comes **Old Vine,** who does not at all care for cities, and he puts Vanessa and Daniel on a roof and holds the street shut behind them while they deal with the archers. "Not too tight!" (5) Two stone hands lift a whole street, houses and all, and stand it on its edge. **The Golem** cannot come any farther, but he can do that. Riders, a Giant, and a wall that moves when you ask it to. (6) And then it begins to snow. Somebody white is walking up the main road, not hurrying, and where he passes the noise stops. **The Yeti** puts one finger to his lips. The last hundred stand still, and listen, and fold up like paper. (7) Four guardians in one square, looking up at the last tower. They do not go in. He was their friend. They would like the family to bring him down.

**Hidden.** Nothing. Nobody would look.

**Easy and Hard.** Easy: twelve at a time wake. Hard: the guardians have to be asked, with the right hero, before they come.

```json
{"id":"5.55","name":"Three Hundred","place":"craglands","hour":"last sun and storm","music":"everything, and then nothing","learn":[],
"beats":[
{"k":"scene","id":"5.55a","s":25,"note":"they have turned around"},
{"k":"fight","id":"5.55F1","foes":{"guard":7,"runner":8,"archer":3,"weaver":1},"twist":"there are too many, and that is the point"},
{"k":"ride","s":75,"m":600,"note":"on the Bear, down the avenue"},
{"k":"fight","id":"5.55F2","foes":{"archer":6,"ledgeling":2,"bellman":1},"twist":"Old Vine puts you where they are"},
{"k":"fight","id":"5.55F3","foes":{"rider":3,"guard":4},"twist":"the street is on your side"},
{"k":"set","s":45,"note":"snow"},
{"k":"scene","id":"5.55b","s":35,"note":"four friends of his"}],
"extras":[],
"jobs":{"joshua":"steers a Bear","daniel":"lights the Golem's hands","vanessa":"tells Old Vine how tight","michael":"holds the last side of the fountain"}}
```

---

## 5.6 The Long Watch

**Idea.** A soldier who was told to stay until relieved.

**Look.** The highest tower in a violet storm. Lightning shows him: wings like barn doors, a face worn smooth on the windward side. He is not attacking them. He is defending a wall against everybody, and has been for two hundred years.

**Act one, The Stair.** Up the outside of the tower, broken steps and scaffolding, while he comes out of the dark at them. The Lamp Tower's beam swings by every fifteen seconds and turns him to stone for three: be somewhere useful when it does.

**Act two, The Wall.** The roof. The finest fighter in the game, alone, and very fair: he salutes. Every blow can be braced or dodged and none can be ignored. Pairs only: he learns anything you do three times. Forge on the breastplate, Launch, and for half a minute Joshua and Speedy are on his back above the whole kingdom with a thread in their teeth.

**Act three, The Watch.** The thread is gone, and he picks up his spear and stands in front of the wall again. He does not know how to do anything else. Michael looks at the wall. Four corners. He sends them: one each. Stand there, and face **outward**, and hold still, while the lightning walks past. Thirty seconds of just watching the dark for somebody else. Then Michael, over his shoulder: "We have the wall. Sit down." He looks at them. He looks at the wall. And he sits down, all at once, like a landslide.

**After.** From behind a chimney a ledgeling brings a sandwich, one bite gone.

**Easy and Hard.** Easy: the beam lingers. Hard: he learns after one.

```json
{"id":"5.6","name":"The Long Watch","place":"craglands","hour":"dusk, storm","music":"the Gargoyle","learn":[],
"beats":[
{"k":"boss","act":1,"s":110,"needs":["upYouGo","windRun"],"note":"the stair, the beam"},
{"k":"scene","id":"5.6a","s":15,"note":"he salutes"},
{"k":"boss","act":2,"s":135,"needs":["forge","gale","greatFlame"],"note":"the wall, pairs only"},
{"k":"boss","act":3,"s":50,"needs":[],"note":"take the watch"},
{"k":"scene","id":"5.6b","s":60,"note":"he sits; lessons; the sandwich"}],
"extras":[{"k":"berries","n":1}],
"jobs":{"joshua":"rides him","daniel":"holds the north corner, very straight","vanessa":"holds the east","michael":"relieves him"}}
```

---

## 5.7 The Purple Egg

**Idea.** The last egg, a father who is good with babies, and a window with no light in it.

**Look.** A vault under the tower, round, plain and strong. After the storm outside it is the safest-feeling room in the game, until the walls begin to sing with thread.

**Route.** (1) Down through doors made by people who meant it. Great Flame, Great Freeze and Gale, one after another, each hatchling showing off for the next. (2) The Binding finds every crack at once. Four walls, four people, four different jobs, sixty seconds: hold until he hatches. (3) **Samson.** Michael, on his knees, not making a joke. (4) **Mighty Push.** They are walled in. Samson leans on the wall in a thoughtful way. Out through it, and the next, and the next, into evening, and every wall that goes down has somebody standing behind it looking surprised. (5) They come out on the city wall. The whole circle of the mountain has been walked and there is home, right there, close enough to see the windows. They count them. The highest is dark. Every night there has been a candle. Vanessa: "Four eggs, four dragons." Michael: "Then let's go home." They do not walk.

**Hidden.** Two berries on the way out through the walls.

**Easy and Hard.** Easy: two walls at a time. Hard: the thread comes back.

```json
{"id":"5.7","name":"The Purple Egg","place":"craglands","hour":"evening","music":"egg, hatchling, then nothing","learn":["mightyPush"],
"beats":[
{"k":"puzzle","kind":"split","stage":"press","steps":3,"needs":["greatFlame","greatFreeze","gale"],"who":["daniel","vanessa","joshua"],"note":"three doors, three hatchlings","hints":["Each door wants somebody different. They are all very keen.","Fire, then ice, then wind."]},
{"k":"fight","id":"5.7F1","foes":{"weaver":3,"guard":3,"moths":2},"twist":"four walls, four jobs, hold until he hatches"},
{"k":"scene","id":"5.7a","s":55,"note":"Samson hatches"},
{"k":"puzzle","kind":"weight","stage":"mix","steps":2,"needs":["mightyPush"],"who":["michael"],"note":"out through the walls","hints":["He is leaning on it, Michael. I think that is an offer.","Hold the hatchling's button, and walk."]},
{"k":"fight","id":"5.7F2","foes":{"guard":4,"archer":2,"bellman":1},"twist":"every wall that goes down has somebody behind it"},
{"k":"scene","id":"5.7b","s":40,"note":"no candle"},
{"k":"ride","s":60,"m":800,"note":"home, at a run"},
{"k":"scene","id":"i5","s":70,"note":"at the castle: The Door"}],
"extras":[{"k":"berries","n":2},{"k":"stone","id":"gargoyle"}],
"jobs":{"joshua":"opens the wind door","daniel":"counts the windows","vanessa":"counts dragons","michael":"is not making a joke"}}
```
