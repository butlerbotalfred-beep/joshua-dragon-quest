# Place 2: Treetop Canopy

**What this place is for.** Height, air and the first hatchling. It is also where Joshua learns what being fast is for. **Plays like** climbing: routes found by eye, wind, bridges, a village to breathe in, and then a chapter where your family is taken away one at a time. **Palette:** gold mist, green glass light, pale bark, lamp amber. **Sound:** rope, leaves like surf, wooden wind chimes, owls.

The Grandfather Tree is one tree, 400 meters high and 60 across. Keep it in one coordinate space, so that the player can look down from 2.7 and see where 2.1 began.

---

## 2.1 The Climbing Roots

**Idea.** A cliff that happens to be a tree. Find your own way up.

**Look.** Roots like hills, folded and mossed, with the trunk going up behind them into cloud. The first shot tilts up for ten seconds and never finds a top.

**Route.** (1) The Bear leaves them. The owl lamps that should mark the way are out. (2) A ledge no one can reach. Michael looks at Joshua. Joshua looks at the ledge. Vanessa says no. The Keeper says yes. **Up You Go:** Michael throws, Joshua lands and drops the rope. (3) **Three ways up** the root-face, all visible from below: the lamp steps (easy), the vine wall (Wind Run, middling), the fin (a sequence of throws, quick and frightening). All arrive together. (4) Inside a hollow root, a wall of shields. **Guards**, shoulder to shoulder, filling the tunnel and walking. You cannot go through them or round them. Up You Go puts Joshua behind the wall. (5) The sap lift: two buckets on one rope over a branch. What goes in one brings up the other. Daniel rides alone while Michael loads the stones, and there is a half minute where he is higher than anybody and discovers he likes it. (6) A gate with two knots thirty meters apart, one on each side of the trunk. Two pairs, one count of three. (7) The way on is a root no wider than a cart, with a long way down on both sides. Four runners and one guard have had the same idea.

**Hidden.** At the top of the fin, the climbing-rope knot (keepsake, Joshua).

**Easy and Hard.** Easy: the shield wall is three across and has gaps. Hard: a second wall closes behind.

```json
{"id":"2.1","name":"The Climbing Roots","place":"canopy","hour":"late morning","music":"canopy, climbing","learn":["upYouGo"],
"beats":[
{"k":"walk","m":60,"note":"the tree has no top"},
{"k":"puzzle","kind":"climb","stage":"learn","steps":2,"needs":["upYouGo"],"who":["michael","joshua"],"note":"thrown to the ledge, drop the rope","hints":["That ledge is a long way up. Joshua is not very heavy.","Michael and Joshua, together. The family button."]},
{"k":"climb","m":70,"note":"three routes up the root-face"},
{"k":"fight","id":"2.1F1","foes":{"guard":3,"runner":2},"twist":"a walking wall of shields, go over it"},
{"k":"puzzle","kind":"weight","stage":"practice","steps":3,"needs":["lift"],"who":["michael","daniel"],"note":"the sap lift, Daniel rides alone","hints":["Heavy goes down. Something else goes up.","Daniel in one bucket. Michael fills the other."]},
{"k":"talk","id":"2.1a"},
{"k":"puzzle","kind":"knots","stage":"learn","steps":2,"needs":["spark","frost"],"who":["daniel","vanessa","joshua","michael"],"note":"two knots, one on each side of the trunk","hints":["Both at once. It is no good if only one of you lets go of being cross.","Send two one way and two the other. Then count."]},
{"k":"fight","id":"2.1F2","foes":{"runner":4,"guard":1},"twist":"a root no wider than a cart, with a drop on both sides"},
{"k":"climb","m":30}],
"extras":[{"k":"berries","n":3},{"k":"keepsake","id":"ropeknot"}],
"jobs":{"joshua":"is thrown","daniel":"goes up alone","vanessa":"says no, then counts to three","michael":"throws his son at a tree"}}
```

---

## 2.2 The Swinging Bridges

**Idea.** A mile of air with some rope over it.

**Look.** Mist lit from above like the inside of a pearl. Bridges fade out before they arrive anywhere. Wind can be seen coming as a line of moving leaves.

