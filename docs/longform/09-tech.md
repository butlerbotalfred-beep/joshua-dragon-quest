# How it is built

## Decision

**A new game in a new code base, in the browser,** on a new branch from `origin/build/claude`. The reasons, and what is kept, are in `01-baseline.md`.

| | Choice | Why |
| --- | --- | --- |
| Where it runs | A web page served by the Mac, opened in Safari or Chrome on the Mac, and in Safari on the iPad | It is how the family plays now. Nothing to install, nothing to buy, no store |
| Drawing | three.js 0.188.0 (MIT), WebGL2 | All target frames were made with it. WebGPU needs `https` or `localhost`, and the iPad has neither |
| After-effects | `postprocessing` 6.39.6 (Zlib), `n8ao` 2.1.2 (CC0) | Used in the target frames. Release 188 has no ambient occlusion pass that fits |
| Physics | Our own small set of shapes and a capsule | The game needs exact, repeatable movement and nothing else. A physics engine would add weight and surprises |
| Build step | None. ES modules, an import map, everything vendored in `vendor/` | Works offline. Same files in the game and in the tests |
| Sky pictures | `@pmndrs/assets` 1.7.0 (CC0), or our own | Reflections only |

No package with an install script, no CDN, no account, no analytics, no network use at all while playing. Every vendored file has its license beside it.

## What plain http takes away

