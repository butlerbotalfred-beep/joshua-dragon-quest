# Build log

Branch `claude/project-thread-10fwxi`, started from `build/claude` at `9cb4ea8`. (The plan calls the branch `build/longform`; this session may push only to its own.) Built by Claude Opus 5.6 at High. Draft pull request 5. Never merged or published by Claude.

## Now

Every chapter of the plan can be played from beginning to end, is drawn, voiced and sounded: 48 chapters, 5 side adventures, the opening film and the names at the end. The three rounds of Milestone 10 (balance, beauty, speed) have been gone through once; what is still open is in `REPORT.md`.

| Place | Playable | Drawn | Heard | Judged by a fresh reader |
|---|---|---|---|---|
| 1 Whispering Woods, with the prologue | yes | yes | yes | read twice, corrected since |
| 2 Canopy | yes | yes | yes | read twice, corrected since |
| 3 Caverns, 4 Frost Peaks, 5 Craglands | yes | yes | yes | read twice, corrected since |
| 6 Beneath, 7 the festival, side adventures | yes | yes | yes | read twice, corrected since |

In the last strict reading 1 of 106 views passed, and 3 of the 7 sheets of figures (`evidence/art.md`). Most faults named there have been repaired since, and the repaired views have not been read again. "Playable" means that bots finish it on Easy, Medium and Hard. **No person has played any of it, and nobody has listened to the sound.**

Around the chapters: the map with side adventures and fifteen Guardian Trials, 40 lessons, 24 keepsakes, 18 story stones as shadow plays, the album, the boys' crayon map, 47 recaps after a day away, one page for grown-ups, all accessibility switches, the Little Helper (a firefly for a small player), and up to four players who join by controller, touch or keyboard.

## Checked

- Every check with its commit is a line in `evidence/matrix.md`; the summary is in `REPORT.md`.
- Two bots together: every chapter on all three settings; 156 of 159 runs finished at the first try, the other three after repairs (`7dcbbb3`).
- Balance: `evidence/balance/<chapter>.json`, made by `npm run balance`. Trials: 15 of 15.
- Mac Studio (M4 Max) at `2135379`: Chrome 52.9, 59.2, 59.3 and 53.2 frames a second in the four test scenes; Safari 51.4, 59.2, 59.2 and 58.4 the second time round. Freezes up to 1.0 s in Chrome and 19.5 s in Safari's first fight. A warm-up has been added since and has not been measured there.
- **Not measured:** the Mac mini, the iPad, the controller on the iPad, any real playing time.

## Changed from the plan

- **Branch name,** see above. **Old code and old voice lines** were taken out of this branch only. `main` was merged in, keeping nothing of its game files.
- **Finding a way:** the family walks in the leader's footsteps instead of using a path grid. So there is no `npm run nav`.
- **Fights are larger than the plan's lists** (`foeCount` in `tuning.json`): with the planned numbers they were over in 8 to 17 seconds.
- **Joshua's new model** was made from a drawing by Fish Audio, because Meshy declined the first two drawings. The baker's model is a man with a mustache; the voice note says "a big woman".
- **One shadow map** that follows the player instead of several.
- **Meshy:** the build allowed itself 1,530 credits in all and has used 1,518, 617 of them for the second batch of characters and the horse. No more models can be made.

- **Michael's three changes of December 24:** 6.7 has the original wording exactly; in 7.1 Renee and the Keeper say their lines of November 23 and embrace; a timed part (prologue and Great Woods with a clock) lies ready on the Mac Studio.
- **Difficulty** (December 25). With the plan's starting numbers fights were over in about 20 seconds, nobody was ever caught, and pressing one button won everything on every setting. Changed: foes hold out about one and a half times as long on Medium and Hard, and hit 2.4 and 2.2 times as hard; companions finish a cracked foe later; a foe learns a blow that is only repeated (`sameOld`); 34 fights have line-ups of their own for a setting (`on` in `chapters.json`), with other kinds mixed in rather than crowds of one kind; guardians are helped by foes when a knot has come loose (`helps`). Quiet guardian parts were left as they were.
- **Two rows of the difficulty table are not met.** The plan wants a player who presses only one button to lose more than half of the fights on Medium, and one who never changes hero to lose a third there and everything on Hard after 1.7. On Medium both still win nearly every fight, because the plan's own pair rule lets one hero finish a cracked foe with three more hits, and companions help. On Hard one button mostly loses, and careful play with one hero still wins some. Making them lose on Medium would mean taking that rule away.
- **Trials** keep lighter numbers of their own (`trial` in `tuning.json`): they are short and already have a strict rule.