**Route.** (1) Gusts. Leaves show each one two seconds early. Move between them, crouch in them. (2) **Archers** on the next trunk: a thin violet line finds you, then the bolt follows it. Forty meters of open bridge and one cartwheel. Michael braces and walks, and everybody walks behind him. (The player may be any of the four. Leaving the shelter is a bad idea, and Joshua will suggest it.) (3) Closing on the archers, who are helpless up close. (4) The long bridge parts. Michael has both ends. "I've got it." A strain ring empties slowly: play the others across while he holds, laying Ice Path planks where there are none, and come back to him twice to help him take a better grip. The last to cross is Michael, on what is left. (5) The basket: a cable, a crank and a view. Somebody has to stay at the crank. *Stay* is learned here, and Speed turns a crank very fast. (6) Three swinging platforms, Guards and Archers together, and a family that has discovered foes can be thrown off things.

**Hidden.** A stone in the bole of the broken bridge's anchor, reached during the crossing or later by basket.

**Easy and Hard.** Easy: gusts nudge. The strain ring lasts twice as long. Hard: archers fire through the gusts and the bolts curve.

```json
{"id":"2.2","name":"The Swinging Bridges","place":"canopy","hour":"noon, mist","music":"canopy, wind","learn":["stay"],
"beats":[
{"k":"puzzle","kind":"timing","stage":"practice","steps":3,"needs":[],"who":["joshua","daniel","vanessa","michael"],"note":"cross between gusts","hints":["Watch the leaves. They know first.","When they come, hold still and be small."]},
{"k":"fight","id":"2.2F1","foes":{"archer":3},"twist":"cross under fire behind the wheel"},
{"k":"puzzle","kind":"split","stage":"learn","steps":4,"needs":["icePath"],"who":["michael","vanessa"],"note":"Michael holds the broken bridge","hints":["He can hold it. He cannot hold it for ever.","Ice for the missing planks. And go back and help your father."]},
{"k":"talk","id":"2.2a"},
{"k":"puzzle","kind":"gears","stage":"learn","steps":3,"needs":["stay"],"who":["joshua"],"note":"the basket needs somebody at the crank","hints":["Somebody has to stay behind so that the others can go.","Ask one of them to stay. Then ride, and bring them after."]},
{"k":"walk","m":90},
{"k":"fight","id":"2.2F2","foes":{"guard":2,"archer":3},"twist":"three swinging platforms, throw them off"},
{"k":"walk","m":60}],
"extras":[{"k":"berries","n":3},{"k":"stone","id":"seed"},{"k":"keepsake","id":"carabiner"}],
"jobs":{"joshua":"turns the crank","daniel":"calls the gusts","vanessa":"lays the planks","michael":"holds the bridge"}}
```

---

## 2.3 Owl Village

**Idea.** Somewhere to be glad you came. No fights.

**Look.** Forty small round houses in the forks of the branches, every one with a lamp, every lamp out. Bark lanes, washing lines, a post office of pipes. When the lamps come back on, one after another up the Great Stair, it should be the prettiest thing so far.

**Route.** (1) Eyes in every doorway. Nobody will light a lamp, because the thread comes to light. (2) **Comet.** Nine lamps wind up the Great Stair and each burns only a few seconds unless all nine are lit. Daniel cannot run that fast and Joshua has no fire. Joshua picks him up. (3) **The Three Elders** have been arguing since the thread came and will not sit on the same branch, and the way on is behind the door they must open together. Watch them: one hates the draft, one hates the light, one will not sit by whoever snores. Three perches, a shutter, a lamp and the truth about who snores. No clue is spoken. (4) **The post office.** Wind chimes sort the mail: ring the right chord and the pipe to the castle opens. The family writes to Renee. Each of them says one line, and the player chooses between two for each. She quotes the letter back in 6.1. (5) The telescope. The whole mountain is out there to look at, including a window with a small light in it, and one enormous shape on the roof beside it, looking at the lamps that have just come on.

**Also here, for as long as you like.** Two lost owlets (friends). An acorn toss run by a very serious owlet. A rope loop with a berry nobody has got yet. The village is the place to come back to from the map.

**Easy and Hard.** Easy: five lamps. Hard: nine, and a draft.

