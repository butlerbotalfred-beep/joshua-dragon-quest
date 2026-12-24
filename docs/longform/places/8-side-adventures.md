# Other People's Stories: five side adventures

**What these are for.** Each guardian's place gets one extra chapter that opens on the map after the guardian is free, marked with a gold bookmark. "I know some other stories," says the Keeper, "if there is time." In each of them the player is **somebody else**. They are short, funny or gentle, they use scenery that has already been built, and each has one way of moving that nothing else in the game has.

They are optional. No berry, stone or keepsake is hidden in them, and no ending needs them. Each leaves one thing behind that turns up at the festival and in the main story, so anyone who has played them notices.

`needs` and `learn` do not apply here, because these are not the family.

---

## s1. Nineteen Doorsteps

**You are the Great Bear.** It is an autumn night, a year ago. You have nineteen pots of honey, and nobody must know that it was you.

**How it plays.** A comedy about being eight meters tall and trying not to be noticed. Everything is slow stick and nerve. A ring at your feet shows how loud you are: turf is quiet, gravel is not, and a fence is a tragedy. Lower the pot (ease the trigger off, too fast and it clinks), ring the bell with one claw, **and hide.** There is nothing in the village big enough to hide behind, so you hide by being something: hold still in the right shape and you are a hill, a haystack, a tree, a second church. Doors open. People look at the pot. They look at the new hill in the garden, which is wearing a leaf medal and breathing. They say thank you to nobody in particular and shut the door.

**Five doorsteps are played,** the other fourteen go by in a song: a house with a dog who has been hoping for exactly this; the baker, who is waiting up with the light off and has left a bun out; the mill, over the weir, with a pot in each paw and one on your head; Thimble Row, six doors at once on a downhill street with a wheelbarrow; and the castle's cat door, right under the king's window, while he is sitting in it.

**The last page.** Home. On your own doorstep there is a pot, with a ribbon, and a scarf in it as long as a road. You look about, very carefully, for whoever left it. Behind a tree that is not wide enough there are about forty people holding their breath.

**Later.** He wears the scarf at the festival.

```json
{"id":"s1","side":true,"after":"1.7","name":"Nineteen Doorsteps","place":"woods","hour":"autumn night, moon","music":"tiptoe, bassoon and plucked strings","learn":[],
"beats":[
{"k":"scene","id":"s1a","s":25,"note":"nineteen pots"},
{"k":"puzzle","kind":"hide","stage":"practice","steps":3,"needs":[],"note":"first door, the dog","hints":["Slowly. You are the size of a barn.","Stand in the garden and be a hill."]},
{"k":"puzzle","kind":"hide","stage":"practice","steps":3,"needs":[],"note":"the baker, waiting up","hints":["He left the light off. He never leaves the light off.","He has put a bun out. It would be rude not to."]},
{"k":"puzzle","kind":"weight","stage":"press","steps":4,"needs":[],"note":"three pots over the weir","hints":["One in each paw, and one more.","Lean the other way."]},
{"k":"puzzle","kind":"timing","stage":"press","steps":4,"needs":[],"note":"Thimble Row and the wheelbarrow","hints":["Six bells, and then run.","The barrow is faster than you are."]},
{"k":"puzzle","kind":"hide","stage":"mix","steps":3,"needs":[],"note":"the cat door, under the king","hints":["He is looking straight at you.","He is only looking at a second church."]},
{"k":"scene","id":"s1b","s":45,"note":"the scarf"}],"extras":[],
"jobs":{}}
```

---

## s2. The Owl Post

**You are Button.** It is the night of the letter in 2.3, and you have one address left.

**How it plays.** Free flight. Two beats to climb, tuck to dive, spread to stop, and the whole valley at night to do it in. Air has shapes and leaves show them. Three legs: down the outside of the Grandfather Tree through the bridges with moths on your tail; across the Woods at treetop height in rain, lamp to lamp, because everything not lit is purple; and up the face of the castle in a gale that has a dragon asleep in the middle of it.

**Sorting.** Between legs you land at two little post boxes and put things in the right pigeonholes by the drawings on them. It takes ten seconds. The owls would like you to know that it is the hardest part of the job.

