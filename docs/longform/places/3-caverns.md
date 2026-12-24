# Place 3: Scorched Caverns

**What this place is for.** Heat, machines and momentum, and then the opposite: total dark, and the smallest person in the family in front. **Plays like** a run of ideas that push: floors that slide, steam that carries, a cart that will not stop, a giant who cannot cool down. **Palette:** black basalt, furnace orange, wet bronze, and later one small gold light. **Sound:** a slow heartbeat from below, hammers, steam, and in the last chapter almost nothing.

Light in here comes from below. Faces are lit from under the chin until 3.7, when one light is held at a child's height.

---

## 3.1 The Warm Door

**Idea.** A door that asks who you are.

**Look.** Two bronze leaves thirty meters high at the bottom of the hollow tree, green with age, covered in the history of the kingdom. When it opens the light changes from leaf to ember on every face.

**Route.** (1) Four panels, four pictures: a breath on a window, a candle, a man under a stone, a bird that will not hold still. Each wants somebody, and all four must answer within a few seconds of each other. Place the family with *Stay*, or change hands quickly. (2) Inside: the Hall of the Hearth, with pistons like towers, all stopped but one. It is far too hot. Daniel's request. Frost on the floor vents makes cool pockets with a short life: cross from one to the next. (3) Three windwheels that used to turn by themselves. Speedy sneezes at one. **Gale** starts them in order, big, small, big, and the great lift wakes. (4) **The descent.** An open iron floor the size of a village green, going down into orange dark for two minutes. Things step on from the ledges as they pass: runners from above, archers level, guards from a gallery. The walls are moving and so is every bit of cover. (5) The lift stops. Beyond the gate there is a sea, and it is made of fire.

**Hidden.** A door panel that opens a second, smaller door. In it, the coal that will not go out (keepsake, Daniel).

**Easy and Hard.** Easy: the door waits. Hard: a guard jams the lift and must be thrown off it.

```json
{"id":"3.1","name":"The Warm Door","place":"caverns","hour":"day 3, noon outside, none inside","music":"caverns, heartbeat","learn":[],
"beats":[
{"k":"puzzle","kind":"split","stage":"mix","steps":4,"needs":["frost","spark","slam","dash","stay"],"who":["joshua","daniel","vanessa","michael"],"note":"four panels, four people, together","hints":["It is not locked. It is asking who is there.","Stand each of you by your own picture, and answer together."]},
{"k":"walk","m":90,"note":"the Hall of the Hearth"},
{"k":"puzzle","kind":"timing","stage":"practice","steps":3,"needs":["frost"],"who":["vanessa"],"note":"cool pockets across a hot floor","hints":["Daniel has asked a sensible question. Can you make it snow?","Frost on the vents. Go from cool to cool."]},
{"k":"puzzle","kind":"gears","stage":"practice","steps":3,"needs":["gale"],"who":["joshua"],"note":"three windwheels, big, small, big","hints":["Those have not turned since the wind stopped coming down here.","You have brought your own wind, Joshua."]},
{"k":"fight","id":"3.1F1","foes":{"runner":4,"archer":2,"guard":2},"twist":"the walls are moving"},
{"k":"scene","id":"3.1a","s":25,"note":"a sea of fire"}],
"extras":[{"k":"berries","n":3},{"k":"stone","id":"fireunder"},{"k":"keepsake","id":"coal"}],
"jobs":{"joshua":"the bird that will not hold still","daniel":"the candle","vanessa":"the breath on the window","michael":"the man under the stone"}}
```

---

## 3.2 The Ash Slope

**Idea.** A hill that will not stay where it is.

**Look.** Gray dunes under a red ceiling, ash falling like quiet snow, geysers going off in the distance like slow fireworks. Tracks last ten seconds.

**Route.** (1) The ash hides good rock and bad holes. Gale blows a stripe clean, and it drifts back. (2) **Clinkers**, pebble-folk bound into a bad mood, curl up and roll. On a slope that is their advantage until it is yours. Three together pile into something with fists. (3) The geyser field. Each vent throws you higher if fewer others are open. Ice Blocks choke two, and the third throws you to the shelf. (4) **The race up.** The whole hillside lets go. Joshua and Speedy go up while it comes down: sixty seconds of dash, glide and running on things that are leaving. At the top he kicks loose the great chain, and three people who were watching with their hands over their mouths come up it. (5) On the shelf: a pack of clinkers with nowhere to roll, and a rank of guards who have not noticed the edge.

