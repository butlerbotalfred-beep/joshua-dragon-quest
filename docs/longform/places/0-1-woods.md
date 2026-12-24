# Prologue and Place 1: the Great Woods

**What this place is for.** The player falls in love with a family, loses a kingdom in a minute, and learns one rule: nobody breaks the Binding alone. **Plays like** being small in something very large, first in wonder, then hunted, then chased. **Palette:** wet bark brown, moss, gold shafts, and one wrong color, purple. **Sound:** wind a long way up, creaking wood, no birds at all until the Bear is free.

Distances are along the route in meters. `data` blocks are read by `tools/check-plan.mjs` and become the build's own chapter data.

---

## 0. The Last Basket

**Idea.** Ten minutes that set up everything the game will pay off, and none of it feels like a lesson.

**The opening film, 65 s.** Black. Rain. A lantern comes up a mountain path at a run: the Keeper, thirty years younger, four lights bundled in his cloak. He tips them gently into a hollow tree. "One. Two. Three. Four." He looks at the last fold of the cloak, empty. He looks up the mountain. He runs. Rock comes down across the path behind him. His lantern rolls away and goes out. Title.

**Festival morning.** Kingsberry Hill: a meadow of flowers and berry bushes above the whole valley, the castle across from us strung with lanterns, tiny people on ladders, a fiddle carried on the wind. Clean, warm, and full of small movement. This is the only time in the game the world is simply happy, so spend money on it.

1. **Berry race.** Joshua is first in line, naturally. Move, look, jump the brook. Four baskets, four people, one each: Joshua across the stepping stones, Daniel under the thorn hedge where only he fits, Vanessa reaching the top of the wall while humming, Michael heaving the berry cart out of the mud ("I've got it"). This teaches moving, jumping, changing hero, crawlways and the RB button without a single instruction panel.
2. **Lunch.** Dad's sandwich, admired and wrapped up for later. Daniel hangs a pair of lanterns on the cart and explains, badly, why there are two. The gates get shut at dusk. Something under his bed hums.
3. **The shadow.** Birds stop. The fiddle stops. The light goes the wrong color. Then she comes over the hill from behind the camera, at treetop height, and it takes her four full seconds to pass. Grass flattens. The cart horse, Biscuit, bolts. She lands on the castle and the castle looks small. One roar. Four streaks of light leap from the tallest window and arc away over the mountain.
4. **The Binding.** A ring of purple light races out from the castle across the valley and everything it passes stops. The player is Joshua, forty meters from his family, with twelve seconds to run. (It is staged so that nobody can be late. If the player stands still, Michael comes and gets him.) Daniel shouts the first important line in the game. They hold hands. It goes over them like a wave over a rock.
5. **Silence.** Biscuit in mid-gallop, asleep inside purple crystal. The whole kingdom, held. A door that was a tree root opens, and the Keeper steps out.
6. **Four gifts.** Each is a playable thirty seconds: Daniel wakes the lantern, Vanessa freezes the brook in mid-splash, Joshua is on the other side of the meadow before his hat lands, Michael picks up the broken cart one-handed and keeps the wheel. The Keeper's fire rule is said and repeated.
7. **The first Hollow.** Thread gathers itself into something low and quick on four legs: a wolf, as drawn by somebody who has only ever seen one from the sky. (They come to be called runners.) Joshua cracks it. It heals. He cracks it again. Then Daniel hits it, and it goes to pieces like dropped glass. "Ah," says the Keeper. "You see."

**Easy and Hard.** Same scene. On Hard the Hollow has two friends.