**The last page.** The highest window, a candle, a letter for Renee, a biscuit. And then a very large eye at the other end of the room. *"Is there anything for me?"* There is not. Button looks in the bag. He looks again, to be certain. He gives her the string.

**Later.** In 6.4 a length of post-office string is on the shelf of small lost things, in a coil, next to the lantern.

```json
{"id":"s2","side":true,"after":"2.7","name":"The Owl Post","place":"canopy","hour":"night, rain, one candle","music":"owls, in a hurry","learn":[],
"beats":[
{"k":"scene","id":"s2a","s":20,"note":"one address left"},
{"k":"ride","s":95,"m":1100,"note":"down through the bridges, moths behind"},
{"k":"puzzle","kind":"think","stage":"practice","steps":2,"needs":[],"note":"sorting, by the drawings","hints":["Every box has a picture of who lives there.","The wavy one is the mill."]},
{"k":"ride","s":120,"m":1800,"note":"over the Woods, lamp to lamp, in rain"},
{"k":"puzzle","kind":"think","stage":"practice","steps":2,"needs":[],"note":"sorting again, wet","hints":["The ink has run. What is left of the picture?","That one was a wolf."]},
{"k":"ride","s":100,"m":700,"note":"up the castle, against the wind"},
{"k":"scene","id":"s2b","s":60,"note":"is there anything for me"}],"extras":[],
"jobs":{}}
```

---

## s3. The Smallest Clinker

**You are the clinker child** that Daniel found in a hole. The Golem is asleep, the works are running, it is bedtime, and your eleven cousins are all over the mountain.

**How it plays.** You roll. That is all you do, and the whole chapter is a marble run: ramps, funnels, seesaws, bells to bounce off, steam jets that throw you across a room and a fan that blows you back. Every cousin you touch curls up and sticks to you. With one you are lopsided. With four you are heavy enough to push a plate. With eight you go through a wall. You steer by leaning, and you get worse at it and more powerful at the same time.

**Three rooms, and the order is yours:** the Leaning Works, the Bell Alley and the Slide That Goes Outside For A Moment.

**The last page.** The lake of fire, now a red glow, and a hand the size of a barn door, open on the shore. Twelve small stones roll into the palm of it, and the fingers close, about as tightly as you would hold an egg.

**Later.** All twelve are asleep in the festival forge.

```json
{"id":"s3","side":true,"after":"3.6","name":"The Smallest Clinker","place":"caverns","hour":"bedtime, hearth red","music":"bells, tumbling","learn":[],
"beats":[
{"k":"scene","id":"s3a","s":20,"note":"eleven cousins"},
{"k":"puzzle","kind":"weight","stage":"practice","steps":4,"needs":[],"note":"the Leaning Works","hints":["You are too light for that plate. For now.","Find a cousin. Then find two."]},
{"k":"ride","s":75,"m":500,"note":"the Bell Alley"},
{"k":"puzzle","kind":"timing","stage":"press","steps":4,"needs":[],"note":"steam jets and the fan","hints":["The fan is not against you. It is only facing that way.","Ride one jet into the next."]},
{"k":"ride","s":85,"m":700,"note":"the Slide That Goes Outside For A Moment"},
{"k":"puzzle","kind":"weight","stage":"mix","steps":3,"needs":[],"note":"eleven cousins and one wall","hints":["Everybody is here. Are you heavy enough now?","Take a longer run at it."]},
{"k":"scene","id":"s3b","s":30,"note":"the hand"}],"extras":[],
"jobs":{}}
```

---

## s4. The Quiet Garden

**You are the Yeti.** It is morning. The wind has been in the night.

**How it plays.** The calmest seven minutes in the game, and the only chapter with no words on screen. You have a rake. Draw rings around the stones without crossing a line or stepping on what you have done, so you have to know before you begin where you will be standing at the end. Six gardens, each a small puzzle with one idea: a stone near an edge, two stones whose rings meet, a stream, a snowling asleep in the middle who must not be woken, a line of tiny footprints that somebody left, which you may keep. Any mistake can be raked smooth.