**Hidden.** A clinker child sitting in a crater feeling sorry for itself (friend; carry it to the forge). The cinder-glass marble (keepsake, Joshua).

**Easy and Hard.** Easy: the slope pauses when you stop. Hard: geysers fire at random and the piled clinker throws coal.

```json
{"id":"3.2","name":"The Ash Slope","place":"caverns","hour":"firelight","music":"caverns, brush and tin","learn":[],
"beats":[
{"k":"puzzle","kind":"path","stage":"practice","steps":3,"needs":["gale"],"who":["joshua"],"note":"blow the ash off the good rock","hints":["There is a road under this. It is only shy.","Speedy can blow it clean, for a moment."]},
{"k":"fight","id":"3.2F1","foes":{"clinker":4},"twist":"they roll downhill, use the hill"},
{"k":"puzzle","kind":"steam","stage":"learn","steps":4,"needs":["iceBlock"],"who":["vanessa","michael"],"note":"stop two geysers so the third is stronger","hints":["They share one breath, those three.","Block two. Stand on the third."]},
{"k":"walk","m":70},
{"k":"ride","s":65,"m":260,"note":"the race up the falling slope"},
{"k":"talk","id":"3.2a"},
{"k":"fight","id":"3.2F2","foes":{"clinker":3,"guard":2},"twist":"a shelf with an edge"},
{"k":"walk","m":40}],
"extras":[{"k":"berries","n":3},{"k":"friend","id":"clinkerchild"},{"k":"keepsake","id":"marble"}],
"jobs":{"joshua":"goes up while it comes down","daniel":"finds the clinker child","vanessa":"chokes the geysers","michael":"stands on one"}}
```

---

## 3.3 The Cooling Works

**Idea.** The cleverest place in the first half: one machine, three rooms, one breath of steam.

**Look.** Pipes you could drive a cart through, bronze wheels, gauges like clock faces, a fan forty meters across that has not moved in a week. Everything readable: pipes with pressure tremble and shine.

**Route.** (1) The Keeper explains it in one breath: the Golem is hot because the works have stopped, and the works have stopped because he is too hot to mend them. (2) **Cloud.** Daniel and Vanessa, a flask of steam, a piston that lifts them both. They are delighted with each other. (3) **One supply, three rooms.** Room of Weights: Frost chokes the left pipe and the right piston rises. Room of Wheels: a valve that springs shut unless somebody stays. Room of Leaks: three holes, two Ice Blocks and Michael. Each room gives one third of the pressure, and opening the third steals from the first, so the last step is to go back and think again. (4) Between rooms, the Watcher: a furnace with an eye that blows heat at whatever it sees. Go past inside a cloud. (5) Guards with armor just out of the fire, on a floor that will not let anyone stand still. Chill them, and hit them, and they ring like plates. (6) **The works wake.** Do not cut this short. Wheel by wheel, gauge by gauge, the great fan turns over once, coughs forty years of soot, and there is wind in the mountain.

**Hidden.** A steam-riding shortcut to a brass whistle (keepsake, Vanessa).

**Easy and Hard.** Easy: Room of Weights is already solved and pipes color themselves. Hard: a fourth load, and pressure leaks with time.

```json
{"id":"3.3","name":"The Cooling Works","place":"caverns","hour":"lamplight and bronze","music":"caverns, clockwork","learn":["cloud"],
"beats":[
{"k":"walk","m":60},
{"k":"puzzle","kind":"steam","stage":"practice","steps":2,"needs":["cloud"],"who":["daniel","vanessa"],"note":"a cloud under a piston","hints":["Fire and ice do not get on. That is why it is so useful.","Daniel and Vanessa, together, under the piston."]},
{"k":"puzzle","kind":"steam","stage":"mix","steps":6,"needs":["cloud","frost","iceBlock","stay"],"who":["daniel","vanessa","michael","joshua"],"note":"three rooms share one breath","hints":["Every pipe that shakes is a pipe that is helping. Which should be helping less?","Choke the first room once the third is open."]},
{"k":"puzzle","kind":"hide","stage":"press","steps":2,"needs":["cloud"],"who":["daniel","vanessa"],"note":"past the Watcher in a cloud","hints":["It only burns what it can see.","Make a cloud, and stay inside it."]},
{"k":"talk","id":"3.3a"},
{"k":"fight","id":"3.3F1","foes":{"guard":4,"clinker":2},"twist":"nobody can stand still, chill them and they ring"},
{"k":"set","s":45,"note":"the works wake"}],
"extras":[{"k":"berries","n":3},{"k":"keepsake","id":"whistle"}],
"jobs":{"joshua":"runs between rooms","daniel":"makes steam with his mother","vanessa":"chokes the pipes","michael":"is a plug"}}
```