```json
{"id":"0","name":"The Last Basket","place":"woods","hour":"clean spring morning, then a bruise-colored noon","music":"meadow, then none, then the Binding","learn":["dash","spark","frost","slam","rescue","pair-rule"],
"beats":[
{"k":"scene","id":"0a","s":65,"note":"opening film and title"},
{"k":"walk","m":190,"note":"berry race, four baskets, one per hero"},
{"k":"gate","needs":["crawl"],"who":["daniel"],"note":"under the thorn hedge"},
{"k":"scene","id":"0b","s":45,"note":"lunch"},
{"k":"set","s":50,"note":"the dragon passes over"},
{"k":"set","s":40,"note":"run to the family, hold hands"},
{"k":"scene","id":"0c","s":85,"note":"the Keeper, the gifts begin"},
{"k":"puzzle","kind":"think","stage":"learn","steps":4,"needs":["dash","spark","frost","slam"],"who":["joshua","daniel","vanessa","michael"],"note":"try each gift","hints":["Go on. It will not break. Neither will you.","One gift each. Change hands and try the next."]},
{"k":"fight","id":"0F1","foes":{"runner":1},"twist":"nobody breaks it alone"},
{"k":"scene","id":"0d","s":25,"note":"set off"}],
"extras":[],
"jobs":{"joshua":"runs back to the family","daniel":"says the words that save them","vanessa":"makes the boys repeat the fire rule","michael":"takes the wheel"}}
```

---

## 1.1 The Quiet Road

**Idea.** The first walk into a world on pause. Awe before danger.

**Look.** The festival road between hedges and bunting, lined with people asleep in crystal exactly as they were: a baker with a tray at shoulder height, a fiddler in mid-stroke, a girl on her father's shoulders pointing at the sky. Warm light inside each crystal, as if a lamp had been left on. After the bend the hedges stop and the redwoods begin. The two target pictures, `art/target-woods.jpg` and `art/target-family.jpg`, are of this path (without the Bear, who comes later).

**Route.** (1) Walk among the sleepers. Daniel asks whether it hurts. Touch a crystal and it hums a dream: somebody laughing. (2) A bramble arch across the road. Daniel's to burn. (3) The ford. The bridge has gone and the brook is loud: Frost turns the falls into a stair and the pool into a floor. (4) The market green. Thread gathers under the stalls: three runners, slowly, one at a time, so the pair rule is learned with room to breathe. (5) A milestone boulder in a gully. Michael's slam. **Thimble Row**: six cottages with the doors open and lunch still on the tables. Go in if you like. One long string of paper lanterns runs from roof to roof across the lane, and the Binding has grown along it like ivy and shut the road. Follow the string to its four ends: one in brambles (Daniel), one dripping under a gutter that will snap if it is frozen (Vanessa), one under a fallen chimney (Michael), one on a ridge that only a run along the wall top will reach (Joshua). When the last end goes slack the whole thing comes down in a heap, and lights. (6) A rotten culvert that falls away under each step. Joshua dashes it and kicks down the log that lets everyone else over. (7) **The bend.** The hedges end, the trees go up out of sight, and far down the path something enormous moves between two trunks and is gone. Nobody speaks for twelve seconds. Slow walk, no foes, let them look. (8) A tipped festival wagon among the first roots. Five runners, and they only go for whoever is standing alone. (9) Button the owl, cross and ruffled, with the first letter from Renee.

**Hidden.** Behind the ford's fall, a dry hollow with a memory stone. A berry on the baker's tray, which Daniel is not allowed to take, and one he is.

**Easy and Hard.** Easy: runners come singly and circle wide. Hard: the wagon fight adds two that drag a companion away from the group.

```json
{"id":"1.1","name":"The Quiet Road","place":"woods","hour":"late morning","music":"woods, thin","learn":[],
"beats":[
{"k":"walk","m":110,"note":"among the sleepers"},
{"k":"talk","id":"1.1a"},
{"k":"gate","needs":["spark"],"who":["daniel"],"note":"bramble arch"},
{"k":"puzzle","kind":"water","stage":"learn","steps":2,"needs":["frost"],"who":["vanessa"],"note":"the ford: freeze the fall for a stair, the pool for a floor","hints":["Water remembers being ice.","Vanessa. The fall first, then the pool."]},
{"k":"fight","id":"1.1F1","foes":{"runner":3},"twist":"one at a time, room to learn"},
{"k":"gate","needs":["slam"],"who":["michael"],"note":"milestone boulder"},
{"k":"explore","s":60,"note":"Thimble Row: doors open, lunch on the tables"},
{"k":"puzzle","kind":"think","stage":"practice","steps":4,"needs":["spark","frost","slam","dash"],"who":["joshua","daniel","vanessa","michael"],"note":"the festival string: four ends, four gifts","hints":["It is all one string. Where does it end?","Four ends, and one of you for each."]},
{"k":"gate","needs":["dash"],"who":["joshua"],"note":"falling culvert"},
{"k":"set","s":45,"note":"the bend, first sight of the Great Woods"},
{"k":"walk","m":120,"note":"the redwood path"},
{"k":"fight","id":"1.1F2","foes":{"runner":5},"twist":"they only want whoever is alone"},
{"k":"walk","m":60},
{"k":"scene","id":"1.1b","s":40,"note":"Button and Renee's first letter"}],
"extras":[{"k":"berries","n":3},{"k":"stone","id":"lantern"}],
"jobs":{"joshua":"the culvert","daniel":"the brambles","vanessa":"the ford","michael":"the boulder"}}
```

