# The new cast, made with Meshy

The old models are the right people in the wrong style: toy proportions, plastic surfaces and about 8,000 triangles each. This folder makes the same characters again as storybook realism, one consistent cast, with 4K textures and 30,000 to 120,000 triangles. The old models stay where they are and remain the fallback.

**Status on 2026-12-24: done.** 18 characters (six people, six dragons, five guardians, the wolf) and 40 movements for 941 credits. What came out, with everything that is wrong with it, is in `/mnt/project-files/longform-plan/cast/cast.md`. Joshua's drawing was declined twice by Meshy's safety check. Michael chose to have him drawn with Fish Audio, and Meshy made the model from that drawing.

`meshy.mjs` and `cast.json` are the script and the job list as they really ran. `make-cast.py` wrote the first list, and a few jobs were changed by hand afterward, so do not run it again without carrying those changes over. For the next batch (creatures, townspeople, things to hold), start a new job list with the same settings, the same rules and its own cap. `tools/` has what the thread added: `clips.mjs` (all movements on one character in one picture), `face.mjs` (a close look at a face), `pack-clips.py` (Meshy's clip files turned upright and packed small), `make-fifth.py` with `glbtex.py` (the small black dragon, recolored from Frosty on our own machine).

## Rules

- **The key** is a network secret for `api.meshy.ai` in the cloud environment `joshua-dragon-quest`. The script sends a dummy header and the environment puts the real one in. Never ask for the key, print it, or write it down.
- **What the key may do:** read tasks, create tasks and download files, on API v2 only. There is no balance, no usage and no delete. Meshy's own coding-agent and MCP setup calls v1 and needs full access, so do not use it.
- **Money.** Stay under the cap in `cast.json` (1,000 credits). The script refuses to pass it. Never buy or renew anything.
- **Two tries at most** for any one job, and a second try only for something plainly wrong.
- **Three days.** Meshy's files stop downloading, and a finished skeleton stops accepting movements, three days after they are made. The script downloads at once. Ask for all the movements in the same sitting as the skeleton.
- **At most 10 tasks at once** on the Pro plan. The script uses 8.

## Steps

Work in a copy on the container's own disk, and copy results to `/mnt/project-files/longform-plan/cast/` after each stage.

```
node meshy.mjs check            # free. If it fails with 401 or 403, stop and report the exact answer
node meshy.mjs plan             # every job, in order, with its cost
node meshy.mjs run sheet-michael
#   LOOK at the three pictures. He sets the look for everybody else, so take care here.
node meshy.mjs ok sheet-michael
node meshy.mjs run sheet-tier1  # then look, ok, and run it once more for Renee, who waits for the Keeper
node meshy.mjs run sheet        # everybody else
node meshy.mjs run model-tier1  # then model-tier2, then model-tier3
node meshy.mjs run rig
node meshy.mjs run clips        # 40 movements, once, on Michael. Everybody else borrows them in code
node meshy.mjs run tier6        # the wolf, only if the cap allows
node meshy.mjs spent
```

Nothing moves to the next stage until you have looked at it and said `ok`. To try again: `node meshy.mjs redo sheet-daniel "Make the coat longer and the face younger."`

If the first sheet costs more than 12 credits, change `ai_model` for sheets in `make-cast.py` from `nano-banana-pro` to `nano-banana-3` (4 credits), run `python3 make-cast.py`, and carry on.

## What to look for

**Sheets**
- Three views of one and the same person, whole, nothing cut off, plain background, no writing.
- Recognizably the character in `refs/`, and clearly more grown-up in style. Faces of real people, not dolls. The boys look like a real seven-year-old and a real four-year-old, and are fully dressed.
- Arms clear of the body, hands empty and open, mouth closed. No capes or cloaks: those are cloth made in code.
- The five small dragons stand in the same pose with the same body plan, wings half open. One skeleton has to fit all five.
- The Great Black Dragon has red scales on her throat and chest, and some of them are clearly hearts. The story depends on them.
- Samson does not look like a character from any existing game.
- Nothing gory, nothing that would frighten a four-year-old in daylight.

**Models.** Use `../tools/look.mjs`, which draws front, side and back and prints the numbers.
- No holes, no extra fingers or limbs, legs not joined together, wings not joined to the body.
- Faces +Z. Has color, normal and roughness maps. Near the number of triangles asked for.
- The face holds up in a close view.

**Skeletons.** `look.mjs model.glb out.jpg walking.glb` draws three moments of the walk.
- Shoulders, hips and coat hems bend without tearing. The joint names are the same as in the old models (`Hips`, `Spine`, `LeftArm` and so on), so that all the existing movement code fits.
- The dragons and Old Vine get their skeletons from our own code, not from Meshy.

## What to hand back

In `/mnt/project-files/longform-plan/cast/`: one folder for each character with its sheet, model, skeleton and pictures, `state.json`, one contact sheet picture of the whole cast (`cast.jpg`), and `cast.md` with a line for each job: kept or not, what it cost, and what is wrong with it. Say plainly what failed. The large files stay in this shared folder and are not committed to the public repository; the builder commits only the smaller game-ready copies.