---

## 3.4 The Runaway Cart

**Idea.** Two and a half minutes of not stopping.

**Look.** Rails over nothing, sparks, caverns opening and shutting: a timber hall, a cave of blue crystal, a bridge with a gap in it, and behind them the tunnel filling with light.

**Route.** (1) The turntable yard. Three rotating rails, one good cart and a boiler. Line up the road out: each lever turns two of the three. (2) The brake comes off in Michael's hand. He shows it to Vanessa. (3) **The ride,** three stretches with a breath between. *Timber:* lean, duck, bump runners off. *Fork:* crystal cave or furnace road, a real choice with its own berries and its own scare. *The gap:* full steam, every hand on the boiler, and Vanessa lays the last twenty meters of rail in ice as they are on it. All four have something to do: steer, spark the points, freeze, shove. Whoever nobody is playing does theirs when asked. (4) The wreck, upside down in the dark. Lamp-eyed clinkers and the first runners that hunt by sound. One lantern under a cart. (5) Climbing out through the boiler pipe.

**Hidden.** Four berries, two on each fork. The brake handle (keepsake, Michael).

**Easy and Hard.** Easy: the cart cannot tip, and ducking is automatic one time in two. Hard: the points are thrown against you.

```json
{"id":"3.4","name":"The Runaway Cart","place":"caverns","hour":"sparks","music":"caverns, at a gallop","learn":[],
"beats":[
{"k":"puzzle","kind":"gears","stage":"mix","steps":4,"needs":["lift","gale"],"who":["michael","joshua"],"note":"three turntables, each lever turns two","hints":["Every lever moves two of them. Which one do you want to leave alone?","Set the far rail first."]},
{"k":"scene","id":"3.4a","s":18,"note":"the brake"},
{"k":"ride","s":155,"m":1500,"note":"timber, fork, gap"},
{"k":"fight","id":"3.4F1","foes":{"clinker":4,"runner":4},"twist":"upside down, one lantern, they hunt by sound"},
{"k":"climb","m":35,"note":"out through the boiler pipe"},
{"k":"talk","id":"3.4b"},
{"k":"walk","m":80}],
"extras":[{"k":"berries","n":4},{"k":"keepsake","id":"brake"}],
"jobs":{"joshua":"leans out to throw the points","daniel":"stokes and sparks","vanessa":"lays the rail as they are on it","michael":"owns the brake, in the sense of holding it"}}
```

---

## 3.5 The Old Forge

**Idea.** A cathedral of bells, a thing made for five, and the first real giant.

**Look.** Hundreds of bells hung in a dark hall, from thimbles to one the size of a house. That one is the festival bell, and it is cracked. A hot line of light along the floor. When something is struck, everything answers.

**Route.** **Apprentices' Row** first. Twelve small benches, each with a half-finished bell and a name chalked above it, and every bell has a job written on it: *supper*, *the baby is asleep*, *I am sorry*. Ring any of them. Daniel finds one with no label. It makes no sound at all. "That one," says the Keeper, "is for when there is nothing to say." (1) **Forge.** Daniel heats, Dad hits. First the wheel gets a bronze rim, which it needed. Then the seal on the inner door, a knot of iron that has to be hot and then persuaded. (2) **The listening door.** It wants four notes. The bells to hand are all wrong, but warm bronze sings lower and cold bronze sings higher. The four notes are the start of the Lantern Song, and nobody says so. Vanessa will notice when she hums. (3) **The nest.** On the master's bench, black iron, beautifully made: a nest with five hollows. Four are smooth. One is scratched, from the inside. Daniel counts them. Twice. No music. (4) **The Bellman.** It rings, and the forge brings things out of the dark. Silence it with ice, or it goes on ringing. (5) **The Giant.** It stands up out of the slag heap wearing an anvil. Three knots: knee, back, crown. It throws guards. Up You Go, climb, Forge on the breastplate, and everything the family has. (6) They mend the festival bell. It takes one good heat and one good hit. The note goes out through the mountain. Somewhere a long way up, something large lifts its head.