---

## 1.2 The Old Oak

**Idea.** One tree, hollow, as big as a church, and somebody has decorated it.

**Look.** Inside: a single shaft of noon coming down eighty feet through white silk, every strand lit. Sheets of web hang like laundry in a cathedral. Beautiful before it is horrible.

**Route.** (1) Root arches and silk. Joshua runs ahead. *Thup.* He is upside down. This is where the family learns to take somebody's hand. (2) Inside, the Keeper's old spiral stair is broken in three places. He shows Michael **Lift**: a root-stone becomes a step. (3) **The three logs.** Three logs hang overhead in webs, and each will become part of the stair if it falls in the right place. Burn the wrong web first and a log lands across the one below. Read the room from the top down: high, middle, low. If it goes wrong, climb the pile and the spiders cheerfully rehang it. (4) Ticklers drop on lines while the floor itself is sticky: burn yourself a dance floor first. (5) The climb, round and round, the light getting stronger, Lift and jumps, runners coming down the stair at them with ticklers riding on top, a crawlway for Daniel to roll a barrel down to the rest. (6) **The Old Lady.** The mother of all ticklers fills the crown of the tree. She has Vanessa before anyone can shout. She is bound, and she is not amused. Three knots: burn the line she hangs on, let Michael catch what falls, have two people take the last knot together. Freed, she sets Vanessa down, straightens her crown with one careful leg, and puts out a web to stand on. (7) The top. The whole forest to the horizon, one patch of purple in it, and a wolf.

**Hidden.** An owlet on the wrong branch (friend). The cricket in a matchbox, inside a knot-hole only Daniel can enter.

**Easy and Hard.** Easy: two logs, and burned webs glow in the right order after a while. Hard: four, and a tickler re-webs the middle one unless it is dealt with.

```json
{"id":"1.2","name":"The Old Oak","place":"woods","hour":"noon","music":"woods, plucked","learn":["lift"],
"beats":[
{"k":"walk","m":60},
{"k":"scene","id":"1.2a","s":30,"note":"Joshua in the web, first rescue"},
{"k":"puzzle","kind":"weight","stage":"learn","steps":2,"needs":["lift"],"who":["michael"],"note":"root-stones for steps","hints":["That stone has been waiting for somebody your size.","Michael can carry it to the broken stair."]},
{"k":"puzzle","kind":"think","stage":"practice","steps":3,"needs":["spark","lift"],"who":["daniel","michael"],"note":"three hanging logs, top first","hints":["Look up. What would each one land on?","Daniel's fire, and begin with the highest."]},
{"k":"fight","id":"1.2F1","foes":{"tickler":4},"twist":"clear yourself a floor first"},
{"k":"climb","m":45,"note":"the spiral"},
{"k":"fight","id":"1.2F2","foes":{"runner":3,"tickler":2},"twist":"halfway up a stair, send them down the middle"},
{"k":"gate","needs":["crawl"],"who":["daniel"],"note":"barrel from the knot-hole"},
{"k":"climb","m":30},
{"k":"boss","act":1,"s":80,"note":"the Old Lady, three knots","needs":["spark","lift"]},
{"k":"scene","id":"1.2b","s":35,"note":"freed; the view; a wolf"}],
"extras":[{"k":"berries","n":3},{"k":"friend","id":"owlet"},{"k":"friend","id":"oldlady"},{"k":"keepsake","id":"cricket"}],
"jobs":{"joshua":"gets caught so that everybody learns to rescue","daniel":"burns the webs and fits the knot-hole","vanessa":"keeps her temper upside down","michael":"learns to carry"}}
```

