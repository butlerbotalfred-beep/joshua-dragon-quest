# Place 6: Beneath the Castle, and Place 7: the Festival

**What this place is for.** Everything pays off. Their own house has gone wrong, there is a home underneath it that somebody made by guessing, and at the bottom there is a fight that cannot be won. **Plays like** a held breath, then a run, then the biggest fight in the game, then the bravest thing in it, which is standing still. **Palette:** moon blue in the house, black water and violet below, and a single gold that grows. **Sound:** a tune nobody can place, getting closer.

---

## 6.1 Home Again

**Idea.** Your own house, at night, and somebody is pretending to live in it.

**Look.** Moonlight down familiar stairs. Everything they own is where they left it. Hollows in aprons and good coats carry empty trays along the corridors, tuck in empty beds, laugh with no sound at an empty table. She has had them keep house.

**Route.** (1) **Renee,** on the step outside the shut gate with a suitcase and a kettle. She was sent away an hour ago, at the top of somebody's voice, and it was kindly meant. The great door below the throne room is shut from the inside and grown over with crystal as thick as a house, and Renee knows of no other way down. Daniel does. Boys first, then news. The candle: "She is afraid of the dark, dear. I gave it to her." She has read the letter. She quotes it. (2) The gate is barred from inside. Daniel, through the cat door. Michael lifts the bar from within, and stops with his hand on it, and does not say why. (3) **Do what they do.** The household only notices people who do not belong. No gifts, no running. Pick up a tray and walk. Bow when they bow. Sit when they sit. It is funny for a while. **Your own house, kept by strangers.** In the kitchen a cook stirs an empty pot and holds out a spoon for you to taste. In the hall somebody is dusting the portraits, and at the end of the row there is a new frame with nothing in it but smoked glass, so that whoever stands there is in the picture. In the schoolroom, on the blackboard, in Renee's hand: *Tuesday, spelling.* Under it, in enormous wobbling claw letters: *familly*, crossed out, *famely*, crossed out, *family*, underlined twice. (4) The gallery. A window seat, and the view of the gate from it. (5) **The boys' bedroom.** A tall Hollow is smoothing an empty bed, and humming, and it has the tune slightly wrong. It turns round. Vanessa does not raise a hand. She hums it the way it goes. The Hollow listens to the end, and steps aside. (6) Under the bed there is a trapdoor. "Dad," says Daniel. "You said you checked." And Michael, still on his knees: this was his room when he was six, and he told his own father the same thing. (7) **The last camp** is on the bedroom rug. A few minutes, as long as you like. Everybody has one thing to say and you choose who to sit by. Keepsakes, lessons, save.

**Hidden.** Two berries: the biscuit tin, and Michael's old window seat.

**Easy and Hard.** Easy: Hollows forgive one mistake each. Hard: the bowing gets complicated.

```json
{"id":"6.1","name":"Home Again","place":"beneath","hour":"night, moon","music":"the family theme on a music box, one note wrong","learn":[],
"beats":[
{"k":"scene","id":"6.1a","s":70,"note":"Renee on the step"},
{"k":"gate","needs":["crawl"],"who":["daniel"],"note":"through the cat door, the bar"},
{"k":"puzzle","kind":"hide","stage":"mix","steps":5,"needs":[],"who":["joshua","daniel","vanessa","michael"],"note":"belong: do what the household does","hints":["They are not looking for you. They are looking for anybody who does not belong.","Take a tray. Walk slowly. Bow when he bows."]},
{"k":"explore","s":110,"note":"your own house: the kitchen, the portraits, the schoolroom"},
{"k":"walk","m":90,"note":"the gallery, the window seat"},
{"k":"scene","id":"6.1b","s":45,"note":"the wrong tune, and the right one"},
{"k":"scene","id":"6.1c","s":20,"note":"'You said you checked'"},
{"k":"rest","id":"6.1d","s":130,"note":"the last camp"}],
"extras":[{"k":"berries","n":2}],
"jobs":{"joshua":"cannot walk slowly, and has to","daniel":"goes through the cat door and knows about the trapdoor","vanessa":"corrects the tune","michael":"lifts the bar"}}
```

---

## 6.2 The Stone Gate

**Idea.** What the castle was built on top of.

**Look.** Stairs older than the kingdom, going down through its foundations. At the bottom two discs of granite like millstones for a giant, shut edge to edge.