**Hidden.** The smith's glove (keepsake, Michael).

**Easy and Hard.** Easy: two notes and two knots. Hard: the Bellman is brought back by the Giant.

```json
{"id":"3.5","name":"The Old Forge","place":"caverns","hour":"forge light","music":"bells","learn":["forge"],
"beats":[
{"k":"walk","m":60},
{"k":"explore","s":80,"note":"Apprentices' Row: a bell for everything"},
{"k":"puzzle","kind":"think","stage":"learn","steps":2,"needs":["forge"],"who":["daniel","michael"],"note":"a rim for the wheel, then the iron seal","hints":["Iron is only stubborn when it is cold.","Daniel heats it. His father hits it. In that order."]},
{"k":"puzzle","kind":"sound","stage":"practice","steps":4,"needs":["spark","frost"],"who":["daniel","vanessa"],"note":"tune four bells by heat and cold","hints":["Listen to a hot bell, and then to a cold one.","You know this tune, Vanessa. You have been humming it since yesterday."]},
{"k":"scene","id":"3.5a","s":45,"note":"the nest with five hollows"},
{"k":"fight","id":"3.5F1","foes":{"bellman":1,"clinker":2,"guard":2},"twist":"every ring brings more"},
{"k":"boss","act":1,"s":110,"needs":["upYouGo","forge"],"foes":{"giant":1},"note":"the Giant, three knots"},
{"k":"set","s":30,"note":"the festival bell rings again"}],
"extras":[{"k":"berries","n":3},{"k":"stone","id":"firstbell"},{"k":"keepsake","id":"glove"}],
"jobs":{"joshua":"goes up the Giant","daniel":"counts to five","vanessa":"knows the tune","michael":"hits it"}}
```

---

## 3.6 The Ember Golem

**Idea.** Somebody with feelings far too big for the room, and nobody to sit with him.

**Look.** A lake of fire under a dome of black glass, and he is standing in it to the waist, twenty meters of cracked rock with the light coming out of the cracks. When he cries out the lake jumps. He keeps looking at his hands.

**The way in, Shade.** Forty meters of floor so hot it is white, and the only shade is what you bring. Vanessa makes a block, Michael shoves it, and four people walk in its shadow while it gets smaller. Three stone fins to rest behind. The last stretch is longer than the ice will last, so somebody has to go back for more.

**Act one, Too Close.** Waves of heat roll across the pillars. Vanessa's ice behind one, and all four behind it. Between waves he reaches out and flattens things, not always at you. Thread is wound round his wrists like manacles: Forge, right there on the back of a hand the size of a barn door.

**Act two, All At Once.** He beats the lake and the pillars sink. Ride the slabs that are left round him in a circle. The Cooling Works comes in useful: three vents in the walls, Cloud into each, and cold wind falls on one shoulder at a time. That side goes dark enough to climb. Three knots, one between the shoulder blades, reached by Gale and nerve.

**Act three, Breathe.** The spell is broken and he is still burning, because he does not know how to stop. Daniel, who does this, walks to the edge and sits down. "In. And out." Hold the stick up as the Golem breathes in, let it go as he breathes out. He copies. The light in his chest slows. Someone else joins, then all of them. Six breaths. The lake goes from white to orange to the red of a kitchen fire.

**Easy and Hard.** Easy: fewer waves and the slabs wait. Hard: he claps.

