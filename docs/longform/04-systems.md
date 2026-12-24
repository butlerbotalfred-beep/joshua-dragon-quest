# Abilities, fighting and progression

Exact starting numbers live in `data/tuning.json`, `data/foes.json` and `data/keepsakes.json`. The game must read them from data, not repeat them in code, so that balancing is a change to one file. One unit is one meter.

## The idea underneath

**One person cracks it. Somebody else breaks it.** Everything made by the Binding, from a runner to the wall in front of the finale, has a shell. Any hero can wear the shell down until it **cracks** and glows gold along the seams. It **shatters** when a *different* member of the family touches it with a strike, a gift or a Together Move.

This one rule makes changing heroes worthwhile, gives two players something to do for each other, makes the companions matter, and says what the story says. On Easy the same hero can finish as well, a moment later. On Hard a cracked foe mends itself if nobody else comes.

## Controls

Xbox controller first. Keyboard and touch are in `06-ux.md`.

| Button | Does |
| --- | --- |
| Left stick | Move. Gentle push walks |
| Right stick | Look around, within limits the camera sets. Click: show the way |
| **A** | Jump. Hold in the air to glide, once Joshua has Speedy |
| **X** | Strike. Tap for a chain, hold for a heavy |
| **Y** | Gift. Tap for the quick form, hold for the strong form |
| **B** | Dodge. For Michael, hold to brace behind the wheel |
| **RB** | The family button. Rescue, use, or make a Together Move with whoever is near. The icon always shows what it will do |
| **LB** | Change hero. Hold for the wheel. The D-pad picks one directly |
| **RT** | The hatchling's gift, once that hero has one |
| **LT** | "With me!" Hold for the family's stance: Attack, Protect or Stay |
| **LT + RT** | All Together, when the Royal Magic ring is full |
| View / Menu | Map and journal / Pause |

**Simple controls** (on by default on Easy, available on any difficulty): X does the sensible thing. Near a foe it strikes, in front of a gate it uses the right gift if this hero has it, beside a prompt it does the prompt. A jumps. Everything else still works for anyone who presses it. A six-year-old needs two buttons and a stick.

## The four

| | Joshua, speed | Daniel, fire | Vanessa, ice | Michael, strength |
| --- | --- | --- | --- | --- |
| Run | 6.4 m/s | 5.2 | 5.4 | 5.0 |
| Jump height | 1.7 m | 1.35 | 1.4 | 1.25 |
| Vigor | 80 | 80 | 100 | 140 |
| Strike | Four fast cuts with the wooden sword | A swing of the lantern that sheds sparks, 2.2 m reach | A ribbon of ice in a wide arc, 3 m | Two heavy blows with the wheel |
| Heavy | Spinning cut, hits all round | Lantern slam, ring of fire 2.5 m | Ribbon snaps out 6 m and pulls the foe in | Wheel throw, 9 m and back |
| **Tap gift** | **Dash** 6 m, passes through foes and leaves them spinning | **Spark**, a homing bolt, 14 m, sets burning | **Frost**, a cone 6 m, chills. Freezes falling and standing water | **Slam**, a ring 4 m, staggers. Breaks rock and armor plates |
| **Hold gift** (learned) | **Wind Run** (1.6): 2.5 s of running on marked walls and over water | **Little Sun** (1.5): a ball of light that grows while held. Lights the dark, scatters moths, bursts for heavy damage | **Ice Path** (1.3): draw a ribbon of ice with the stick, up to 12 m, lasts 8 s for foes and for good across a gate | **Lift** (1.2): pick up and carry or throw boulders, logs, barrels, and Joshua |
| Defend | Flip. Longest reach | Tumble. Smallest target | Glide step. Leaves a chill behind | Brace. Protects everyone behind him |
| Only this one can | Reach a far ledge in time | Fit through a crawlway. Carry flame | Cross water. Quiet a storm | Move what will not move |
| In the family's hands | Rescues, flanks, pulls threads | Keeps his distance, lights the dark, burns webs | Freezes whoever is attacking somebody | Takes the front, holds things open |

**Every gate, once solved, stays solved and leaves a way for all four.** No player is ever left behind and no gate has to be done twice.

## Reactions: small combinations

