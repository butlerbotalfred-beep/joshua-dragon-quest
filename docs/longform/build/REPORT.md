# The Royal Dragon Rescue, long form: what was built and what is known about it

December 25, 2026. Branch `claude/project-thread-10fwxi`, draft pull request 5. Nothing was merged, published, bought or installed.

**In one breath:** the whole planned game is there and can be played from the first night to the festival. Test players made of rules finish all of it. **No person has played it, and nobody has listened to it.** Strict readers of the pictures say that nearly every place still has faults. It is shorter than the plan by the only clock we have.

## How to play it

- On a computer with the repository: `npm start`, then open the address it prints. Nothing has to be installed.
- On the Mac Studio lies a timed part (prologue and Great Woods, Medium, with a clock): `/Users/AlfredOS/Worlds Beyond/royal-dragon-rescue-timed`, file `tools/mac/Play the timed part.command`. It was brought up to date on December 25 (`c682544`; its chapters are the same as in the final version).

## What was built

- **48 chapters in seven places and 5 side adventures**, an opening film, and the names at the end.
- 100 puzzles, 45 fights, 25 acts with guardians, 26 rides and chases, 82 scenes, 9 friends, 18 story stones, 100 berries, 24 keepsakes, 40 lessons, 15 Guardian Trials.
- **About 1,600 spoken lines** with placeholder voices, own effects and beds of sound for every place, 11 pieces of music that existed before.
- **Three difficulties** with sliders, one to four players, a firefly for a small child, controller, keyboard and touch.
- Accessibility: captions in three sizes, spoken menus, high contrast, slower play, one hand, no spiders, gentler shadows, less shaking.
- Saves in three slots with checks and copies, a file to carry them to another device, and an optional copy on the Mac.

Michael's three wishes of December 24 are in: his original wording in 6.7, the reunion lines and the embrace in 7.1, and the timed part.

## What was checked, and how

The final version of the game is `d103b87`. All of these ran on it or on `c1e2db9`, which is the same game except for one repair in 5.6; everything about 5.6 was then checked again. "Finished" always means by a test player, never by a person.

| What | Result |
|---|---|
| Every chapter on Easy, Medium and Hard, alone | 159 of 159 finished |
| The same with two players | 159 of 159 |
| The same, saved and loaded again at every checkpoint | 159 of 159 |
| From twelve different starts, clumsily, on every setting | 1,908 of 1,908 |
| From eight different starts with two players, Medium and Hard | 848 of 848 |
| With every other lesson and every keepsake than the usual ones | 2,451 of 2,451 finished |
| Ten minutes of nonsense, then somebody sensible takes over | 212 of 212 |
| Easy with only the stick and two buttons | 53 of 53 |
| Gates and puzzles, solved after a mess was made of them | 108 of 108 |
| Scenes and talks; endings and names | 121 of 121; 11 of 11 |
| Keepsakes a searching player can find | 24 of 24 |
| Every chapter opened in the real page, with a reload | 53 of 53 |
| Every chapter played whole in the real page | 53 of 53 finished, no error |
| Every button on controller, keyboard and touch | all work on the three devices, in play and in every menu |
| 106 chapters opened one after another | memory does not pile up |
| Two-hour sitting | 2.0 hours of game time in one page, 27 chapters, no error; memory 86 MB at first, 103 MB at the end |
| All rule tests | 278 of 278, run by a separate checker |

**The plan's list of 1,549 promises stands like this:**

| State | Lines | What they are |
|---|---|---|
| Passed | 973 | nothing they depend on has changed since |
| Passed, but on an earlier version | 205 | mostly fights (109), guardian acts and trials (57) and weights (32); not measured again since |
| Did not pass | 193 | 105 pictures, 59 fights and guardian acts, 21 weights, 4 sheets of figures, 4 others (length, first load, one group of voices, silent texts) |
| Open | 178 | 106 scenes and tales that pass the machine's part but still want an eye and an ear, 53 playing times, 9 for people to judge, 7 for Michael's own machines, 3 for the eye |

The full list, one line for each promise of the plan, is `evidence/matrix.md`.

## What did not pass

**Pictures.** The strictest check asks whether a stranger would take a picture for a finished commercial game. In the last reading 1 of 106 views passed, and 3 of 7 sheets of figures. Most faults named there were repaired afterwards; the repaired pictures have been looked at by the builder, not read again by a fresh judge. The open list is in `evidence/art.md`.

**Length.** All chapters together take the test players 3.6 hours of model time (Easy 4.1, Medium 3.6, Hard 3.6). The plan's row wants six.

**Fights that are over sooner than the plan's table wants.** Every one is shorter, none is longer. They were not stretched with more health, because Michael ruled that out.

| Setting | Measured on version | Fights outside the table (seconds) | Guardian acts outside the table (seconds) |
|---|---|---|---|
| Easy | `e1a5681`, a few on `2c47c22` and `882a861` | 10 of 45: 1.1F1 30, 1.1F2 30, 1.2F1 22, 1.2F2 24, 1.3F1 29, 1.4F1 28, 1.5F1 34, 2.1F2 33, 2.4F1 34, 5.2F2 34 (wanted: 35 or more) | 8 of 25: in 1.2, 1.7, 2.6, 3.5, 3.6, 4.6 (two), 5.6; 18 to 43 (wanted: 45 or more) |
| Medium | the same | 6 of 45: 1.3F1 34, 1.4F1 27, 2.1F2 25, 3.2F1 34, 5.3F1 32, 5.4F2 29 (wanted: 35 or more) | 13 of 25: in 1.2, 1.7 (two), 2.6 (two), 3.5, 3.6, 4.6 (two), 5.6 (two), 6.6 (two); 33 to 69 (wanted: 70 or more) |
| Hard | `0083bb3` | 10 of 45: 1.3F1 40, 1.4F1 26, 2.1F2 33, 2.4F1 38, 3.2F2 38, 5.1F1 39, 5.4F1 40, 5.4F2 38, 5.5F1 28, 5.55F2 38 (wanted: 40 or more) | 12 of 25: in 1.2, 1.7, 2.6 (two), 3.5, 3.6 (two), 4.6, 5.6 (two), 6.6 (two); 29 to 85 (wanted: 90 or more) |

