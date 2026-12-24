# How to work in this code

- `src/sim` is the whole game without pictures. All state is plain data in `game.s`. Events come out of `game.take()`; the name is in the field `e`.
- A chapter is `src/chapters/<id>.js`, written with the builder in `src/sim/chapter.js`. Its beats line up one to one with `docs/longform/data/chapters.json`. Change data there, then `npm run data`.
- `d` is meters along the route, `side` is meters to the side. Positive is toward the screen's left when you look along the route.
- Companions and bots press the same buttons as a player.
- `npm run check`, `npm test`, `npm run bots -- 1.1` are quick. `npm run matrix` collects `evidence/`.
- The cloud machine has no graphics chip: a drawn frame takes 2 to 3 seconds. It says nothing about frames a second.
- `src/chapters/lab.js` has one of everything, for tests and for trying controls (`?ch=lab`).
