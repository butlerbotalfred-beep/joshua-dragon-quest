#!/usr/bin/env python3
"""Everything that has to be made, in one list. Writes data/assets.json and prints the totals.
from: meshy = made with Meshy (credits given), code = built by our own scripts, image = a flat picture (Meshy or Fish Audio), old = already in the repository.
need: A = the chapter cannot be finished without it, B = clearly better with it, C = only if there is time and credit. Every meshy row has a fallback that costs nothing.
made: the file exists, with its folder under /mnt/project-files/longform-plan/cast/, what it cost, and what still has to be done to it."""
import json, os, collections
HERE = os.path.dirname(os.path.abspath(__file__)); rows = []
def add(kind, id, what, first, src, credits=0, need="A", tris=None, fallback=None, batch=None, n=1, note=None):
    rows.append({k: v for k, v in dict(id=id, kind=kind, what=what, first=first, **{"from": src}, credits=credits, need=need, triangles=tris, fallback=fallback, batch=batch, count=n, note=note).items() if v not in (None, 0) or k == "credits"})
W = 44; R = 49  # sheet 9 + model 35, and with a skeleton 5
# ---- the cast: batch 1, made by the separate thread on December 24 ----
for i, w in [("michael","King Michael"),("renee","Renee"),("joshua","Prince Joshua"),("daniel","Prince Daniel"),("vanessa","Queen Vanessa"),("keeper","The Keeper")]:
    add("person", i, w, "0", "meshy", R, tris=60000, batch=1, fallback="old model with new materials" if i != "renee" else "Vanessa's old body, new clothes texture, silver hair and shawl made in code")
add("dragon","dragon","The Great Black Dragon","0","meshy",W,tris=120000,batch=1,fallback="old model, 29,348 triangles, with the skeleton already made in art/reference/rig",note="skeleton from our own code")
add("dragon","fifth","The small black dragon","5.35","meshy",W,tris=30000,batch=1,fallback="Speedy's body in black with heart scales painted on")
for i, w, f in [("speedy","Speedy","2.7"),("ember","Ember","3.7"),("frosty","Frosty","4.7"),("samson","Samson","5.7")]:
    add("dragon", i, w, f, "meshy", W, tris=30000, batch=1, fallback="old model, posed to the shared stance in code", note="all five small dragons share one skeleton and one set of movements, made in code")
for i, w, f, c in [("bear","The Great Bear","1.5",R),("vine","Old Vine, head and arms","2.6",W),("golem","The Ember Golem","3.6",R),("yeti","The Yeti","4.6",R),("gargoyle","The Long Watch","5.6",R)]:
    add("guardian", i, w, f, "meshy", c, tris=80000, batch=1, fallback="old model with new materials", note="hundreds of meters of vine are made in code" if i == "vine" else None)
add("creature","wolf","Wolf, Gray Mother, pup","1.3","meshy",R,tris=30000,batch=1,fallback="old model",note="mother and pup are the same model at other sizes, with their own coat colors")
add("motion","library-1","40 library movements on Michael, shared by everybody with two legs","0","meshy",120,batch=1,fallback="8 CC0 clips by Quaternius, already proved on all four, and movements made in code")
# ---- batch 2: creatures and people who speak ----
for i, w, f, c, t, fb in [("tickler","Tickler, and the Old Lady","1.2",W,30000,"old spider model"),("owl","Owls: Button, three elders, villagers","2.3",W,20000,"old owl model from build/gemini"),
    ("clinker","Clinker","3.2",R,20000,"stones made in code, with ember eyes"),("snowling","Snowling","4.1",R,20000,"old Yeti, small and round"),("ledgeling","Ledgeling","5.2",W,20000,"old gargoyle, small"),
    ("deer","Deer. Never a foe, and nothing the Binding copies","2.5",R,30000,"old deer model"),("biscuit","Biscuit the cart horse","0",R,30000,"the cart is pulled by nobody, and Biscuit is a voice behind the hedge")]:
    add("creature", i, w, f, "meshy", c, "A" if i in ("tickler","owl","clinker","snowling","ledgeling") else "B", t, fb, 2)
for i, w, f in [("guard","Hollow Guard: an empty suit of tall armor","2.1"),("archer","Hollow Archer: hooded, long","2.2"),("choir","Hollow singer in a long robe","5.3")]:
    add("hollow", i, w, f, "meshy", 34, "A", 20000, "the family's own bodies in smoked glass, with armor made in code", 2, note="shape only, no textures: the glass is a shader")
for i, w in [("baker","The baker"),("fiddler","The fiddler")]: add("person", i, w, "1.1", "meshy", R, "A", 30000, "a townsperson with his own colors", 2)
for i, w, f in [("townswoman","Townswoman","0"),("townsman","Townsman","0"),("elder","Old townswoman","0"),("child","Child","0")]:
    add("person", i, w, f, "meshy", 29, "A", 15000, "the family's bodies with other heads and clothes colors", 2, n=1, note="low-poly model with 4K texture (15), sheet (9), skeleton (5). Three color sets each: twelve different people")