A gift leaves a mark for three seconds. A different hero's gift on a marked foe sets off a reaction. Companions set these up and say so ("He's frozen, Dad!").

| Marks | Reaction | What it does |
| --- | --- | --- |
| Chilled + staggered (Vanessa, Michael) | **Shatter** | Big hit, splinters strike everyone within 3 m |
| Burning + spinning (Daniel, Joshua) | **Comet tail** | Fire jumps to two more |
| Staggered + spinning (Michael, Joshua) | **Launch** | Up in the air and helpless for 1.5 s |
| Burning + chilled (Daniel, Vanessa) | **Steam** | A cloud. Foes inside miss for 4 s |
| Burning + staggered (Daniel, Michael) | **Soften** | Armor is gone for 8 s |
| Chilled + spinning (Vanessa, Joshua) | **Slide** | Skids away and knocks over whatever it hits |

**Cold has a limit.** In the old game ice could hold a guardian still for ever. Here a chilled foe moves at six tenths of its speed while the mark lasts. A second touch of cold holds it still for 1.2 seconds, and then it cannot be held again for five. Guardians, the giant and the twins only slow a little, to eight tenths, and Frost never holds them. The Great Freeze holds everything near for three seconds, and those three for one. The numbers are `cold` in `data/tuning.json`.

## Together Moves: big combinations

Press RB beside a free family member (within 8 m; they run to you). There is one for every pair, so there is one for every relationship in the family. Each opens a kind of gate, wins a kind of fight, and is learned in a place that teaches it safely.

| Move | Who | Learned | In the world | In a fight |
| --- | --- | --- | --- | --- |
| **Ice Block** | Vanessa and Michael | 1.4 | She freezes a cube, he shoves it. A step, a boat, a weight, a plug, a lens | Bowls down a line of foes |
| **Up You Go** | Michael and Joshua | 2.1 | He throws Joshua to a ledge up to 6 m, and Joshua drops a rope | Joshua comes down like a hammer |
| **Comet** | Joshua and Daniel | 2.3 | Joshua runs carrying Daniel's flame: lights fuses and rows of lamps before the first goes out | A line of fire through everything in the way |
| **Cloud** | Daniel and Vanessa | 3.3 | Steam. Hides you, lifts you, drives pistons and wheels | Everyone inside is hidden. The first strike out of it cracks |
| **Forge** | Daniel and Michael | 3.5 | He heats, Dad hits. Reshapes metal, opens sealed doors, mends machines | Breaks any armor, leaves a glowing anvil that hurts to stand on |
| **Skate** | Vanessa and Joshua | 4.2 | A ribbon of ice at full speed: long water, steep hills, loops | A spiral that sweeps everything into the middle |

### All Together

The **Royal Magic** ring fills only when people help each other: a reaction (+8), a Together Move (+12), shattering what somebody else cracked (+6), a rescue (+15), a perfect defense (+5). It never fills from what companions do by themselves. Full, LT + RT: the four stand back to back, every shell within 12 m cracks at once, everyone caught by the Binding is freed, and for six seconds any strike shatters. Learned in 1.7. About once per long fight.

## The hatchlings' gifts

Used with RT when their person is the one being played.

| | Learned | In the world | In a fight |
| --- | --- | --- | --- |
| **Speedy: Gale** | 2.7 | A gust that turns windwheels, clears fog, swings bridges. Hold A in the air to **glide** up to 4 s | Blows foes back, spins them |
| **Ember: Great Flame** | 3.7 | A long tongue of fire: thick ice, far lamps, cold furnaces | Three seconds of it. Everything burns |
| **Frosty: Great Freeze** | 4.7 | Stops a waterfall, a river or a machine for 8 s | Stops the whole fight for 3 s |
| **Samson: Mighty Push** | 5.7 | Moves the great stones. Holds up what is falling | Charges through, and through walls |

## Getting better

No levels, no experience points, no grinding. The family grows in four ways, all of them authored.

1. **New ways to move and act**, one in almost every chapter up to 5.7 (table in `03-structure.md`).
2. **The Keeper's lessons.** After each guardian every hero chooses one of two improvements. Ten choices each across the game would be too many for a child, so the pair is shown as two short pictures, and on Easy the Keeper suggests one. All can be changed at any camp.
3. **Keepsakes.** Twenty-four small treasures, six to a hero, found by exploring. Each hero wears one, and two from 3.7. They change how a hero plays, not only how hard they hit.
4. **The player.** Reactions, perfect defense and the pair rule have real depth. Hard asks for it and Easy never does.

