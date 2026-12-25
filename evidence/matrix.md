# Test and evidence matrix

Made by `tools/matrix.mjs report`. "Open" means not tested. "Stale" means it passed, and something it depends on has changed since.

| Area | pass | fail | stale | blocked | open | all |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Chapters | 212 | 0 | 3 | 0 | 0 | 215 |
| Checkpoints | 159 | 0 | 0 | 0 | 0 | 159 |
| Playing time | 0 | 1 | 0 | 0 | 53 | 54 |
| Bugs | 106 | 0 | 0 | 0 | 0 | 106 |
| Progression | 75 | 0 | 0 | 0 | 5 | 80 |
| Players | 60 | 0 | 0 | 0 | 0 | 60 |
| Pictures | 0 | 109 | 4 | 0 | 0 | 113 |
| Speed | 0 | 22 | 36 | 0 | 3 | 61 |
| Sound | 63 | 1 | 1 | 0 | 0 | 65 |
| Puzzles | 100 | 0 | 0 | 0 | 0 | 100 |
| Fights | 0 | 26 | 124 | 0 | 22 | 172 |
| Guardians | 0 | 33 | 42 | 0 | 0 | 75 |
| Rides | 26 | 0 | 0 | 0 | 0 | 26 |
| Scenes | 0 | 3 | 43 | 0 | 103 | 149 |
| Secrets | 3 | 0 | 0 | 0 | 24 | 27 |
| Endings | 11 | 0 | 0 | 0 | 0 | 11 |
| Difficulty | 1 | 0 | 0 | 0 | 0 | 1 |
| Saves | 0 | 0 | 0 | 0 | 12 | 12 |
| Controls | 14 | 0 | 0 | 0 | 3 | 17 |
| Accessibility | 9 | 1 | 0 | 0 | 3 | 13 |
| Story | 6 | 0 | 0 | 0 | 0 | 6 |
| Old faults | 3 | 0 | 0 | 0 | 12 | 15 |
| Limits | 0 | 0 | 3 | 0 | 0 | 3 |
| People | 0 | 0 | 0 | 0 | 9 | 9 |
| **All** | 848 | 196 | 256 | 0 | 249 | 1549 |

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

