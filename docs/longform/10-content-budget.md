# How much there is, and how long it takes to play

## What is in it

Counted from the plan's own data by `node tools/make-budget.mjs` and `tools/check-plan.mjs`. The same count, taken from the finished game by the bots, must match (`12-test-matrix.md`).

| Place | Chapters | Fights | Puzzles | Guardian acts | Rides | Scenes and talks | Checkpoints | Spoken lines |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Prologue | 1 | 1 | 1 | 0 | 0 | 4 | 7 | 76 |
| Great Woods | 7 | 9 | 15 | 4 | 3 | 14 | 41 | 145 |
| Treetop Canopy | 7 | 7 | 17 | 3 | 3 | 13 | 40 | 117 |
| Scorched Caverns | 7 | 6 | 15 | 4 | 2 | 11 | 38 | 111 |
| Frostpeak | 8 | 6 | 16 | 3 | 4 | 14 | 45 | 136 |
| Craglands | 9 | 13 | 13 | 3 | 2 | 16 | 52 | 122 |
| Beneath the castle | 8 | 3 | 7 | 8 | 6 | 13 | 41 | 237 |
| Festival | 1 | 0 | 0 | 0 | 0 | 5 | 7 | 85 |
| Five side adventures | 5 | 0 | 16 | 0 | 6 | 10 | 28 | 26 |
| Anywhere: letters, fireside, barks, recaps | | | | | | | | 280 |
| **All** | **53** | **45** | **100** | **25** | **26** | **100** | **299** | **1,335** |

