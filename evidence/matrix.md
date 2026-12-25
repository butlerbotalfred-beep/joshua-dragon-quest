# Test and evidence matrix

Made by `tools/matrix.mjs report`. "Open" means not tested. "Stale" means it passed, and something it depends on has changed since.

| Area | pass | fail | stale | blocked | open | all |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Chapters | 0 | 0 | 108 | 0 | 107 | 215 |
| Checkpoints | 0 | 0 | 0 | 0 | 159 | 159 |
| Playing time | 0 | 0 | 0 | 0 | 54 | 54 |
| Bugs | 0 | 0 | 1 | 0 | 105 | 106 |
| Progression | 0 | 0 | 0 | 0 | 80 | 80 |
| Players | 0 | 0 | 60 | 0 | 0 | 60 |
| Pictures | 0 | 0 | 0 | 0 | 113 | 113 |
| Speed | 0 | 0 | 0 | 0 | 61 | 61 |
| Sound | 0 | 0 | 0 | 0 | 65 | 65 |
| Puzzles | 0 | 0 | 0 | 0 | 100 | 100 |
| Fights | 0 | 18 | 132 | 0 | 22 | 172 |
| Guardians | 0 | 33 | 42 | 0 | 0 | 75 |
| Rides | 0 | 0 | 0 | 0 | 26 | 26 |
| Scenes | 0 | 0 | 0 | 0 | 149 | 149 |
| Secrets | 0 | 0 | 0 | 0 | 27 | 27 |
| Endings | 0 | 0 | 0 | 0 | 11 | 11 |
| Difficulty | 0 | 0 | 0 | 0 | 1 | 1 |
| Saves | 0 | 0 | 0 | 0 | 12 | 12 |
| Controls | 0 | 0 | 0 | 0 | 17 | 17 |
| Accessibility | 0 | 0 | 0 | 0 | 13 | 13 |
| Story | 0 | 0 | 0 | 0 | 6 | 6 |
| Old faults | 0 | 0 | 0 | 0 | 15 | 15 |
| Limits | 0 | 0 | 0 | 0 | 3 | 3 |
| People | 0 | 0 | 0 | 0 | 9 | 9 |
| **All** | 0 | 51 | 343 | 0 | 1155 | 1549 |

## Waiting for a person or a device

| What | Needs | Status |
| --- | --- | --- |
| Mac Studio, Safari and Chrome: four heaviest views | studio | open |
| Mac Studio, Safari and Chrome: controller, sound, full screen, saving, coming back after sleep | studio | open |
| Mac mini, the family's: four heaviest views | mini | open |
| Mac mini, the family's: controller, sound, full screen, saving, coming back after sleep | mini | open |
| iPad, the family's: four heaviest views | ipad | open |
| iPad, the family's: controller, sound, full screen, saving, coming back after sleep | ipad | open |
| iPad: added to the home screen, saves still there after eight days | ipad | open |
| Michael on the look, after Milestone 1 | person | open |
| Michael or Vanessa play a whole place on Medium | person | open |
| Joshua plays a whole place on Easy without help | person | open |
| Daniel as Little Helper | person | open |
| an experienced player on Hard | person | open |
| somebody plays the whole story | person | open |
| Michael on the voices and the music | person | open |
| the family's own voices | person | open |
| a grown-up watches 3.7 and 4.35 first | person | open |

## Failing, blocked or stale

