# Sound, voices and music

## The idea

This is a story told aloud at bedtime. So a voice comes first, silence comes second, and music comes third. When something matters, sound is taken away rather than added.

**Three rules that are tested.** Everything can be understood with the sound off (captions, and a sign on screen for every sound that carries a warning). Everything said is exactly what is written. Nothing is ever loud enough to make a child jump at night: no sound may rise more than 12 dB in a quarter of a second, except the six moments named in *Loud moments* below, and those are quieter in "Gentler shadows".

**Where sound comes from.** Michael's rule is that all audio comes from Fish Audio, using his monthly plan. The 11 music tracks already in the game were made with Suno and stay. ElevenLabs is not used. Suno may be used again only if its download allowance refills within the plan he has. Nothing is bought.

**A plain warning.** The build can measure sound (loudness, silence, pitch, the words in it) but it cannot listen. Nobody has judged by ear whether any of this is beautiful. That is Michael's to say, and the listening page in *Checks* exists to make it quick.

## What there is already

In `assets/audio` on `build/claude`: 107 files. 11 tracks (24 MB), 79 lines of voice, 32 effects of which most can be used, no ambience at all. The old voice lines are kept in the branch but the script is new, so they are recorded again.

## Voices

`data/voices.json` holds the voice id and a note on how each person speaks. The Keeper, Renee and the Dragon have voices the family has already heard. Joshua, Daniel, Vanessa and Michael have stand-ins, **and those four are the ones to replace with the family's own recordings** (`docs/recording-script.md` on `build/claude` explains how; `12-test-matrix.md` lists it as something only they can do). Never copy a real person's voice without their recording and their yes. The baker, the fiddler, the girl, her father and the painter need voices: search by the note, pick once, write the id in the file.

**How 1,335 recordings get made.** (1,330 written lines. A line that several people say together is recorded by each of them.) One tool call a line would take days. Fish Audio's Story Studio does a scene at a time, performs each line knowing what was said before it, and hands back one file for each line:

1. `node tools/make-voice-scenes.mjs` writes `data/voice/*.json` and `*.txt`, 14 projects of up to 190 lines. Stage business in round brackets inside a line is taken out. **It must never be spoken or shown as a caption,** and the game's own caption code must drop it too.
2. `get_upload_url`, then put the `.txt` file there, then `studio_import_script` with its `storage_key`. This is free. **Checked on December 23 with three scenes:** all 15 lines, speakers and directions came through word for word. It guesses the voices wrongly, and it took Michael and Vanessa for children.
3. `studio_create_project(kind="voice-acting", import_job_id, cast=…)` with the whole cast from the `.json`. Then set each scene's note from the `.json` with `studio_update_chapter`, because the import rewrites them.
4. `studio_perform` for each scene, first for the free quote, then with the confirmed number.
5. `studio_export` with clips and mix, download the zip, match the `manifest.csv` inside it to the script **by the text and the order,** never by file name. Refuse the whole import if any line's text differs.
6. Check (below). For a bad line, `studio_retake` with one short note such as a director would give. Three takes at the most, then change the words.

A project's share link is public. **Do not create one without asking Michael.**

**Afterward, in the cloud workspace:** trim silence to 60 ms at the front and 120 ms at the end, level to −18 LUFS, high-pass at 70 Hz, save as MP3 at 96 kbit/s mono with the caption timings and the jaw's loudness curve beside it. A line belongs to a place: Keeper's and dragon's lines get the place's echo in the game, not in the file.

**Speaking in the game.**

- Lines come from the speaker's mouth, in space, but never fall below a level at which they can be followed.
- Music goes down 9 dB and effects 5 dB under a voice, in 150 ms, and come back in 600.
- One important voice at a time. Barks wait or are dropped. Order: story, warning, hint, thanks, chatter. The same bark not twice in six minutes. No more than two barks a minute outside fights. "Fewer words" in the settings halves that.
- If the player runs ahead during a talk, it goes on. If a fight starts, it stops at the end of the sentence and is picked up later ("Where was I") or let go.

## Music

### The Lantern Song