---

## 1.3 Wolf Creek

**Idea.** Being hunted by somebody cleverer than you.

**Look.** Afternoon fog sliding down a creek between black alders. Shapes. Eyes on the far bank that keep pace. The redwoods are only pillars going up into white.

**Route.** (1) The path ends at a wide slow bend. The Keeper teaches Vanessa the **Ice Path**: draw it with the stick, and it holds long enough to be polite. (2) The creek splits three ways. Eyes on the left bank always; the family will be steered if it lets itself be. (3) **The bait.** One thin wolf limps ahead and looks back. Two come from behind. The fight teaches facing the wrong way on purpose. (4) Prints in the mud, too small, and thread caught on the reeds. Follow them (`path`): across a log, back through water where prints stop, out again by the bank where they start. They end at an islet where a pup is tied. Two knots on opposite sides of deep water: Vanessa draws a path to one, Daniel's spark takes the other. The pup is delighted and will not be left. (5) **The Gray Mother.** On the rocks above the falls with six around her. When she howls, every wolf you have freed is bound again. Freeze the howl in her throat (chill her as she lifts her head), or bring the pup close enough for her to hear it. Free, the pack stands in the shallows and nobody breathes. She looks at the pup, looks at Vanessa, mother to mother, and goes. (6) Behind the falls: freeze the curtain, slip through.

**Hidden.** A side channel to an otter-slide with two berries. The wolf-hair cord, left on a rock near the exit if the pup was carried rather than led.

**Easy and Hard.** Easy: the howl re-binds one wolf, and the pup trots to her by itself after 40 s. Hard: the pack uses the fog, and the first howl comes from the wrong direction.

```json
{"id":"1.3","name":"Wolf Creek","place":"woods","hour":"afternoon, fog","music":"wolves, low drum","learn":["icePath"],
"beats":[
{"k":"walk","m":70},
{"k":"puzzle","kind":"water","stage":"practice","steps":2,"needs":["icePath"],"who":["vanessa"],"note":"draw a path over the bend","hints":["Not a bridge. A line, drawn by somebody certain.","Vanessa. Hold the gift, and draw where you wish to walk."]},
{"k":"walk","m":90,"note":"three channels, eyes on the bank"},
{"k":"fight","id":"1.3F1","foes":{"wolf":3},"twist":"the one in front is bait"},
{"k":"puzzle","kind":"path","stage":"learn","steps":4,"needs":["icePath","spark"],"who":["vanessa","daniel"],"note":"small prints to the tied pup, two knots across water","hints":["Those prints are very small, and they are going the wrong way.","One knot by ice, one by fire, together."]},
{"k":"talk","id":"1.3a"},
{"k":"walk","m":80},
{"k":"fight","id":"1.3F2","foes":{"wolf":6},"twist":"her howl binds them again"},
{"k":"scene","id":"1.3b","s":30,"note":"mother to mother"},
{"k":"gate","needs":["frost"],"who":["vanessa"],"note":"behind the falls"},
{"k":"walk","m":50}],
"extras":[{"k":"berries","n":3},{"k":"friend","id":"pup"},{"k":"stone","id":"honey"},{"k":"keepsake","id":"wolfcord"}],
"jobs":{"joshua":"reaches whoever the pack cuts off","daniel":"sees the small prints","vanessa":"draws the way, and meets another mother","michael":"stands behind everyone, for once"}}
```

---

## 1.4 Mill Pond

**Idea.** A breath out, and the first real puzzle. One flooded mill is one large machine.

**Look.** Low gold sun straight down a still pond. A great wooden wheel, stopped. The miller asleep in his doorway in crystal with flour on his hands. Reflections do half the work here.

