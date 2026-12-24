# What is tested, and what counts as proof

`node tools/matrix.mjs make` builds the matrix from the plan's own data: **1,549 rows** at the time of writing. The build keeps it in `evidence/matrix.json` at the top of the game (`GAME_ROOT=. node docs/longform/tools/matrix.mjs …`, or `npm run matrix`), with a page to read beside it. Because the rows come from the data, a chapter, fight, puzzle or scene cannot be forgotten, and one that disappears is reported by name.

| Area | Rows | What they ask |
| --- | ---: | --- |
| Chapters | 215 | Each of the 53 finished on each of the three settings by all three bots. Every planned beat happens and nothing else. The whole story in one go on each |
| Checkpoints | 159 | Every lantern in every chapter, on every setting: save, close, load, same state, go on, finish. 299 lanterns, 897 loads |
| Progression | 80 | Every gate can be passed by what was learned before it. Each of 22 abilities is learned once, needed, and used again. Lessons after every guardian |
| Playing time | 54 | Each chapter within 25% of the plan. The main story 6.0 hours or more by the rules |
| Fights | 172 | 45 fights on 3 settings, 6 reactions, 16 foes, 15 Guardian Trials. Inside the table in `05-difficulty.md` |
| Guardians | 75 | 25 acts on 3 settings. Warnings long enough. Every one ends in kindness |
| Puzzles | 100 | Solved from every state they can be left in. Four hints each. By sight alone and by sound alone |
| Rides | 26 | Finished on all settings, and on Easy by somebody who does nothing |
| Scenes | 149 | 88 scenes: watched and skipped end the same, every line heard and captioned. 18 talks, 18 tales, 24 kinds of bark: at the right moment, never over the story |
| Endings | 11 | Each of the three additions, together, alone and none. Four names. Going back afterward |
| Secrets | 27 | 100 berries, 18 stones, 24 keepsakes, 9 friends: reachable, saved, counted once |
| Saves | 12 | 1,000 closings, full, blocked, damaged, older, newer, two tabs, file, slots, the old games' saves |
| Controls | 17 | Controller, keyboard, touch: every action, every menu, changed buttons, unplugged. By hand on each machine |
| Players | 60 | Every chapter with two, joining and leaving. Three and four at the start of each place. Little Helper. "Pass it over" |
| Difficulty | 1 | Everything changed in the middle of everything. The settings themselves are in the rows above |
| Accessibility | 13 | Each option in `06-ux.md`, the whole story without sound and without color |
| Pictures | 113 | Two views of every chapter, the ten questions, by somebody who did not make them. Cast, faces, capes, movement, hands |
| Sound | 65 | Every line says what is written. Levels, silence, priorities |
| Speed | 61 | Limits for every chapter, leaks, stalls, first load, and real numbers from three real machines |
| Bugs | 106 | Every chapter in a browser without an error, and ten minutes of nonsense in each |
| Old faults | 15 | What was wrong in the old builds cannot happen here, the first audit's findings included |
| Story | 6 | Words, order of secrets, names, nobody hurt, which animals are never foes, licenses |
| Limits | 3 | Other branches unmoved, nothing published or bought, no key anywhere |
| People | 9 | Only a person can pass these |

## What counts

A result says what was run, by whom, on which commit, with a file that shows it. The tool refuses a pass without those. It also refuses:

- **a pass from the wrong kind of witness.** A row that needs a person can only be passed by a person. A row that needs the Mac mini or the iPad can only be passed there.
- **an old pass.** When a file it depends on has changed, the row turns *stale* and counts as not passed.

(Both were tried with made-up results on December 23, and refused.)

**By whom:** `unit` (a test of a part), `bot` (played), `browser` (seen running), `measure` (numbers from a file), `agent` (another Claude looked), `device` (that machine), `person`.

**Four words with one meaning each.** *Passed*: checked, with proof, on this commit. *Failed*: checked, and wrong. *Blocked*: cannot be checked now, and why. *Open*: not checked. "Should work" is *open*.

## What only people and real machines can answer

Bots and pictures cannot say whether a six-year-old understands, whether it is fun, how long it really takes, whether a voice is right, whether 4.35 is too much before bed, or how fast it runs on the family's machines. Those rows stay open until somebody answers, and the build goes on in the meantime. They are asked for at these points, once each, in one short message:

| After | Ask | Who |
| --- | --- | --- |
| Milestone 1 | Does this look like the game you want? Press the button in `bench.html` on the mini and the iPad | Michael |
| Milestone 2 | Play the first evening on Easy, without help. Where did he stop? Did he want to go on? | Joshua, then Daniel as Little Helper |
| Milestone 3 | The whole first place on Medium, with a clock | Michael or Vanessa |
| Milestone 6 | See 3.7 and 4.35 first. All right for bedtime? | A grown-up |
| Milestone 8 | The voices, the music, the ending | Michael |
| Milestone 10 | The whole story, whenever they like. Hard, if somebody wants it | The family |
| Any time | Their own voices | The four of them |

What they say goes into `evidence/people.md` in their own words, and to the front of the line.