The Mac serves the iPad over `http://…local:8080`. A browser treats that as not secure and switches off [a list of features](https://developer.mozilla.org/docs/Web/Security/Secure_Contexts/features_restricted_to_secure_contexts). Plan without: WebGPU, service workers, wake lock, `crypto.subtle`, `navigator.storage.persist`, web locks, share, clipboard, tilt. Treat `AudioWorklet` as missing too. IndexedDB, Web Audio, full screen and pointer events work.

**The Xbox controller:** the rule that would have switched off controllers on plain http [was dropped from the standard in 2024](https://lists.w3.org/Archives/Public/public-webapps-github/2024May/0243.html), and [Safari's engine removed its warning about it](https://bugs.webkit.org/show_bug.cgi?id=269514). So it should work on the iPad. **It has not been tried on this family's iPad,** and it is one of the first things to look at there.

## Layout

```
index.html              the game            bench.html   one button: measures this machine
src/core/               clock, seeded random, math, events, settings, save, input
src/sim/                the whole game with nothing drawn: bodies, heroes, family, fights, foes, bosses/, puzzles/, rides/, goals, checkpoints, difficulty
src/view/               renderer, light, air, materials/, plants, people, faces, cloth, effects, camera, hud, menus, scenes
src/audio/              graph, voices, small score, beds, echo
src/kits/               one per place: how a trunk, a stair, a bell tower is made
src/chapters/           1.1.js …            one file a chapter: shape of the ground, beats, dressing, camera
data/                   copied from docs/longform/data by `npm run data`, never edited by hand there and here
assets/                 models/ textures/ audio/ sky/   game-ready files only
tools/                  art/, audio/, matrix, frames, balance
tests/                  sim/ (Node), browser/ (Playwright), bots/
evidence/               what was checked, when, on which commit
vendor/
```

**One rule holds it together:** `src/sim` and `src/core` import nothing from `src/view`, `src/audio` or three.js, and never touch the page. A test reads the imports and fails if they do. So the whole game can be played by bots in Node, without a browser, hundreds of times faster than real time. Everything else in this plan about balance, playing time and proof depends on that.

## The game without pictures (`src/sim`)

- **Time.** Fixed steps of 1/60 s. The picture is drawn between two steps. If the page stalls, at most five steps are made up and the rest is dropped.
- **Repeatable.** One seeded random source for each of: fights, puzzles, dressing. Same seed and same input gives the same game, checked by a hash of the state every ten seconds.
- **Ground.** A height grid of 0.5 m for each chapter, plus boxes, ramps, cylinders and moving platforms, each with a surface (earth, leaves, wood, stone, metal, ash, snow, ice, water, cloth). Volumes: water, wind, heat, dark, edge, camera.
- **Bodies.** Upright capsules. Step up 0.35 m, slopes to 48°, forgiving edges (`world` in `data/tuning.json`), climbing by itself up to a waist-high ledge. Nobody can fall out of the world: below the lowest ground there is always a volume that puts you back.
- **Finding a way.** A grid worked out from the ground, 0.5 m, with links for jumps, ropes and carries. The family, the foes and the bots use the same one. `npm run nav` draws it from above, so that holes can be seen.
- **State** is plain data: numbers, strings, lists. It can be written to JSON at any step and read back. That makes checkpoints, saves, tests and "Pass it over" the same thing.
- **Events** go one way, from the game to the picture and the sound ("cracked", "lit", "line 1.4a-03"). Nothing comes back.

**What a chapter says** (`src/chapters/1.1.js`, shortened):

```js
export default chapter('1.1', c => {
  c.ground({ size: [120, 420], heights: 'hill then valley floor', surface: 'earth' });
  const road = c.path('road', [[0,0],[4,60],[-6,130],[0,210],[10,300],[0,410]], { width: 5 });
  c.checkpoint(road.at(0));
  c.talk('1.1a', { from: road.at(25), while: 'walking' });
  c.gate('brambles', road.at(70), { needs: 'spark', who: 'daniel' });
  c.puzzle('ford', 'water', { at: road.at(110), fall: [6, 2.2], pool: 5, hints: 'from data' });
  c.fight('1.1F1', { at: road.at(150), radius: 9, foes: 'from data', twist: 'one at a time' });
  c.explore('thimble-row', { at: [38, 170], needs: ['stay a minute'], secrets: ['berry', 'stone:lantern'] });
  c.set('the-bend', { at: road.at(235), camera: 'rise', seconds: 45 });
  c.dress('woods', { density: .9, story: ['a cup still warm', 'two sizes of footprints', 'a lantern with a name'] });
  c.look('woods-day'); c.view('wide', road.at(230), 'up the road'); c.view('play', road.at(300));
});
```

Beats, foes, hints, jobs, rewards and checkpoints come from `data/chapters.json`. The file only says where, how large and what it looks like. **A check compares the two both ways:** every beat in the data must fire when a bot plays, and nothing may fire that is not in the data. That is how scope cannot quietly shrink.

**Parts that are built once and used everywhere.** 14 puzzle families (`think`, `water`, `weight`, `path`, `light`, `hide`, `timing`, `climb`, `knots`, `split`, `gears`, `flame`, `sound`, `steam`), 22 ways to move or act, 16 kinds of foe, 5 guardians and the Dragon, 8 kinds of ride (on foot at speed, cart, skates, sledge, glide, boat, on somebody's back, through the air on a dragon), goals, gates, checkpoints, secrets, camps. Each has its own small test level (`?ch=lab-water`) and its own tests **before** a chapter uses it.

**A gate may never lock anybody out.** For every gate the check proves, from the data, that what it needs has been learned before and that the hero or a stand-in for them is there. Then a bot proves it by playing.

## The picture (`src/view`)

`07-art.md` says what it must look like. In code:

- **Families of materials,** made by one function that adds air, wind, wetness, snow and the Binding to a standard material. No more than 40 shader programs in a chapter, all warmed up behind the loading picture, so that nothing stutters at first sight.
- **Many of the same** are drawn together (`InstancedMesh`, or `BatchedMesh` for parts of a kit), in cells of 24 m that are left out when they are behind you.
- **Detail** by distance for people, kits and plants. Changes are hidden by a short dither.
- **People** share skeletons and movements. At most 14 with full skeletons on the Mac and 9 on the iPad. Sleepers and crowds are frozen or simple.
- **The camera** follows from behind and a little above, looks where the road goes, and never needs the right stick. Each chapter can bend it with volumes. Things in between fade. With two players it widens up to a limit and then the one behind is brought along (`06-ux.md`).
- **The screen** (HUD, menus, captions) is HTML over the canvas, sized in one unit, readable at arm's length on the iPad and from a sofa on a television.

**Scenes** are data: who, where, which line, which movement, which lens, when. At any moment they can be skipped, and the world must end in the same state as if they had been watched (tested for every scene). They are drawn in the chapter, with the real light and whatever the player is wearing.

## Loading

First screen within 3 seconds, playing within 10 on the Mac and 20 on the iPad over home Wi-Fi, measured. At most 30 MB before the first step and 25 MB for each new chapter, fetched quietly while the one before is played. When a chapter ends its things are thrown away. **Test:** play all 53 in a row twice. Memory used by the picture must come back to within 5% of the first time round, and nothing may be left of a chapter two chapters later. The iPad closes a page that uses too much memory, without a word, so this is not a nicety.

The Mac's small server (`npm start`, no dependencies) compresses text, answers byte ranges, sends the right types and sets caches by content. It listens on the home network only.

## Saves

Name: `rdr-longform-v1`. **The names used by the old games (`royal_dragon_rescue_save_v1`, `joshua_dragon_quest_save_v1`) are only ever read.** A test fails if any code writes or removes them.

```
{ v: 1, id, slot, made, played, build,             who and when
  chapter, checkpoint, state,                      the game as plain data at that lantern
  found: { berries, stones, keepsakes, friends }, lessons, worn, told, endings,
  settings: { difficulty, sliders, players, access }, check }
```

- Written to IndexedDB and, smaller, to `localStorage`. The last three of each slot are kept. `check` is a CRC-32 of the rest, worked out in our own code.
- Writing: new copy, read it back, compare, and only then point at it. A page closed halfway loses nothing but that one try.
- Reading: newest good copy from either place. If one is damaged, use the one before and say so in one line.
- `v` goes up when the shape changes, with a function that brings each older version forward and a stored example of each for tests.
- If storage is full, blocked or private, the game says so once and offers the file instead.
- Two tabs open at once: the second one asks and does not write.
- Safari may empty storage after seven days without a visit, except for a page added to the home screen. So the iPad's first-day card shows how to add it, and the game offers a save file at the end of each place.
- **Copy on the Mac** (off until a grown-up turns it on): the server keeps the newest saves in a folder beside the game, so that a sitting begun on the Mac can go on on the iPad. Only on the home network, only this game's saves, never more than 5 MB.

**Tested by breaking it:** 1,000 random closings, a full disk, a changed byte in every position class, both copies damaged, version 0, a save from the future, two tabs.

## How fast

| | Mac mini (taken as the first Apple chip until known) | iPad |
| --- | --- | --- |
| Goal | 60 frames a second at 1080p, 95 of 100 frames under 16.7 ms | 60, never under 30 in scenes |
| The game's own thinking | 3 ms a frame or less | 5 ms |
| Draw calls, triangles, textures | 250, 1.5 million, 600 MB | 150, 700,000, 300 MB |
| All memory | 1.5 GB | 900 MB |
| Longest stall in play | 50 ms | 80 ms |

**What the cloud can prove:** draw calls, triangles, memory, the game's own thinking time, and stalls in loading. **What it cannot:** frames a second. It has no graphics chip. The first target frame takes 3 seconds to draw there at 1280 by 720. That is enough to look at pictures (two views of every chapter in about half an hour) and useless for speed.

So `bench.html` has one button. It plays 40 seconds of the four heaviest views at the current settings, writes the frame times, the chip's name and the settings to the Mac's server (`evidence/perf/`) and shows a plain sentence: "This iPad holds 60." Three ways to get numbers, in order:

1. The Mac Studio, by Remote Control in the folder Michael has already approved. It proves the harness and the shaders on a real Apple chip. **It is faster than a mini, so it proves nothing about the mini.**
2. The Mac mini and the iPad: Michael opens the page once and presses the button. Ask at Milestone 1, then at 3, 8 and 10. Never block on it.
3. Nothing yet: write "not measured".

## Tests

| Command | What | Time allowed in the cloud |
| --- | --- | ---: |
| `npm run check` | Imports, data against chapters, spelling, words not allowed, licenses, sizes | 20 s |
| `npm test` | The game without pictures: every ability, reaction, foe, puzzle part, gate, save | 2 min |
| `npm run bots -- 1.4` | One chapter with three kinds of player and three settings | 1 min |
| `npm run balance -- 1.4` | Each bot 12 times on its own setting, compared with the table in `05-difficulty.md` | 2 min |
| `npm run bots -- all` | All of them. Run at the end of each milestone | 40 min |
| `npm run browser -- 1.4` | Loads, starts, plays 30 s, saves, reloads, two pictures, no errors | 2 min |
| `npm run frames` | Every bookmarked view | 30 min |
| `npm run scenes` | Every scene watched and skipped, same end state, every line heard | 10 min |
| `npm run audio:check` | `08-audio.md` | 5 min |
| `npm run soak` | Two hours of play at 20 times speed, one session, memory watched | 10 min |
| `npm run matrix` | Collects results into `evidence/matrix.json` and the page to read them | 5 s |

After a failure run only what failed. Long runs go in the background, one at a time: the cloud machine has four cores.

### The bots

They play through the same buttons as a person, with no knowledge of hidden numbers. They walk the way finder's path, fight by rules and solve puzzles by a list of steps written with each puzzle.

| | Child | Family | Teen |
| --- | --- | --- | --- |
| Time to react | 0.65 s | 0.40 s | 0.24 s |
| Misses | 30% | 12% | 4% |
| Waits before a puzzle step | 6 s | 3 s | 1.2 s |
| Leaves the road | 15% of its time, to look at things | Into every side path it can see | Only for what the goal needs |
| Uses | Two gifts, strikes, whoever is near | All gifts, some reactions | Reactions, Together Moves, perfect defense |

Each run writes: finished or not, time for each beat, times caught, hints that came up, damage by source, distance, secrets, and the longest gap between checkpoints. **A fourth bot is a nuisance:** it runs at walls, jumps off everything, opens menus in scenes, saves and reloads at random, changes hero every second and switches difficulty in the middle of fights. It plays every chapter for ten minutes and must never get stuck.

A bot that finishes proves that a chapter can be finished. **It does not prove that it is fun, clear or the right length for a six-year-old.** Its times are called model times everywhere.

## Opening any moment

`?ch=4.5&cp=3&diff=hard&hero=vanessa&seed=7&players=2&bot=family&speed=8&quality=low&still` starts there. It works in every build, is not shown to players, and never touches their saves.

## Known risks

| Risk | What to do |
| --- | --- |
| Too slow on the mini or iPad | The ladder in `07-art.md`, from the first milestone on, in every chapter |
| Compressed textures (KTX2) are untested | Not relied on. Sizes are planned without them |
| Faces do not hold up close | Staging instead, `07-art.md` |
| Small score sounds poor | Recorded tracks alone, `08-audio.md` |
| Safari differs from the Chromium used in tests | Playwright's WebKit is not installed here, so nothing in the cloud proves Safari. The Mac Studio has Safari: run `npm run browser` pages there through Remote Control at Milestones 1, 3, 8 and 10 |
| The code grows beyond one head | Files under 500 lines, one idea each, the build's own `docs/longform/build/NOTES.md` kept short and true |
| A long build loses its thread | Everything needed to go on is in the repo: this plan, `evidence/matrix.json`, `docs/longform/build/LOG.md` |