**Route.** (1) The road goes over the dam, and the way up to the dam is the mill's own sack-lift, which needs the wheel. (2) **Ice Block.** Vanessa makes a cube, Michael shoves it. First as a step. Then into the pond, where it floats, and everyone has the same idea at once. (3) **Three water levels.** Two sluices, high pond, low pond. An ice block floated over the sill at high water and left there when the water drops will sit on the wheel's locking plate, just as heavy as a miller. Five steps, all visible from one bench. (4) The wheel turns. So does the ground floor: gears as tall as Michael, moving. (5) **The flour loft.** Dust hangs in the light. The Keeper, sharply: no flame in here, of any kind. Daniel puts the lantern down outside by himself. The room must be crossed and the hoist chain freed without the one gift you have been leaning on, so it is Daniel's size and not his fire that solves it: through the chute, hand over hand, in the half dark. (6) Six runners on the dam, single file, and a family that has just learned to bowl. (7) Up on the sack-lift as the sun goes.

**Hidden.** Biscuit, crystal and harness and all, in the millrace (friend: two knots, one under water at high level and one above at low). The miller's apron (keepsake) hangs where the lift passes, and you must jump off to get it.

**Easy and Hard.** Easy: one sluice is already set. Hard: blocks melt in the sun, so the order matters.

```json
{"id":"1.4","name":"Mill Pond","place":"woods","hour":"late gold afternoon","music":"woods, warm","learn":["iceBlock"],
"beats":[
{"k":"walk","m":60},
{"k":"puzzle","kind":"water","stage":"practice","steps":2,"needs":["iceBlock"],"who":["vanessa","michael"],"note":"a block for a step, then a block for a boat","hints":["She makes it. He moves it. Neither could do both.","Stand together and use the family button."]},
{"k":"puzzle","kind":"water","stage":"mix","steps":5,"needs":["iceBlock","frost"],"who":["vanessa","michael"],"note":"three levels: float a block over the sill, then drop the water","hints":["Ice floats. What happens to it when the pond goes down?","Raise the water, float the block to the plate, then lower it."]},
{"k":"talk","id":"1.4a"},
{"k":"climb","m":24,"note":"among the turning gears"},
{"k":"puzzle","kind":"think","stage":"practice","steps":3,"needs":["crawl","lift"],"who":["daniel","michael"],"note":"the flour loft, no flame allowed","hints":["What does Daniel still have, when the lantern is outside?","The chute is exactly his size."]},
{"k":"fight","id":"1.4F1","foes":{"runner":6},"twist":"single file on the dam, bowl them"},
{"k":"walk","m":70},
{"k":"scene","id":"1.4b","s":20,"note":"up in the lift, sun going"}],
"extras":[{"k":"berries","n":4},{"k":"friend","id":"biscuit"},{"k":"keepsake","id":"apron"}],
"jobs":{"joshua":"runs between the sluices","daniel":"leaves his lantern outside, and goes in anyway","vanessa":"makes the blocks","michael":"moves them"}}
```

---

## 1.5 Moonlit Hollow

**Idea.** The dark, and what you do about it.

**Look.** Night comes up out of the ground like water. A canyon of roots, blue on black, mushrooms that glow a moment after light has touched them. One lantern. When it goes out the screen is really dark, for five long seconds.

**Route.** (1) Walk by lantern: the light shows where the ground is not. (2) Something soft goes past. Moths made of thread put the lantern out. Joshua, small voice, starts the question. Daniel finishes it. **Hold hands:** hold RB and the four become a chain that cannot be broken, led by whoever holds the button. This works anywhere, for the rest of the game. (3) The Keeper will not light it for him. Daniel opens the lantern himself, and holds, and holds: **Little Sun**. (4) **The old bridge is where its shadow falls.** Three broken arches carved in pale stone. Set a light behind them and their long shadows join up, and in moonlight a shadow of moonstone will bear weight. Move the light to swing the shadow like a clock hand, from ledge to ledge. (5) Moths and runners together. The Little Sun is ground you own, and it is shrinking. (6) The snoring. The way out is past something the size of a barn, asleep, badly. Slow stick, no gifts, one twig. Daniel, whispering, sees that he is keeping one paw off the ground. (7) **Camp.** Stew. The tiny candle in the castle's highest window. The Lantern Song, all of it, for the first time. Two questions that do not get answered.

