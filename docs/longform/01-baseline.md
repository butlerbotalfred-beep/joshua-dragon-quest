# Where to start from

## Decision

**Start a new branch, `build/longform`, from `origin/build/claude` at `9cb4ea8`. Write the game anew on it, and keep from it only the parts named below.** Take ideas, not code, from `main` and `build/gemini`. None of the three is changed.

Michael on December 23, 2026: "completely recreate it as you see fit so long as it is a serious high quality with the same basic story." So this is not a fourth round of repairs. The question is only which of the three gives the best ground to stand on.

## The three versions, as they are

From the read-only review of December 23 ([full report](https://claude.ai/artifact/51Ur8449urJBs2m5ESBZkW)). Commits checked again while writing this.

| | `main` (`780bb1f`) | `build/claude` (`9cb4ea8`) | `build/gemini` (`22719fe`) |
| --- | --- | --- | --- |
| What it is | The first prototype, up to "v7" | A clean rewrite | The prototype, repaired in place |
| Can be played | Six levels, short | One level, prologue and festival, about 9 minutes | Six levels with the newer story |
| Tests | None | 51 pass (as reported, not run again) | 22 pass (as reported) |
| Code | One very large file | Thinking and drawing kept apart, bots, no downloads from the internet | One very large file |
| Weight | about 170 MB at first load | 25 MB start | 224 MB of assets |
| Loads without internet | No | Yes | No |
| Michael's own score | 1 out of 10 (December 1, of the version before v6) | None recorded | None recorded |

**Why `build/claude`:** it is the only one where the game can run without being drawn, and the only one with bots that play through the same buttons as a person. Everything this plan promises to prove rests on those two things. It has the family's original models at full quality, the sound that exists, and the latest agreed story.

**Why not build on its game:** its levels are lanes seen from one fixed side, its look is a toy, and its world is one level long. None of that survives.

## Kept from `build/claude`

| Keep | Where | What to do with it |
| --- | --- | --- |
| The split between game and picture | `src/sim.js`, `src/view.js` | Keep the idea, write both anew (`09-tech.md`) |
| Test harness | `tests/harness/*` | Move over. Add running in Node without a browser |
| Bots that press buttons | `tests/harness/botcore.js`, `Game.botHook` | Keep the method, write new ones |
| Input | `src/input.js` | Good start for the controller. Add touch and changing buttons |
| Captions | `src/dialogue.js` | Splitting into short lines |
| Knot and gate rules, tested | `tests/20-stage2-systems.test.js` | Read before writing the new ones |
| Local server | `tests/harness/serve.js` | Keep. Add ranges and compression |
| Sound | `assets/audio/` (107 files) | 11 tracks and 32 effects as in `08-audio.md` |
| Models | `originals/3d/` (233 MB) | **Never change these files.** They are the fallback for every character |
| Documents | `docs/STORY.md`, `docs/AUDIT.md`, `docs/BUILD_LOG.md`, `docs/recording-script.md` | Keep, untouched |

Everything else (`game.js`, `src/levels*`, `src/cutscenes.js`, `src/ui.js`, `styles.css`, the old tests) is removed from the new branch in one commit that says so. It stays in the old one.

## Ideas worth taking from the others

| From | Idea | Where it goes |
| --- | --- | --- |
| `main`, `src/ai/squadAI.js` | A family that spreads out, protects and calls out. (Its fault: while following, nobody goes to a rescue) | `src/sim/family.js`, `04-systems.md` |
| `main`, `src/ai/enemyAI.js` | Foes that come to you | `src/sim/foes/` |
| `main`, `src/gameplay/objectives.js`, `src/ui/minimap.js` | Always a goal, always a way to see it | `06-ux.md` |
| `main`, `game.js` around line 2770 | The unity meter | Royal Magic |
| `main`, `game.js` around line 395 | Which track plays where | `08-audio.md` |
| `build/gemini`, `game.js` around 1823 | Hints in steps | Four rungs in `05-difficulty.md` |
| `build/gemini`, around 3446 | A festival you can walk about in | 7.1 |

(Line numbers from the review. Look, do not trust.)

## The old audit's findings, checked against today's versions

Read in the current code during the review of December 23, not assumed. The six faults below are **still in `main`,** and both build branches have repaired them and test for them. The new game is new code, so each has its own row in the matrix (`old/…`) to prove that it does not come back.

| Fault | In `main` today | In `build/claude` | What the new game does |
| --- | --- | --- | --- |
| Pressing a button in the hatching scene loses the dragon | Yes (`game.js:1612`, `2055`) | Repaired | Rewards are given before a scene starts. Watched or skipped, the end is the same |
| Choosing a level overwrites dragons already won | Yes (`1524`) | Repaired | Going back to a chapter never takes anything away |
| Michael, played by the computer, pushes puzzle blocks | Yes (`3034`) | Repaired | The family never solves. It looks, says, and then helps if asked |
| Nothing is thrown away between levels | Yes (no `dispose` anywhere) | Repaired | All 53 chapters twice in a row, memory measured |
| Ice can hold a guardian for ever | Yes (`2869`) | Repaired | Cold slows a guardian a little and never holds it (`cold` in the tuning data). A bot that only freezes must not win |
| Gates can be walked around | Yes (`3335`) | Repaired | A nuisance bot tries, for ten minutes in every chapter |

Also from the old builds, and also in the matrix: chapters named in code instead of data, a save with a missing field crashing a menu, a save of another version thrown away without a word, a family that skips rescues while following, foes that wait to be walked up to, and no clear goal.

## What Michael and Vanessa had already decided, and still holds

The title. The four, their gifts and their dragons. The Keeper in person, Renee the Ward. The Great Black Dragon lonely and never beaten, but befriended. Owls, deer, rabbits, horses and dogs are never foes or frightening. Wolves, spiders that tickle, bears, vines and guardians may be, because they are frightened or under the spell. The boys call their mother Mommy. Easy, medium and hard, no fourth setting. Sittings of about ten minutes. Controller first. Nothing sexual, nothing blasphemous, no gore. Sound from Fish Audio. A family that fights as a team (December 1), which replaces the gentler companions of November. A race for the first egg without a losing clock.

What this plan changed, and how to undo each change, is at the end of `02-story-bible.md`.

## First commands

```sh
git fetch origin build/claude claude/project-thread-m6y70f
git switch -c build/longform 9cb4ea8                          # or the branch name your session allows, and say so
git checkout origin/claude/project-thread-m6y70f -- docs/longform
git checkout origin/main -- CLAUDE.md .claude/agents          # the project's rules and helpers
```

**Leave `.claude/settings.json` on `main` where it is.** It sets another model as the default, and Michael asked for this build to run on Opus 5.6 at High.

If the session may push only to one named branch, work on that one, based on `9cb4ea8`, and write its name here and in the log.
