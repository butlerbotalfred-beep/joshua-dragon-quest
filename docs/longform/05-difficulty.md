# Difficulty and balance

Three settings, one game. The story, the places, the rewards and the ending are the same on all of them, nothing is locked, and nobody is teased for choosing one. A player can change the setting at any time from the pause menu. It takes effect at the next checkpoint, and at once if it makes things easier.

| | Easy | Medium | Hard |
| --- | --- | --- | --- |
| For | A six-year-old playing alone, or a younger child with a grown-up beside them | A family, or an adult who plays now and then | An early teenager, or an adult who plays a lot |
| Feels like | An adventure in which you are never stuck and never told off | You have to look, and you have to help each other | Every fight is a small plan, and the family has to work like one |
| The rule it teaches | Two people are better than one | Two *different* people are better than one | Two different people, at the right moment |
| On the title card | "The story first" | "A real adventure" | "For sharp eyes and quick hands" |

The first time, the game suggests one after watching the berry race in chapter 0, and says so: "Shall we keep it like this, or would you like more of a challenge?" It never changes the setting by itself.

## What actually changes

All numbers are in `data/tuning.json` under `difficulty`. The game reads them there and nowhere else.

| Part | Easy | Medium | Hard | Keys |
| --- | --- | --- | --- | --- |
| Being hit | A third of the harm | Full | 1.7 times | `damageTaken` |
| Warning before an attack | 1.45 times longer. The shortest in the game is 0.73 s | The shortest is 0.50 s | 0.76 times. The shortest is 0.38 s | `windUp` × `foes.*.windUp` |
| How many may attack at once | 1 | 2 | 3 | `tokens`, `attackGap` |
| The pair rule | The same hero can finish a cracked foe | The same hero can finish it with three more hits | Only a heavy blow or somebody else, and cracked foes mend | `sameHeroFinish`, `crackHeals` |
| Getting strength back | Fast | Slowly | Only from reactions, berries and camps | `vigorBack` |
| Being caught | The last hero standing cannot be caught | All four caught starts the fight again | The same, and taking a hand takes longer | `lastStands`, `handTime` |
| The family's help | Up to 45% of the damage | 35% | 25%, but quicker and cleverer | `familyShare`, `familyThink` |
| Guardians | 2 moves in each act, about 60 s an act | 4 moves, about 95 s | 6 moves and mixtures, about 130 s | `bossMoves`, `bossActSeconds` |
| Jumping | Ledges pull you in, and small gaps are hopped for you | Hands catch the ledge | You jump it | `jumpHelp` |
| Rides | The sledge steers toward the middle | A little | It is yours | `rideHelp` |
| Clocks | 2.2 times as long | 1.3 | As written | `timers` |
| Puzzles | Short form | Full form | Extended form | `puzzleSteps` |
| Hints | From 20 s | From 35 s | From 90 s | `hintSeconds` |
| Buttons | Simple controls on | Off | Off | `simpleControls` |

**Puzzles have three lengths, not three difficulties of reading.** The chapter data gives the full number of steps. Easy uses the first two thirds (rounded up, never fewer than two) and starts with one step already done as an example. Hard adds one more step that uses the same idea the other way round. The builder writes the Hard step for every puzzle marked `press` or `mix`; `learn` and `practice` puzzles are the same for everybody.

**What Hard never does:** more health for ordinary foes beyond 15%, a hit nobody could see coming, a hidden answer, a longer walk back.

## Help you can set one by one

Behind "Fine tune" in the settings there are five sliders, each with the same three steps: **Fights, Puzzles, Jumping, Clocks, Family help.** Choosing a difficulty sets all five. A parent can then give a child Medium puzzles and Easy fights. With two players, damage taken, aim help, jumping help and simple controls belong to each player, and everything else to the game.

## Help when somebody is stuck

**In a puzzle** there are four rungs, timed by `hintSeconds` from the last useful thing the player did, not from the start:

1. **Look.** Whoever could help looks at the thing, walks near it, points.
2. **Say.** They say what to notice (`hints` in the chapter data).
3. **Say more.** They say who might help.
4. **Show.** The Keeper's light draws the next step in the air. On Easy and Medium a companion then does that one step, if the player agrees by pressing RB. On Hard the fourth rung is off until the player asks for it from the pause menu.