### The Keeper's lessons

| After | Joshua | Daniel | Vanessa | Michael |
| --- | --- | --- | --- | --- |
| Bear 1.7 | Dash twice **or** dash mends 10 vigor per foe passed | Three sparks at once **or** sparks chase round corners | Frost reaches 9 m **or** chilled foes stay chilled 5 s | Slam reaches 6 m **or** slam pulls foes in |
| Vine 2.6 | Fifth cut that launches **or** pulls every thread within 4 m | Lantern swing deflects bolts **or** burning foes panic | Ice Path freezes what it touches **or** goes up walls | Throw farther **or** thrown things burst |
| Golem 3.6 | Perfect flip slows time longer **or** leaves a decoy | Little Sun follows him **or** heals inside its light | Glide step leaves an ice double **or** a slippery patch | Brace reflects bolts **or** brace covers the whole family |
| Yeti 4.6 | Wind Run lasts 4 s **or** knocks foes flat | Spark leaves embers on the ground **or** marks twice | Ribbon heavy grabs two **or** freezes on contact | Wheel throw bounces three times **or** stays spinning |
| Gargoyle 5.6 | Rescues at a run **or** first strike always cracks | Little Sun can be thrown **or** splits in three | One shield of ice on whoever is hit next **or** on everyone, thinner | Cannot be moved **or** moves everyone near him when he falls back |

### Keepsakes

Listed with exact effects and hiding places in `data/keepsakes.json`. Examples: *Wolf-hair cord* (Joshua: the pack leader howls when he shatters three in a row, and foes hesitate), *Cricket in a matchbox* (Daniel: chirps near anything hidden), *Half of a dance card* (Vanessa: Skate can be done with anyone), *Pocket flask of hot cider* (Michael: he passes a drink to anyone near him who is nearly caught).

## Being caught

Heroes are never hurt for real. Out of vigor, a hero is **caught**: crystal closes around them to the waist, they can still talk (and complain), and somebody has to take their hand. Hold RB beside them for a moment. Companions do it too, Joshua fastest.

- Control moves at once to the nearest free member of the family.
- If all four are caught the fight starts again from its last checkpoint, with everything found kept.
- On Easy the last one standing cannot be caught.
- A fall costs nothing but a few seconds: back to the last safe footing, with a hand up.

## Opponents

Most fights are against Hollows, which are empty. Bound creatures are freed, not beaten: the thread snaps, they shake themselves, look embarrassed and trot away, and some come back later as friends. All values are in `data/foes.json`.

| Foe | First | What it does | What it asks of you |
| --- | --- | --- | --- |
| **Runner** (Hollow) | Prologue | Circles, darts in one at a time, runs when alone | Do not chase. Turn it with a dodge |
| **Tickler** (bound spider) | 1.2 | Webs a hero from above. Laughing is involuntary | Cut each other loose, burn the web |
| **Wolf** (bound) | 1.3 | A real pack: one in front, two behind | Protect whoever is alone |
| **Moth cloud** (Hollow) | 1.5 | Puts out light, then swarms | Little Sun |
| **Guard** (Hollow) | 2.1 | A tall shield. Blocks everything in front | Behind him, or break the armor |
| **Archer** (Hollow) | 2.2 | Threads of light from high places. Clear warning line | Brace, close the gap, or send it back |
| **Snapper** (bound vine) | 2.4 | Roots a hero and drags them | Burn the root, pull together |
| **Weaver** (Hollow) | 2.5 | Ties foes together with thread. Tied foes share shells and mend | Cut the thread first |
| **Clinker** (bound pebble-folk) | 3.2 | Curls up and rolls. Three together make a bigger one | Chill, then break |
| **Bellman** (Hollow) | 3.5 | Rings. Every ring brings two more or wakes the machine | Silence him with ice |
| **Snowling** (bound) | 4.1 | Hides in drifts, throws, giggles | Heat finds them |
| **Rider** (Hollow) | 4.5 | A lance charge along a line you can see | Stand in front of something solid, then do not |
| **Ledgeling** (bound, small gargoyle) | 5.2 | Stone when you look, quick when you do not | Two people looking different ways |
| **Choir** (Hollow) | 5.3 | Three voices. A hero who listens too long starts to sleep | Break the harmony in the right order |
| **Giant** (Hollow, mini-boss) | 3.5 | Three knots, one on the back, one on the head | Launch Joshua, climb, all roles at once |
| **Twins** (Hollow) | 5.5 | The family. They use your gifts, and never help each other | Reactions. They have none |

