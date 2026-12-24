# Build log

Branch `claude/project-thread-10fwxi`, started from `build/claude` at `9cb4ea8`. (The plan calls the branch `build/longform`; this session may push only to its own.) Built by Claude Opus 5.6 at High.

## Now

Milestone 0, nearly finished. Milestone 1 next: the first finished scene.

## Done and checked

- **Rules engine** (`src/sim`, `src/core`): four heroes, all gifts, six reactions, six Together Moves, All Together, 16 kinds of foe, companions, beats, checkpoints, scenes. `npm test`: 52 tests, 49 passed on `c86b2ce`. The three that failed were changed afterwards and have to be run again (one was a real fault in the saves: a newer copy in a place that could not be read for a moment could win over the newest one).
- **Speed without pictures:** four heroes and six foes at 288 times real time (limit 200).
- **1.1 in gray:** the child, family and teen bots finish it on Easy, Medium and Hard.

## Changed from the plan

- **Branch name,** see above.
- **Old code and old voice lines** were taken out of this branch only. Everything is still on `build/claude`.
- **`main` was merged in, keeping nothing of its game files.** The remote branch already pointed at main's history, and a forced push was refused. `.claude/settings.json` was left out, as the plan asks.
- **Finding a way:** the family walks in the leader's footsteps instead of using a path grid. Bots follow the route and each puzzle's own list of steps. So there is no `npm run nav`.
- **Fights are larger than the plan's lists.** With the planned numbers the bots needed 8 to 17 seconds for the first two fights, and the plan's own table asks for 35 to 100. Small foes now come 1.35, 1.7 and 2 times as many on Easy, Medium and Hard (`foeCount` in `tuning.json`), and ordinary shells are 35% stronger. Large foes are as planned.
- **Saves carry the clock in their number** instead of a separate pointer to the newest copy.

## Waiting for a person

- Joshua's new model: Michael's choice, on the card in the thread "Make game characters with Meshy". The old model stands in.
- Which Mac mini and which iPad the family has.

## Known faults

- **Model time is far under the plan.** The family bot needs about 4 minutes for 1.1 and the plan says 9.8. The plan's figure counts a person looking around, listening and thinking; the bot hardly does. Neither is a real person's time. To be settled with a real playing time if Michael gives one, and with the plan's reserve pieces.

## Credits spent

- Meshy: 0 in this thread (901 before it). Fish Audio: 0 in this thread.
