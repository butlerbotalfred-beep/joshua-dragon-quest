# How to work in this code

## Rules (`src/sim`, `src/core`)

- `src/sim` is the whole game without pictures. All state is plain data in `game.s`. Events come out of `game.take()`; the name is in the field `e`.
- A chapter is `src/chapters/<id>.js`, written with the builder in `src/sim/chapter.js`. Its beats line up one to one with `docs/longform/data/chapters.json`. Change data there, then `npm run data`.
- `d` is meters along the route, `side` is meters to the side. Positive `side` is the right of the picture when you look along the route; there `+x` is on the left when the route runs toward `+z`.
- Companions and bots press the same buttons as a player.
- Parts may carry `ox`, `oy`, `oz`: solids with `mover` follow them and carry whoever stands on top. Safe places are never noted on movers.
- A closed gate brings back whoever climbed round it (`notPast`). A puzzle with `past` is solved by whoever got to the other side some other way.
- `src/sim/boss.js` guardians, `beast.js` charging animals, `ride.js` everything that carries the family, `canopy.js` and `caverns.js` rules a place shares.
- Rides are one list of things. `ask` is a moment for one person (Y in time, or somebody asks them), `fork` picks which things are there afterwards.
- Two players: whoever is more than 24 meters behind is brought along. If one of them holds down a plate, that hero stays and the player becomes somebody near the other (`leavePost`). A beat with `alone` switches this off.
- One-button controls on Easy: X does whatever fits (`simple()` in `heroes.js`).

- Difficulty numbers come through `dv(s, key)` only. A fight's line-up: `foes` times `foeCount`, or exactly `on.<setting>` if there is one. A guardian's `helps` is one list of foes for each knot, scaled by setting.
- Trials are in `src/sim/trial.js` and `data/trials.json`. They borrow a chapter's fight, so anything new on a fight beat must be switched off there if a trial should not have it.
- Little Helpers (`src/sim/firefly.js`) are `s.helpers`, not players. `s.flies` belongs to a keepsake.
- `src/core/input.js` holds the players: `{ dev, as }`, where `as` is `hero` or `fly`. `src/ui/party.js` lets them in and out.

## Pictures (`src/view`)

- `kit.js` is the box of tools for a place; each place has its own file with `SEE` (solids), `PART`, `PROP` and `DRESS` (scenery): `woods`, `wild`, `deep`, `canopy`, `tangle`, `vine`.
- `air.js` holds the light for each look id (`OVER`, and `AS` for a look that is another one with changes). Gold means "can be broken now, by somebody else". Purple belongs to the Binding.
- `moments.js` answers events with effects, `director.js` picks shots in scenes, `camera.js` follows play. `game.show(seconds, path)` is a short flight.
- `gather.js` looks over a finished chapter and draws like things (same shape, same material, three or more) with one call; what is too small to be seen from where the camera is, is left out. `scatter.js` makes coarser copies of heavy shapes for far away, `ground.js` a coarser index for far squares. `LEVEL` in `screen.js` holds the distances. On Medium and Low shadows are drawn for every second picture.
- A thing on a ride with `on: 'hard'` is there on that setting only. A chapter's `camera` may return `under` (0 to 1) and `low`, to bring the eye down under a door.
- `warm.js` draws everything once before a chapter starts, so that the first fight does not freeze.
- In `onBeforeCompile`, code put before an `#include` must end with a new line.

## Checks

- `npm run check`, `npm test`, `npm run bots -- 1.1` are quick. `npm run watch -- <chapter> out.jpg` draws what a bot does, `npm run film -- <scene> out.jpg` draws a scene, `npm run audio:check -- --mix <chapter>` measures loudness.
- `npm run balance -- 1.4` measures fights against the plan's table (10 to 20 seconds a chapter), `-- trials` the trials, `--quick` leaves out the two bots that use one button or one hero. `npm run bots -- players` checks joining, leaving, the firefly, three and four players.
- `npm run frames -- 1.4` draws the two bookmarked views of a chapter into `evidence/frames/` and counts draw calls and triangles on High and Medium into `evidence/weight/` (about a minute a chapter; `--weigh` only counts).
- The cloud machine has no graphics chip: a drawn frame takes 2 to 3 seconds. It says nothing about frames a second. `bench.html` measures speed on a real machine.
- `src/chapters/lab.js` has one of everything (`?ch=lab`).
- With real buttons in a browser: `npm run browser -- controls | access | all | again`. Memory and long sittings: `npm run soak [-- leaks|soak|first|stalls|offline]`. Rides, also with nobody at the buttons: `npm run rides`. Gates and puzzles left in a mess: `npm run puzzles`. Speech read back by a machine: `tools/audio/readback.py`, counted by `npm run audio:check`.
- `npm run browser -- all 0` and `npm run browser -- access gentle` run one part again; only its own lines in `evidence/results/` are replaced, with their own commit and time.
- `npm run whole [-- 2.2] [--at 2]` plays whole chapters in the real page without drawing and watches for errors (about a minute a chapter). `npm run sounds [-- --diff hard]` does the same for the sound alone, without a browser, in under two minutes for all. `npm run starts [-- 2.6] [--players 2] [--diff hard] [--n 12]` starts every chapter from many places at thirty pictures a second with a clumsy player and finds corners nobody gets out of (about three minutes for all). `npm run choices [-- 5.6]` plays every chapter with every other lesson and keepsake (about 2,400 runs, 13 minutes for all). `npm run people` draws the sheets of figures, faces, capes and movements into `evidence/frames/people-*.jpg`. `npm run bots -- all --simple` plays Easy with a stick and two buttons.
- `npm run verdict` runs all rule tests; run it alone, because one test measures speed. `npm run matrix` puts every result into `evidence/matrix.md`. A result goes stale when a file it depends on changes.