**Route.** (1) Down, by the light of four small dragons who are trying to be quiet. Guards are coming up. On a stair, whoever is higher wins, so the first thing to do is get past them. (2) **The gate.** Each disc turns only while the other is held, and there are seats cut in the floor for four people to push. Lift the pins (Michael), chill the binding ring so it shrinks (Vanessa), heat the hub so it slips (Daniel), and Joshua spins the governor. Then Michael and Samson put their shoulders to it. Low on the far side, in the light of the lantern: claw marks. Many. The highest is at Daniel's shoulder. When she was small she had tried to get up to the house. (3) The hall beyond is held up by two sleeping statues, and they are not statues. **Two Giants** at once. They are slow, they are enormous, and neither minds what the other is standing next to. (4) The way the draft comes from smells of water.

**Hidden.** A stone behind the left disc.

**Easy and Hard.** Easy: one Giant, then the other. Hard: they throw each other's knots back on.

```json
{"id":"6.2","name":"The Stone Gate","place":"beneath","hour":"four small lights","music":"beneath, stone","learn":[],
"beats":[
{"k":"climb","m":50,"note":"down the old stair"},
{"k":"fight","id":"6.2F1","foes":{"guard":3,"archer":1},"twist":"on a stair, whoever is higher wins"},
{"k":"puzzle","kind":"gears","stage":"mix","steps":5,"needs":["lift","frost","spark","mightyPush"],"who":["michael","vanessa","daniel","joshua"],"note":"two discs, each turns while the other is held","hints":["Hot things swell, cold things shrink. That is most of engineering.","Cold for the ring, heat for the hub, then Samson."]},
{"k":"talk","id":"6.2a"},
{"k":"boss","act":1,"s":130,"needs":["upYouGo","forge"],"foes":{"giant":2},"note":"two Giants, let them hit each other"},
{"k":"walk","m":110}],
"extras":[{"k":"berries","n":1},{"k":"stone","id":"emptynest"}],
"jobs":{"joshua":"spins the governor","daniel":"finds the claw marks at his own height","vanessa":"shrinks the ring","michael":"pushes, with Samson"}}
```

---

## 6.3 The Black River

**Idea.** The bottom of the Binding, where all the threads come down. You can hear what everyone is dreaming.

**Look.** A river like ink under a low roof of violet crystal. Every crystal has a root, and every root goes up through the rock to one sleeping person. As the raft slides under, each lights for a moment, warm, with a voice in it.

**Route.** (1) A raft of old doors. Vanessa's: she steers with ice, laying a bank here, a wedge there. (2) **The dreams.** The baker is having breakfast with everybody. The fiddler's hands never get tired. The girl on her father's shoulders can see the sea. Every one of them is dreaming that everyone they love is in the next room. Joshua: "It's not even a bad dream." Vanessa: "No. That's what makes it hard to wake up from." (3) The current forks round islands of wreckage: Great Freeze stops the river for eight seconds so that you can walk to a sluice and change its mind. (4) Archers on the banks, moths in the air and one lantern in the middle of a raft: everybody has a side. (5) Rapids. Then a landing with a small wet blanket hung up to dry.

**Hidden.** A crystal with nobody in it and a kettle just coming to the boil: the one that was meant for Renee (stone). The music box (keepsake, Vanessa).

**Easy and Hard.** Easy: the raft cannot tip. Hard: the freeze lasts five seconds and the archers know it.

```json
{"id":"6.3","name":"The Black River","place":"beneath","hour":"violet","music":"beneath, water and voices","learn":[],
"beats":[
{"k":"puzzle","kind":"water","stage":"press","steps":3,"needs":["iceBlock","frost"],"who":["vanessa","michael"],"note":"build and launch the raft","hints":["Doors float. So does ice.","Ice under the corners, then push off."]},
{"k":"ride","s":110,"m":420,"note":"drifting under the dreams, steering with ice"},
{"k":"talk","id":"6.3a"},
{"k":"puzzle","kind":"water","stage":"mix","steps":4,"needs":["greatFreeze","stay"],"who":["vanessa","joshua"],"note":"stop the river, walk to the sluice, change its mind","hints":["For eight seconds it is a road.","Freeze it, run to the gate, and be back before it remembers."]},
{"k":"fight","id":"6.3F1","foes":{"archer":4,"moths":3},"twist":"everybody has a side of the raft"},
{"k":"ride","s":60,"m":500,"note":"rapids"}],
"extras":[{"k":"berries","n":2},{"k":"stone","id":"renee"},{"k":"keepsake","id":"musicbox"}],
"jobs":{"joshua":"runs on the river","daniel":"keeps the lantern alight in the middle","vanessa":"steers with ice","michael":"poles, and listens to the dreams"}}
```