**Hidden.** A stone in a pocket of roots, found only by the mushrooms' after-glow. The silver thimble (keepsake, Vanessa) in the sleeping giant's reach.

**Easy and Hard.** Easy: the dark shows an outline, two arches. Hard: the shadow bridge drifts with the moon.

```json
{"id":"1.5","name":"Moonlit Hollow","place":"woods","hour":"night, moon","music":"night, almost nothing","learn":["holdHands","littleSun"],
"beats":[
{"k":"walk","m":70},
{"k":"scene","id":"1.5a","s":35,"note":"the light goes out, hold hands"},
{"k":"walk","m":50,"note":"as a chain, led by sound"},
{"k":"puzzle","kind":"light","stage":"learn","steps":1,"needs":["littleSun"],"who":["daniel"],"note":"open the lantern, hold it open","hints":["It is waiting for you, Daniel. It always was.","Hold the gift, and do not let go when it frightens you."]},
{"k":"puzzle","kind":"light","stage":"practice","steps":4,"needs":["littleSun"],"who":["daniel"],"note":"swing a shadow bridge from ledge to ledge","hints":["The bridge is broken. Its shadow is not.","Move the light, and watch where the dark lands."]},
{"k":"fight","id":"1.5F1","foes":{"moths":3,"runner":3},"twist":"your light is your ground, and it shrinks"},
{"k":"puzzle","kind":"hide","stage":"learn","steps":3,"needs":[],"who":["joshua","daniel","vanessa","michael"],"note":"past the sleeping Bear","hints":["Quietly.","Push the stick as gently as you would touch his nose."]},
{"k":"rest","id":"1.5b","s":110,"note":"camp, the song, two questions"}],
"extras":[{"k":"berries","n":3},{"k":"stone","id":"door"},{"k":"keepsake","id":"thimble"}],
"jobs":{"joshua":"admits he is scared first","daniel":"opens the lantern","vanessa":"sings","michael":"nearly tells them something"}}
```

---

## 1.6 The Charge

**Idea.** Joshua makes a mistake, and it is eight meters tall and faster than it looks.

**Look.** First light through dust and flying bark. Everything in motion. The camera is out in front, looking back past the running family at what is coming.

**Route.** (1) Dawn. Joshua cannot leave a sleeping bear alone. "I only want to see." He sees. (2) **Chase one,** toward the camera: the Bear goes through trees that have stood for a thousand years. Jump, slide, dash. Companions are ahead and shouting. (3) The gorge. **Wind Run** is taught at a dead sprint by a Keeper who, for once, talks quickly: along the cliff, three bounds, over. The Bear goes round. (4) **Using him.** The valley to his den was walled off long ago by three old gates that no gift can open. He can. Stand in front, wait, wait, go. *Gate one:* only nerve. *Gate two:* he turns too fast on dry ground, so Vanessa ices his corner. *Gate three:* Michael must hold the portcullis up with the Bear coming at him, and let go. Not before. (5) Between gates two and three runners run alongside, and the Bear does not care who he hits. Let him. (6) The third gate goes down like a wave. Dust. Silence. Breathing. He is not chasing any more. He is limping. (7) **His den.** They follow the limp in at the front door, because nobody is home. It is not what anyone expected. It has been swept. There are nineteen honey pots in a row, each with a ribbon, and on the rock wall nineteen small front doors drawn in charcoal with a tick beside each. Vanessa finds the castle's cat door, third from the end.

**Hidden.** Two berries, both on the chase, both a dare.

**Easy and Hard.** Easy: he slows if you do, and cannot catch you; a stumble costs time only. Hard: he feints.