```json
{"id":"2.3","name":"Owl Village","place":"canopy","hour":"afternoon, amber","music":"owls","learn":["comet"],
"beats":[
{"k":"walk","m":80,"note":"eyes in the doorways"},
{"k":"puzzle","kind":"flame","stage":"learn","steps":3,"needs":["comet"],"who":["joshua","daniel"],"note":"nine lamps before the first goes out","hints":["The lamps want somebody quick and somebody warm.","Joshua and Daniel, together. Then run."]},
{"k":"set","s":35,"note":"the village lights up"},
{"k":"puzzle","kind":"think","stage":"practice","steps":4,"needs":["spark"],"who":["daniel"],"note":"seat the three Elders","hints":["Watch what each of them does when you change something.","The one who snores must not sit in the middle."]},
{"k":"puzzle","kind":"sound","stage":"learn","steps":3,"needs":[],"who":["vanessa","joshua"],"note":"ring the chord for the castle pipe","hints":["Every house has its own tune. The castle's is painted on the wall.","Three chimes, low to high."]},
{"k":"scene","id":"2.3a","s":60,"note":"the letter to Renee, four choices"},
{"k":"explore","s":150,"note":"the village with its lamps lit: acorn toss, rope loop, the telescope"},
{"k":"walk","m":40,"note":"up to the telescope"},
{"k":"talk","id":"2.3b"}],
"extras":[{"k":"berries","n":5},{"k":"friend","id":"owlets"},{"k":"keepsake","id":"spectacles"}],
"jobs":{"joshua":"runs with his brother on his back","daniel":"is the fire, and writes the best line of the letter","vanessa":"hears the chord","michael":"holds the shutter for three ungrateful owls"}}
```

---

## 2.4 The Waterfall Stair

**Idea.** Freeze a river to climb it. Then ride a leaf all the way back down.

**Look.** A river falls through the hollow heart of the tree in ribbons, with doors of daylight punched through the bark. Then outside, and speed.

**Route.** (1) Frost makes a fall into a stair for ten seconds. Climb, turn round, freeze the next. Whoever is slow is on a ledge with a berry, so nobody minds. (2) **Snappers**: bound vines at the edges that take an ankle and pull toward the drop. Two people pull back. (3) Three channels feed one basin. Plug two with Ice Blocks and the third fills it, and the basin is a lift. The plugs melt, so the last run is quick. (4) The top of the fall is a dead end, a pond in the open air covered in fallen leaves, one of them enormous. The small ones sink if you stand still on them, and five runners have worked that out as well. The only way on is over the edge. Michael does the sum. Vanessa is already on the leaf. (5) **The leaf.** Two minutes down the outside of the tree on running water: lean, jump the forks, duck branches, choose the high flume or the tunnel. Runners jump aboard and unbalance it. The flume ends in the air above a green cloud.

**Hidden.** Two berries on the ride, one down each fork. A stone behind the second fall.

**Easy and Hard.** Easy: the leaf mostly steers itself and cannot tip. Hard: stairs last six seconds, and the leaf takes damage.

```json
{"id":"2.4","name":"The Waterfall Stair","place":"canopy","hour":"late afternoon","music":"canopy, water","learn":[],
"beats":[
{"k":"walk","m":50},
{"k":"puzzle","kind":"water","stage":"practice","steps":4,"needs":["frost"],"who":["vanessa"],"note":"climb a freezing waterfall","hints":["It will hold for ten seconds. Be on it for nine.","Freeze, climb, turn, freeze again."]},
{"k":"fight","id":"2.4F1","foes":{"snapper":4},"twist":"they pull you toward the drop, pull back together"},
{"k":"puzzle","kind":"water","stage":"mix","steps":4,"needs":["iceBlock","frost"],"who":["vanessa","michael"],"note":"plug two channels to fill the basin","hints":["Three streams, and one of them is enough.","Block the other two. Quickly, they melt."]},
{"k":"climb","m":26},
{"k":"fight","id":"2.4F2","foes":{"runner":5},"twist":"leaves that sink if you stand still"},
{"k":"scene","id":"2.4a","s":20,"note":"Vanessa is already on the leaf"},
{"k":"ride","s":130,"m":900,"note":"down the outside of the tree"},
{"k":"walk","m":40}],
"extras":[{"k":"berries","n":3},{"k":"stone","id":"argument"}],
"jobs":{"joshua":"jumps the forks","daniel":"burns the snapper roots","vanessa":"freezes the falls and boards first","michael":"steers, he believes"}}
```

---

## 2.5 The Tangle

**Idea.** The chapter where running ahead stops being funny.

**Look.** A walled garden gone mad: roses as big as rooms, paths that close, evening light in long bars. Very beautiful. Too quiet.