All 15 Guardian Trials are inside their limits (`0083bb3`). Since these versions the numbers of the fights have not changed. What changed: in 3.5 nobody can be thrown out of the hall any more, in 5.6 whoever falls far is brought back, and on Easy the family helps while X is held.

On Hard a quick test player starts a fight again .1 times in a chapter. A clumsier one, tried from twelve different starts in every chapter, does so about .2 times, and about .5 times in the nine hardest chapters. The plan wants .4 to 1.2, so in that respect most of Hard is easier than planned.

**Weight.** On High one of 106 views is over the plan's limits by nine draw calls (7.1-wide, 259 where 250 are allowed). On Medium 31 of 106 draw more than the plan allows (150 draw calls, 700,000 triangles); the heaviest are s2, 5.1-wide, 4.3-wide and 5.5-wide. The first start fetches 31 to 33 MB in 610 to 690 files where the plan hoped for 30 MB in 40.

**Voices.** 97.9 percent of the lines are read back word for word by a machine; the plan wants 98. Ten longer texts for grown-ups are silent in the spoken menus.

## Faults found late

These were found by playing the whole game in the real page and by starting every chapter from many different places, alone and with two players. The earlier checks could not see them. They show why a person should play it:

- In 2.2 the picture was lost for good when Michael's grip on the bridge slipped.
- In 5.6 one could slide down the outside of the tower and not come back, and after a fall in the middle of the fight one could be cut off behind the gaps in the stair.
- Everybody who stood still bowed deeply every four seconds, in the whole game.
- In the reunion in 7.1 the Keeper sat half inside the doorstep.
- A sound in the first side adventure stopped the page for a moment.
- In 1.2 the bundle Michael needs against the Old Lady could fall two floors down and stay there. The fight could then not be finished.
- In 2.6 on Hard somebody who was caught below a ledge was never freed, and one could climb onto the coils too early.
- In 2.6 with two players, the second one stayed behind for good at a gap only Joshua can cross.
- In 2.2 nobody turned the crank when the leader hung in the basket, and somebody sent across the gorge never arrived.
- In 3.5 whoever had chosen the lesson "Three at once" for Daniel could not open the listening door. The two-hour sitting found it.
- In 6.6 somebody who was caught could lie under the great dragon, where nobody reached them.
- A slow menu could open twice, so that "back" seemed to do nothing.
- With movable touch buttons, a tap on "Done" also pressed the menu underneath.

All are repaired. Three new checks look for more of the kind: all 53 chapters from end to end in the real page (`npm run whole`), each one from many places (`npm run starts`), and each one with every other lesson and keepsake (`npm run choices`).

## What only people can judge, and nobody has

- Whether it is fun, for Joshua, for Daniel, and for grown-ups.
- Whether it looks good. Only Michael can say that.
- How long it takes a real family. The plan counts about 7 hours; the test players need 3.6 hours of model time and never look around.
- The voices, the music and the mixing. Machines measured loudness and read the words back; nobody listened.
- Speed on the Mac mini and the iPad, the controller on the iPad, and saves on the iPad after a week. The Mac Studio showed 51 to 59 frames a second, with long freezes at the first fight; a warm-up was added since and has not been measured there.
- Whether 3.7 and 4.35 are too frightening for a small child. A grown-up should see them first.

## What changed from the plan, and why

- **Fights:** with the plan's starting numbers they were over in 20 seconds and nobody was ever caught. Foes hold out longer now, hit harder, and learn a blow that is only repeated.
- **One button:** the plan wants one button to lose often on Medium. It still wins there, because of the plan's own rule for finishing a cracked foe. On Hard it mostly loses.
- **On Easy**, whoever lets go of everything in a chase on foot is taken by the hand.
- **The next chapter is not fetched ahead** while the one before is played. Each chapter loads behind its picture.
- **A stick and two buttons on Easy:** whoever holds X where another button would be needed is helped by the family. The buttons on a touch screen can be moved.
- **Files:** nothing is bundled, so the first start fetches more than 600 small files instead of 40.
- About forty smaller simplifications are listed chapter by chapter in `LOG.md`.

## What it cost

- **Meshy:** 1,518 of the 1,530 credits the build allowed itself. No more models or movements were made after that.
- **Fish Audio:** down to about 20,000 credits, which is the reserve. Ten longer texts for grown-ups therefore stay silent in the spoken menus.

## What could come next

1. Somebody plays the timed part. Its clock decides whether the twelve reserve pieces in `10-content-budget.md` are needed.
2. `bench.html` is opened on the Mac mini and the iPad and its button pressed once.
3. Another round on the pictures, starting with the list in `evidence/art.md`.
4. The family's own voices, if they want to record them.

## Three questions only Michael can answer

1. Which Mac mini and which iPad will the family play on?
2. Does the Meshy plan renew? If so, more models and movements are possible.
3. Would the family like to record their own voices?