`data/lantern-song.json` has the tune, the words, the chords, the tempos and the three endings. It is a lullaby in three with one odd thing about it: **it goes up at the end,** like a question. Vanessa points that out in 1.5. The false Vanessa in 6.1 sings it with the ending closed, and that is how her family know. In 6.7 the family sing it to somebody who has only ever heard it through a floor. At the festival it goes up again, and this time it arrives.

Everything else grows out of it. The family theme is its first eight bars turned around. The first four notes open the forge door (3.5), ring the bell tower (5.3) and are what the smallest clinker plays by accident (s3). Each gold berry sounds the next note of it, counted so that the hundredth is the very last.

### Two kinds of music

**Recorded tracks** carry the big things: opening, each place, guardians, hatching, the festival. The 11 that exist are mapped below. Each is measured once for loudness, tempo and good places to loop, and those numbers go in `data/music.json`, which the build makes.

**A small score played by the game** carries the near things: one instrument, close by. It plays notes from single recorded notes (music box, plucked harp, low strings, wooden flute, soft drum, glass, bell, bowed metal), pitched in code, with small differences in time and strength so that it never sounds like a machine. It is how the music can follow what happens: adding a heartbeat when a Hollow is near, dropping to one note at a cliff edge, or answering a lantern tap with the next note of the song.

To make the notes: `generate_sound_effect` costs 5,000 credits a clip. Ask for one struck or plucked note at a time, long and dry ("a single music box tine plucked once, ringing out, close, no room"). It is meant for sounds, not music, so **this has not been tried and may not work.** Try music box, harp and low string first. Measure the pitch, correct it by resampling, and keep a note only if its pitch is steady to within 15 cents and it has no second note in it. If two tries fail, use a struck bell or glass from the free library for the high part and one of the recorded tracks for the rest. Do not make notes with an oscillator and call it music.

| Place | Recorded track | Small score | How it changes |
| --- | --- | --- | --- |
| Prologue | `prologue_festival_morning` to the shadow, then nothing | Music box, four notes | Stops in the middle of a bar when the light goes |
| Great Woods | `level1_great_woods` | Harp, wooden flute | Thinner the deeper you go. At night (1.5) harp only |
| Canopy | `level2_treetop_canopy` | Harp, glass | In 2.5 an instrument leaves with every lantern that goes out |
| Caverns | `level3_scorched_caverns` | Low string, struck metal | A heartbeat under everything that slows when the works are fixed |
| Frostpeak | `level4_frostpeak_ridge` | Glass, music box | Two notes in 4.3, one for each person holding the flame. A waltz in 4.4. Nothing in 4.6 after the bell |
| Craglands | `level5_craglands` | Bowed metal, drum | The family theme backward in 5.5 |
| Beneath the castle | `level6_beneath_the_castle` | Low string, voices without words | No music at all in the Room of Five Chairs except one held note |
| Guardians | `guardian_encounter` | A drum for each, at the speed of its own steps | Falls away at the moment of kindness. That silence is the point |
| Hatchings | `hatching` | The chick's own chirp, tuned | 5.7 begins the same way, and is cut |
| The Dragon | none exists | Low string, one voice, the Lantern Song an octave down and never finished | 6.8 finishes it |
| Festival | `ending_festival`, `main_theme` | Everything, at dance speed | Last verse, then crickets |

**If Suno's allowance refills,** in this order: the Dragon; the Heart (6.7, two minutes, starts from nothing); Under Her Wings (6.8, three minutes); the Ice Hall waltz; Three Hundred (5.55); a bright chase (1.6, 3.4, 4.5). Each asked for in G major or E minor at the tempo in `data/lantern-song.json`, without words. Until then the small score plays those moments. They must work that way, because that is what is certain.

**Five states,** crossfaded on the bar: *calm* (track at −6 dB with the top rolled off, or nothing), *curious* (the small score joins), *trouble* (whole track and a drum), *together* (one bar of the family theme when a Together Move lands), *after* (four bars of quiet, always). Music never starts with a fight in a chapter that says "none".