### Fair fights

- **Tokens.** Only one, two or three foes may attack the player's group at once (Easy, Medium, Hard). The others move, threaten and set up.
- **Nothing starts off screen without a sound and an edge marker.**
- **Every attack has a readable wind-up** with its own shape and sound, never color alone.
- **Every fight has a twist** (`twist` in the chapter data) that no other fight in that place repeats.
- **No fight is a wall of health.** Ordinary fights last 35 to 110 seconds on every difficulty. Hard adds smarter behavior, faster wind-ups and mending, not larger numbers.
- **Guardians** are three acts of 60 to 150 seconds with a checkpoint between, and the last act is never fighting.

## The family's own minds

In December Michael asked for a family that acts as a team, so companions are full members of the fight.

- **Roles.** Michael goes to whoever is threatened. Vanessa freezes attackers. Daniel keeps the longest safe line. Joshua goes for whoever is caught, then for the back row.
- **Stances.** *Attack*, *Protect* (stay within 4 m of the player), *Stay* (hold a place, a lever or a door). Rescue ignores stance.
- **Setting up.** Companions prefer to leave a mark or a crack for the player to finish, and call it out. When the player cracks something, the nearest companion finishes it if the player has moved on.
- **A share, not a takeover.** Over a fight companions may deal at most 45% of the damage on Easy, 35% on Medium and 25% on Hard. When they reach it they switch to shielding and marking.
- **Never a solver.** They do not open gates, solve puzzles, or say the answer before the hint timer. They will hold a lever, stand on a plate or carry when asked.
- **They live in the world.** They look at what is interesting, warm their hands, sit, trip, fall asleep at camp, and start conversations.
- **They never block.** They step aside, never stand in the camera, never push the player, and reappear quietly if left behind.

## What makes a puzzle here

The kinds, with what the builder has to make once and reuse. A chapter lists which it uses. When a kind comes back it always has something added, and two of the same kind in one chapter are always two steps of one idea.

| Kind | Rule | Hero ideas it uses |
| --- | --- | --- |
| `water` | Sluices, levels, floating things | Ice Path, Ice Block, frozen falls |
| `light` | Beams, mirrors, lenses, lamps in order, shadows with a shape | Little Sun, Ice Block as a lens, Comet |
| `steam` | Pressure through pipes, pistons, lifts, valves | Cloud, Frost to choke, Forge to mend |
| `weight` | Scales, plates, counterweights | Lift, Ice Block (melts), four people standing |
| `sound` | Notes in order, echoes, harmony, silence | Bells struck, frozen or warmed to change pitch |
| `gears` | Turntables, cranks, drives | Lift, Gale, somebody on the crank |
| `timing` | Moving parts, waves, wind gusts | Wind Run, dash, Great Freeze |
| `split` | The family in two places, helping across a gap | Every pair |
| `flame` | Carry a living flame, keep it alight | Daniel, Vanessa's shelter, Michael's back |
| `path` | Read a trail: prints, howls, song, chalk | Looking and listening |
| `hide` | Not being seen or heard | Cloud, crawlways, patience |
| `knots` | Two Binding knots broken within a second | Any two people |
| `climb` | A route up something large, found by eye | Up You Go, Lift, Wind Run |
| `think` | One idea nobody has shown you, all pieces in view | Changes each time |

**Teaching.** Each new idea appears four times: alone and safe, with one complication, under pressure, then mixed with an old one. The chapter data marks these `learn`, `practice`, `press` and `mix`, and the checker verifies the order.

**Stuck is short.** Three hints, then a demonstration (`05-difficulty.md`). There is no state a puzzle cannot be reset from by leaving the room.