for i, w, f in [("girl","The girl on her father's shoulders","1.1"),("father","Her father","1.1"),("painter","The painter","6.1"),("miller","The miller","1.4"),("shepherd","The shepherd","4.1"),("dancers","Two dancers in long clothes","4.4")]:
    add("person", i, w, f, "meshy", 29 if i != "dancers" else 58, "B", 15000, "a townsperson with other clothes", 3)
# ---- hero props: held, or seen from close by ----
P = [("wheel","The wheel of the berry cart. It grows a bark, a bronze, an ice and a stone repair","0",30,"A",2),("lantern","Daniel's brass lantern","0",30,"A",2),("cart","The berry cart","0",30,"A",2),("sword","Joshua's wooden sword","0",15,"A",2),
 ("staff","The Keeper's staff","0",15,"A",2),("medal","Bronze leaf medal","1.7",15,"B",2),("honeypot","Honey pot, one of nineteen","1.6",15,"B",2),("owlhouse","Two owl houses","2.3",30,"A",2),("rose","The giant rose","2.5",30,"B",2),
 ("nest","The nest with five hollows","3.5",15,"A",2),("minecart","The runaway cart and its boiler","3.4",30,"A",2),("anvil","Forge things: anvil, bellows, apprentices' bench","3.5",45,"B",3),("brazier","Stone brazier","4.3",15,"B",3),("statue","Two statues in long coats","4.35",30,"B",3),
 ("fountain","The frozen fountain, and the one in the square","4.35",30,"B",3),("sledges","The good sledge, the swan, the harp, the nursery sledge","4.5",75,"A",3),("stonelantern","Stone lantern from the Yeti's garden","4.6",15,"C",3),("lamp","The great lamp and its lens","5.2",30,"B",3),
 ("catapult","Catapult","5.1",15,"B",3),("mirror","Mirror on a track","5.2",15,"B",3),("kettle","Renee's kettle, suitcase and cups","6.1",30,"A",2),("chairs","Five chairs and a table, none of them matching","6.4",45,"A",3),("lostthings","The shelf: tin soldier, mitten, cap, paper lantern, book","6.4",45,"A",3),
 ("boysroom","The boys' room: bed, toy chest, Michael's old things","6.4",45,"B",3)]
for i, w, f, c, need, b in P: add("prop", i, w, f, "meshy", c, need, 12000, "made in code from simple solids with the place's own textures", b)
# ---- flat pictures ----
for i, w, f, n in [("doorpanels","The history of the kingdom, for the bronze doors (turned into relief)","3.1",4),("frieze","Festivals painted round the walls of the Ice Hall","4.4",6),("cavepainting","Dragons leaving, painted on the cavern","3.7",3),("portraits","Portraits in the castle hall","6.1",5),
    ("memories","Memory stones and the journal's drawings","1.1",18),("recaps","Still pictures for the recaps, one for each place","1.1",8)]:
    add("picture", i, w, f, "image", 4 * n, "A" if i in ("doorpanels","frieze","recaps") else "B", fallback="drawn in code in the style of the boys' crayon map, or rendered from the game itself", batch=3, n=n, note="or made with Fish Audio picture credits")
add("picture","clawdrawings","The claw drawings and the whole look of 5.35","5.35","code")
add("motion","library-2","20 more library movements for townspeople, guards and guardians","2.1","meshy",60,"B",batch=2,fallback="the first 40, at other speeds and mixed in layers")
add("motion","made-for-us","12 movements described in words: throw a child up, carry a child, take a hand, kneel and hold out a hand, waltz, hug, pour tea, hands over ears, hold up a beam, push a stone disc, sit on a sledge, hold up a lantern","1.2","meshy",156,"B",batch=2,fallback="posed by hand in code, as the ending frame was")
# ---- built by our own scripts ----
KITS = [("woods","Redwoods, roots, ferns, grass, moss rocks, brambles, hedge, cottage, mill with gears, silk and web, standing stones, moon arches","1.1"),("canopy","Giant bark, rope bridges, planks, baskets and cable, leaf cards, hedge maze, vines on splines, waterfall ribbons, pipes","2.1"),
 ("caverns","Basalt columns, bronze pipes, gauges, wheels, pistons, rails, bells turned on a lathe, ash dunes, geysers, lava","3.1"),("frostpeak","Snow with tracks, blue ice, frozen river, buried roofs, Ice Hall pillars, windows and icicle chandelier, organ pipes, aurora","4.1"),
 ("craglands","Ashlar walls, towers, arches, stairs, clock gears, pendulum, scales, black-water court, glass maze, city street and square","5.1"),("castle","Castle walls, blue roofs, corridors, kitchen, cellars, stone discs, black river, violet crystal roof, ribbed hall, the cave of five chairs","6.1"),("meadow","Flowers, berry bushes, brook, the valley and the castle far away, festival courtyard, lanterns, bunting, tables","0")]