---

## 6.4 The Room of Five Chairs

**Idea.** A home made by somebody who has only ever seen homes through windows and floorboards. No fighting. The best room in the game.

**Look.** A door they have to stoop for. Beyond it a cave, swept clean, with a hundred stolen cups on hooks and not two the same. A shelf of small lost things in careful rows. A table laid for five. Four Hollows sit at it, upright, hands in laps, two tall and two small. The fifth chair is a great flat stone at the head.

**Route.** Walk. Look. Nothing is marked and nothing is explained; when a hero is near something they say what they would say, or nothing.

- On the wall, big careful claw letters: **HOW TO HAVE A FAMILY. 1. A TABLE. 2. EVERYONE SITS DOWN. 3. NOBODY GOES HOME.**
- A crack in the roof, as narrow as a chimney and as tall as a tower, and at the very top of it four thin bright lines: lamplight between the floorboards of the boys' bedroom. The rock is worn smooth as a banister up to the size of a small dragon. When she was little she climbed it. When she was not, she lay at the bottom and listened.
- Beneath it, a nest of what fell through the boards over the years: a sock, a wooden horse, half a crayon. Daniel: "That's my blanket." At the very bottom, a tin soldier with one leg. It is Michael's. That was his bedroom once, too.
- Drawings, low down: one small pair of feet, seen from below. A long bare stretch of wall. Then, higher, and drawn by somebody much bigger: two large pairs, two small.
- On the shelf of lost things, by itself, in the best place, a paper festival lantern, crushed flat once and mended with gold. Only one. There are always two.
- On a cushion, a black eggshell mended with gold, very well done. Daniel, counting: "There's a bit missing."
- The door out has five lights in it, and none is lit.

**The table.** Everybody sits down: that is what opens the door. When one of the family stands beside a chair, the Hollow in it gets up, and offers it, and goes to stand by the wall with its hands folded. Four lights. The fifth chair wants somebody too. Daniel puts the cushion with the shell on it.

**What Michael says,** sitting at her table. "I was six." Four sentences. Nobody answers for a while. Then Joshua: "You could tell her." The fifth light comes on.

**Hidden.** One berry in the sugar bowl. The Keeper's last stone, on the shelf of lost things.

```json
{"id":"6.4","name":"The Room of Five Chairs","place":"beneath","hour":"lantern light","music":"none; then one held note","learn":[],
"beats":[
{"k":"walk","m":50,"note":"the low door"},
{"k":"explore","s":170,"note":"the cups, the list, the blanket, the drawings, the shell"},
{"k":"puzzle","kind":"think","stage":"mix","steps":3,"needs":[],"who":["joshua","daniel","vanessa","michael"],"note":"sit down at her table","hints":["What does she want everybody to do?","Five chairs. Sit down, all of you. The fifth is not for you."]},
{"k":"scene","id":"6.4a","s":75,"note":"what Michael saw"},
{"k":"walk","m":60,"note":"humming, close now"}],
"extras":[{"k":"berries","n":1},{"k":"stone","id":"stayed"}],
"jobs":{"joshua":"says 'you could tell her'","daniel":"finds his blanket and the shell","vanessa":"reads the list, and has to sit down","michael":"tells them"}}
```

---

## 6.5 The Closing Doors

**Idea.** The Binding knows they are here. Everything the player can do, as fast as they can do it.

**Look.** A straight hall half a mile long, ribbed like the inside of something, with door after door coming down.

**Route.** (1) The first five doors, one gift each, at a run: seal of ice (Great Flame), a gap (Skate), a slab (Mighty Push), a height (Up You Go), a dark (Comet). (2) The hall fills. The last great ordinary fight: one of everything, every combination, All Together and a drum. (3) **Somebody has to hold it.** The next door can be held but not passed. Michael and Samson. "Go on. I've got it." Then, over his shoulder: "Come back for me, though." Next door, Vanessa. Next door, Daniel, who is very firm about it. One door left, a hundred meters off, and one boy. (4) Dash, Wind Run, Gale, slide. He is through. It shuts behind him. He is alone, on the far side, exactly where he has wanted to be since the first page: in front. (5) He turns round. There is a wheel on this side. He opens every door in turn, all the way back. (6) Four of them walk through together. The humming has stopped.

**Easy and Hard.** Easy: doors wait. Hard: they do not, and the last run has a Giant in it.