```json
{"id":"3.6","name":"The Ember Golem","place":"caverns","hour":"white heat to hearth red","music":"the Golem","learn":[],
"beats":[
{"k":"walk","m":40},
{"k":"puzzle","kind":"timing","stage":"press","steps":4,"needs":["iceBlock","dash"],"who":["vanessa","michael","joshua"],"note":"walk in the shade of a melting block","hints":["Where is it cool? Only where the light does not reach.","Push the ice ahead of you and stay behind it, all four."]},
{"k":"scene","id":"3.6a","s":20,"note":"he is looking at his hands"},
{"k":"boss","act":1,"s":100,"needs":["frost","forge"],"note":"heat waves, manacles"},
{"k":"boss","act":2,"s":125,"needs":["cloud","gale"],"note":"round the lake, three vents, three knots"},
{"k":"boss","act":3,"s":60,"needs":[],"note":"breathe with him"},
{"k":"scene","id":"3.6b","s":60,"note":"only warm now; lessons; Renee's news"}],
"extras":[{"k":"berries","n":1}],
"jobs":{"joshua":"glides between the slabs","daniel":"sits down and breathes","vanessa":"keeps four people behind one pillar","michael":"breaks the manacles without breaking the wrist"}}
```

---

## 3.7 The Song in the Dark

**Idea.** The Golem is asleep, the fires are low, and there is one light left in the world. He is four, and it is his.

**Look.** Black. Not dark blue, black. A lantern-sized circle of gold at knee height, three tall people behind it holding on. Sound draws the world: every note throws a thin gold ring outward, and where it touches stone the stone shows for a moment and fades.

**Route.** (1) The glow behind them goes out. Everyone reaches for the smallest hand. "I know what to do," says Daniel. "We hold hands." He leads: this chapter is his from here, and the others follow the light. (2) **Singing in the dark.** Something down here is humming. Tap the lantern and it chimes, and the ring shows the shape of the cave. Three tunnels: two hum back the wrong note. (3) Thread hunts by light. When it stirs, cover the lantern (hold the gift button): black, held breath, footsteps by ear. Then uncover. (4) A crack in the rock. Exactly his size. Everyone else has to let go. He goes in, thirty seconds on his own, and halfway through he starts singing the song to somebody. (5) **Ember.** (6) **Great Flame.** One breath, and the whole cavern is there: high as the sky and painted from end to end with dragons, all of them leaving, over mountains, and at the very edge a small man with a lantern and five little stones. (7) **Camp,** by a chimney of the hearth, with one star at the top of it that is not a star.

**Hidden.** A stone that can only be found by its echo. The paper crown (keepsake, Daniel).

**Easy and Hard.** Easy: rings last longer and the wrong tunnels loop back gently. Hard: the thread listens as well.

```json
{"id":"3.7","name":"The Song in the Dark","place":"caverns","hour":"none, then one star","music":"none, then the song","learn":["greatFlame"],
"beats":[
{"k":"scene","id":"3.7a","s":35,"note":"one light left"},
{"k":"walk","m":60,"note":"Daniel leads the chain"},
{"k":"puzzle","kind":"sound","stage":"mix","steps":4,"needs":["holdHands"],"who":["daniel"],"note":"see by sound, follow the humming","hints":["Close your eyes, everybody. It makes no difference, and it helps.","Tap the lantern, Daniel. Then listen for who answers."]},
{"k":"puzzle","kind":"hide","stage":"mix","steps":3,"needs":["littleSun"],"who":["daniel"],"note":"cover the light when the thread stirs","hints":["It is looking for your light.","Cover it. You know the way. You have just seen it."]},
{"k":"walk","m":25,"note":"the crack in the rock, alone, singing"},
{"k":"scene","id":"3.7b","s":55,"note":"Ember hatches"},
{"k":"puzzle","kind":"light","stage":"mix","steps":2,"needs":["greatFlame"],"who":["daniel"],"note":"light the painted cavern","hints":["She would like to help. Stand back a little.","Hold the hatchling's button, Daniel. All of it."]},
{"k":"rest","id":"3.7c","s":100,"note":"camp, 'what if nobody comes'"},
{"k":"scene","id":"i3","s":75,"note":"at the castle: Practice"}],
"extras":[{"k":"berries","n":3},{"k":"stone","id":"left"},{"k":"keepsake","id":"papercrown"}],
"jobs":{"joshua":"holds his brother's hand, not the other way round","daniel":"goes first","vanessa":"lets go of him","michael":"lets go of him, second"}}
```