for i, w, f in KITS: add("kit", "kit-" + i, w, f, "code", tris=None, note="6 to 9 tiling surfaces, 15 to 30 pieces, 2 to 5 kinds of plant or scatter")
FX = [("binding","The Binding: purple thread that grows along edges, sets into crystal, cracks gold, breaks"),("sleepers","Crystal with a lamp inside, around a person"),("hollow","Smoked glass bodies with thread inside, for every Hollow, including the giant and the twins"),("runner","Runner: the old wolf, cut into facets in code, with no face"),("weaver","Weaver, Bellman and moth cloud"),
 ("fire","Fire, embers, Little Sun, Great Flame"),("ice","Ice that grows, blocks that melt, frost on glass, Great Freeze"),("water","Ponds with reflections, brook, waterfall, black river, rapids"),("steam","Steam, mist, height fog, light shafts"),("snow","Snowfall, storm, drifts, tracks, avalanche"),("lava","Lava and heat shimmer"),
 ("wind","Leaves that show the wind, Gale, glide"),("aurora","Aurora, stars, clouds, storm, lightning"),("sound-rings","Sound drawn as gold rings (3.7)"),("magic","Reactions, Together Moves, Royal Magic, trails"),("heart","The heart scales: burning, dull, gold"),("cloth","Capes, scarves, bunting and sails that move"),("petals","Pollen, petals, dust, ash, fireflies"),("lanterns","Up to 200 paper lanterns, and the sky full of them")]
for i, w in FX: add("effect", "fx-" + i, w, "0", "code")
add("face","faces","Eyes that look, lids that blink, brows and mouths for 8 people and 6 dragons","0","code",note="lids and jaw as added geometry and small shape changes; see 07-art.md")
# ---- what really exists, from cast/cast.md on December 24 (looked at one by one by the thread that made them) ----
MADE = {"joshua": (40, "ready. Drawn with Fish Audio. The coat is darker than emerald: lift the green in the material. One leather loop too many on the left hip"), "michael": (49, "ready"), "renee": (49, "ready. The skirt stretches in very wide steps"), "daniel": (49, "ready. Skin a little pale: warm it in the material"), "vanessa": (49, "ready"), "keeper": (49, "ready. The robe stretches in very wide steps"),
 "dragon": (53, "needs its skeleton from our own code, as art/reference/rig did for the old one"), "speedy": (44, "needs the shared skeleton"), "ember": (44, "needs the shared skeleton. Flames on crest and tail are solid: hide them and use the fire effect"),
 "frosty": (44, "needs the shared skeleton. Wings are modeled raised, the other three have them lowered"), "samson": (44, "needs the shared skeleton. Big head and short neck"), "fifth": (9, "Frosty's body, recolored on our own machine, so one skeleton fits both. Make it smaller and thinner, with shorter horns, so that nobody takes one for the other"),
 "bear": (49, "ready, with a four-legged skeleton, walk and run"), "vine": (44, "needs a skeleton for head and arms from our own code"), "golem": (49, "ready. The glow in the cracks is only painted: make it in the shader. No little fingers"), "yeti": (49, "ready"),
 "gargoyle": (58, "one wing follows the arm and tears: give the wings joints of their own. Glow in the eyes from the shader"), "wolf": (49, "ready, with a four-legged skeleton, walk and run"), "library-1": (120, "ready: motion/movements.glb. Multiply the position of the hips by hip height / 1.017")}
for i, c in dict(tickler=44, owl=44, clinker=49, snowling=49, guard=49, archer=49, baker=49, fiddler=49, townswoman=49, townsman=49, wheel=44, lantern=44).items(): MADE[i] = (c, "made as the first of batch 2, see cast-batch2.jpg")
MADE["biscuit"] = (49, "made as the first of batch 2, with a skeleton")
for r in rows:
    if r["id"] in MADE and r.get("batch") in (1, 2): r["made"] = dict(folder={"library-1": "motion/", "biscuit": "horse/"}.get(r["id"], r["id"] + "/"), spent=MADE[r["id"]][0], state=MADE[r["id"]][1])
json.dump(dict(about="Written by tools/make-assets.py. Credits are Meshy credits before second tries. Rows with made exist.", rows=rows), open(os.path.join(HERE, "..", "data", "assets.json"), "w"), indent=1, ensure_ascii=False)
by = collections.Counter(); need = collections.Counter(); kinds = collections.Counter()
for r in rows: by[r.get("batch", 0)] += r["credits"]; need[r["need"]] += r["credits"]; kinds[r["kind"]] += r.get("count", 1)
spent = sum(m["made"]["spent"] for m in rows if "made" in m); left = [r for r in rows if "made" not in r]; todo = collections.Counter()
for r in left: todo[r["need"]] += r["credits"]
print("made", len(rows) - len(left), "for", spent, "credits | still to make", dict(todo), "together", sum(todo.values()), "| A with 15% for second tries", round(todo["A"] * 1.15), "| all with it", round(sum(todo.values()) * 1.15))
print(len(rows), "rows |", dict(kinds)); print("credits by batch", dict(sorted(by.items())), "| by need", dict(need), "| all", sum(by.values()), "| with 15% for second tries", round(sum(by.values()) * 1.15))