- `finish/0/easy` 0 The Last Basket can be finished on easy: stale
- `finish/0/medium` 0 The Last Basket can be finished on medium: stale
- `finish/0/hard` 0 The Last Basket can be finished on hard: stale
- `beats/0` all 10 beats of 0 happen, and nothing that is not in the plan: stale
- `two/0` 0 with two players, one joining and leaving: stale
- `fight/0F1/easy` 0F1: nobody breaks it alone, easy: stale
- `fight/0F1/medium` 0F1: nobody breaks it alone, medium: stale
- `fight/0F1/hard` 0F1: nobody breaks it alone, hard: stale
- `finish/1.1/easy` 1.1 The Quiet Road can be finished on easy: stale
- `finish/1.1/medium` 1.1 The Quiet Road can be finished on medium: stale
- `finish/1.1/hard` 1.1 The Quiet Road can be finished on hard: stale
- `beats/1.1` all 14 beats of 1.1 happen, and nothing that is not in the plan: stale
- `nuisance/1.1` ten minutes of nonsense in 1.1: stale
- `two/1.1` 1.1 with two players, one joining and leaving: stale
- `fight/1.1F1/easy` 1.1F1: one at a time, room to learn, easy: fail
- `fight/1.1F1/medium` 1.1F1: one at a time, room to learn, medium: stale
- `fight/1.1F1/hard` 1.1F1: one at a time, room to learn, hard: stale
- `fight/1.1F2/easy` 1.1F2: they only want whoever is alone, easy: fail
- `fight/1.1F2/medium` 1.1F2: they only want whoever is alone, medium: stale
- `fight/1.1F2/hard` 1.1F2: they only want whoever is alone, hard: stale
- `finish/1.2/easy` 1.2 The Old Oak can be finished on easy: stale
- `finish/1.2/medium` 1.2 The Old Oak can be finished on medium: stale
- `finish/1.2/hard` 1.2 The Old Oak can be finished on hard: stale
- `beats/1.2` all 11 beats of 1.2 happen, and nothing that is not in the plan: stale
- `two/1.2` 1.2 with two players, one joining and leaving: stale
- `fight/1.2F1/easy` 1.2F1: clear yourself a floor first, easy: fail
- `fight/1.2F1/medium` 1.2F1: clear yourself a floor first, medium: stale
- `fight/1.2F1/hard` 1.2F1: clear yourself a floor first, hard: stale
- `fight/1.2F2/easy` 1.2F2: halfway up a stair, send them down the middle, easy: fail
- `fight/1.2F2/medium` 1.2F2: halfway up a stair, send them down the middle, medium: stale
- `fight/1.2F2/hard` 1.2F2: halfway up a stair, send them down the middle, hard: stale
- `guardian/1.2#9/easy` 1.2: the Old Lady, three knots, easy: fail
- `guardian/1.2#9/medium` 1.2: the Old Lady, three knots, medium: fail
- `guardian/1.2#9/hard` 1.2: the Old Lady, three knots, hard: fail
- `finish/1.3/easy` 1.3 Wolf Creek can be finished on easy: stale
- `finish/1.3/medium` 1.3 Wolf Creek can be finished on medium: stale
- `finish/1.3/hard` 1.3 Wolf Creek can be finished on hard: stale
- `beats/1.3` all 11 beats of 1.3 happen, and nothing that is not in the plan: stale
- `two/1.3` 1.3 with two players, one joining and leaving: stale
- `fight/1.3F1/easy` 1.3F1: the one in front is bait, easy: fail
- `fight/1.3F1/medium` 1.3F1: the one in front is bait, medium: fail
- `fight/1.3F1/hard` 1.3F1: the one in front is bait, hard: fail
- `fight/1.3F2/easy` 1.3F2: her howl binds them again, easy: stale
- `fight/1.3F2/medium` 1.3F2: her howl binds them again, medium: stale
- `fight/1.3F2/hard` 1.3F2: her howl binds them again, hard: stale
- `finish/1.4/easy` 1.4 Mill Pond can be finished on easy: stale
- `finish/1.4/medium` 1.4 Mill Pond can be finished on medium: stale
- `finish/1.4/hard` 1.4 Mill Pond can be finished on hard: stale
- `beats/1.4` all 9 beats of 1.4 happen, and nothing that is not in the plan: stale
- `two/1.4` 1.4 with two players, one joining and leaving: stale
- `fight/1.4F1/easy` 1.4F1: single file on the dam, bowl them, easy: fail
- `fight/1.4F1/medium` 1.4F1: single file on the dam, bowl them, medium: fail
- `fight/1.4F1/hard` 1.4F1: single file on the dam, bowl them, hard: fail
- `finish/1.5/easy` 1.5 Moonlit Hollow can be finished on easy: stale
- `finish/1.5/medium` 1.5 Moonlit Hollow can be finished on medium: stale
- `finish/1.5/hard` 1.5 Moonlit Hollow can be finished on hard: stale
- `beats/1.5` all 8 beats of 1.5 happen, and nothing that is not in the plan: stale
- `two/1.5` 1.5 with two players, one joining and leaving: stale
- `fight/1.5F1/easy` 1.5F1: your light is your ground, and it shrinks, easy: fail
- `fight/1.5F1/medium` 1.5F1: your light is your ground, and it shrinks, medium: stale
- `fight/1.5F1/hard` 1.5F1: your light is your ground, and it shrinks, hard: stale
- `finish/1.6/easy` 1.6 The Charge can be finished on easy: stale
- `finish/1.6/medium` 1.6 The Charge can be finished on medium: stale
- `finish/1.6/hard` 1.6 The Charge can be finished on hard: stale
- `beats/1.6` all 10 beats of 1.6 happen, and nothing that is not in the plan: stale
- `two/1.6` 1.6 with two players, one joining and leaving: stale
- `fight/1.6F1/easy` 1.6F1: the Bear hits everybody, easy: stale
- `fight/1.6F1/medium` 1.6F1: the Bear hits everybody, medium: stale
- `fight/1.6F1/hard` 1.6F1: the Bear hits everybody, hard: stale
- `finish/1.7/easy` 1.7 The Great Bear can be finished on easy: stale
- `finish/1.7/medium` 1.7 The Great Bear can be finished on medium: stale
- `finish/1.7/hard` 1.7 The Great Bear can be finished on hard: stale
- `beats/1.7` all 8 beats of 1.7 happen, and nothing that is not in the plan: stale
- `two/1.7` 1.7 with two players, one joining and leaving: stale
- `guardian/1.7#2/easy` 1.7: four stones, easy: stale
- `guardian/1.7#2/medium` 1.7: four stones, medium: fail
- `guardian/1.7#2/hard` 1.7: four stones, hard: fail
- `guardian/1.7#3/easy` 1.7: on his back, three knots, easy: fail
- `guardian/1.7#3/medium` 1.7: on his back, three knots, medium: fail
- `guardian/1.7#3/hard` 1.7: on his back, three knots, hard: fail
- `guardian/1.7#4/easy` 1.7: the thorn, four people, with his breath, easy: stale
- `guardian/1.7#4/medium` 1.7: the thorn, four people, with his breath, medium: stale
- `guardian/1.7#4/hard` 1.7: the thorn, four people, with his breath, hard: stale
- `two/2.1` 2.1 with two players, one joining and leaving: stale
- `fight/2.1F1/easy` 2.1F1: a walking wall of shields, go over it, easy: stale
- `fight/2.1F1/medium` 2.1F1: a walking wall of shields, go over it, medium: stale
- `fight/2.1F1/hard` 2.1F1: a walking wall of shields, go over it, hard: stale
- `fight/2.1F2/easy` 2.1F2: a root no wider than a cart, with a drop on both sides, easy: stale
- `fight/2.1F2/medium` 2.1F2: a root no wider than a cart, with a drop on both sides, medium: stale
- `fight/2.1F2/hard` 2.1F2: a root no wider than a cart, with a drop on both sides, hard: stale
- `two/2.2` 2.2 with two players, one joining and leaving: stale
- `fight/2.2F1/easy` 2.2F1: cross under fire behind the wheel, easy: stale
- `fight/2.2F1/medium` 2.2F1: cross under fire behind the wheel, medium: stale
- `fight/2.2F1/hard` 2.2F1: cross under fire behind the wheel, hard: stale
- `fight/2.2F2/easy` 2.2F2: three swinging platforms, throw them off, easy: stale
- `fight/2.2F2/medium` 2.2F2: three swinging platforms, throw them off, medium: stale
- `fight/2.2F2/hard` 2.2F2: three swinging platforms, throw them off, hard: stale
- `finish/2.3/easy` 2.3 Owl Village can be finished on easy: stale
- `finish/2.3/medium` 2.3 Owl Village can be finished on medium: stale
- `finish/2.3/hard` 2.3 Owl Village can be finished on hard: stale
- `beats/2.3` all 9 beats of 2.3 happen, and nothing that is not in the plan: stale
- `two/2.3` 2.3 with two players, one joining and leaving: stale
- `two/2.4` 2.4 with two players, one joining and leaving: stale
- `fight/2.4F1/easy` 2.4F1: they pull you toward the drop, pull back together, easy: fail
- `fight/2.4F1/medium` 2.4F1: they pull you toward the drop, pull back together, medium: stale
- `fight/2.4F1/hard` 2.4F1: they pull you toward the drop, pull back together, hard: fail
- `fight/2.4F2/easy` 2.4F2: leaves that sink if you stand still, easy: stale
- `fight/2.4F2/medium` 2.4F2: leaves that sink if you stand still, medium: stale
- `fight/2.4F2/hard` 2.4F2: leaves that sink if you stand still, hard: stale
- `two/2.5` 2.5 with two players, one joining and leaving: stale
- `fight/2.5F1/easy` 2.5F1: everything is tied together, and you are four again, easy: stale
- `fight/2.5F1/medium` 2.5F1: everything is tied together, and you are four again, medium: stale
- `fight/2.5F1/hard` 2.5F1: everything is tied together, and you are four again, hard: stale
- `two/2.6` 2.6 with two players, one joining and leaving: stale
- `guardian/2.6#3/easy` 2.6: four arms, shrinking floor, easy: fail
- `guardian/2.6#3/medium` 2.6: four arms, shrinking floor, medium: fail
- `guardian/2.6#3/hard` 2.6: four arms, shrinking floor, hard: fail
- `guardian/2.6#4/easy` 2.6: climb the coils, easy: stale
- `guardian/2.6#4/medium` 2.6: climb the coils, medium: fail
- `guardian/2.6#4/hard` 2.6: climb the coils, hard: fail
- `guardian/2.6#5/easy` 2.6: loosen, the way it was wound, easy: stale
- `guardian/2.6#5/medium` 2.6: loosen, the way it was wound, medium: stale
- `guardian/2.6#5/hard` 2.6: loosen, the way it was wound, hard: stale
- `two/2.7` 2.7 with two players, one joining and leaving: stale
- `two/3.1` 3.1 with two players, one joining and leaving: stale
- `fight/3.1F1/easy` 3.1F1: the walls are moving, easy: stale
- `fight/3.1F1/medium` 3.1F1: the walls are moving, medium: stale
- `fight/3.1F1/hard` 3.1F1: the walls are moving, hard: stale
- `two/3.2` 3.2 with two players, one joining and leaving: stale
- `fight/3.2F1/easy` 3.2F1: they roll downhill, use the hill, easy: stale
- `fight/3.2F1/medium` 3.2F1: they roll downhill, use the hill, medium: fail
- `fight/3.2F1/hard` 3.2F1: they roll downhill, use the hill, hard: stale
- `fight/3.2F2/easy` 3.2F2: a shelf with an edge, easy: stale
- `fight/3.2F2/medium` 3.2F2: a shelf with an edge, medium: stale
- `fight/3.2F2/hard` 3.2F2: a shelf with an edge, hard: stale
- `two/3.3` 3.3 with two players, one joining and leaving: stale
- `fight/3.3F1/easy` 3.3F1: nobody can stand still, chill them and they ring, easy: stale
- `fight/3.3F1/medium` 3.3F1: nobody can stand still, chill them and they ring, medium: stale
- `fight/3.3F1/hard` 3.3F1: nobody can stand still, chill them and they ring, hard: stale
- `two/3.4` 3.4 with two players, one joining and leaving: stale
- `fight/3.4F1/easy` 3.4F1: upside down, one lantern, they hunt by sound, easy: stale
- `fight/3.4F1/medium` 3.4F1: upside down, one lantern, they hunt by sound, medium: stale
- `fight/3.4F1/hard` 3.4F1: upside down, one lantern, they hunt by sound, hard: stale
- `two/3.5` 3.5 with two players, one joining and leaving: stale
- `fight/3.5F1/easy` 3.5F1: every ring brings more, easy: stale
- `fight/3.5F1/medium` 3.5F1: every ring brings more, medium: stale
- `fight/3.5F1/hard` 3.5F1: every ring brings more, hard: stale
- `guardian/3.5#6/easy` 3.5: the Giant, three knots, easy: fail
- `guardian/3.5#6/medium` 3.5: the Giant, three knots, medium: fail
- `guardian/3.5#6/hard` 3.5: the Giant, three knots, hard: fail
- `two/3.6` 3.6 with two players, one joining and leaving: stale
- `guardian/3.6#3/easy` 3.6: heat waves, manacles, easy: fail
- `guardian/3.6#3/medium` 3.6: heat waves, manacles, medium: fail
- `guardian/3.6#3/hard` 3.6: heat waves, manacles, hard: fail
- `guardian/3.6#4/easy` 3.6: round the lake, three vents, three knots, easy: stale
- `guardian/3.6#4/medium` 3.6: round the lake, three vents, three knots, medium: stale
- `guardian/3.6#4/hard` 3.6: round the lake, three vents, three knots, hard: fail
- `guardian/3.6#5/easy` 3.6: breathe with him, easy: stale
- `guardian/3.6#5/medium` 3.6: breathe with him, medium: stale
- `guardian/3.6#5/hard` 3.6: breathe with him, hard: stale
- `two/3.7` 3.7 with two players, one joining and leaving: stale
- `two/4.1` 4.1 with two players, one joining and leaving: stale
- `fight/4.1F1/easy` 4.1F1: the drifts are giggling, warm them out, easy: stale
- `fight/4.1F1/medium` 4.1F1: the drifts are giggling, warm them out, medium: stale
- `fight/4.1F1/hard` 4.1F1: the drifts are giggling, warm them out, hard: stale
- `two/4.2` 4.2 with two players, one joining and leaving: stale
- `fight/4.2F1/easy` 4.2F1: everyone is moving at the speed of the river, easy: stale
- `fight/4.2F1/medium` 4.2F1: everyone is moving at the speed of the river, medium: stale
- `fight/4.2F1/hard` 4.2F1: everyone is moving at the speed of the river, hard: stale
- `two/4.3` 4.3 with two players, one joining and leaving: stale
- `fight/4.3F1/easy` 4.3F1: stand round the light and face outward, easy: stale
- `fight/4.3F1/medium` 4.3F1: stand round the light and face outward, medium: stale
- `fight/4.3F1/hard` 4.3F1: stand round the light and face outward, hard: stale
- `fight/4.3F2/easy` 4.3F2: protect the lamp while it dries, easy: stale
- `fight/4.3F2/medium` 4.3F2: protect the lamp while it dries, medium: stale
- `fight/4.3F2/hard` 4.3F2: protect the lamp while it dries, hard: stale
- `two/4.35` 4.35 with two players, one joining and leaving: stale
- `two/4.4` 4.4 with two players, one joining and leaving: stale
- `fight/4.4F1/easy` 4.4F1: they fight in time with the music, easy: stale
- `fight/4.4F1/medium` 4.4F1: they fight in time with the music, medium: stale
- `fight/4.4F1/hard` 4.4F1: they fight in time with the music, hard: stale
- `two/4.5` 4.5 with two players, one joining and leaving: stale
- `fight/4.5F1/easy` 4.5F1: stand in front of something solid, then do not, easy: stale
- `fight/4.5F1/medium` 4.5F1: stand in front of something solid, then do not, medium: stale
- `fight/4.5F1/hard` 4.5F1: stand in front of something solid, then do not, hard: stale
- `two/4.6` 4.6 with two players, one joining and leaving: stale
- `guardian/4.6#3/easy` 4.6: noise draws the storm, easy: fail
- `guardian/4.6#3/medium` 4.6: noise draws the storm, medium: fail
- `guardian/4.6#3/hard` 4.6: noise draws the storm, hard: fail
- `guardian/4.6#4/easy` 4.6: freeze the clapper, climb, easy: stale
- `guardian/4.6#4/medium` 4.6: freeze the clapper, climb, medium: fail
- `guardian/4.6#4/hard` 4.6: freeze the clapper, climb, hard: stale
- `guardian/4.6#5/easy` 4.6: take your hands off the controls, easy: stale
- `guardian/4.6#5/medium` 4.6: take your hands off the controls, medium: stale
- `guardian/4.6#5/hard` 4.6: take your hands off the controls, hard: stale
- `two/4.7` 4.7 with two players, one joining and leaving: stale
- `two/5.1` 5.1 with two players, one joining and leaving: stale
- `fight/5.1F1/easy` 5.1F1: one rank at a time, choose which, easy: fail
- `fight/5.1F1/medium` 5.1F1: one rank at a time, choose which, medium: stale
- `fight/5.1F1/hard` 5.1F1: one rank at a time, choose which, hard: stale
- `fight/5.1F2/easy` 5.1F2: hold the gatehouse, load the catapults, easy: stale
- `fight/5.1F2/medium` 5.1F2: hold the gatehouse, load the catapults, medium: stale
- `fight/5.1F2/hard` 5.1F2: hold the gatehouse, load the catapults, hard: stale
- `two/5.2` 5.2 with two players, one joining and leaving: stale
- `fight/5.2F1/easy` 5.2F1: stone when watched, look two ways, easy: stale
- `fight/5.2F1/medium` 5.2F1: stone when watched, look two ways, medium: stale
- `fight/5.2F1/hard` 5.2F1: stone when watched, look two ways, hard: stale
- `fight/5.2F2/easy` 5.2F2: the great beam sweeps, and it is on your side, easy: fail
- `fight/5.2F2/medium` 5.2F2: the great beam sweeps, and it is on your side, medium: stale
- `fight/5.2F2/hard` 5.2F2: the great beam sweeps, and it is on your side, hard: stale
- `two/5.3` 5.3 with two players, one joining and leaving: stale
- `fight/5.3F1/easy` 5.3F1: break the harmony in order, and do not listen, easy: stale
- `fight/5.3F1/medium` 5.3F1: break the harmony in order, and do not listen, medium: stale
- `fight/5.3F1/hard` 5.3F1: break the harmony in order, and do not listen, hard: stale
- `two/5.35` 5.35 with two players, one joining and leaving: stale
- `finish/5.4/easy` 5.4 The Weighing House can be finished on easy: stale
- `finish/5.4/medium` 5.4 The Weighing House can be finished on medium: stale
- `finish/5.4/hard` 5.4 The Weighing House can be finished on hard: stale
- `beats/5.4` all 7 beats of 5.4 happen, and nothing that is not in the plan: stale
- `two/5.4` 5.4 with two players, one joining and leaving: stale
- `fight/5.4F1/easy` 5.4F1: tip them off, easy: stale
- `fight/5.4F1/medium` 5.4F1: tip them off, medium: stale
- `fight/5.4F1/hard` 5.4F1: tip them off, hard: stale
- `fight/5.4F2/easy` 5.4F2: the floor leans toward the most feet, easy: fail
- `fight/5.4F2/medium` 5.4F2: the floor leans toward the most feet, medium: stale
- `fight/5.4F2/hard` 5.4F2: the floor leans toward the most feet, hard: stale
- `two/5.5` 5.5 with two players, one joining and leaving: stale
- `fight/5.5F1/easy` 5.5F1: they have your gifts and not each other, easy: stale
- `fight/5.5F1/medium` 5.5F1: they have your gifts and not each other, medium: stale
- `fight/5.5F1/hard` 5.5F1: they have your gifts and not each other, hard: stale
- `finish/5.55/easy` 5.55 Three Hundred can be finished on easy: stale
- `finish/5.55/medium` 5.55 Three Hundred can be finished on medium: stale
- `finish/5.55/hard` 5.55 Three Hundred can be finished on hard: stale
- `beats/5.55` all 7 beats of 5.55 happen, and nothing that is not in the plan: stale
- `two/5.55` 5.55 with two players, one joining and leaving: stale
- `fight/5.55F1/easy` 5.55F1: there are too many, and that is the point, easy: stale
- `fight/5.55F1/medium` 5.55F1: there are too many, and that is the point, medium: stale
- `fight/5.55F1/hard` 5.55F1: there are too many, and that is the point, hard: stale
- `fight/5.55F2/easy` 5.55F2: Old Vine puts you where they are, easy: stale
- `fight/5.55F2/medium` 5.55F2: Old Vine puts you where they are, medium: stale
- `fight/5.55F2/hard` 5.55F2: Old Vine puts you where they are, hard: stale
- `fight/5.55F3/easy` 5.55F3: the street is on your side, easy: stale
- `fight/5.55F3/medium` 5.55F3: the street is on your side, medium: stale
- `fight/5.55F3/hard` 5.55F3: the street is on your side, hard: stale
- `finish/5.6/easy` 5.6 The Long Watch can be finished on easy: stale
- `finish/5.6/medium` 5.6 The Long Watch can be finished on medium: stale
- `finish/5.6/hard` 5.6 The Long Watch can be finished on hard: stale
- `beats/5.6` all 5 beats of 5.6 happen, and nothing that is not in the plan: stale
- `two/5.6` 5.6 with two players, one joining and leaving: stale
- `guardian/5.6#0/easy` 5.6: the stair, the beam, easy: fail
- `guardian/5.6#0/medium` 5.6: the stair, the beam, medium: fail
- `guardian/5.6#0/hard` 5.6: the stair, the beam, hard: fail
- `guardian/5.6#2/easy` 5.6: the wall, pairs only, easy: stale
- `guardian/5.6#2/medium` 5.6: the wall, pairs only, medium: fail
- `guardian/5.6#2/hard` 5.6: the wall, pairs only, hard: fail
- `guardian/5.6#3/easy` 5.6: take the watch, easy: stale
- `guardian/5.6#3/medium` 5.6: take the watch, medium: stale
- `guardian/5.6#3/hard` 5.6: take the watch, hard: stale
- `finish/5.7/easy` 5.7 The Purple Egg can be finished on easy: stale
- `finish/5.7/medium` 5.7 The Purple Egg can be finished on medium: stale
- `finish/5.7/hard` 5.7 The Purple Egg can be finished on hard: stale
- `beats/5.7` all 8 beats of 5.7 happen, and nothing that is not in the plan: stale
- `two/5.7` 5.7 with two players, one joining and leaving: stale
- `fight/5.7F1/easy` 5.7F1: four walls, four jobs, hold until he hatches, easy: stale
- `fight/5.7F1/medium` 5.7F1: four walls, four jobs, hold until he hatches, medium: stale
- `fight/5.7F1/hard` 5.7F1: four walls, four jobs, hold until he hatches, hard: stale
- `fight/5.7F2/easy` 5.7F2: every wall that goes down has somebody behind it, easy: stale
- `fight/5.7F2/medium` 5.7F2: every wall that goes down has somebody behind it, medium: stale
- `fight/5.7F2/hard` 5.7F2: every wall that goes down has somebody behind it, hard: stale
- `finish/6.1/easy` 6.1 Home Again can be finished on easy: stale
- `finish/6.1/medium` 6.1 Home Again can be finished on medium: stale
- `finish/6.1/hard` 6.1 Home Again can be finished on hard: stale
- `beats/6.1` all 8 beats of 6.1 happen, and nothing that is not in the plan: stale
- `two/6.1` 6.1 with two players, one joining and leaving: stale
- `finish/6.2/easy` 6.2 The Stone Gate can be finished on easy: stale
- `finish/6.2/medium` 6.2 The Stone Gate can be finished on medium: stale
- `finish/6.2/hard` 6.2 The Stone Gate can be finished on hard: stale
- `beats/6.2` all 6 beats of 6.2 happen, and nothing that is not in the plan: stale
- `two/6.2` 6.2 with two players, one joining and leaving: stale
- `fight/6.2F1/easy` 6.2F1: on a stair, whoever is higher wins, easy: stale
- `fight/6.2F1/medium` 6.2F1: on a stair, whoever is higher wins, medium: stale
- `fight/6.2F1/hard` 6.2F1: on a stair, whoever is higher wins, hard: stale
- `guardian/6.2#4/easy` 6.2: two Giants, let them hit each other, easy: stale
- `guardian/6.2#4/medium` 6.2: two Giants, let them hit each other, medium: stale
- `guardian/6.2#4/hard` 6.2: two Giants, let them hit each other, hard: stale
- `finish/6.3/easy` 6.3 The Black River can be finished on easy: stale
- `finish/6.3/medium` 6.3 The Black River can be finished on medium: stale
- `finish/6.3/hard` 6.3 The Black River can be finished on hard: stale
- `beats/6.3` all 6 beats of 6.3 happen, and nothing that is not in the plan: stale
- `two/6.3` 6.3 with two players, one joining and leaving: stale
- `fight/6.3F1/easy` 6.3F1: everybody has a side of the raft, easy: stale
- `fight/6.3F1/medium` 6.3F1: everybody has a side of the raft, medium: stale
- `fight/6.3F1/hard` 6.3F1: everybody has a side of the raft, hard: stale
- `finish/6.4/easy` 6.4 The Room of Five Chairs can be finished on easy: stale
- `finish/6.4/medium` 6.4 The Room of Five Chairs can be finished on medium: stale
- `finish/6.4/hard` 6.4 The Room of Five Chairs can be finished on hard: stale
- `beats/6.4` all 5 beats of 6.4 happen, and nothing that is not in the plan: stale
- `two/6.4` 6.4 with two players, one joining and leaving: stale
- `finish/6.5/easy` 6.5 The Closing Doors can be finished on easy: stale
- `finish/6.5/medium` 6.5 The Closing Doors can be finished on medium: stale
- `finish/6.5/hard` 6.5 The Closing Doors can be finished on hard: stale
- `beats/6.5` all 6 beats of 6.5 happen, and nothing that is not in the plan: stale
- `two/6.5` 6.5 with two players, one joining and leaving: stale
- `fight/6.5F1/easy` 6.5F1: one of everything, easy: stale
- `fight/6.5F1/medium` 6.5F1: one of everything, medium: stale
- `fight/6.5F1/hard` 6.5F1: one of everything, hard: fail
- `finish/6.6/easy` 6.6 The Great Black Dragon can be finished on easy: stale
- `finish/6.6/medium` 6.6 The Great Black Dragon can be finished on medium: stale
- `finish/6.6/hard` 6.6 The Great Black Dragon can be finished on hard: stale
- `beats/6.6` all 6 beats of 6.6 happen, and nothing that is not in the plan: stale
- `two/6.6` 6.6 with two players, one joining and leaving: stale
- `guardian/6.6#2/easy` 6.6: MY dragons, easy: stale
- `guardian/6.6#2/medium` 6.6: MY dragons, medium: fail
- `guardian/6.6#2/hard` 6.6: MY dragons, hard: fail
- `guardian/6.6#3/easy` 6.6: the shaft, easy: stale
- `guardian/6.6#3/medium` 6.6: the shaft, medium: fail
- `guardian/6.6#3/hard` 6.6: the shaft, hard: fail
- `guardian/6.6#4/easy` 6.6: alone, easy: stale
- `guardian/6.6#4/medium` 6.6: alone, medium: stale
- `guardian/6.6#4/hard` 6.6: alone, hard: stale
- `finish/6.7/easy` 6.7 The Heart can be finished on easy: stale
- `finish/6.7/medium` 6.7 The Heart can be finished on medium: stale
- `finish/6.7/hard` 6.7 The Heart can be finished on hard: stale
- `beats/6.7` all 6 beats of 6.7 happen, and nothing that is not in the plan: stale
- `two/6.7` 6.7 with two players, one joining and leaving: stale
- `guardian/6.7#0/easy` 6.7: stand still, three times, easy: stale
- `guardian/6.7#0/medium` 6.7: stand still, three times, medium: stale
- `guardian/6.7#0/hard` 6.7: stand still, three times, hard: stale
- `guardian/6.7#1/easy` 6.7: breathe; hold hands, one, two, three, four, easy: stale
- `guardian/6.7#1/medium` 6.7: breathe; hold hands, one, two, three, four, medium: stale
- `guardian/6.7#1/hard` 6.7: breathe; hold hands, one, two, three, four, hard: stale
- `guardian/6.7#2/easy` 6.7: the thorn, the shell, easy: stale
- `guardian/6.7#2/medium` 6.7: the thorn, the shell, medium: stale
- `guardian/6.7#2/hard` 6.7: the thorn, the shell, hard: stale
- `guardian/6.7#5/easy` 6.7: take the watch, easy: stale
- `guardian/6.7#5/medium` 6.7: take the watch, medium: stale
- `guardian/6.7#5/hard` 6.7: take the watch, hard: stale
- `finish/6.8/easy` 6.8 Under Her Wings can be finished on easy: stale
- `finish/6.8/medium` 6.8 Under Her Wings can be finished on medium: stale
- `finish/6.8/hard` 6.8 Under Her Wings can be finished on hard: stale
- `beats/6.8` all 5 beats of 6.8 happen, and nothing that is not in the plan: stale
- `two/6.8` 6.8 with two players, one joining and leaving: stale
- `finish/7.1/easy` 7.1 The Festival can be finished on easy: stale
- `finish/7.1/medium` 7.1 The Festival can be finished on medium: stale
- `finish/7.1/hard` 7.1 The Festival can be finished on hard: stale
- `beats/7.1` all 7 beats of 7.1 happen, and nothing that is not in the plan: stale
- `two/7.1` 7.1 with two players, one joining and leaving: stale
- `finish/s1/easy` s1 Nineteen Doorsteps can be finished on easy: stale
- `finish/s1/medium` s1 Nineteen Doorsteps can be finished on medium: stale
- `finish/s1/hard` s1 Nineteen Doorsteps can be finished on hard: stale
- `beats/s1` all 7 beats of s1 happen, and nothing that is not in the plan: stale
- `two/s1` s1 with two players, one joining and leaving: stale
- `finish/s2/easy` s2 The Owl Post can be finished on easy: stale
- `finish/s2/medium` s2 The Owl Post can be finished on medium: stale
- `finish/s2/hard` s2 The Owl Post can be finished on hard: stale
- `beats/s2` all 7 beats of s2 happen, and nothing that is not in the plan: stale
- `two/s2` s2 with two players, one joining and leaving: stale
- `finish/s3/easy` s3 The Smallest Clinker can be finished on easy: stale
- `finish/s3/medium` s3 The Smallest Clinker can be finished on medium: stale
- `finish/s3/hard` s3 The Smallest Clinker can be finished on hard: stale
- `beats/s3` all 7 beats of s3 happen, and nothing that is not in the plan: stale
- `two/s3` s3 with two players, one joining and leaving: stale
- `finish/s4/easy` s4 The Quiet Garden can be finished on easy: stale
- `finish/s4/medium` s4 The Quiet Garden can be finished on medium: stale
- `finish/s4/hard` s4 The Quiet Garden can be finished on hard: stale
- `beats/s4` all 6 beats of s4 happen, and nothing that is not in the plan: stale
- `two/s4` s4 with two players, one joining and leaving: stale
- `finish/s5/easy` s5 While They Were Asleep can be finished on easy: stale
- `finish/s5/medium` s5 While They Were Asleep can be finished on medium: stale
- `finish/s5/hard` s5 While They Were Asleep can be finished on hard: stale
- `beats/s5` all 6 beats of s5 happen, and nothing that is not in the plan: stale
- `two/s5` s5 with two players, one joining and leaving: stale
- `trial/bear-1` Guardian Trial: Bear 1: stale
- `trial/bear-2` Guardian Trial: Bear 2: stale
- `trial/bear-3` Guardian Trial: Bear 3: stale
- `trial/vine-1` Guardian Trial: Vine 1: stale
- `trial/vine-2` Guardian Trial: Vine 2: stale
- `trial/vine-3` Guardian Trial: Vine 3: stale
- `trial/golem-1` Guardian Trial: Golem 1: stale
- `trial/golem-2` Guardian Trial: Golem 2: stale
- `trial/golem-3` Guardian Trial: Golem 3: stale
- `trial/yeti-1` Guardian Trial: Yeti 1: stale
- `trial/yeti-2` Guardian Trial: Yeti 2: stale
- `trial/yeti-3` Guardian Trial: Yeti 3: stale
- `trial/gargoyle-1` Guardian Trial: Gargoyle 1: stale
- `trial/gargoyle-2` Guardian Trial: Gargoyle 2: stale
- `trial/gargoyle-3` Guardian Trial: Gargoyle 3: stale
- `players/join` join and leave at any moment, in fights and scenes too: stale
- `players/same` both want the same hero: stale
- `players/apart` walk apart as far as they can: stale
- `players/helper` Little Helper through a whole place: stale
- `players/three` three players, first chapter of each place: stale
- `players/four` four players, first chapter of each place: stale
- `players/pass` "Pass it over" and back: stale
