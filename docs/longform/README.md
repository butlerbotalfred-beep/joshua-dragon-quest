# The Royal Dragon Rescue: plan for the full game

Written on December 23, 2026 for a builder who has seen none of the conversations before it. **Everything needed is in this folder.** A shorter version for reading is in [this document](https://claude.ai/artifact/FcxNHs4KKmqUtQwGNzJ4QQ).

**In one breath.** On festival morning a dragon as big as the castle comes for four eggs, and her anger closes over a whole kingdom like glass, over everybody who is standing alone. Four people are still awake, because they were holding hands. They walk round one mountain to reach the eggs before the spell does, free five old guardians on the way, and find, at the end of the road and under their own beds, the child nobody came for. 48 chapters, three difficulties, one or two players, in a browser, on a Mac mini and an iPad. About 7 hours by calculation, not by measurement. For a six-year-old and for the adult beside him, and never less than serious about either.

**What Michael asked for,** newest first. The newest wins where they differ.

> "use your review of what exists, and the general intent of the game, and completely recreate it as you see fit so long as it is a serious high quality with the same basic story. feel free to rewrite and expand the story as you see fit. DO NOT make a childish little kid game with low rent graphics. It should be very high quality graphics, and exciting for adults as well as the kids"
> (December 23, 6:01 PM)

> "a real, serious, polished game, not just a prototype or a vertical slice … Target several hours of normal first-play time (plan around 6–10 hours and validate it), earned through varied authored content rather than grind, repetitive filler or inflated health … never claim human playtime, visual polish or a test passed without evidence, and do not silently reduce scope."
> (December 23, 5:16 PM. The whole message is attached to the build thread. Read it.)

## What is here

| | |
| --- | --- |
| [01-baseline.md](01-baseline.md) | Which branch to start from, what to keep, first commands |
| [02-story-bible.md](02-story-bible.md) | World, people, secrets, promises, how to write a line, what changed from the old story |
| [03-structure.md](03-structure.md) | All chapters on two pages, how things are taught, how it breathes |
| [04-systems.md](04-systems.md) | Abilities, combinations, fights, family, progression |
| [05-difficulty.md](05-difficulty.md) | Three settings, five sliders, help, what balanced means in numbers |
| [06-ux.md](06-ux.md) | Controls, one and two players, first ten minutes, accessibility, checkpoints, saves |
| [07-art.md](07-art.md) | The look, light, people, faces, movement, how to make them, how to judge them |
| [08-audio.md](08-audio.md) | Voices, music, effects, silence |
| [09-tech.md](09-tech.md) | How it is built, limits of the machines, tests, bots |
| [10-content-budget.md](10-content-budget.md) | How much there is, how long it takes, what is in reserve |
| [11-milestones.md](11-milestones.md) | The order of work, and when each step is done |
| [12-test-matrix.md](12-test-matrix.md) | 1,549 checks, and what counts as proof |
| [13-limits.md](13-limits.md) | What may not be done, what needs a person, what is not known |
| `places/` | Every chapter: idea, look, route, what is hidden, easy and hard, and its beats as data |
| `script/` | Every scene and every spoken line |
| `data/` | The same as data, which the game reads: chapters, script, tuning, foes, keepsakes, goals and recaps, looks, assets, sounds, song, voices |
| `art/` | Three target pictures, the code that made them, the Meshy tools, a tool that looks at models |
| `tools/` | Checks and generators. `node tools/check-plan.mjs --write` after any change to `places/` or `script/` |

## The first day of the build

1. **Check yourself.** The model is Opus 5.6 and the effort is High. If not, say so and stop: Michael asked for exactly that. Check that the cloud environment is `joshua-dragon-quest`. If it is another, everything except Meshy still works.
2. **Read,** in this order: this page, `13-limits.md`, `01-baseline.md`, `11-milestones.md`, `09-tech.md`, `07-art.md`, `02-story-bible.md`, `04-systems.md`. Then the rest as each milestone needs it. Look at the three pictures in `art/`, and at `cast.jpg` in the folder of step 4.
3. **Make the branch** with the commands at the end of `01-baseline.md`.
4. **Meet the new cast:** `/mnt/project-files/longform-plan/cast/cast.md` and `cast.jpg`. The five other people, the dragons, the guardians and the wolf are there. Joshua is not: Michael is deciding about him. Townspeople, small creatures and things to hold are still to be made (`data/assets.json`). `07-art.md` says what each one still needs. The files are large and stay in that folder. Only the smaller copies made for the game are committed.
5. **Start the log,** `docs/longform/build/LOG.md`, with these headings: Now, Done and checked, Changed from the plan, Waiting for a person, Known faults, Credits spent. Whoever takes over must be able to go on from that page alone.
6. **Begin Milestone 0** and go on through Milestone 11 without waiting for approval.

## Rules of the house

- **The plan is a promise about what the player gets, not about how.** Change the how freely. When the what changes, write down why, and make it better, not less.
- **Data first.** Numbers in `data/`, never in code. When a chapter changes, change `places/`, run the checker, and let everything else follow.
- **One thing finished before two things begun.** But never idle: if one thing is blocked, another is not.
- **Look at it.** Every chapter, every time, with your own eyes, in motion. If it is dull to look at for ten seconds, it is not finished.
- **Would you want to go round the next corner?** Ask it at every corner. If the answer is no, that is the next thing to work on.
- **Say what is true.** "Not tested" is a good sentence.

Repository rules (`CLAUDE.md`): searches and test runs go to the `search`, `grep` and `audit` helpers. Commit and push at every checkpoint, to the build's own branch only.