```json
{"id":"1.6","name":"The Charge","place":"woods","hour":"dawn","music":"the Bear, full drums","learn":["windRun"],
"beats":[
{"k":"scene","id":"1.6a","s":30,"note":"Joshua only wants to see"},
{"k":"ride","s":80,"m":380,"note":"chase one, toward the camera"},
{"k":"puzzle","kind":"timing","stage":"learn","steps":2,"needs":["windRun"],"who":["joshua"],"note":"the gorge wall","hints":["Run at the wall. Not into it. Along it.","Joshua, hold the gift, and do not think."]},
{"k":"puzzle","kind":"timing","stage":"practice","steps":2,"needs":["dash","frost"],"who":["joshua","vanessa"],"note":"gates one and two","hints":["He will go through anything. Stand in front of the right thing.","Ice the corner for him, Vanessa."]},
{"k":"fight","id":"1.6F1","foes":{"runner":6},"twist":"the Bear hits everybody"},
{"k":"puzzle","kind":"timing","stage":"press","steps":2,"needs":["lift","windRun"],"who":["michael","joshua"],"note":"gate three, hold it, let go","hints":["Not yet, Michael.","Hold it up until you can count his teeth."]},
{"k":"ride","s":55,"m":260,"note":"chase two"},
{"k":"walk","m":60,"note":"slow, following a limp"},
{"k":"explore","s":70,"note":"the den: nineteen honey pots, nineteen front doors"},
{"k":"scene","id":"1.6b","s":25,"note":"Joshua says sorry"}],
"extras":[{"k":"berries","n":2}],
"jobs":{"joshua":"starts it and has to finish it","daniel":"throws sparks to turn the Bear's head","vanessa":"ices the corner","michael":"holds the gate"}}
```

---

## 1.7 The Great Bear

**Idea.** The first guardian, and the whole game in small: survive it, break the spell together, then do something that is not fighting.

**Look.** A bowl of standing stones and roots, morning mist to the knees. At rest he is a hill. Purple crystal has grown through the fur of his shoulders. When he stands up he blocks the sun, and the shot must be from Daniel's height.

**Act one, Moving Mountain.** Charges, swipes and a slam that rolls the ground. Bait him into the four standing stones. Each impact cracks one plate of crystal. He learns: the fourth stone needs a Wind Run round behind.

**Act two, On His Back.** He goes down on one knee. An Ice Block under the raised paw pins him, Michael throws his weight on it, and Joshua runs up the arm. Three knots along the spine, each needing two people, while he heaves: hold on, move when he breathes out. Whoever is on the ground keeps four runners away.

**Act three, The Thorn.** He is up again and the player's hands are ready for a third round. Daniel walks out in front of everybody. "He's got an ouch." It is as long as a sword and black. Put everything down. Each of the four takes hold of a paw, a button each (alone, one after another; together, one player each). He breathes. Pull only as he breathes out. Pull too fast and he flinches and you wait; there is no failing. It comes out. It turns to smoke.

**After.** The medal shines. Birds, for the first time in the game, one, then a hundred. The Keeper walks out of the roots and leans his forehead on the Bear's. He gives the family **All Together** and the first lessons. Renee's news. Then the Bear lowers a shoulder, and they ride through the canopy light to the foot of a tree that has no top.

**Easy and Hard.** Easy: acts of 60 s, two attacks, one knot at a time. Hard: he throws the stones back.

```json
{"id":"1.7","name":"The Great Bear","place":"woods","hour":"early morning, mist","music":"the Bear, then birds","learn":["allTogether"],
"beats":[
{"k":"walk","m":45},
{"k":"scene","id":"1.7a","s":20,"note":"he stands up"},
{"k":"boss","act":1,"s":95,"needs":["dash","windRun"],"note":"four stones"},
{"k":"boss","act":2,"s":105,"needs":["iceBlock","spark","slam"],"note":"on his back, three knots","foes":{"runner":4}},
{"k":"boss","act":3,"s":60,"needs":[],"note":"the thorn, four people, with his breath"},
{"k":"scene","id":"1.7b","s":70,"note":"freed; birds; the Keeper; All Together; Renee's news"},
{"k":"ride","s":60,"m":300,"note":"on the Bear's back to the Grandfather Tree"},
{"k":"scene","id":"i1","s":75,"note":"at the castle: Tea"}],
"extras":[{"k":"berries","n":1}],
"jobs":{"joshua":"runs up the arm","daniel":"sees the thorn","vanessa":"pins the paw","michael":"pulls, slowly"}}
```