**Route.** (1) Joshua, out in front, talking. Behind him the footsteps go from four pairs to three, to two, to his own. He turns round. The path is a hedge. **There is no changing hero, no companion and no pair rule.** Whatever he cracks heals. (2) So he runs, hides and thinks. **Weavers** tie things together with thread: lead two of them across each other and they tie themselves. (3) **Daniel**, in a rose the size of a cradle, being brave at it. Two people. Suddenly everything can be broken again, and the relief is the point. Comet burns through the inner hedge. (4) **Vanessa** is on the far side of a wall only Daniel can get under. He opens it from within. She has been talking quietly to a vine and has nearly talked it round. (5) **Michael** is at the bottom, holding the roof of the garden off three sleeping deer, and he has stopped making jokes. Everybody together, and he cannot let go until they have found where the weight goes. (6) Four again. Six weavers and everything they can tie together, and for the first time the player has the whole family, every move and full music. Let them feel enormous.

**After.** Joshua's promise, small and exact. What his father says back.

**Hidden.** A berry at each of the three rescues. The running ribbon (keepsake, Joshua) where he first turned round, if he goes back.

**Easy and Hard.** Easy: the hiding section shows where each weaver looks. Hard: the hedge moves.

```json
{"id":"2.5","name":"The Tangle","place":"canopy","hour":"evening bars of light","music":"canopy, one instrument left at a time","learn":[],
"beats":[
{"k":"walk","m":70,"note":"four pairs of footsteps, then one"},
{"k":"scene","id":"2.5a","s":25,"note":"he turns round"},
{"k":"puzzle","kind":"hide","stage":"practice","steps":4,"needs":["dash"],"who":["joshua"],"note":"alone: make two weavers tie each other up","hints":["You cannot break it alone. Perhaps it can break itself.","Run between them, Joshua. Let them tangle."]},
{"k":"scene","id":"2.5b","s":25,"note":"finding Daniel"},
{"k":"puzzle","kind":"flame","stage":"practice","steps":2,"needs":["comet"],"who":["joshua","daniel"],"note":"Comet through the inner hedge","hints":["Two of you now. That changes everything.","Run the flame along the dry hedge."]},
{"k":"puzzle","kind":"split","stage":"practice","steps":3,"needs":["crawl","dash"],"who":["daniel","joshua"],"note":"Daniel goes under the wall and opens it","hints":["There is a gap for somebody very small.","Daniel inside, Joshua outside. Work the two latches together."]},
{"k":"puzzle","kind":"weight","stage":"mix","steps":4,"needs":["iceBlock","lift","dash"],"who":["vanessa","michael","joshua"],"note":"give the roof something else to rest on","hints":["If he lets go, it falls. So what else could hold it?","Ice under each beam, then Michael can move."]},
{"k":"fight","id":"2.5F1","foes":{"weaver":4,"runner":4,"guard":2},"twist":"everything is tied together, and you are four again"},
{"k":"scene","id":"2.5c","s":35,"note":"the promise"}],
"extras":[{"k":"berries","n":3},{"k":"friend","id":"deer"},{"k":"keepsake","id":"ribbon"}],
"jobs":{"joshua":"comes back, three times","daniel":"goes under the wall","vanessa":"was talking it round","michael":"held up the roof and ran out of jokes"}}
```

---

## 2.6 Old Vine

**Idea.** A guardian who is strangling the thing he loves because he thinks it is falling.

**Look.** The heart of the tree at dawn: a round green chamber open to the sky, and he is the walls. Hundreds of meters of vine as thick as a horse, wound round and round, with a face like an old gardener's in the knots, and purple thread pulled tight in every groove.

**The way in, The Breathing Stair.** A spiral of coils inside the trunk, and they move. When he breathes in they tighten and the steps come together; when he breathes out they slide apart. Up You Go to the slow coil, Wind Run along the quick one, and wait, holding on, while he sighs. Four landings. It is the first time the player feels that he is not a wall but somebody.

**Act one, Hold On.** Four great arms pull the floor inward, taking slabs with whoever is standing on them. Cut the thread on an arm (two people) and it lets go of its slab. As arms loosen he grips harder with the rest.

**Act two, The Tree Cracks.** He turns to the trunk itself, and the sound is awful. Climb him: he is a moving spiral stair. Up You Go to the first coil, Wind Run along the second as it slides, and Comet to run a flame along the dry thread without letting it touch him (it is a line to follow, and he flinches if you wander). At the top, three knots at three heights.