```json
{"id":"6.5","name":"The Closing Doors","place":"beneath","hour":"no light but yours","music":"every theme so far, at a run","learn":[],
"beats":[
{"k":"puzzle","kind":"timing","stage":"press","steps":5,"needs":["greatFlame","skate","mightyPush","upYouGo","comet"],"who":["daniel","vanessa","michael","joshua"],"note":"five doors, one gift each","hints":["Do not stop. You know every one of these.","Say it out loud. Fire. Ice. Strength. Up. Run."]},
{"k":"fight","id":"6.5F1","foes":{"guard":3,"archer":2,"hound":4,"weaver":1,"bellman":1,"rider":1,"ledgeling":2},"twist":"one of everything"},
{"k":"scene","id":"6.5a","s":35,"note":"somebody has to hold it"},
{"k":"ride","s":50,"m":330,"note":"the last door, Joshua alone"},
{"k":"puzzle","kind":"split","stage":"mix","steps":2,"needs":["dash"],"who":["joshua"],"note":"he goes back and lets everyone in","hints":["You are through. Is that where you wanted to be?","There is a wheel on this side."]},
{"k":"walk","m":60,"note":"together"}],
"extras":[],
"jobs":{"joshua":"gets there first, and goes back","daniel":"holds a door","vanessa":"holds a door","michael":"holds a door, and asks to be fetched"}}
```

---

## 6.6 The Great Black Dragon

**Idea.** She is everything the prologue promised, and they cannot beat her.

**Before.** A round cavern as high as the castle above it, walls grown with crystal like the inside of a geode. In the middle, one candle on a saucer, burned nearly down, and a very large dragon curled as small as she will go around it. She is humming. The family walks past, slow stick, no prompts, all the way round the edge. The far door will not open. Speedy chirps. One eye.

**Act one, MY Dragons.** On the ground, and the ground is hers. Fire in sheets, red at the edges and violet in the middle. The tail. The wings, which move air like a hand moves water. The Binding comes up out of the floor as walls between people. Teach nothing: everything here is something they have met. The Bear's charge, the Vine's reach. Hatchlings each step in once to save their person, and each time she flinches, as if it hurt.

**Act two, The Shaft.** She goes up, and the cavern has no ceiling. Slabs of crystal climb after her. Gale from one to the next. Great Freeze holds a slab, Great Flame meets hers, Samson puts a pillar where it needs to be. For half a minute they are on her back, all four, pulling thread by the armful, and it does no good, because it is not being put on her. It is coming out of her.

**Act three, Alone.** She falls. She is up at once, and for the first time she is not angry; she is frightened, and the Binding does what it was made to do. It takes Michael first, and he throws Vanessa clear. It takes Vanessa, and she throws Daniel. Daniel is very small and very quick, and he puts both hands in his brother's back and pushes. "Run." It takes the hatchlings. There is one boy in the whole cavern with a wooden sword. **The fight goes on.** Every hit cracks her and every crack closes. The music has lost its tune. The prompts go out one by one. It will go on for as long as the player likes, and he will not lose, and he will not win. When the player stops pressing, or after ninety seconds, he looks at the sword. He puts it down.

**Easy and Hard.** Easy: 60 s acts and two of her attacks. Hard: she remembers what you did to the Bear, and will not fall for it.

```json
{"id":"6.6","name":"The Great Black Dragon","place":"beneath","hour":"one candle","music":"the Dragon","learn":[],
"beats":[
{"k":"walk","m":70,"note":"i6, past the candle"},
{"k":"scene","id":"6.6a","s":45,"note":"one eye; 'those are MY dragons'"},
{"k":"boss","act":1,"s":130,"needs":["dash","frost","forge","iceBlock"],"note":"MY dragons"},
{"k":"boss","act":2,"s":140,"needs":["gale","greatFreeze","greatFlame","mightyPush"],"note":"the shaft"},
{"k":"boss","act":3,"s":75,"needs":[],"note":"alone"},
{"k":"scene","id":"6.6b","s":25,"note":"he puts it down"}],
"extras":[],
"jobs":{"joshua":"is last","daniel":"pushes him","vanessa":"throws Daniel","michael":"throws Vanessa"}}
```

---

## 6.7 The Heart

**Idea.** Not a fight and not a film. Seven minutes that the player does with their own hands, and each thing is something a guardian taught them. The target frame is `art/target-ending-v1.png`.