- `view/0/wide` 0, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/0/play` 0, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/0` 0 stays inside its limits on High and Medium: fail, 107/1.48M 151/1.36M 92/0.85M 121/0.80M
- `fight/0F1/easy` 0F1: nobody breaks it alone, easy: stale
- `fight/0F1/medium` 0F1: nobody breaks it alone, medium: stale
- `fight/0F1/hard` 0F1: nobody breaks it alone, hard: stale
- `view/1.1/wide` 1.1, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/1.1/play` 1.1, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/1.1` 1.1 stays inside its limits on High and Medium: fail, 142/1.19M 186/1.18M 115/0.75M 139/0.83M
- `fight/1.1F1/easy` 1.1F1: one at a time, room to learn, easy: fail
- `fight/1.1F1/medium` 1.1F1: one at a time, room to learn, medium: stale
- `fight/1.1F1/hard` 1.1F1: one at a time, room to learn, hard: stale
- `fight/1.1F2/easy` 1.1F2: they only want whoever is alone, easy: fail
- `fight/1.1F2/medium` 1.1F2: they only want whoever is alone, medium: stale
- `fight/1.1F2/hard` 1.1F2: they only want whoever is alone, hard: stale
- `view/1.2/wide` 1.2, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/1.2/play` 1.2, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/1.2` 1.2 stays inside its limits on High and Medium: stale, 128/0.61M 153/0.96M 106/0.35M 130/0.58M
- `fight/1.2F1/easy` 1.2F1: clear yourself a floor first, easy: fail
- `fight/1.2F1/medium` 1.2F1: clear yourself a floor first, medium: stale
- `fight/1.2F1/hard` 1.2F1: clear yourself a floor first, hard: stale
- `fight/1.2F2/easy` 1.2F2: halfway up a stair, send them down the middle, easy: fail
- `fight/1.2F2/medium` 1.2F2: halfway up a stair, send them down the middle, medium: stale
- `fight/1.2F2/hard` 1.2F2: halfway up a stair, send them down the middle, hard: stale
- `guardian/1.2#9/easy` 1.2: the Old Lady, three knots, easy: fail
- `guardian/1.2#9/medium` 1.2: the Old Lady, three knots, medium: fail
- `guardian/1.2#9/hard` 1.2: the Old Lady, three knots, hard: fail
- `view/1.3/wide` 1.3, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/1.3/play` 1.3, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/1.3` 1.3 stays inside its limits on High and Medium: stale, 135/0.94M 147/1.08M 116/0.59M 125/0.68M
- `fight/1.3F1/easy` 1.3F1: the one in front is bait, easy: fail
- `fight/1.3F1/medium` 1.3F1: the one in front is bait, medium: fail
- `fight/1.3F1/hard` 1.3F1: the one in front is bait, hard: fail
- `fight/1.3F2/easy` 1.3F2: her howl binds them again, easy: stale
- `fight/1.3F2/medium` 1.3F2: her howl binds them again, medium: stale
- `fight/1.3F2/hard` 1.3F2: her howl binds them again, hard: stale
- `view/1.4/wide` 1.4, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/1.4/play` 1.4, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/1.4` 1.4 stays inside its limits on High and Medium: fail, 202/0.91M 190/0.86M 164/0.51M 153/0.44M
- `fight/1.4F1/easy` 1.4F1: single file on the dam, bowl them, easy: fail
- `fight/1.4F1/medium` 1.4F1: single file on the dam, bowl them, medium: fail
- `fight/1.4F1/hard` 1.4F1: single file on the dam, bowl them, hard: fail
- `view/1.5/wide` 1.5, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/1.5/play` 1.5, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/1.5` 1.5 stays inside its limits on High and Medium: stale, 147/0.75M 119/0.77M 118/0.40M 100/0.42M
- `fight/1.5F1/easy` 1.5F1: your light is your ground, and it shrinks, easy: fail
- `fight/1.5F1/medium` 1.5F1: your light is your ground, and it shrinks, medium: stale
- `fight/1.5F1/hard` 1.5F1: your light is your ground, and it shrinks, hard: stale
- `view/1.6/wide` 1.6, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/1.6/play` 1.6, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/1.6` 1.6 stays inside its limits on High and Medium: fail, 118/0.68M 138/1.22M 96/0.41M 116/0.74M
- `fight/1.6F1/easy` 1.6F1: the Bear hits everybody, easy: stale
- `fight/1.6F1/medium` 1.6F1: the Bear hits everybody, medium: stale
- `fight/1.6F1/hard` 1.6F1: the Bear hits everybody, hard: stale
- `view/1.7/wide` 1.7, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/1.7/play` 1.7, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/1.7` 1.7 stays inside its limits on High and Medium: fail, 165/1.18M 162/1.08M 137/0.72M 137/0.67M
- `guardian/1.7#2/easy` 1.7: four stones, easy: stale
- `guardian/1.7#2/medium` 1.7: four stones, medium: fail
- `guardian/1.7#2/hard` 1.7: four stones, hard: stale
- `guardian/1.7#3/easy` 1.7: on his back, three knots, easy: fail
- `guardian/1.7#3/medium` 1.7: on his back, three knots, medium: fail
- `guardian/1.7#3/hard` 1.7: on his back, three knots, hard: fail
- `guardian/1.7#4/easy` 1.7: the thorn, four people, with his breath, easy: stale
- `guardian/1.7#4/medium` 1.7: the thorn, four people, with his breath, medium: stale
- `guardian/1.7#4/hard` 1.7: the thorn, four people, with his breath, hard: stale
- `view/2.1/wide` 2.1, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/2.1/play` 2.1, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/2.1` 2.1 stays inside its limits on High and Medium: stale, 165/1.01M 99/0.43M 131/0.63M 80/0.34M
- `fight/2.1F1/easy` 2.1F1: a walking wall of shields, go over it, easy: stale
- `fight/2.1F1/medium` 2.1F1: a walking wall of shields, go over it, medium: stale
- `fight/2.1F1/hard` 2.1F1: a walking wall of shields, go over it, hard: stale
- `fight/2.1F2/easy` 2.1F2: a root no wider than a cart, with a drop on both sides, easy: fail
- `fight/2.1F2/medium` 2.1F2: a root no wider than a cart, with a drop on both sides, medium: fail
- `fight/2.1F2/hard` 2.1F2: a root no wider than a cart, with a drop on both sides, hard: fail
- `view/2.2/wide` 2.2, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/2.2/play` 2.2, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/2.2` 2.2 stays inside its limits on High and Medium: stale, 125/0.48M 147/0.59M 107/0.30M 119/0.34M
- `fight/2.2F1/easy` 2.2F1: cross under fire behind the wheel, easy: stale
- `fight/2.2F1/medium` 2.2F1: cross under fire behind the wheel, medium: stale
- `fight/2.2F1/hard` 2.2F1: cross under fire behind the wheel, hard: stale
- `fight/2.2F2/easy` 2.2F2: three swinging platforms, throw them off, easy: stale
- `fight/2.2F2/medium` 2.2F2: three swinging platforms, throw them off, medium: stale
- `fight/2.2F2/hard` 2.2F2: three swinging platforms, throw them off, hard: stale
- `view/2.3/wide` 2.3, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/2.3/play` 2.3, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/2.3` 2.3 stays inside its limits on High and Medium: fail, 236/0.84M 180/0.78M 163/0.43M 143/0.48M
- `view/2.4/wide` 2.4, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/2.4/play` 2.4, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/2.4` 2.4 stays inside its limits on High and Medium: fail, 191/1.04M 228/1.08M 156/0.62M 185/0.69M
- `fight/2.4F1/easy` 2.4F1: they pull you toward the drop, pull back together, easy: fail
- `fight/2.4F1/medium` 2.4F1: they pull you toward the drop, pull back together, medium: stale
- `fight/2.4F1/hard` 2.4F1: they pull you toward the drop, pull back together, hard: fail
- `fight/2.4F2/easy` 2.4F2: leaves that sink if you stand still, easy: stale
- `fight/2.4F2/medium` 2.4F2: leaves that sink if you stand still, medium: stale
- `fight/2.4F2/hard` 2.4F2: leaves that sink if you stand still, hard: stale
- `view/2.5/wide` 2.5, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/2.5/play` 2.5, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/2.5` 2.5 stays inside its limits on High and Medium: stale, 160/1.09M 162/1.07M 135/0.63M 137/0.63M
- `fight/2.5F1/easy` 2.5F1: everything is tied together, and you are four again, easy: stale
- `fight/2.5F1/medium` 2.5F1: everything is tied together, and you are four again, medium: stale
- `fight/2.5F1/hard` 2.5F1: everything is tied together, and you are four again, hard: stale
- `view/2.6/wide` 2.6, wide view: stale, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/2.6/play` 2.6, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/2.6` 2.6 stays inside its limits on High and Medium: fail, 169/0.56M 232/0.61M 133/0.34M 185/0.40M
- `guardian/2.6#3/easy` 2.6: four arms, shrinking floor, easy: fail
- `guardian/2.6#3/medium` 2.6: four arms, shrinking floor, medium: fail
- `guardian/2.6#3/hard` 2.6: four arms, shrinking floor, hard: fail
- `guardian/2.6#4/easy` 2.6: climb the coils, easy: stale
- `guardian/2.6#4/medium` 2.6: climb the coils, medium: fail
- `guardian/2.6#4/hard` 2.6: climb the coils, hard: fail
- `guardian/2.6#5/easy` 2.6: loosen, the way it was wound, easy: stale
- `guardian/2.6#5/medium` 2.6: loosen, the way it was wound, medium: stale
- `guardian/2.6#5/hard` 2.6: loosen, the way it was wound, hard: stale
- `view/2.7/wide` 2.7, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/2.7/play` 2.7, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/2.7` 2.7 stays inside its limits on High and Medium: stale, 115/0.43M 123/0.34M 99/0.25M 103/0.16M
- `view/3.1/wide` 3.1, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/3.1/play` 3.1, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/3.1` 3.1 stays inside its limits on High and Medium: fail, 209/0.96M 117/0.55M 165/0.65M 98/0.33M
- `fight/3.1F1/easy` 3.1F1: the walls are moving, easy: stale
- `fight/3.1F1/medium` 3.1F1: the walls are moving, medium: stale
- `fight/3.1F1/hard` 3.1F1: the walls are moving, hard: stale
- `view/3.2/wide` 3.2, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/3.2/play` 3.2, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/3.2` 3.2 stays inside its limits on High and Medium: stale, 97/0.45M 98/0.44M 81/0.27M 83/0.26M
- `fight/3.2F1/easy` 3.2F1: they roll downhill, use the hill, easy: stale
- `fight/3.2F1/medium` 3.2F1: they roll downhill, use the hill, medium: fail
- `fight/3.2F1/hard` 3.2F1: they roll downhill, use the hill, hard: stale
- `fight/3.2F2/easy` 3.2F2: a shelf with an edge, easy: stale
- `fight/3.2F2/medium` 3.2F2: a shelf with an edge, medium: stale
- `fight/3.2F2/hard` 3.2F2: a shelf with an edge, hard: fail
- `view/3.3/wide` 3.3, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/3.3/play` 3.3, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/3.3` 3.3 stays inside its limits on High and Medium: stale, 149/0.76M 145/0.77M 122/0.50M 118/0.47M
- `fight/3.3F1/easy` 3.3F1: nobody can stand still, chill them and they ring, easy: stale
- `fight/3.3F1/medium` 3.3F1: nobody can stand still, chill them and they ring, medium: stale
- `fight/3.3F1/hard` 3.3F1: nobody can stand still, chill them and they ring, hard: stale
- `view/3.4/wide` 3.4, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/3.4/play` 3.4, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/3.4` 3.4 stays inside its limits on High and Medium: stale, 136/0.38M 161/0.55M 110/0.24M 132/0.36M
- `fight/3.4F1/easy` 3.4F1: upside down, one lantern, they hunt by sound, easy: stale
- `fight/3.4F1/medium` 3.4F1: upside down, one lantern, they hunt by sound, medium: stale
- `fight/3.4F1/hard` 3.4F1: upside down, one lantern, they hunt by sound, hard: stale
- `view/3.5/wide` 3.5, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/3.5/play` 3.5, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/3.5` 3.5 stays inside its limits on High and Medium: stale, 127/0.69M 189/0.89M 100/0.36M 141/0.44M
- `fight/3.5F1/easy` 3.5F1: every ring brings more, easy: stale
- `fight/3.5F1/medium` 3.5F1: every ring brings more, medium: stale
- `fight/3.5F1/hard` 3.5F1: every ring brings more, hard: stale
- `guardian/3.5#6/easy` 3.5: the Giant, three knots, easy: fail
- `guardian/3.5#6/medium` 3.5: the Giant, three knots, medium: fail
- `guardian/3.5#6/hard` 3.5: the Giant, three knots, hard: fail
- `view/3.6/wide` 3.6, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/3.6/play` 3.6, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/3.6` 3.6 stays inside its limits on High and Medium: stale, 100/0.36M 121/0.39M 83/0.19M 97/0.22M
- `guardian/3.6#3/easy` 3.6: heat waves, manacles, easy: fail
- `guardian/3.6#3/medium` 3.6: heat waves, manacles, medium: fail
- `guardian/3.6#3/hard` 3.6: heat waves, manacles, hard: fail
- `guardian/3.6#4/easy` 3.6: round the lake, three vents, three knots, easy: stale
- `guardian/3.6#4/medium` 3.6: round the lake, three vents, three knots, medium: stale
- `guardian/3.6#4/hard` 3.6: round the lake, three vents, three knots, hard: fail
- `guardian/3.6#5/easy` 3.6: breathe with him, easy: stale
- `guardian/3.6#5/medium` 3.6: breathe with him, medium: stale
- `guardian/3.6#5/hard` 3.6: breathe with him, hard: stale
- `view/3.7/wide` 3.7, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/3.7/play` 3.7, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/3.7` 3.7 stays inside its limits on High and Medium: stale, 95/0.36M 95/0.45M 74/0.21M 82/0.27M
- `view/4.1/wide` 4.1, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/4.1/play` 4.1, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/4.1` 4.1 stays inside its limits on High and Medium: fail, 128/1.02M 134/0.93M 101/0.67M 110/0.73M
- `fight/4.1F1/easy` 4.1F1: the drifts are giggling, warm them out, easy: stale
- `fight/4.1F1/medium` 4.1F1: the drifts are giggling, warm them out, medium: stale
- `fight/4.1F1/hard` 4.1F1: the drifts are giggling, warm them out, hard: stale
- `view/4.2/wide` 4.2, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/4.2/play` 4.2, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/4.2` 4.2 stays inside its limits on High and Medium: stale, 97/0.58M 122/0.72M 82/0.31M 95/0.45M
- `fight/4.2F1/easy` 4.2F1: everyone is moving at the speed of the river, easy: stale
- `fight/4.2F1/medium` 4.2F1: everyone is moving at the speed of the river, medium: stale
- `fight/4.2F1/hard` 4.2F1: everyone is moving at the speed of the river, hard: stale
- `view/4.3/wide` 4.3, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/4.3/play` 4.3, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/4.3` 4.3 stays inside its limits on High and Medium: fail, 157/1.42M 140/0.88M 111/0.99M 122/0.58M
- `fight/4.3F1/easy` 4.3F1: stand round the light and face outward, easy: stale
- `fight/4.3F1/medium` 4.3F1: stand round the light and face outward, medium: stale
- `fight/4.3F1/hard` 4.3F1: stand round the light and face outward, hard: stale
- `fight/4.3F2/easy` 4.3F2: protect the lamp while it dries, easy: stale
- `fight/4.3F2/medium` 4.3F2: protect the lamp while it dries, medium: stale
- `fight/4.3F2/hard` 4.3F2: protect the lamp while it dries, hard: stale
- `view/4.35/wide` 4.35, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/4.35/play` 4.35, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/4.35` 4.35 stays inside its limits on High and Medium: fail, 103/0.99M 104/0.98M 92/0.68M 93/0.78M
- `view/4.4/wide` 4.4, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/4.4/play` 4.4, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/4.4` 4.4 stays inside its limits on High and Medium: stale, 133/0.87M 132/0.81M 116/0.62M 116/0.54M
- `fight/4.4F1/easy` 4.4F1: they fight in time with the music, easy: stale
- `fight/4.4F1/medium` 4.4F1: they fight in time with the music, medium: stale
- `fight/4.4F1/hard` 4.4F1: they fight in time with the music, hard: stale
- `view/4.5/wide` 4.5, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/4.5/play` 4.5, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/4.5` 4.5 stays inside its limits on High and Medium: stale, 99/0.84M 135/0.72M 84/0.61M 111/0.57M
- `fight/4.5F1/easy` 4.5F1: stand in front of something solid, then do not, easy: stale
- `fight/4.5F1/medium` 4.5F1: stand in front of something solid, then do not, medium: stale
- `fight/4.5F1/hard` 4.5F1: stand in front of something solid, then do not, hard: stale
- `view/4.6/wide` 4.6, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/4.6/play` 4.6, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/4.6` 4.6 stays inside its limits on High and Medium: stale, 131/0.66M 151/0.98M 108/0.41M 118/0.67M
- `guardian/4.6#3/easy` 4.6: noise draws the storm, easy: fail
- `guardian/4.6#3/medium` 4.6: noise draws the storm, medium: fail
- `guardian/4.6#3/hard` 4.6: noise draws the storm, hard: fail
- `guardian/4.6#4/easy` 4.6: freeze the clapper, climb, easy: fail
- `guardian/4.6#4/medium` 4.6: freeze the clapper, climb, medium: fail
- `guardian/4.6#4/hard` 4.6: freeze the clapper, climb, hard: stale
- `guardian/4.6#5/easy` 4.6: take your hands off the controls, easy: stale
- `guardian/4.6#5/medium` 4.6: take your hands off the controls, medium: stale
- `guardian/4.6#5/hard` 4.6: take your hands off the controls, hard: stale
- `view/4.7/wide` 4.7, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/4.7/play` 4.7, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/4.7` 4.7 stays inside its limits on High and Medium: stale, 95/0.83M 78/0.54M 83/0.55M 69/0.39M
- `view/5.1/wide` 5.1, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/5.1/play` 5.1, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/5.1` 5.1 stays inside its limits on High and Medium: fail, 153/1.36M 157/1.08M 126/1.09M 125/0.73M
- `fight/5.1F1/easy` 5.1F1: one rank at a time, choose which, easy: stale
- `fight/5.1F1/medium` 5.1F1: one rank at a time, choose which, medium: stale
- `fight/5.1F1/hard` 5.1F1: one rank at a time, choose which, hard: fail
- `fight/5.1F2/easy` 5.1F2: hold the gatehouse, load the catapults, easy: stale
- `fight/5.1F2/medium` 5.1F2: hold the gatehouse, load the catapults, medium: stale
- `fight/5.1F2/hard` 5.1F2: hold the gatehouse, load the catapults, hard: stale
- `view/5.2/wide` 5.2, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/5.2/play` 5.2, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/5.2` 5.2 stays inside its limits on High and Medium: stale, 147/0.72M 157/0.72M 119/0.51M 128/0.43M
- `fight/5.2F1/easy` 5.2F1: stone when watched, look two ways, easy: stale
- `fight/5.2F1/medium` 5.2F1: stone when watched, look two ways, medium: stale
- `fight/5.2F1/hard` 5.2F1: stone when watched, look two ways, hard: stale
- `fight/5.2F2/easy` 5.2F2: the great beam sweeps, and it is on your side, easy: fail
- `fight/5.2F2/medium` 5.2F2: the great beam sweeps, and it is on your side, medium: stale
- `fight/5.2F2/hard` 5.2F2: the great beam sweeps, and it is on your side, hard: stale
- `view/5.3/wide` 5.3, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/5.3/play` 5.3, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/5.3` 5.3 stays inside its limits on High and Medium: stale, 125/0.71M 114/0.54M 100/0.45M 89/0.31M
- `fight/5.3F1/easy` 5.3F1: break the harmony in order, and do not listen, easy: stale
- `fight/5.3F1/medium` 5.3F1: break the harmony in order, and do not listen, medium: fail
- `fight/5.3F1/hard` 5.3F1: break the harmony in order, and do not listen, hard: stale
- `view/5.35/wide` 5.35, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/5.35/play` 5.35, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/5.35` 5.35 stays inside its limits on High and Medium: stale, 103/0.39M 67/0.09M 91/0.21M 64/0.07M
- `view/5.4/wide` 5.4, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/5.4/play` 5.4, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/5.4` 5.4 stays inside its limits on High and Medium: fail, 207/1.02M 206/1.12M 166/0.66M 163/0.74M
- `fight/5.4F1/easy` 5.4F1: tip them off, easy: stale
- `fight/5.4F1/medium` 5.4F1: tip them off, medium: stale
- `fight/5.4F1/hard` 5.4F1: tip them off, hard: fail
- `fight/5.4F2/easy` 5.4F2: the floor leans toward the most feet, easy: stale
- `fight/5.4F2/medium` 5.4F2: the floor leans toward the most feet, medium: fail
- `fight/5.4F2/hard` 5.4F2: the floor leans toward the most feet, hard: fail
- `view/5.5/wide` 5.5, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/5.5/play` 5.5, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/5.5` 5.5 stays inside its limits on High and Medium: fail, 184/1.25M 131/0.64M 160/0.95M 114/0.42M
- `fight/5.5F1/easy` 5.5F1: they have your gifts and not each other, easy: stale
- `fight/5.5F1/medium` 5.5F1: they have your gifts and not each other, medium: stale
- `fight/5.5F1/hard` 5.5F1: they have your gifts and not each other, hard: fail
- `view/5.55/wide` 5.55, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/5.55/play` 5.55, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/5.55` 5.55 stays inside its limits on High and Medium: fail, 108/1.14M 111/0.74M 94/0.81M 96/0.55M
- `fight/5.55F1/easy` 5.55F1: there are too many, and that is the point, easy: stale
- `fight/5.55F1/medium` 5.55F1: there are too many, and that is the point, medium: stale
- `fight/5.55F1/hard` 5.55F1: there are too many, and that is the point, hard: stale
- `fight/5.55F2/easy` 5.55F2: Old Vine puts you where they are, easy: stale
- `fight/5.55F2/medium` 5.55F2: Old Vine puts you where they are, medium: stale
- `fight/5.55F2/hard` 5.55F2: Old Vine puts you where they are, hard: fail
- `fight/5.55F3/easy` 5.55F3: the street is on your side, easy: stale
- `fight/5.55F3/medium` 5.55F3: the street is on your side, medium: stale
- `fight/5.55F3/hard` 5.55F3: the street is on your side, hard: stale
- `view/5.6/wide` 5.6, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/5.6/play` 5.6, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/5.6` 5.6 stays inside its limits on High and Medium: stale, 106/0.53M 110/0.50M 87/0.30M 91/0.37M
- `sound/5.6` 5.6: every line, effect and silence as planned: stale
- `guardian/5.6#0/easy` 5.6: the stair, the beam, easy: fail
- `guardian/5.6#0/medium` 5.6: the stair, the beam, medium: fail
- `guardian/5.6#0/hard` 5.6: the stair, the beam, hard: fail
- `guardian/5.6#2/easy` 5.6: the wall, pairs only, easy: stale
- `guardian/5.6#2/medium` 5.6: the wall, pairs only, medium: fail
- `guardian/5.6#2/hard` 5.6: the wall, pairs only, hard: fail
- `guardian/5.6#3/easy` 5.6: take the watch, easy: stale
- `guardian/5.6#3/medium` 5.6: take the watch, medium: stale
- `guardian/5.6#3/hard` 5.6: take the watch, hard: stale
- `view/5.7/wide` 5.7, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/5.7/play` 5.7, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/5.7` 5.7 stays inside its limits on High and Medium: stale, 169/0.89M 165/0.76M 137/0.57M 131/0.54M
- `fight/5.7F1/easy` 5.7F1: four walls, four jobs, hold until he hatches, easy: stale
- `fight/5.7F1/medium` 5.7F1: four walls, four jobs, hold until he hatches, medium: stale
- `fight/5.7F1/hard` 5.7F1: four walls, four jobs, hold until he hatches, hard: stale
- `fight/5.7F2/easy` 5.7F2: every wall that goes down has somebody behind it, easy: stale
- `fight/5.7F2/medium` 5.7F2: every wall that goes down has somebody behind it, medium: stale
- `fight/5.7F2/hard` 5.7F2: every wall that goes down has somebody behind it, hard: stale
- `view/6.1/wide` 6.1, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/6.1/play` 6.1, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/6.1` 6.1 stays inside its limits on High and Medium: fail, 230/1.12M 201/1.02M 179/0.81M 153/0.81M
- `view/6.2/wide` 6.2, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/6.2/play` 6.2, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/6.2` 6.2 stays inside its limits on High and Medium: stale, 162/1.01M 127/0.99M 129/0.67M 101/0.66M
- `fight/6.2F1/easy` 6.2F1: on a stair, whoever is higher wins, easy: stale
- `fight/6.2F1/medium` 6.2F1: on a stair, whoever is higher wins, medium: stale
- `fight/6.2F1/hard` 6.2F1: on a stair, whoever is higher wins, hard: stale
- `guardian/6.2#4/easy` 6.2: two Giants, let them hit each other, easy: stale
- `guardian/6.2#4/medium` 6.2: two Giants, let them hit each other, medium: stale
- `guardian/6.2#4/hard` 6.2: two Giants, let them hit each other, hard: stale
- `view/6.3/wide` 6.3, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/6.3/play` 6.3, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/6.3` 6.3 stays inside its limits on High and Medium: stale, 148/0.78M 153/0.70M 121/0.45M 127/0.42M
- `fight/6.3F1/easy` 6.3F1: everybody has a side of the raft, easy: stale
- `fight/6.3F1/medium` 6.3F1: everybody has a side of the raft, medium: stale
- `fight/6.3F1/hard` 6.3F1: everybody has a side of the raft, hard: stale
- `view/6.4/wide` 6.4, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/6.4/play` 6.4, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/6.4` 6.4 stays inside its limits on High and Medium: stale, 185/0.80M 179/0.77M 138/0.52M 127/0.46M
- `view/6.5/wide` 6.5, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/6.5/play` 6.5, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/6.5` 6.5 stays inside its limits on High and Medium: stale, 82/0.48M 120/0.64M 72/0.37M 107/0.53M
- `fight/6.5F1/easy` 6.5F1: one of everything, easy: stale
- `fight/6.5F1/medium` 6.5F1: one of everything, medium: stale
- `fight/6.5F1/hard` 6.5F1: one of everything, hard: stale
- `view/6.6/wide` 6.6, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/6.6/play` 6.6, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/6.6` 6.6 stays inside its limits on High and Medium: stale, 106/0.65M 104/0.64M 90/0.48M 83/0.43M
- `guardian/6.6#2/easy` 6.6: MY dragons, easy: stale
- `guardian/6.6#2/medium` 6.6: MY dragons, medium: fail
- `guardian/6.6#2/hard` 6.6: MY dragons, hard: fail
- `guardian/6.6#3/easy` 6.6: the shaft, easy: stale
- `guardian/6.6#3/medium` 6.6: the shaft, medium: fail
- `guardian/6.6#3/hard` 6.6: the shaft, hard: fail
- `guardian/6.6#4/easy` 6.6: alone, easy: stale
- `guardian/6.6#4/medium` 6.6: alone, medium: stale
- `guardian/6.6#4/hard` 6.6: alone, hard: stale
- `view/6.7/wide` 6.7, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/6.7/play` 6.7, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/6.7` 6.7 stays inside its limits on High and Medium: stale, 93/0.47M 104/0.47M 79/0.35M 80/0.32M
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
- `view/6.8/wide` 6.8, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/6.8/play` 6.8, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/6.8` 6.8 stays inside its limits on High and Medium: fail, 112/0.51M 96/0.46M 96/0.32M 83/0.39M
- `view/7.1/wide` 7.1, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/7.1/play` 7.1, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/7.1` 7.1 stays inside its limits on High and Medium: fail, 259/1.29M 218/1.17M 186/0.82M 152/0.75M
- `view/s1/wide` s1, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/s1/play` s1, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/s1` s1 stays inside its limits on High and Medium: stale, 147/0.96M 112/0.81M 112/0.50M 95/0.39M
- `view/s2/wide` s2, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/s2/play` s2, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/s2` s2 stays inside its limits on High and Medium: fail, 94/1.32M 164/1.49M 85/1.19M 155/1.25M
- `view/s3/wide` s3, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/s3/play` s3, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/s3` s3 stays inside its limits on High and Medium: stale, 165/0.64M 88/0.76M 130/0.51M 72/0.62M
- `view/s4/wide` s4, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/s4/play` s4, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/s4` s4 stays inside its limits on High and Medium: fail, 77/1.28M 73/0.71M 68/0.75M 67/0.40M
- `view/s5/wide` s5, wide view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `view/s5/play` s5, play view: fail, strict reading of December 25, see evidence/art.md; pictures changed since are not read again
- `weight/s5` s5 stays inside its limits on High and Medium: stale, 160/0.44M 110/0.23M 129/0.33M 92/0.17M
- `scene/2.4a` 2.4a One very large leaf: fail, skipped is not the same: parts fall0 fall1 fall2
- `scene/6.1a` 6.1a On the step: fail, 6.1a-01 has no recording
- `scene/6.7b` 6.7b Late: fail, skipped is not the same: parts wallroot
- `talk/1.1a` 1.1a Among the sleepers: stale
- `talk/1.3a` 1.3a The pup: stale
- `talk/1.4a` 1.4a The flour loft: stale
- `talk/2.1a` 2.1a Daniel goes up alone: stale
- `talk/2.2a` 2.2a Staying behind: stale
- `talk/2.3b` 2.3b The telescope: stale
- `talk/2.7a` 2.7a Above the clouds: stale
- `talk/3.2a` 3.2a The clinker child: stale
- `talk/3.3a` 3.3a Before the guards: stale
- `talk/3.4b` 3.4b Climbing out: stale
- `talk/4.1b` 4.1b The shepherd's house: stale
- `talk/4.2a` 4.2a Vanessa's river: stale
- `talk/4.4b` 4.4b After the waltz: stale
- `talk/4.5a` 4.5a Very quiet: stale
- `talk/5.2a` 5.2a The great lamp: stale
- `talk/5.5c` 5.5c What it looked like: stale
- `rest/6.1d` 6.1d The last camp: stale
- `talk/6.2a` 6.2a Somebody knocked: stale
- `talk/6.3a` 6.3a What they are dreaming: stale
- `bark/b.crack` b.crack When a companion cracks something and wants it finished: stale
- `bark/b.mark` b.mark When a companion leaves a mark: stale
- `bark/b.reaction` b.reaction When two gifts meet: stale
- `bark/b.together` b.together Being called for a Together Move: stale
- `bark/b.caught` b.caught Caught by the Binding: stale
- `bark/b.coming` b.coming On the way to free somebody: stale
- `bark/b.thanks` b.thanks Freed: stale
- `bark/b.danger` b.danger Something is about to happen: stale
- `bark/b.low` b.low Close to being caught: stale
- `bark/b.perfect` b.perfect A perfect dodge or block: stale
- `bark/b.royal` b.royal All Together is ready: stale
- `bark/b.won` b.won After a fight, one of these, never all: stale
- `bark/b.follow` b.follow "With me!": stale
- `bark/b.stay` b.stay Asked to stay: stale
- `bark/b.found` b.found Near something hidden: stale
- `bark/b.berry` b.berry Finding gold berries, rarely: stale
- `bark/b.idle` b.idle Standing about for 25 seconds: stale
- `bark/b.hint1` b.hint1 First hint in any puzzle, if the chapter has none for the hero nearest: stale
- `bark/b.fall` b.fall Coming back after a fall: stale
- `bark/b.speedy` b.speedy Joshua to his dragon: stale
- `bark/b.ember` b.ember Daniel to his: stale
- `bark/b.frosty` b.frosty Vanessa to hers: stale
- `bark/b.samson` b.samson Michael to his: stale
- `bark/b.hidden` b.hidden The keepsake prompt at camp: stale, nobody ever says it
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
- `lines/2` recorded lines of group 2 say what is written: fail, read back by a machine, not listened to; under 85%: 2.1p-05 2.3a-04 2.4a-01 2.6p-01
- `whole/easy` the whole story in one go on easy, saves carried from chapter to chapter: stale
- `whole/medium` the whole story in one go on medium, saves carried from chapter to chapter: stale
- `whole/hard` the whole story in one go on hard, saves carried from chapter to chapter: stale
- `whole/hours` main story, family bot, Medium: fail, 3.6 hours of model time; bots do not look around, and no person has played it
- `access/spoken` menus and goals spoken: fail
- `speed/leaks` all 53 chapters in a row, twice: stale
- `speed/soak` two hours in one sitting: fail
- `speed/first` first load: stale
- `speed/stalls` longest pause in play, by what caused it: stale
- `speed/offline` the network pulled out after loading: stale
- `art/six-people-and` six people and their old models: stale, one strict fresh reader looked at the sheets evidence/frames/people-*.jpg
- `art/six-dragons-and` six dragons and their old models: stale, one strict fresh reader looked at the sheets evidence/frames/people-*.jpg
- `art/guardians` guardians: fail, one strict fresh reader looked at the sheets evidence/frames/people-*.jpg
- `art/faces-of-all` faces of all who speak, talking: fail, one strict fresh reader looked at the sheets evidence/frames/people-*.jpg
- `art/capes-hair-and` capes, hair and wings in wind: fail, one strict fresh reader looked at the sheets evidence/frames/people-*.jpg
- `art/every-movement-of` every movement of every hero: stale, one strict fresh reader looked at the sheets evidence/frames/people-*.jpg
- `art/hands-that-meet` hands that meet, all pairs: fail, one strict fresh reader looked at the sheets evidence/frames/people-*.jpg
- `limits/branches` main, build/claude and build/gemini have not moved: stale
- `limits/published` nothing was published, merged, bought or installed: stale
- `limits/key` no key in any file, log or picture: stale