**Act three, Loosen.** The thread is gone and he has not let go. He is shaking. Vanessa puts a hand on him. Each coil comes away only the way it was wound: turn the stick slowly, that way, and never pull. If you hurry he tightens and you wait. Four coils, one each. As the last one drops, the player waits for the tree to fall. It breathes in. A thousand leaves lift. It was holding him.

**After.** The medal, the lessons, "Hold on tight. But not too tight." Light all the way down.

**Easy and Hard.** Easy: two arms. Hard: slabs that go do not come back.

```json
{"id":"2.6","name":"Old Vine","place":"canopy","hour":"dawn","music":"Old Vine","learn":[],
"beats":[
{"k":"climb","m":30,"note":"toward a green light, the tree groaning"},
{"k":"puzzle","kind":"climb","stage":"practice","steps":4,"needs":["upYouGo","windRun"],"who":["michael","joshua"],"note":"the breathing stair","hints":["It moves when he breathes. So do we.","Go when he breathes in. Hold on when he breathes out."]},
{"k":"scene","id":"2.6a","s":20,"note":"the walls move"},
{"k":"boss","act":1,"s":100,"needs":["dash","spark"],"note":"four arms, shrinking floor"},
{"k":"boss","act":2,"s":120,"needs":["upYouGo","windRun","comet"],"note":"climb the coils"},
{"k":"boss","act":3,"s":65,"needs":[],"note":"loosen, the way it was wound"},
{"k":"scene","id":"2.6b","s":55,"note":"it was holding him; lessons"}],
"extras":[{"k":"berries","n":1}],
"jobs":{"joshua":"runs the coils","daniel":"follows the thread with a flame and does not wander","vanessa":"puts a hand on him","michael":"holds a coil and lets it go"}}
```

---

## 2.7 The Last Long Leap

**Idea.** The first egg. Everything Joshua can do, and one thing he cannot do alone.

**Look.** Above the clouds at sunrise. The crown of the tree is an island, and one bare branch reaches out into nothing with a nest at the end of it, glowing green. Purple thread is racing out along the underside of the same branch.

**Route.** (1) Out through the leaves into enormous light. He sees it, and it sees him: it brightens. (2) **The run.** One hundred and fifty meters of branch, as Joshua. The race with the thread is close and beautiful and cannot be lost. Dash, Wind Run, jump. From the branches on either side the family keeps up as best it can: Ice Path here, a thrown log there, Daniel's sparks showing which twig will hold. Each help is a prompt he can take or not. (3) The last gap is too wide. He stops, for once, and looks back. Everyone does the last thing they have. A ribbon of ice, a throw, a gust of steam. Time slows almost to nothing. (4) **Hatching.** Nothing on screen but a boy and an egg. (5) **Gale and glide.** Speedy cannot carry him, but he can hold on to his collar. A step off the branch, and the whole of the Canopy goes by in ninety seconds of falling with style, with the family beside him in the owls' cable-basket, all the way down inside the hollow trunk to where the air is warm and smells of iron.

**Hidden.** Three berries hang in the air on the glide, one of them a long way off the sensible line. A stone in the empty nest, if you look back.

**Easy and Hard.** Easy: the run is generous and has no falling. Hard: the thread takes the twigs you do not use.

```json
{"id":"2.7","name":"The Last Long Leap","place":"canopy","hour":"sunrise above cloud","music":"egg, then hatchling, then flight","learn":["gale"],
"beats":[
{"k":"climb","m":24},
{"k":"talk","id":"2.7a"},
{"k":"ride","s":75,"m":320,"note":"the run along the branch, Joshua, the family helping"},
{"k":"set","s":30,"note":"the last long leap"},
{"k":"scene","id":"2.7b","s":60,"note":"Speedy hatches"},
{"k":"puzzle","kind":"timing","stage":"learn","steps":3,"needs":["gale"],"who":["joshua"],"note":"first gusts and glides around the nest","hints":["He would like you to jump. He is quite sure about it.","Hold the jump button in the air. He has you."]},
{"k":"ride","s":95,"m":700,"note":"the glide down to the Warm Door"},
{"k":"scene","id":"i2","s":70,"note":"at the castle: The Green One"}],
"extras":[{"k":"berries","n":3},{"k":"stone","id":"holdson"}],
"jobs":{"joshua":"jumps","daniel":"shows which twig will hold","vanessa":"makes the last three meters","michael":"catches his breath, and catches everyone else"}}
```