1. **Stand still** (the Yeti). She roars, and the fire comes to within a hand of his face. The stick is live, and running is possible, and if he runs he comes back to where he was and she roars again. Three times. Nothing to press. Speedy, freed because he would not stop holding on to a boot, sits on his foot.
2. "Run," she says. "They all run." "No," says Joshua.
3. **Breathe** (the Golem). Her fire goes in and out too fast. In. And out. She matches it without meaning to.
4. **Hold hands.** The nearest crystal has a small hand pressed against the inside. He puts his own on the outside of it. Nobody in there is alone now. It goes like ice in warm water. "What do we do when it's dark?" Then two of them to Vanessa. Then three to Michael. Four people cross the floor in a line, slowly, not letting go. She backs away from them. She is backing away from *them*.
5. **Look for the thorn** (the Bear). Daniel, who has been looking: "She's got an ouch." Over the largest of the hearts, a black splinter, with thread pouring out of it like smoke. It is a piece of eggshell. It has been there since the night she hatched. Four hands, her breath, slowly. Out it comes. Daniel takes the mended shell out of his cape, and it fits.
6. **Loosen, and never pull** (Old Vine). Thread round both wings, wound tight for thirty years. Turn the stick, slowly, the way it was wound, while the four of them, and she, talk. Here is the conversation Michael wrote, in its own order: *I only wanted a family. You can't force people to love you. I don't think anyone could love me. Why don't you stay?*
7. **What Michael says.** "They will shut the gate," she says. He takes his crown off and walks around to where she can see him. "You were very small," says the dragon. "So were you," says Michael. One heart, near the top, is not red.
8. **The Keeper.** The wall splits and there is a root in the gap, and then a hand, and then an old man who has not left the forest in thirty years and has run all the way. He is not looking at the family. "I am late," he says to her. "I am so very late." There were five eggs. He tells her whose they were. Four small dragons, none of whom has ever been afraid of her for a moment, climb up her neck and sit on her head. **The hearts turn gold,** one after another, from the top.
9. **Take the watch** (the Gargoyle). Dust. The spell was holding up more than she knew: the cavern, the river, the castle's feet. "If I let go, it falls," she says. "I am so tired." Four corners again. Four people, four hatchlings, each with their back to her and their hands up. All Together. "We've got it," says the family. "Sit down." She lets go.

**Easy and Hard.** Identical on every difficulty.

```json
{"id":"6.7","name":"The Heart","place":"beneath","hour":"one candle, then gold","music":"the Lantern Song, from nothing","learn":[],
"beats":[
{"k":"boss","act":1,"s":60,"needs":[],"note":"stand still, three times"},
{"k":"boss","act":2,"s":50,"needs":[],"note":"breathe; hold hands, one, two, three, four"},
{"k":"boss","act":3,"s":50,"needs":[],"note":"the thorn, the shell"},
{"k":"scene","id":"6.7a","s":110,"note":"loosen, while they talk"},
{"k":"scene","id":"6.7b","s":100,"note":"the Keeper; the hearts turn gold; what Michael says"},
{"k":"boss","act":4,"s":40,"needs":["allTogether"],"note":"take the watch"}],
"extras":[],
"jobs":{"joshua":"stands still","daniel":"sees the thorn and has the shell","vanessa":"asks her to stay","michael":"says he is sorry"}}
```

---

## 6.8 Under Her Wings

**Idea.** The sky.

**Look.** Darkness coming down in pieces. Then two wings close over the camera and it is warm and red-black and quiet, with four faces lit by one candle. Then she stands up.

**Route.** (1) **The choice.** She could fly out through the shaft alone in two beats. She looks at it. She looks at them. She folds herself over the whole family and the roof comes down on her back. Inside, by one candle, the Keeper counts, as he has every night for thirty years: "One. Two. Three. Four." He puts his hand flat on the wing over his head. "Five." Then she says it: "Hold on tight." A pause. "Not too tight." (2) **The flight.** The player has her wings. Three stretches, four and a half minutes, the biggest thing in the game: *up the river* with the ceiling falling (tilt, tuck, beat; the family use their gifts from her shoulders); *through the caverns*, where a pair of enormous stone hands lift a fallen beam exactly as high as it needs to go; *out of the mountain into the dawn*, and once round it. Frostpeak, where somebody white is raking and looks up. The Watch City, where somebody on a wall is asleep. The Grandfather Tree puts out one arm and catches a falling bridge. The Bear stands up in the Woods to watch them pass. And wherever her shadow goes, the crystal lights from inside, turns gold, and falls as light, and people sit down in the road and laugh, and look about for whoever was next to them. (3) She lands. In front of a gate. It is shut, of course, and there are a great many frightened faces along the top of it. She makes herself quite small. "I shall wait out here," she says. "I generally do." Michael gets down off her back.

