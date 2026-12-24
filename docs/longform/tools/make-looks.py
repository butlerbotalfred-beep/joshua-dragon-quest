#!/usr/bin/env python3
"""Starting light for every kind of scene. Writes data/looks.json. Two of these are proved by the test images; the rest are starting points to be matched by eye to the chapter's Look."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
def L(sun, power, high, side, sky, env, fog, near, toward, exposure, bloom, shadows, lights, sat, chapters, note, proved=False):
    return dict(sun=sun, sunPower=power, sunHeight=high, sunSide=side, sky=sky, skyPower=env, fogDensity=fog, fogColor=near, fogTowardSun=toward, exposure=exposure, bloom=bloom, tintShadows=shadows, tintLights=lights, saturation=sat, chapters=chapters, note=note, proved=proved)
looks = {
 "meadow":        L("#fff0d0",5.2,38,-40,"park",.8,.006,"#a9c8d8","#ffe7bd",1.05,.20,"#e9f1ff","#fff4dc",1.12,["0"],"clean spring morning, the only innocent light in the game"),
 "woods-day":     L("#ffd9a0",6.2,30,-28,"forest",.55,.021,"#1b2d31","#ffa852",1.02,.32,"#edffff","#fffaed",1.10,["1.1","1.2"],"the sun is ahead and to one side, so that leaves, hair and dust are lit from behind",True),
 "woods-fog":     L("#d6e2e6",2.4,24,-50,"dawn",.7,.055,"#93a4a6","#d9dcd2",.98,.22,"#e4f0ff","#fffdf4",.92,["1.3"],"fog as a second landscape"),
 "woods-gold":    L("#ffb765",6.0,12,-15,"sunset",.55,.016,"#4b4a3a","#ffb45e",1.0,.36,"#efeaff","#fff0d2",1.12,["1.4"],"low sun straight down the pond"),
 "woods-night":   L("#8fb0ff",1.1,50,35,"night",.25,.03,"#0a1424","#223a5e",1.1,.45,"#dfe8ff","#ffe3b4",1.0,["1.5"],"blue on black, with one warm lantern"),
 "woods-dawn":    L("#ffc896",4.8,8,-10,"sunrise",.5,.03,"#5a5148","#ffb97c",1.0,.34,"#e8ecff","#fff1dc",1.05,["1.6","1.7","s1"],"first light through dust"),
 "canopy-mist":   L("#fff3dc",3.6,62,-20,"forest",.9,.034,"#a8bfa0","#fff0c8",1.02,.35,"#eaf7ee","#fffbe6",1.02,["2.1","2.2","2.4"],"lit from above like the inside of a pearl"),
 "canopy-lamps":  L("#7f97c8",.9,35,40,"night",.35,.02,"#1a2233","#34435e",1.1,.5,"#dde6ff","#ffdca0",1.08,["2.3","s2"],"dusk, then forty lamps"),
 "canopy-rose":   L("#ffc58e",4.6,16,-60,"sunset",.55,.018,"#4a3c3e","#ffb98a",1.0,.3,"#f1e9ff","#fff0dc",1.14,["2.5"],"evening in long bars across red and green"),
 "canopy-crown":  L("#ffe0b0",6.4,10,-8,"sunrise",.8,.007,"#b7c6da","#ffd59a",1.04,.34,"#e8f0ff","#fff3d8",1.12,["2.6","2.7"],"above the clouds at sunrise"),
 "cavern-ember":  L("#ff8a3c",2.2,-35,0,"none",.12,.02,"#2a130d","#ff6a28",1.05,.55,"#e6e4ff","#ffe2bd",1.08,["3.1","3.2","3.5"],"light comes from below. Faces are lit by the floor"),
 "cavern-brass":  L("#ffb877",2.6,45,-35,"none",.2,.024,"#2b221c","#d98a4e",1.05,.4,"#e8ecff","#ffecc8",1.05,["3.3","3.4","s3"],"steam, bronze, and hot light at the seams"),
 "cavern-fire":   L("#ff7a30",3.4,-50,0,"none",.1,.012,"#1c0a08","#ff5a1e",1.0,.6,"#e2e0ff","#ffdcb0",1.1,["3.6"],"a lake of fire under black glass"),
 "cavern-black":  L("#000000",0,0,0,"none",.0,.05,"#000000","#000000",1.1,.6,"#ffffff","#ffe0a8",1.0,["3.7"],"nothing but one lantern, then everything at once"),
 "frost-day":     L("#fff6ea",5.6,28,-45,"sky",1.1,.008,"#b9cfe6","#fdf3e2",.92,.22,"#e2ecff","#fffaf2",1.02,["4.1","4.2"],"blue shadows on white. Watch the exposure"),
 "frost-storm":   L("#7d90b0",.8,40,0,"night",.4,.12,"#5a6b86","#7f90a8",1.05,.45,"#dfe8ff","#ffdca6",.95,["4.3"],"a world six meters wide"),
 "frost-hall":    L("#a9c2ff",2.2,34,-70,"night",.35,.012,"#1c2a48","#5d7ab8",1.06,.42,"#dfe6ff","#f3f6ff",1.02,["4.35","4.4"],"moonlight in bars, then green and rose from the aurora"),
 "frost-moon":    L("#c4d6ff",3.0,38,-30,"night",.5,.01,"#34466b","#8ea6d8",1.04,.36,"#dde8ff","#fff1dc",1.0,["4.5","4.6","4.7","s4"],"moon and stars on snow, bright enough to steer by"),
 "crag-morning":  L("#ffd8b0",5.4,14,-60,"dawn",.6,.012,"#8b7f86","#ffd0a2",1.0,.28,"#e8eaff","#fff1df",1.0,["5.1"],"long shadows of soldiers"),
 "crag-dust":     L("#ffe2b8",4.4,55,-20,"none",.3,.022,"#4e443c","#ffd9a6",1.02,.35,"#e9ebff","#fff2dc",1.0,["5.2","5.3","5.4"],"beams through dust, inside old stone"),
 "crag-glass":    L("#ff9d86",2.6,8,-85,"sunset",.7,.008,"#4a3440","#ff9f80",1.0,.34,"#efe6ff","#ffeade",1.02,["5.5","5.55"],"red dusk doubled in black water"),
 "crag-storm":    L("#9f8bff",1.0,60,20,"night",.3,.03,"#2a2540","#5d4f96",1.08,.45,"#e6e0ff","#f2ecff",.98,["5.6","5.7"],"violet storm. Lightning is the key light"),
 "claw":          L("#000000",0,0,0,"none",0,0,"#1b1917","#1b1917",1.0,.5,"#ffffff","#ffd27a",1.0,["5.35"],"white scratches on dark plaster. Gold only where there is lamplight"),
 "home-night":    L("#a8bcf0",1.8,38,-55,"night",.3,.014,"#1a2036","#4a5c8c",1.08,.4,"#e0e6ff","#ffdfae",1.0,["6.1","6.2","s5"],"moonlight down familiar stairs"),
 "river-violet":  L("#7a4cff",.6,80,0,"none",.12,.03,"#0c0718","#3a1d70",1.1,.6,"#e8e0ff","#ffe6c4",1.05,["6.3","6.4","6.5"],"violet from the roof, warm from people"),
 "heart":         L("#9fc0ff",2.4,68,-35,"night",.22,.034,"#030510","#0e0a1e",1.05,.5,"#edffff","#fffaed",1.10,["6.6","6.7"],"near dark. One warm light in a small hand, and a heart that answers it",True),
 "dawn-flight":   L("#ffc28c",6.0,5,-12,"sunrise",.8,.004,"#7d86b0","#ffc08a",1.03,.36,"#e6eaff","#fff0dc",1.14,["6.8"],"out of the mountain into the morning"),
 "festival":      L("#ff9f6b",1.6,3,-70,"sunset",.55,.008,"#3b4470","#ff9c6a",1.08,.55,"#e2e6ff","#ffe2ae",1.12,["7.1"],"blue and amber, and up to two hundred lanterns"),
}
json.dump(dict(about="Written by tools/make-looks.py. Angles in degrees: sunHeight above the horizon (negative means light from below), sunSide from straight ahead on the route. sky names a CC0 picture in @pmndrs/assets/hdri.", looks=looks), open(os.path.join(HERE,"..","data","looks.json"),"w"), indent=1)
ch = json.load(open(os.path.join(HERE,"..","data","chapters.json"))); ids = [c["id"] for c in (ch["chapters"] if isinstance(ch, dict) else ch)]
got = [c for l in looks.values() for c in l["chapters"]]; print(len(looks), "looks; chapters without one:", [i for i in ids if i not in got], "; twice:", [i for i in set(got) if got.count(i) > 1], "; unknown:", [i for i in got if i not in ids])