**The seventh garden is empty.** No stones, no rule. Draw what you like for as long as you like. **The game keeps it,** and it is there on the mountain whenever anyone looks through the telescope, and in the corner of the painting at the end.

**The last page.** Evening, and the wind. He watches it take the rings away. He goes in. He comes back out and leans a second rake against the wall, a very small one.

```json
{"id":"s4","side":true,"after":"4.6","name":"The Quiet Garden","place":"frostpeak","hour":"one whole day of light","music":"none; the rake","learn":[],
"beats":[
{"k":"scene","id":"s4a","s":20,"note":"the wind has been"},
{"k":"puzzle","kind":"think","stage":"practice","steps":3,"needs":[],"note":"gardens one and two","hints":["(he looks at where he will have to stand)","(the way out glows a little)"]},
{"k":"puzzle","kind":"think","stage":"press","steps":4,"needs":[],"note":"gardens three and four","hints":["(he looks at the stream, and then at the stone)","(the first ring is drawn faintly)"]},
{"k":"puzzle","kind":"think","stage":"mix","steps":4,"needs":[],"note":"gardens five and six, one asleep, one with footprints","hints":["(he puts a finger to his lips)","(he looks at the footprints for a long time)"]},
{"k":"explore","s":80,"note":"the seventh garden, draw what you like"},
{"k":"scene","id":"s4b","s":25,"note":"a second rake"}],"extras":[],
"jobs":{}}
```

---

## s5. While They Were Asleep

**You are all four hatchlings,** in the drawer, on the night of the last camp. Daniel said in his sleep that he would like some milk.

**How it plays.** A heist, from about ankle height. The castle kitchen is a mountain range. Change dragon with the same button as ever: Speedy blows and glides, Ember lights and warms, Frosty freezes spills into slides, Samson leans on things until they move. Every step needs two of them and most need three. The cat door, the pantry shelf, the jug, the long carpet back, and four Hollows in aprons doing the washing up of nothing. If they see you they do not raise an alarm. They tidy you, firmly, into a basket, and you have to begin that room again.

**The last page.** The cook looks down. It looks at the jug, which is too heavy, and at the four of you, who are pretending to be a hat. It pours a saucer of milk, and holds the door.

**Later.** There is a glass of milk by Daniel's hand in the morning, about a third full, with something asleep around it. "Who got me milk?"

```json
{"id":"s5","side":true,"after":"6.1","name":"While They Were Asleep","place":"beneath","hour":"the middle of the night","music":"music box and tiptoe","learn":[],
"beats":[
{"k":"scene","id":"s5a","s":25,"note":"milk"},
{"k":"puzzle","kind":"climb","stage":"press","steps":3,"needs":[],"note":"out of the drawer and down the stairs","hints":["Samson is a very good step.","Samson, then Speedy, then the banister."]},
{"k":"puzzle","kind":"hide","stage":"press","steps":4,"needs":[],"note":"across the kitchen floor","hints":["They only see what moves.","Four of you in one saucepan. Then lean."]},
{"k":"puzzle","kind":"water","stage":"mix","steps":5,"needs":[],"note":"the pantry shelf and the jug","hints":["Spill a little. Then what could Frosty do with it?","A slide of ice, and Ember for the wax on the jug."]},
{"k":"ride","s":60,"m":120,"note":"the long carpet, on a tray"},
{"k":"scene","id":"s5b","s":45,"note":"the cook"}],"extras":[],
"jobs":{}}
```

---

## Guardian Trials (extra, not counted in the hours)

For anyone who wants the fighting to go on being difficult. When a guardian is free it will play: three short trials at each of the five places, fifteen in all, from the map. They reuse arenas, foes and moves that exist, and each is one row of data: a rule, a wave list and three goals. For example, *Bear 2: break twelve shells without the same hero finishing twice.* *Yeti 1: win without a sound above the line.* *Gargoyle 3: hold the wall for three minutes on Hard with no companion caught.* Beating them earns nothing but a leaf beside your name, and the guardian's respect, which is considerable.