### Made simpler than the plan says

(All seven places and the side adventures have been compared with the plan. What was missing and mattered was built on December 25: in 6.5 a Giant stands in the last run on Hard, in 5.3 the clock runs backward on Hard, in 5.7 the walls get up again on Hard, in 5.1 a ledgeling takes the sandwich, in s1 he can be a tree, and the journal shows a moving chalk picture of every move.)

- 1.2 Hard: a log has to be hung again; no tickler webs anything a second time.
- 1.3: the wrong way in the fog on Hard is only an event. 1.5 Hard: the shadow bridge does not drift with the moon.
- 1.6: gate three uses Michael alone. No sparks to turn the Bear's head, no feint on Hard.
- 1.7: on Hard no stones are thrown back; Easy has no shorter acts.
- 2.1: no gaps in the wall on Easy. 2.2 Hard: bolts do not curve. 2.3 is lit as dusk, not amber afternoon.
- 2.6: wandering off ends the Comet run instead of a flinch. 2.7: the thread cannot win the race. Speedy does not steal Joshua's hat.
- 3.1: the lift stands still in the rules and the walls move past it. Four floor vents, not three.
- 3.2: three clinkers do not pile into something with fists, and on Hard they do not throw coal.
- 3.3: no fourth load on Hard. The steam-riding shortcut to the whistle is a shelf above the piston.
- 3.4: on Easy ducking is helped, not skipped. The fork is one road with two sets of things on it, not two roads.
- 3.5: the Giant does not grab. The Bellman comes back on Hard only.
- 3.6: ice slides in a groove; the last stretch is Joshua's dash to a lever; two bands on each wrist; Joshua breaks the third knot alone.
- 3.7: on Hard the thread hears the lantern's chime; nothing else is harder about the tunnels.
- 4.4: the thumb harp lies on the balcony, not on the chandelier; the dance does not open a door. 4.5: no brake among the parts of the sledge; the Riders do not learn on Hard. 4.7: on Hard ice walls last four seconds, not three.
- 5.1: lamps bring back water and wind, but no street opens. 5.2: on Hard the mirrors turn when nobody looks, but nobody is seen turning them; the great beam is not seen stopping the ranks on the road. 5.3: the order of the three voices goes by place, not by high and low; the four guardians who hear the bells are heard, not seen.
- 5.35: the story stone lies inside the memory, not on the pendulum. 5.4: three prompts, not four. 5.55: Old Vine lifts all four, not two; no Giant among the foes. 5.7: the walls are held for 40 to 55 seconds, not 60.
- 6.5: Wind Run is not asked for in the last run. 6.8: Easy and Hard differ only as on every ride. 7.1: no deer in the crowd.
- s3: the three rooms come in a fixed order. s5: most steps need one hatchling, the saucepan needs all four.
- Hatchlings have no moving jaw and do not blink. The Keeper has no cape.
- Of the plan's sound list, the forty breaths for each hero are not made.

## Known faults

- **Model time is far under the plan's minutes.** The plan counts a person who looks around, listens and thinks; the bots hardly do. Neither is a real person's time.
- **Over the limits on Medium** (150 draw calls, 700,000 triangles) in about 30 of 106 views. Heaviest: s2 (1.46 million), s2-wide 1.19, 5.1-wide 1.1, 4.3-wide 0.99, 6.1-wide 0.93; most draw calls 2.5 (212), 6.1-wide (193), 2.4-play (187), 2.6-play (186). On High one view of 106 is over (7.1-wide, 259 draw calls where 250 are allowed).
- First load in the prologue: about 31 to 33 MB where 30 was the goal, and some 700 small files where the plan hoped for 40 (nothing is bundled; each line of speech is a file).
- The plan wanted the next chapter fetched quietly during the one before. That was not built; each chapter loads behind its picture.
- Michael's cape lets his armor through in some poses (5.1, 7.1).
- The opening film is a little loud: -15.4 LUFS where -16 is the upper end.

