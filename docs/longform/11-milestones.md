# Milestones: the order of work, and when each step is done

## How the work goes round

For every chapter, every place and the whole game, the same loop:

1. **Read** the chapter in `places/`, its lines in `script/`, its beats in `data/chapters.json`.
2. **Build** the next stage of it (the six stages below).
3. **Run** it: tests, bots, browser.
4. **Look** at it: `npm run watch -- 1.4` draws 24 pictures along the way a bot plays and a short film. Look at all of them.
5. **Compare** with the plan and the rows of the matrix. Record what is true.
6. **Fix** what fails, the worst first. Run again only what failed, then the chapter, then its place.
7. **Commit** with what was checked. Push. Write one paragraph in `docs/longform/build/LOG.md`.
8. Go on. Do not wait for anybody unless `13-limits.md` says so.

**Never mark something done because it was written. Only because it was checked,** with the command and the result in the matrix.

## The six stages of a chapter

| Stage | Done when |
| --- | --- |
| **Gray** | The ground, the ways, the gates and all beats are there in gray shapes. Three bots finish on three settings. Every beat fires. The way finder's drawing has no holes |
| **Playable** | Fights, puzzles, hints, rides and talks work at their real length. Balance is in range. Time within 25% of the plan. The nuisance bot does not get stuck |
| **Dressed** | Kits, plants, things, people and the three small stories are in. The way is clear without the compass. Collisions agree with what is seen |
| **Lit** | Its light from `data/looks.json`, matched to its *Look* line. Both views pass the ten questions. Inside the limits for High and Medium |
| **Sounded** | Beds, effects, lines, music states, silence. `audio:check` passes. It can be followed without sound |
| **Reviewed** | A fresh `audit` agent, given only the chapter's text, the pictures and the bot's diary, answers: What is the new idea? What is the best moment? Is anything a repeat of an earlier chapter? What would Joshua tell at breakfast? What would an adult remember? What is missing from the plan? Everything it finds that is true is fixed or written down |

Build all chapters of a place to **gray** first, starting with its guardian, because that is where a place can fail. Then take them through the other stages in story order.

**The bar rises once.** When Milestone 3 is accepted, its chapters become the standard. Nothing later may look, sound or play worse. Before the end, everything earlier is brought up to the best of what came later.

## Milestone 0. Ground

A new branch `build/longform` from `origin/build/claude` (`9cb4ea8`), as `01-baseline.md` describes. The layout, the commands, the vendored libraries, the simulation, the three bots and the nuisance, input for controller, keyboard and touch, saves, the debug address, the matrix, a gray lab level.

**Accepted when**

- `src/sim` runs in Node with four heroes and six foes at **200 times real time or faster** on the cloud machine, and twice with the same seed ends in the same state.
- 1,000 random closings lose nothing beyond the last checkpoint. The old games' saves are untouched.
- Every action of every hero works in the lab from controller, keyboard and touch.
- The other branches have not moved. The old game still starts from its own branch.
- `npm run check`, `npm test` and `npm run matrix` exist and pass, and the matrix shows about 1,550 rows, nearly all open.

## Milestone 1. One finished scene

**The most important milestone.** The road, the bend and the redwood path of chapter 1.1, about two minutes from the milestone boulder to the second fight, finished in every way: four heroes with capes and faces, sleepers, five Hollows, one talk with voices, light, air, plants, sound, screen. Besides it, a page with the Great Dragon's face speaking one line, and `bench.html`.

**Accepted when**

- Both views, seen next to `art/target-woods.jpg` and `art/target-family.jpg`, are at least as good (ten questions, a fresh reader).
- It holds the limits for High and Medium in `09-tech.md`, and loads inside its size.
- Measured on the Mac Studio through Remote Control, in Safari and Chrome: numbers written down for each setting.
- Faces decided: close-ups allowed, or staged. With pictures.
- The new cast is in the scene at its real sizes, made smaller by the script, with nobody floating. The Great Dragon has her new skeleton and folds her wings without tearing. Joshua is as Michael has chosen, or the old model for now, and the log says which.
- One scene performed by Fish Audio's studio and checked word for word. The three trial notes made and kept or given up.
- Every rung of the ladder has a measured saving.

**Then** send Michael the picture, how to open it, and one request: open `bench.html` on the Mac mini and the iPad and press the button. **Go straight on to Milestone 2.** His view, when it comes, goes to the front of the line. Only one result stops the work: if the Mac cannot hold 30 frames a second at the lowest step, stop, say so and bring a proposal.

