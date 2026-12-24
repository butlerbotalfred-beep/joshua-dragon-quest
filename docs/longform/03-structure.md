# The shape of the whole thing

48 chapters in one story, five more beside it. A chapter is 7 to 15 minutes, one sitting before bed. It has **one idea**, one best moment, and somebody whose chapter it is. Nothing is there to fill time: if two chapters could be swapped without anybody noticing, one of them is wrong.

## How something is learned

Every ability and every kind of puzzle goes through these steps. The first two always come first, and most of them are chapters apart:

1. **Learn:** alone, in safety, with one possible answer.
2. **Practice:** the same thing with something in the way.
3. **Mix:** with an ability learned long before.
4. **Press:** under time, in a fight or in the dark, when it matters to the story.

The step is written in `data/chapters.json` (`stage`). The checker makes sure that nothing is mixed or pressed before it has been taught and practiced, and that no chapter asks for what has not been learned.

## How it breathes

Each place has the same bones and a different body: **arrive** (awe, no danger), **learn** (its own way of moving), **trouble** (its own kind of foe), **a place to be glad you came** (little or no fighting: Mill Pond, Owl Village, the Ice Hall, the drawings, the Room of Five Chairs), **press**, **guardian**, **egg**. Between places there is a short scene at the castle, played as somebody else, and it makes the dragon a little less frightening each time and the story a little more so.

The story turns three times: at **4.35** the dragon comes looking, at **5.7** she wins and the world goes dark, at **6.7** they stop fighting.

Loudest to quietest, so that no two neighbors are alike:

| | Loud | Middle | Quiet |
| --- | --- | --- | --- |
| Woods | 1.3, 1.6, 1.7 | 1.2 | 1.1, 1.4, 1.5 |
| Canopy | 2.2, 2.6, 2.7 | 2.1, 2.4, 2.5 | 2.3 |
| Caverns | 3.4, 3.6 | 3.2, 3.3, 3.5 | 3.1, 3.7 |
| Frostpeak | 4.2, 4.5 | 4.1, 4.3, 4.6 | 4.35, 4.4, 4.7 |
| Craglands | 5.1, 5.5, 5.55, 5.6 | 5.2, 5.3 | 5.35, 5.4, 5.7 |
| Beneath | 6.5, 6.6, 6.8 | 6.2, 6.3 | 6.1, 6.4, 6.7, 7.1 |

## Moving around in it

Straight through the first time. From 1.7 on, the map in the journal opens every finished chapter again, from any lantern, with everything that has been learned since. Side adventures open when their guardian is free. After the end everything is open, and there is a better way to travel: choose a place on the map and the Great Dragon flies the family there (a short, skippable cut of the flight in 6.8).

## The chapters

Made from the plan's own files by `node tools/make-structure.mjs`. "Min" is the model time for a family on Medium. In bold: moves for two or more.

### Prologue

| Chapter | The idea | New | Fights | Puzzles | Min |
| --- | --- | --- | ---: | ---: | ---: |
| **0** The Last Basket | Ten minutes that set up everything the game will pay off, and none of it feels like a lesson. | Lightning Dash, Spark, Frost, Slam, rescue, one cracks, another breaks | 1 | 1 | 8.9 |

### Place 1: The Great Woods

| Chapter | The idea | New | Fights | Puzzles | Min |
| --- | --- | --- | ---: | ---: | ---: |
| **1.1** The Quiet Road | The first walk into a world on pause. Awe before danger. |  | 2 | 2 | 9.8 |
| **1.2** The Old Oak | One tree, hollow, as big as a church, and somebody has decorated it. | Lift and throw | 2 | 2 | 9.8 |
| **1.3** Wolf Creek | Being hunted by somebody cleverer than you. | Ice Path | 2 | 2 | 8.4 |
| **1.4** Mill Pond | A breath out, and the first real puzzle. One flooded mill is one large machine. | **Ice Block** | 1 | 3 | 8.9 |
| **1.5** Moonlit Hollow | The dark, and what you do about it. | holding hands, Little Sun | 1 | 3 | 9.5 |
| **1.6** The Charge | Joshua makes a mistake, and it is eight meters tall and faster than it looks. | Wind Run | 1 | 3 | 9.1 |
| **1.7** The Great Bear | The first guardian, and the whole game in small: survive it, break the spell together, then do something that is not fighting. | **All Together** |  |  | 9.0 |