### Faults that came in during the build and are repaired

- After the prologue the next chapter did not open in the real menus, although every test player passed: they never used the menus. Checks that press real buttons were added (`npm run browser -- controls`, `access`, `all`, `again`).
- Chapters left their pictures behind in memory: over 1 GB after a few places. Now 67 to 143 MB over 106 chapters in a row.
- With fingers one could not change hero, ask the way or go back in some menus.
- On Easy the plan wants every ride to arrive even if nobody presses anything. The three chases on foot (1.6, 2.7) did not: now whoever lets go for three seconds is taken by the hand and runs with the others.
- The bookmarks for 7.1 photographed the dark hall of the last scene. The game itself was right.

- In 2.2 the picture was lost for good when Michael's grip on the bridge slipped: an event of the same name moves the whole world in 3.7. No bot in the rules could notice. Since then `npm run whole` plays every chapter from end to end in the real page, fumbles on purpose, and watches the eye, the heroes, the sound and every error (`f090844`).
- Everybody who stood still bowed deeply every four seconds, in the whole game: small movements piled up on bones that the clip does not write (`413dbff`).
- In 7.1 the Keeper sat half inside the doorstep. In 3.5 on Hard whoever was thrown over the Giant could land outside the hall.
- "Finishable with a stick and two buttons on Easy" was not true. Now it is: held long enough, X lets the family help with whatever needs another button (`npm run bots -- all --simple`).
- Two sounds were asked for with a number that is none, which stopped the page's step (s1). `npm run sounds` now plays all chapters against a desk that refuses such things.
- From `166b0d3` to `ee6d6e6` the difficulty settings that are words or lists arrived as "not a number": the pair rule and the hints did not work on any setting. A test now compares every value.
- In 5.7 the fight round the last egg could go round in circles on Hard: the walls took back more warmth than four people could give. In 2.5 and 5.7 the weavers mended without end; their thread wears thin now. In 2.5 the moving hedges stopped wherever they were and could stand in the way.
- In 4.6 the game stopped when Joshua was still on the Yeti's back as the bell fell.
- In 5.1 the family could be knocked into a ditch and stay there; in 5.2 and 6.5 a small child on Easy could not break a ledgeling that has turned to stone; in 4.1 the buried door opened too early; in 2.5 the moving hedges could close on somebody; in 2.6 companions stayed below while the leader was up on the coils.
- Found by playing whole in the real page and from many starts (`npm run whole`, `npm run starts`): in 2.2 the picture was lost for good when Michael's grip slipped, nobody turned the crank when the leader hung in the basket, and somebody sent across the gorge never arrived; in 5.6 one could slide down the outside of the tower; in 1.2 the bundle needed against the Old Lady could fall two floors down and stay there; in 2.6 somebody caught below a ledge was never freed on Hard, the coils could be climbed too early, and with two players the second one stayed behind at a gap only Joshua can cross. A tap on "Done" while moving touch buttons also pressed the menu underneath. Everybody who stood still bowed every four seconds.
- Found by playing every chapter with every other lesson and keepsake (`npm run choices`), which no check had done before the two-hour sitting stuck in 3.5: whoever had chosen "Three at once" for Daniel moved a bell three steps with one shot, so the listening door could not be opened; in 6.6 somebody caught could lie under the great dragon where nobody reached them; in 5.6 whoever fell from the tower in the middle of the fight could be cut off behind the gaps in the stair, and is now pulled up again.
- A slow menu could open twice on top of itself, and one press of "back" then seemed to do nothing.
- What a chapter needs and what has gone over an edge comes back to its place when nobody is on the floor where it lies.
- The letter A in button hints was drawn too large and on a line of its own.

## Credits

- Meshy: 1,518 of 1,530. Fish Audio: about 20,167 left on December 24, which is the reserve. Nothing more can be generated in either without using it.