Besides: 100 gold berries, 18 memory stones, 24 keepsakes, 9 friends to find, 22 ways to move or act (8 gifts of the heroes, 4 of the hatchlings, 6 Together Moves, All Together, holding hands, *Stay* and Daniel's crawl), 6 reactions, 16 kinds of foe, 5 guardians and the Dragon, 20 lessons (five for each hero, each a choice of two), 6 letters played as other people, one main ending with three things that add to it, 15 Guardian Trials that are not counted in the hours.

(The checker's report counts the main story by itself: 84 puzzles, 20 rides, 90 scenes and talks. The side adventures have the other 16, 6 and 10. A long puzzle in two halves counts twice in both. The spoken lines here are recordings. 1,330 lines are written, and five more recordings come from lines that several people say together.)

**Nothing on this page may be made smaller without saying so.** If something is cut or merged, it goes in `docs/longform/build/LOG.md` under "Changed from the plan", with the reason and what took its place, and into the next report to Michael.

## What has to be made

| | How many | Made by |
| --- | --- | --- |
| Characters and creatures with a skeleton | 6 people, 6 dragons, 5 guardians, 16 kinds of foe (built from about 9 bodies), 5 festival people, wolves, owls, ravens, clinkers | Meshy, code, or the old models: `data/assets.json` |
| Movements | About 40 shared, 30 made or mixed in code, 18 for small dragons, 12 for the great one, 6 for each guardian | `07-art.md` |
| Kits | 7 | Scripts |
| Surfaces | About 24 | Scripts |
| Kinds of light | 28 | `data/looks.json` |
| Things to hold, find or fix | 24 modeled, the rest from kits | Meshy or code |
| Drawn pictures: journal, map, memory stones, loading | 45 | Meshy's picture model, or drawn in code in the style of Daniel's chalk |
| Effects | 19 families | Code |
| Sounds | 47 families, 565 short files, 23 beds | Fish Audio |
| Recorded music | 11 tracks, about 25 minutes, all there | `assets/audio` |
| Small score | 1 song in 9 forms, about 14 cues | Code, from recorded single notes |
| Screens | Title, slots, settings (5 pages), pause, journal (goals, map, album, stones, moves), camp, lessons, keepsakes, scene captions, grown-ups' page, credits | HTML |

**Sizes.** Voices about 60 MB, recorded music 24, effects and beds 60, people and creatures 110 with their iPad copies, kits and things 45, textures 80. About 380 MB in all, never more than 600, and no single file over 20 MB. The raw models are not in the repository.

## How long it takes

`tools/check-plan.mjs` adds up every beat of every chapter: walking at the real speed over the planned distance, puzzle steps, fights, rides, scenes at the length of their lines, looking about, and trying again.

| Hours, first time through | Child, Easy | Family, Medium | Teen, Hard | Medium, nothing hidden found |
| --- | ---: | ---: | ---: | ---: |
| Main story | 8.6 | 7.1 | 6.5 | 6.4 |
| With the side adventures | 9.6 | 7.8 | 7.2 | 7.1 |

Minutes for each place, Medium: woods 73, canopy 67, caverns 65, Frostpeak 70, Craglands 74, beneath 64, festival 12, side adventures 42. A chapter takes 7 to 15 minutes, which is one sitting before bed. The full table is in `tools/plan-report.md`.

**How far to trust this.** It is arithmetic, not play. The same sums applied to the old Level 2 come out about 17% longer than its bot needed (about 9 minutes). Taking 17% off gives about 6 hours for a family on Medium and 7.3 for a child on Easy. So the target of 6 to 10 hours is met, **with little to spare on Medium.** Nobody has ever timed a person playing any version of this game.

**How it is checked, in this order:**

1. Bots play every chapter as it is finished. Their time is compared with the plan's. More than 25% out in either direction: find out why before going on.
2. When the first place is finished, a real person's time, if Michael gives one. That sets the scale for everything after it.
3. At the end, the family bot's total on Medium for the main story must be **6.0 hours or more**, without counting fights it had to repeat, without waiting, and with at most 12% of the time spent walking where nothing happens.
4. If it is under, add from the list below, in order. **Never** add health, longer corridors, more waves, slower doors or things to collect.

## In reserve

Twelve pieces, designed now so that nobody pads later. Each has an idea that is nowhere else in the game. About an hour altogether. Lines for them are to be written in the manner of `script/`, a dozen each at most.

| | Where | What happens | Why it is worth having | Min |
| --- | --- | --- | --- | ---: |
| 1 | 5.3, before the clockwork | **The Map Room.** A model of the Watch City on a table. Move a tower on the model and the real one turns outside the window. Plan a way at the table, then walk it, with one person left behind to move the last piece | Plan, then do. The view from above and the walk below are the same place | 7 |
| 2 | 1.3, after the wolves | **The Cub.** A wolf cub is on the wrong side of four snares of thread. Joshua draws the thread's attention, Vanessa freezes the jaws, Michael holds, Daniel crawls | The first time all four must act at once for somebody else. The cub is with the pack in 5.55 | 5 |
| 3 | 2.3, evening | **The Night Market.** Owl stalls at the ends of long ropes. Everybody wants something that somebody else has. Six swaps, any order that works | Talk and movement instead of fighting. Ends with a whistle that calls the basket lift | 6 |
| 4 | 3.6 to 3.7 | **The Echo Stair.** Steps that exist only while a note is ringing. Two bells, two people, and a third one climbing | Builds up the song that the next chapter needs | 5 |
| 5 | 4.2, below the falls | **The Rescue Post.** A hut, an open logbook, three sets of tracks that the wind is rubbing out. Bring three mountain guides home on a sledge | Reading the snow. The logbook's last entry is about Vanessa's mother | 6 |
| 6 | 6.1 to 6.2 | **Inside the Walls.** The family is split between two servants' stairs, hearing but not seeing each other. They open panels for one another by knocking | The boys' own knock from the prologue. Nobody talks in it, on purpose | 6 |
| 7 | 5.1 | **The Postern.** Four ways into a guarded gatehouse, one for each. They meet in the middle, and the player chooses the order | The first time the player plans a raid | 6 |
| 8 | 2.4 to 2.5 | **The Storm Shelf.** An open ledge in thunder. Count between the light and the sound, and cross when the answer is right | Daniel counts out loud, and he is good at it | 5 |
| 9 | 3.2 to 3.3 | **The Iron Ferry.** A raft on slag with four ropes. Each gift moves it in one direction | Steering as a family, badly at first | 5 |
| 10 | 4.6 to 4.7 | **The Long Dark Slide.** Ice tunnels with windows on the sky. Three forks, three different ways down | Joy, straight after a sad chapter | 4 |
| 11 | 1.7 | **Nineteen Ways Up.** The Grandfather Tree as a free climb with no single way | For people who like to climb. All of the woods seen from the top | 5 |
| 12 | 7.1 | **The Fiddler's Count.** A dance in three where each partner leads differently: the Golem heavy, the Owls early, Samson asleep | The song in the player's own hands | 4 |

## Money

| | Has | Needs | If it runs out |
| --- | --- | --- | --- |
| Meshy credits | 1,680 on December 23, of which 1,558 are spent: 941 on the main cast and 617 on the first things after it. So about 120 are left, unless the plan has refilled | About 620 for everything still marked A, and 1,060 more for everything marked B or C, both with second tries | The free fallback in each row of `data/assets.json` |
| Fish Audio credits | 250,000, and it seems to refill each month | 229,000 | Free library, fewer second takes |
| Suno downloads | 0 | 0 | |
| Anything else | | Nothing | **Nothing may be bought without asking** |