**Easy and Hard.** Easy: she knows the way. Hard: she is tired and falling stone counts.

```json
{"id":"6.8","name":"Under Her Wings","place":"beneath","hour":"dark, then dawn","music":"the Lantern Song, everything","learn":[],
"beats":[
{"k":"scene","id":"6.8a","s":45,"note":"under her wings"},
{"k":"ride","s":95,"m":1400,"note":"up the river, the falling dark"},
{"k":"ride","s":60,"m":1200,"note":"the caverns, the hands"},
{"k":"ride","s":130,"m":3200,"note":"dawn, once round the mountain, everybody wakes"},
{"k":"scene","id":"6.8b","s":50,"note":"the gate"}],
"extras":[],
"jobs":{"joshua":"calls the turns","daniel":"meets fire with fire","vanessa":"catches falling stone in ice","michael":"holds everybody on, not too tight"}}
```

---

## 7.1 The Festival

**Idea.** The gate goes up. Then it is a party, and you may stay as long as you like.

**Look.** Dusk, blue and amber. One pair of lanterns for every gold berry found, strung over the whole courtyard. With all hundred, the sky. It should look like the opening meadow did: small movement everywhere, everybody alive.

1. **The gate.** Michael, from the inside this time. Player's hands: hold to lift. "I've got it." It sticks at two feet, and he has not got it. He looks through the bars and asks *her* for a hand. One claw, under the edge, from the other side. It goes up like a window and stays up. He holds out his arm to her as he would to a queen.
2. **She comes in.** Nobody breathes. She says good evening, a little too large, and says that she is sorry, which she has practiced. The girl on her father's shoulders, who has been pointing at the sky since the first chapter: "She's got hearts on." That does it.
3. **Two cups.** Renee and the Keeper, at the side, not in the middle of anything. She has known since the first winter.
4. **The gifts** are theirs to keep. "Can the dragons stay?" "Ask them."
5. **A name.** Daniel asks what she is called, and nobody ever has. The family offers four: Joshua *Stormheart*, Daniel *Candle*, Vanessa *Vesper*, Michael *Marigold*. The player chooses. She tries it aloud, twice.
6. **Her first pair.** One for herself. She holds the second for a long time, and there are so many people. She walks back out through the gate and hangs it on the outside. "For whoever is still out here." Vanessa sings the last verse.
7. **The rest of the evening.** Free roam. Everyone who was helped is here: the pup and the pack, the Old Lady hanging bunting, owls, deer, Biscuit, the baker (the family owes him for a bun), the clinker child asleep in the forge fire, five guardians trying not to break anything. Curling, the acorn toss, a waltz, a snowball rematch the Yeti referees in silence, Dad's sandwich, the wheel going back on the cart. Each person has something to say to each hero. Leave by going to bed.
8. **The last page.** Bedtime. Two candles in the highest window. A bed with nothing under it. "Is it still there?" "No. She's got the good room now." Then the Keeper's voice, and Michael's own closing lines, word for word, over a hillside many years later, with four grown dragons asleep in a heap around one very large black one, who has asked for it again.

**Endings to test.** The ending always happens. Three things add to it: **every lantern** (100 berries: the lanterns go up into the sky and she flies among them), **the last tale** (18 stones: the Keeper, Renee and the dragon walk to the empty nest, and she plants a berry bush in it), and **everyone home** (all friends: a photograph, painted, hung in the hall where the frieze stops). Four names, two states of each of the three: the test matrix lists the combinations that matter.

```json
{"id":"7.1","name":"The Festival","place":"festival","hour":"dusk","music":"the Lantern Song as a dance","learn":[],
"beats":[
{"k":"set","s":50,"note":"the gate goes up"},
{"k":"scene","id":"7.1a","s":50,"note":"she comes in"},
{"k":"scene","id":"7.1b","s":50,"note":"two cups; the gifts; ask them"},
{"k":"scene","id":"7.1c","s":45,"note":"a name, the player chooses"},
{"k":"scene","id":"7.1d","s":60,"note":"her first pair; the last verse"},
{"k":"explore","s":360,"note":"the rest of the evening"},
{"k":"scene","id":"7.1e","s":95,"note":"the last page"}],
"extras":[],
"jobs":{"joshua":"introduces everybody","daniel":"asks her name","vanessa":"sings the last verse","michael":"opens the gate"}}
```