### Place 2: Treetop Canopy

| Chapter | The idea | New | Fights | Puzzles | Min |
| --- | --- | --- | ---: | ---: | ---: |
| **2.1** The Climbing Roots | A cliff that happens to be a tree. Find your own way up. | **Up You Go** | 2 | 3 | 8.5 |
| **2.2** The Swinging Bridges | A mile of air with some rope over it. | "Stay" | 2 | 3 | 8.6 |
| **2.3** Owl Village | Somewhere to be glad you came. No fights. | **Comet** |  | 3 | 11.6 |
| **2.4** The Waterfall Stair | Freeze a river to climb it. Then ride a leaf all the way back down. |  | 2 | 2 | 9.9 |
| **2.5** The Tangle | The chapter where running ahead stops being funny. |  | 1 | 4 | 11.0 |
| **2.6** Old Vine | A guardian who is strangling the thing he loves because he thinks it is falling. |  |  | 1 | 8.8 |
| **2.7** The Last Long Leap | The first egg. Everything Joshua can do, and one thing he cannot do alone. | Gale, gliding |  | 1 | 8.9 |

### Place 3: Scorched Caverns

| Chapter | The idea | New | Fights | Puzzles | Min |
| --- | --- | --- | ---: | ---: | ---: |
| **3.1** The Warm Door | A door that asks who you are. |  | 1 | 3 | 8.6 |
| **3.2** The Ash Slope | A hill that will not stay where it is. |  | 2 | 2 | 8.0 |
| **3.3** The Cooling Works | The cleverest place in the first half: one machine, three rooms, one breath of steam. | **Cloud** | 1 | 3 | 8.5 |
| **3.4** The Runaway Cart | Two and a half minutes of not stopping. |  | 1 | 1 | 8.6 |
| **3.5** The Old Forge | A cathedral of bells, a thing made for five, and the first real giant. | **Forge** | 1 | 2 | 10.3 |
| **3.6** The Ember Golem | Somebody with feelings far too big for the room, and nobody to sit with him. |  |  | 1 | 8.3 |
| **3.7** The Song in the Dark | The Golem is asleep, the fires are low, and there is one light left in the world. He is four, and it is his. | Great Flame |  | 3 | 12.5 |

### Place 4: Frostpeak

| Chapter | The idea | New | Fights | Puzzles | Min |
| --- | --- | --- | ---: | ---: | ---: |
| **4.1** First Snow | They come out of a mountain into the brightest thing they have ever seen, and somebody throws a snowball. |  | 1 | 2 | 9.2 |
| **4.2** The Skating River | The fastest the game has been, and it is a mother and her son. | **Skate** | 1 | 3 | 8.7 |
| **4.3** Keep the Flame | Night, storm, and one flame that must not go out. Nobody is the hero of this one. All of them are. |  | 2 | 3 | 8.2 |
| **4.35** The Visitor | They have just lit every beacon on the mountain. Somebody saw. |  |  | 2 | 7.5 |
| **4.4** The Ice Hall | A ballroom at the top of the world, stopped in the middle of a waltz. |  | 1 | 2 | 9.0 |
| **4.5** The Great Sledge | An avalanche, a royal sledge, and three riders who will not stop following you. |  | 1 | 1 | 8.3 |
| **4.6** The Yeti Who Wanted Quiet | A fight that gets worse the harder you fight, and ends when you stop. |  |  | 1 | 7.9 |
| **4.7** The Quiet Egg | Vanessa's chapter. The calmest person in the family raises her voice. | Great Freeze |  | 2 | 11.5 |

