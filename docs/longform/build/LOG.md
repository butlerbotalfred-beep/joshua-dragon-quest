# Build log

Branch `claude/project-thread-10fwxi`, started from `build/claude` at `9cb4ea8`. (The plan calls the branch `build/longform`; this session may push only to its own.) Built by Claude Opus 5.6 at High. Draft pull request 5. Never merged or published by Claude.

## Now

Milestone 3, the Caverns. All seven chapters are playable in plain shapes. Drawing them is next.

| Place | Playable | Drawn | Heard | Judged by a fresh reader |
|---|---|---|---|---|
| 1 Whispering Woods, with the prologue | yes | yes | yes | 1 of 16 views passed; corrected since, not judged again |
| 2 Canopy | yes | yes | yes | 0 of 14 views, twice |
| 3 Caverns | yes | no | no | no |
| 4 to 7, side adventures | no | no | no | no |

"Playable" means that the bots finish it on Easy, Medium and Hard, with one and with two players, after ten minutes of nonsense buttons, and from a saved game. **No person has played any of it, and nobody has listened to the sound.**

## Checked

- `npm test`: 73 of 73 at `0d5b5ca`. Bots for 0 to 2.7 at the same commit: 90 of 90 runs finished.
- Bots for 3.1 to 3.7: all finished at `3846bdc` or shortly before it.
- Model time, family bot on Medium, in minutes: 0 5.5, 1.1 3.9, 1.2 3.1, 1.3 3.7, 1.4 2.8, 1.5 6.5, 1.6 4.8, 1.7 5.7, 2.1 2.4, 2.2 4.5, 2.3 2.5, 2.4 4.3, 2.5 3.9, 2.6 3.5, 2.7 4.9, 3.1 2.7, 3.2 3.4, 3.3 4.0, 3.4 4.8, 3.5 4.2, 3.6 5.6, 3.7 5.6.
- Mac Studio (M4 Max) at `2135379`: Chrome 52.9, 59.2, 59.3 and 53.2 frames a second in the four test scenes; Safari 51.4, 59.2, 59.2 and 58.4 the second time round. Freezes up to 1.0 s in Chrome and 19.5 s in Safari's first fight. A warm-up has been added since and has not been measured there.
- **Not measured:** the Mac mini, the iPad, the controller on the iPad, any real playing time.

## Changed from the plan

- **Branch name,** see above. **Old code and old voice lines** were taken out of this branch only. `main` was merged in, keeping nothing of its game files.
- **Finding a way:** the family walks in the leader's footsteps instead of using a path grid. So there is no `npm run nav`.
- **Fights are larger than the plan's lists** (`foeCount` in `tuning.json`): with the planned numbers they were over in 8 to 17 seconds.
- **Joshua's new model** was made from a drawing by Fish Audio, because Meshy declined the first two drawings. The baker's model is a man with a mustache; the voice note says "a big woman".
- **One shadow map** that follows the player instead of several.
- **Meshy:** the build allowed itself 1,530 credits in all and has used 1,518, 617 of them for the second batch of characters and the horse. No more models can be made.

### Made simpler than the plan says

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
- Hatchlings have no moving jaw and do not blink. The Keeper has no cape.
- Of the plan's sound list, the forty breaths for each hero are not made.

## Known faults

- **Model time is far under the plan's minutes.** The plan counts a person who looks around, listens and thinks; the bots hardly do. Neither is a real person's time.
- Draw calls over the limit of 250 on High: 1.4 wide 328, 2.4 play 269, 2.5 play 291, 2.6 play 252.
- Pictures, from the two readings of the Canopy: limbs and platforms without a visible support, ropes and logs that end in the air, people hidden behind each other in 2.1 and 2.4.
- 3.1 is short, and the child bot falls off the lift often on Easy.

## Credits

- Meshy: 1,518 of 1,530. Fish Audio: about 122,000 left on December 24; 20,000 are kept back. The voices still to be recorded need about 33,000.