**In a fight** the game is kinder after each restart: foes' shells are 15% weaker and warnings 10% longer for each try, up to three times. This starts at the second try on Easy, the third on Medium, and never on Hard, where the Keeper offers once, after four tries, to lower the setting for this one fight. The player is told: "The Keeper steadies your hands." It ends when the fight does.

**From any puzzle, fight or ride**, after its last rung or its fourth try, the pause menu offers "Let the Keeper help", which passes it. Nothing is lost by using it and nothing is said about it.

## Balance targets

These are what "balanced" means. Each is measured by bots on every build (`npm run balance`) and, where it says so, by people.

| Measure | Easy, child bot | Medium, family bot | Hard, teen bot |
| --- | --- | --- | --- |
| Ordinary fight, seconds (each fight's median) | 35 to 100 | 35 to 110 | 40 to 110 |
| Guardian act, seconds | 45 to 90 | 70 to 130 | 90 to 170 |
| Times caught in a chapter, average | under 1.0 | 0.5 to 2.0 | 1.5 to 4.0 |
| Fights started again in a chapter, average | under 0.15 | 0.1 to 0.5 | 0.4 to 1.2 |
| Fights started again, worst single fight | under 1 | under 2 | under 4 |
| Share of damage done by companions | 35 to 45% | 25 to 35% | 15 to 25% |
| Reactions and Together Moves in a fight | at least 1 | at least 2 | at least 4 |
| A bot that only presses X | wins every ordinary fight | wins fewer than half | wins none after 2.1 |
| A bot that never changes hero | wins everything | wins fewer than two thirds | wins none after 1.7 |

The last two rows matter most. They prove that the pair rule is real, and that Easy really does carry a small child.

**What the build found (December 25, 2026).** With the starting numbers fights lasted about 20 seconds and nobody was ever caught, so the numbers were changed: `foeShell`, `damageTaken`, `attackGap`, `vigorBack`, `handTime`, and the new `ring` (how fast the gold ring for All Together fills), `familyFinish` (how soon a companion finishes a cracked foe), `sameOld` (a foe learns a blow that is only repeated), `stoneChip` (small hands can chip a stone ledgeling on Easy) and `familyHurt`. A fight can name its foes for one setting (`on` in `chapters.json`). Shells on Hard stay within 15% of Medium. The trials use the lighter block `trial`. Measured results lie in `evidence/balance/`. Not reached: on Medium one button, or one hero, still wins nearly every fight, because the pair rule itself lets the same hero finish a foe with three more hits; on Hard careful play with one hero still wins some. Several chapters without a hard fight (1.4, 4.2, 4.3, 5.3, 6.3) catch nobody.

**The three bots** are honest: they see only what is on the screen, react late (child 0.65 s, family 0.40 s, teen 0.24 s, each with some spread), miss sometimes (30%, 12%, 4%), and get lost (the child bot wanders off the route for 15% of its time and looks at things). They are described in `09-tech.md`. They stand in for people in balancing. **They do not count as human playtesting and must never be reported as such.**

## How to balance

1. Finish the chapter's fights with the starting numbers.
2. Run each bot 12 times on each setting with different seeds. It takes minutes, because the simulation runs without drawing.
3. Compare with the table. Change `tuning.json`, `foes.json` or the numbers in the encounter, never code, and never one fight's health to hide a dull idea.
4. If a fight is outside its range on two settings, the design is wrong. Change the twist, the space or the mix of foes.
5. Save the table to `evidence/balance/<chapter>.json` with the commit it was made on.

## People

Bots cannot say whether it is fun or fair. The plan therefore asks for people at four points (`11-milestones.md`), and the build does not wait for them: it goes on, and fixes what they report first.

- **Joshua or another child of about six, Easy, alone.** Where did he stop? What did he ask? Did he want to go on?
- **Daniel with a grown-up, as the Little Helper.** Did he stay for ten minutes?
- **Michael or Vanessa, Medium.** What was dull? What was unfair?
- **Somebody who plays a lot, Hard.** Which fight would they play again for its own sake?

The answers go into `evidence/people.md` with the date and who said it. Until then the matrix says **not tested by a person**.