**Silence is written down.** Nine chapters have a stretch with no music and say so (0, 3.7, 4.35, 4.6, 5.55, 5.7, 6.4, 6.7 and s4). The mix is checked against that list.

## Effects

`data/sounds.json`: 47 families, 565 short files. Most come from the free library or already exist. Eight clips of up to a minute are generated and cut up (the Binding 2, guardians 3, the dragon 3), and an avalanche. Rules:

- Three or more versions of anything heard more than twice a minute, never the same one twice running, pitch moved by up to 4%.
- **The Binding has one sound that is nowhere else:** glass drawn out into thread. It gets nearer before anything purple can be seen.
- **Each kind of Hollow has a rhythm,** so that a player can tell with closed eyes what is about to strike: runner two quick, shield one heavy, archer a rising scrape. Warnings are heard at least 0.7 seconds before the strike on Easy (`data/tuning.json`).
- A crack is a dry, high tick that says *now, somebody else*. A shatter answers it a fifth lower. After an hour nobody will know why it feels good.
- No growls of pain, no bones, no blood. Hollows sound like paper and glass. Creatures sound big and tired.
- The dragon's roar in 4.35 and her purr in 6.8 are the same recording at different speeds.

**Echo.** One convolution echo for each place, worked out in code (decaying noise shaped by the size and the surface of the room): meadow none, trees short and dull, caverns 4 seconds, ice bright, the Heart 6 seconds and warm. Two run at once on the Mac, one on the iPad.

**Loud moments.** The shadow (0), the Bear's charge (1.6), the eye at the window (4.35, which is a silence), the avalanche (4.5), Three Hundred (5.55), the wings closing (6.8).

## Mix

Voices −18 LUFS, music −27 behind talk and −22 without, effects peaking 6 dB over the voice, beds −36. Whole game between −20 and −16 LUFS over ten minutes, no peak above −1 dB. A gentle limiter at the end, and "Night volume" in settings that halves the range. Sliders for all, voices, music, effects. 32 sounds at once on the Mac, 20 on the iPad, the quietest dropped first. Sound starts at the first press on the title screen, because browsers do not allow it earlier. It is tested after leaving the page and coming back, which stops it on the iPad.

Files are loaded with their chapter. Voices about 0.4 MB a chapter, a track 2 MB, effects of a place 3 MB. Beds and tracks are played as streams on the iPad so that they do not sit in memory unpacked.

## Credits

Balance on December 23, 2026: 250,000. It was 170,154 on November 24, so it seems to refill each month. The build may use what the plan gives, and buys nothing.

| | Credits |
| --- | ---: |
| One take of all 1,335 recordings | 54,000 |
| Second and third takes, about 40% | 22,000 |
| Reading every scene back to check the words, about 85 minutes with the cheap model | 43,000 |
| Up to 10 single notes | 50,000 |
| 9 generated clips and 3 second tries | 60,000 |
| **All** | **229,000** |

Keep 20,000 in reserve for fixes at the end. If the balance runs out, voices for the main story come first, then notes, then effects from the free library.

## Checks

| Check | How | Pass |
| --- | --- | --- |
| Every line has a file, and no file is without a line | `npm run audio:check` | 0 missing, 0 extra |
| Every file says what the script says | Read back with `speech_to_text`, compared after removing case and marks | 98% of words over all. Any line under 85% is recorded again or listed |
| Nothing from a direction or a round bracket is spoken | Same | 0 |
| Levels | Measured with `ffmpeg ebur128` | Every voice within 1.5 LU of −18 |
| No silent or cut file | Loudness of the first and last 50 ms, share of silence | 0 |
| Notes in tune | Pitch by autocorrelation | Within 5 cents after correction |
| The song is right | Play `lantern-song.json` through the small score, find the pitches again | 44 of 44 notes, three endings different |
| Ducking, priorities, silence list | Bots play each chapter with the sound graph recorded offline | No two story lines at once, music off where it says none |
| Understandable without sound | Bots with sound off, and a list of every warning with its sign on screen | Every one has both |
| **It sounds right** | `evidence/listen.html`: every line, note and track with its text, for Michael to click through, with "again, please" | Only he can say. Open until he does |