## Milestones 2 to 8. The story, place by place

| | What | New things built for it | Also accepted when |
| --- | --- | --- | --- |
| **2. First evening** | Prologue, 1.1, 1.2, 1.3 | Title, slots, settings, first ten minutes, goal card, journal, camp, simple controls, two players, Little Helper, water, weight and path puzzles, runner, tickler, wolf | A new player who presses only what the screen shows gets through the prologue (a bot that can only do what has been taught). Everything in the accessibility table exists. **Ask Joshua to play it. Do not wait** |
| **3. Great Woods** | 1.4 to 1.7 | Ice Block, Little Sun, Wind Run, the chase, the first guardian, All Together, the first hatchling, lessons, keepsakes, first letter and fireside | The whole place in one go on three settings with one and two players. **This becomes the standard** |
| **4. Treetop Canopy** | 2.1 to 2.7 | Up You Go, Stay, Comet, Gale and gliding, rope bridges, height, Old Vine | Falling is never frightening twice: back on your feet within 2 seconds |
| **5. Scorched Caverns** | 3.1 to 3.7 | Cloud, Forge, Great Flame, machines, cart, two keepsakes | No picture in it could be from the Woods. Fix the missing checkpoint in 3.7 |
| **6. Frostpeak** | 4.1 to 4.7 | Skate, Great Freeze, snow with tracks, sledge, the visit, the confession | 4.35 seen by the nuisance bot in every order. 4.7 played without music and still holding |
| **7. Craglands** | 5.1 to 5.7 | Mighty Push, great numbers of Hollows, sound rings, mirrors, the drawings of 5.35 | 5.55 with its full crowd inside the limits. The stolen egg cannot be prevented, and that is never the player's fault |
| **8. Beneath, and the festival** | 6.1 to 7.1 | The Dragon as a person, the black river, the Heart, flight, the endings, four names | Title to credits on three settings by all bots. All endings. All 19 scenes of these two places. Every secret in the order it should be told |

After each place: `npm run bots -- all` for what exists so far, the pictures of everything so far, the matrix, a short report to Michael with three pictures, how to open it, what was measured, what is open.

**If the story time is under plan** after Milestone 3, 5 or 7, take the next piece from the reserve in `10-content-budget.md`.

## Milestone 9. Everything around the story

The five side adventures, all six letters, the fireside tales, the map after the end, the album, the painted photograph, every secret placed and found by the seeker bot, credits, the grown-ups' page, the copy on the Mac, the fifteen Guardian Trials.

**Accepted when** 100 berries, 18 stones, 24 keepsakes, 9 friends are found and saved, every ending has been seen, and going back after the end works for every chapter.

## Milestone 10. Better

No new things. Three rounds over the whole game, each from the title to the credits:

1. **Balance:** all fights and guardians on all settings, with the table in `05-difficulty.md`. The bots with one button and one hero.
2. **Beauty:** all views side by side on one page. The ten weakest are done again. Then the ten weakest of what is left. Movement, faces, hands, water, edges of the screen.
3. **Speed and strength:** limits, leaks, two hours in one go, first load, Safari on the Mac Studio, the bench numbers from the family's machines if they exist.

**Accepted when** no row fails or is stale, no known fault of the first or second kind is open (first: stops or loses something; second: anybody would notice), and each fault of the third kind is written down.

## Milestone 11. Ready for the family

- The whole suite, on one commit, from nothing.
- The game opens on the Mac by a double-click on **a new launcher in a new folder** beside the old one. The old launcher and the old game stay as they are.
- A new `docs/longform/build/REPORT.md`: what was built, what was checked and how, what only people can judge and has not been judged, what changed from the plan and why, what it cost in credits, what could come next.
- **It is not merged into `main` and not published.** That is Michael's to decide.

**The plan is satisfied** when every row that needs only the cloud has passed on that commit, and every row that needs a device or a person is either passed by one or named in the report as not tested. Until then, or until something outside stops all remaining work, go on.

## Telling Michael

Short, and only when there is something to see or decide. At each milestone: what he can open now and how, three pictures, what was measured, what is not known, the next step. **Say "model time", "bot" and "not measured" in those words.** Never write that it is fun, beautiful, balanced for children or fast on his machine unless a person or that machine has said so.
