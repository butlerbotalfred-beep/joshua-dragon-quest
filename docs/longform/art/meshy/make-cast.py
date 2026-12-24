"""Writes cast.json, the job list for meshy.mjs. Edit the words here, run it, and read the result.  python3 make-cast.py"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))

STYLE = ("Character sheet for a high-end cinematic fantasy adventure game. The look is storybook realism, like the cover painting of a much-loved fantasy novel brought to life: "
         "believable anatomy, natural proportions, eyes of normal size, and fine real materials such as woven wool, worn leather, hammered metal, single hairs and single scales. Small signs of wear. "
         "Rich but quiet colors. Soft, even studio light with no strong shadows. Not a cartoon, not a toy, no plastic shine, no outlines, no text, no base.")
PERSON = ("One full figure from the top of the head to the boots, the same in every view, in a relaxed A-pose: arms straight and well away from the body, open empty hands with the fingers slightly apart, feet apart. "
          "Mouth closed, calm face, looking straight ahead. No cape, no cloak, no weapon and nothing in the hands: those are made separately.")
GIANT = ("One full figure from head to feet, the same in every view, in a relaxed A-pose: arms well away from the body, open empty hands, legs apart. Mouth closed, looking straight ahead. Nothing in the hands.")
FOUR = ("One full figure, the same in every view, standing square on all four legs on level ground, the four legs clearly apart, head up and looking straight ahead, mouth closed, tail held clear of the body.")
WINGS = FOUR + " Both wings are half open to the sides, the same on each side and clear of the body."
KEEP = ("The first three pictures show an older model of this character from the front, the side and the back. Keep who it is: {keep}. Redraw it from scratch with far more detail and a more grown-up design.")
LOOK = ("The last picture is a finished sheet from the same game. Match its rendering, materials and light exactly. Do not copy its person, clothes or body.")

cast = [
 # tier 1: the people. Michael comes first and is the look that everybody else has to match.
 dict(who="michael", tier=1, rules="person", legs=2, height=1.86, keep="the full brown beard, the gold crown, the steel and gold armor with purple and red", look=None,
      text="King Michael: a tall, broad, warm man of about forty who looks as if he mends his own cart. Thick brown hair to the collar, a full brown beard with a little gray in it, kind tired eyes with laugh lines. A plain, slightly dented gold crown. A worn steel breastplate with gilt edges over a padded tunic of dark plum wool with rust-red trim, a broad leather belt, leather bracers, dark trousers, tall scuffed boots, purple wool at the collar."),
 dict(who="renee", tier=1, rules="person", legs=2, height=1.60, keep=None, look="keeper",
      text="Renee: a small, upright, kindly woman of about seventy, tutor to two princes. Silver hair pinned up with a pencil through it, round wire spectacles, brown eyes that miss nothing, deep laugh lines. A plum wool dress to the ankle with the sleeves rolled up, a cream apron with ink on one pocket, a ring of iron keys at the belt, a soft gray shawl pinned close at the front with a small bronze leaf, stout brown shoes."),
 dict(who="joshua", tier=1, rules="person", legs=2, height=1.20, keep="the tousled dark brown hair, the emerald green tunic with a gold badge, the tan breeches, the tall brown boots", look="michael",
      text="Prince Joshua: a quick, wiry boy of about seven with the natural proportions of a real child. Tousled dark brown hair that will not lie down, bright hazel eyes, freckles. An emerald green wool tunic with a small gold leaf badge and darned elbows, a brown belt with an empty loop for a wooden sword, leather wrist guards, tan knee breeches with grass stains, tall brown boots."),
 dict(who="daniel", tier=1, rules="person", legs=2, height=1.04, keep="the messy fair hair with a tiny crown pin, and the colors crimson, dark green and ocher", look="michael",
      text="Prince Daniel: a small, sturdy boy of about four with the natural proportions of a real four-year-old: large head, short legs, round cheeks. Messy fair hair with a tiny gold crown pin in it, very serious gray-blue eyes. A quilted crimson wool coat with one button done up wrong, over a dark green tunic, ocher leggings, small brown boots."),
 dict(who="vanessa", tier=1, rules="person", legs=2, height=1.70, keep="the blond hair, the silver crown, the sapphire blue with white fur, the brown belt and boots", look="michael",
      text="Queen Vanessa: a tall, calm woman of about thirty-five with a dry, intelligent look. Blond hair to the shoulders, loosely tied back. A slim silver crown with points like frost. A high-necked, knee-length riding coat of sapphire blue wool with silver stitching, a short white fur collar and cuffs and a worn brown belt, over dark trousers, with tall brown boots. Dressed for weather and for work."),
 dict(who="keeper", tier=1, rules="person", legs=2, height=1.80, keep="the very long white beard, the moss green robe and hood, the leather pouch, the sandals", look="michael",
      text="The Keeper of the Forest: a very old, lean, upright man with deep-set, dry, gentle eyes, a weathered face and a long white beard combed straight. A layered robe of moss green and bark brown wool to the ankle, the hood lying back on his shoulders so that the whole face can be seen, the hem worn to threads and patched with real leaves, a cord belt with a small leather pouch and a bronze leaf. Sleeves to the elbow, sandals."),
 # tier 2: the dragons. The five small ones share one pose, so that one skeleton and one set of movements fits them all.
 dict(who="dragon", tier=2, rules="wings", legs=0, keep="the black scales, the long curved horns, the great leathery wings, the spined tail, and above all the red scales down the throat and chest, several of them shaped like small hearts", look="michael", poly=120000,
      text="The Great Black Dragon: a female dragon as big as a house, beautiful and frightening. A long muscular neck, a narrow, intelligent head with sad amber eyes, long swept-back horns, blue-black scales each clearly drawn, scarred wings like sails, heavy claws, a long spined tail. The heart-shaped red scales on the throat and chest are easy to see. Proud, and alone for a long time."),
 dict(who="fifth", tier=2, rules="wings", legs=0, refs=["dragon"], keep="the black scales, the red throat scales shaped like small hearts, the amber eyes", look="michael", poly=30000,
      text="The same dragon as a hatchling, no bigger than a cat. Black scales with a blue sheen, stubs of horns, a few tiny heart-shaped red scales on the throat, amber eyes too large to look brave. Thin, careful, a little hunched, natural baby-animal anatomy."),
 dict(who="speedy", tier=2, rules="wings", legs=0, keep="the green scales, the amber horns, the pale gold belly", look="michael", poly=30000,
      text="Speedy: a baby dragon the size of a cat, built like a greyhound puppy with light bones, long legs and a deep chest. Leaf green scales that shade to gold on the belly, two short amber horns swept back, wings veined like new leaves, a thin whip of a tail with a leaf shape at the tip. Bright eyed, about to run."),
 dict(who="ember", tier=2, rules="wings", legs=0, keep="the red scales, the cream belly, the amber horns, the tail that ends in a flame shape", look="michael", poly=30000,
      text="Ember: a baby dragon the size of a cat, compact and curious like a fox cub. Warm red scales, darker along the back, a cream belly, small amber horns, a ragged crest like a low flame, a tail tip shaped like a flame, a faint glow between the chest scales."),
 dict(who="frosty", tier=2, rules="wings", legs=0, keep="the pale blue scales, the white belly, the crest, the dark blue horns", look="michael", poly=30000,
      text="Frosty: a baby dragon the size of a cat, fine boned and neat like a young deer. Pale blue scales with frost along their edges, a white belly, a small crest of clear ice, short dark blue horns, thin wings patterned like window frost, a slim tail. Shy and tidy."),
 dict(who="samson", tier=2, rules="wings", legs=0, keep="the violet scales and the cream belly", look="michael", poly=30000,
      text="Samson: a baby dragon already as big as a sheepdog, heavy and gentle like a mastiff puppy. Thick legs, a broad chest, a blunt wide head, two short thick horns the color of old bronze, deep violet scales like rough slate, heavier plates along the spine, small sturdy wings, a thick tail, sleepy eyelids. An original design that does not look like a character from any existing game."),
 # tier 3: the five guardians
 dict(who="bear", tier=3, rules="four", legs=4, height=None, keep="the dark brown fur, the tan muzzle and the bronze medal", look="michael", poly=80000,
      text="The Great Bear: an enormous, very old brown bear. Shoulders like a hillside, with moss, small ferns and a few pale mushrooms growing in the fur of its back. A tan muzzle gone gray, one notched ear, calm dark eyes. A bronze medal shaped like a leaf on a plain leather cord around the neck. No belt, no clothes, no armor."),
 dict(who="vine", tier=3, rules="giant", legs=0, keep="the green vines and the purple blossoms", look="michael", poly=80000,
      text="Old Vine: an ancient gardener grown out of the vines he tended. Head, shoulders, chest and two long arms of twisted green and brown vine and old bark, hands with many root fingers, and below the waist a trunk of thick roots that spreads into the ground instead of legs. The face of a patient old man formed by the knots in the wood, moss eyebrows, a beard of fine roots, eyes like dark wet stones, a crown of late purple blossoms. A bronze medal shaped like a leaf. Not a monster: tired, kind, enormous."),
 dict(who="golem", tier=3, rules="giant", legs=2, height=None, keep="the black rock and the orange light in the cracks", look="michael", poly=80000,
      text="The Ember Golem: a giant smith made of cracked black basalt. Heavy sloping shoulders, long arms, very big careful hands with four thick fingers, short strong legs, a small plain head with a worried brow and two ember eyes. Molten orange light only in the cracks between the stones. A bronze collar with a medal shaped like a leaf. Real stone, with weight, grain and chipped edges, not smooth plates."),
 dict(who="yeti", tier=3, rules="giant", legs=2, height=None, keep="the white fur, the blue-gray face and the pale blue horns", look="michael", poly=80000,
      text="The Yeti: a huge, gentle, white-furred mountain creature who wants peace and quiet. Long heavy arms, sloping shoulders, short legs, thick fur in long combed layers, a broad blue-gray face with a tired, kind look, two curved horns of pale blue ice, a bronze medal shaped like a leaf on a cord."),
 dict(who="gargoyle", tier=3, rules="giant", legs=2, height=None, keep="the gray stone, the horns, the wings and the violet eyes", look="michael", poly=80000,
      text="The Long Watch: a winged stone sentinel, two hundred years on duty. It stands upright like a guard, tall and lean, carved from gray granite with a violet grain, with the remains of a carved officer's coat, large stone wings half open to the sides and clear of the body, two horns, one side of the face worn smooth by the wind, lichen on the shoulders, faint violet light in the eyes. A bronze medal shaped like a leaf."),
 # tier 6: only if credits are left under the cap
 dict(who="wolf", tier=6, rules="four", legs=4, height=None, keep="the gray coat and the amber eyes", look="michael", poly=30000,
      text="A lean gray forest wolf in its winter coat, entirely natural, as in a fine wildlife painting: long legs, narrow chest, thick neck fur, amber eyes, tail down."),
]
jobs = []
for c in cast:
    refs = (c.get("refs") or [c["who"]]) if c["keep"] else []
    if c["look"]: refs = refs + ["look:" + c["look"]]
    jobs.append(dict(name="sheet-" + c["who"], who=c["who"], stage="sheet", tier=c["tier"], rules=c["rules"], refs=refs, keep=c["keep"] or "", **{"is": c["text"]}))
for c in cast:
    s = {}
    if c["rules"] in ("person", "giant") and c["legs"] == 2: s["pose_mode"] = "a-pose"
    if c.get("poly"): s["target_polycount"] = c["poly"]
    jobs.append(dict(name="model-" + c["who"], who=c["who"], stage="model", tier=c["tier"], **{"from": "sheet-" + c["who"]}, set=s))
for c in cast:
    if not c["legs"]: continue
    j = dict(name="rig-" + c["who"], who=c["who"], stage="rig", tier=6 if c["tier"] == 6 else 4, legs=c["legs"], **{"from": "model-" + c["who"]})
    if c.get("height"): j["height"] = c["height"]
    jobs.append(j)
clips = {
 "move":  [0, 12, 106, 16, 341, 119, 86, 402, 158, 156],
 "fight": [138, 220, 147, 219, 92, 382, 125, 129, 239, 178],
 "world": [187, 344, 261, 283, 434, 435, 448, 390, 365, 231],
 "heart": [362, 267, 271, 28, 47, 308, 313, 59, 405, 391],
}
names = {0:"Idle",12:"Idle_03",106:"Confident_Walk",16:"RunFast",341:"Walk_Slowly_and_Look_Around",119:"Slow_Orc_Walk",86:"Basic_Jump",402:"Run_and_Leap",158:"Roll_Dodge",156:"Stand_Dodge",
 138:"Block1",220:"Shield_Push_Left",147:"Sword_Parry",219:"Right_Hand_Sword_Slash",92:"Double_Combo_Attack",382:"Jump_and_Slam_Back_Down",125:"Charged_Spell_Cast",129:"mage_soell_cast",239:"Crouch_Pull_and_Throw",178:"Hit_Reaction",
 187:"Knock_Down",344:"Stand_Up1",261:"Push_and_Walk_Forward",283:"Pull_Radish",434:"Fast_Ladder_Climb",435:"Ladder_Climb_Finish",448:"Jump_and_Grab_Wall",390:"Stand_on_Pole_and_Balance",365:"Kneel_on_One_Knee_and_Stand",231:"Archery_Aim_with_Lateral_Scan",
 362:"Sit_Cross_Legged",267:"Sleep_Normally",271:"Wake_Up_and_Look_Up",28:"Big_Wave_Hello",47:"Listening_Gesture",308:"Talk_Passionately",313:"Talk_with_Hands_Open",59:"Victory_Cheer",405:"Joyful_Dance_with_Hand_Sway",391:"Head_Hold_in_Pain"}
for k, a in clips.items():
    jobs.append(dict(name="clips-" + k, who="motion", stage="clips", tier=5, **{"from": "rig-michael"}, actions=a, called=[names[i] for i in a]))

book = dict(
  about="Job list for meshy.mjs. Written by make-cast.py. Costs from docs.meshy.ai/en/api/pricing: sheet 9, model 30 plus 5 for 2K geometry, rig 5, clip 3.",
  cap=1000,
  words=dict(style=STYLE, person=PERSON, giant=GIANT, four=FOUR, wings=WINGS, keep=KEEP, look=LOOK),
  defaults=dict(
    sheet=dict(ai_model="nano-banana-pro", generate_multi_view=True),
    model=dict(ai_model="meshy-7.5", geometry_resolution="2k", should_remesh=True, topology="triangle", target_polycount=60000, should_texture=True, texture_model="meshy-7", texture_resolution="4k", enable_pbr=True, target_formats=["glb"], multi_view_thumbnails=True, thumbnail_resolution=1024),
    rig=dict(two=dict(animation_type="biped", skeleton_template="meshyrig", include_fingers=True), four=dict(animation_type="quadruped"))),
  jobs=jobs)
json.dump(book, open(os.path.join(HERE, "cast.json"), "w"), indent=1, ensure_ascii=False)
cost = lambda j: dict(sheet=9, model=35, rig=5).get(j["stage"]) or 3 * len(j["actions"])
by = {}
for j in jobs: by[(j["tier"], j["stage"])] = by.get((j["tier"], j["stage"]), 0) + cost(j)
print(len(jobs), "jobs,", sum(cost(j) for j in jobs), "credits"); print(sorted(by.items()))
longest = max(len(" ".join([KEEP, LOOK, dict(person=PERSON, giant=GIANT, four=FOUR, wings=WINGS)[c["rules"]], c["text"], STYLE])) for c in cast); print("longest prompt", longest, "characters")