### Place 5: The Craglands

| Chapter | The idea | New | Fights | Puzzles | Min |
| --- | --- | --- | ---: | ---: | ---: |
| **5.1** The Broken Road | An army standing guard over nobody, facing the wrong way. |  | 2 | 2 | 9.4 |
| **5.2** The Lamp Tower | Things that only move when you are not looking. |  | 2 | 2 | 8.5 |
| **5.3** The Bell Tower | The inside of a clock, and three voices you must not listen to. |  | 1 | 2 | 6.1 |
| **5.35** The Small Black Dragon | Seven minutes in which you are the monster. There are no words in it. Protect this chapter above any other in the game except 6.7. |  |  | 1 | 7.5 |
| **5.4** The Weighing House | Michael's chapter. The heaviest thing in the world, and a man who has never asked for help. |  | 2 | 2 | 9.6 |
| **5.5** The Mirror Court | The dragon has been watching them. This is what she has learned to make. |  | 1 | 2 | 8.3 |
| **5.55** Three Hundred | This morning there were three hundred of them and it could not be done. It is evening now, and somebody heard the bells. |  | 3 |  | 8.0 |
| **5.6** The Long Watch | A soldier who was told to stay until relieved. |  |  |  | 6.7 |
| **5.7** The Purple Egg | The last egg, a father who is good with babies, and a window with no light in it. | Mighty Push | 2 | 2 | 10.0 |

### Place 6: Beneath the castle

| Chapter | The idea | New | Fights | Puzzles | Min |
| --- | --- | --- | ---: | ---: | ---: |
| **6.1** Home Again | Your own house, at night, and somebody is pretending to live in it. |  |  | 1 | 10.5 |
| **6.2** The Stone Gate | What the castle was built on top of. |  | 1 | 1 | 8.2 |
| **6.3** The Black River | The bottom of the Binding, where all the threads come down. You can hear what everyone is dreaming. |  | 1 | 2 | 8.8 |
| **6.4** The Room of Five Chairs | A home made by somebody who has only ever seen homes through windows and floorboards. No fighting. The best room in the game. |  |  | 1 | 7.6 |
| **6.5** The Closing Doors | The Binding knows they are here. Everything the player can do, as fast as they can do it. |  | 1 | 2 | 7.0 |
| **6.6** The Great Black Dragon | She is everything the prologue promised, and they cannot beat her. |  |  |  | 7.7 |
| **6.7** The Heart | Not a fight and not a film. Seven minutes that the player does with their own hands, and each thing is something a guardian taught them. The target frame is `art/target-ending-v1.png`. |  |  |  | 7.2 |
| **6.8** Under Her Wings | The sky. |  |  |  | 6.7 |

### Place 7: The festival

| Chapter | The idea | New | Fights | Puzzles | Min |
| --- | --- | --- | ---: | ---: | ---: |
| **7.1** The Festival | The gate goes up. Then it is a party, and you may stay as long as you like. |  |  |  | 12.5 |

### Side adventures

| Chapter | The idea | New | Fights | Puzzles | Min |
| --- | --- | --- | ---: | ---: | ---: |
| **s1** Nineteen Doorsteps | You are the Great Bear, eight meters tall, leaving honey on nineteen doorsteps without being noticed. |  |  | 5 | 9.0 |
| **s2** The Owl Post | You are Button the owl. The valley at night from above, and one letter left to deliver. |  |  | 2 | 9.1 |
| **s3** The Smallest Clinker | You are the smallest clinker, rolling up eleven cousins before bedtime. |  |  | 3 | 8.9 |
| **s4** The Quiet Garden | You are the Yeti, with a rake. No words on the screen at all. |  |  | 3 | 7.5 |
| **s5** While They Were Asleep | You are all four hatchlings, fetching milk past four Hollows in aprons. |  |  | 3 | 7.8 |
