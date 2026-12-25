#!/usr/bin/env python3
"""Cut every effect, bed and single note of the game out of its sources. Run again whenever the table below changes.

  python3 tools/audio/effects.py [name ...]

Sources: lib/ is Fish Audio's free sound library (ids below, fetched when missing), gen/ is what the build had Fish Audio
generate (kept in the project's files, folder longform-build/audio-src), old/ is what build/claude already had.
Writes assets/audio/fx/<name>-<n>.mp3, assets/audio/bed/<name>.mp3, assets/audio/note/<name>.mp3 and assets/audio/fx.json."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); A = ROOT + '/assets/audio'; SRC = os.environ.get('AUDIO_SRC', '/tmp/snd'); SR = 44100
LIB = dict(cheer1='bcc7fb923aa5474da2acf89bf3686745', laugh1='a352827733024359b07e3486aac825a6', run_leaves='503417777acc4c9cb1fc84f44408e073', run_floor='85e1189fe34f44ee876c6997e18281b0', run_wood='aa21d72ed21047d48b78b6545d748d8c', run_snow='309cf1abcf594ceeaee0e17529117fc9', run_grass='af6d92308d3b4ff0aa52ba04fb7a062a', walk_dry='073645202ea44ce980d1f0df9babc5fa', walk_stairs='49d3307d84b541c5a1aadbf930cc0f69', walk_creak='5dd3fc00855d494bb1ddb9edfe6218ac', walk_carpet='386b2d33d4f3430a95d0483865757148', bird5='b2568d99e6fd4b17943f5fda7b30403d', wind2='29c0ee6d8258443093fa886f2a2a16a7', wind3='87960de3a30a416791f4553f9ffea212', wind5='88005e5da74a42b6b370ad50ac3c8f19', river2='171c66cc02bd4f439e436ff9328a5512', river3='11784264110a4487950a1affc1099cc8', river5='11eb933a44444e44bac7871690603c0d', splash1='39960a9aa2ff4a45bdc0cb4500d8692d', splash2='3e76527756dd4d74bfe1171de1ee9b3d', fire3='51ed88da0b9d443584bea96d202550e5', fire4='48b52e157b6d45519528c9603918685b', thunder1='f1220771fdd8484089b7879a7bef7c93', thunder4='7db51978dbe54288990b8f720fd64a0b', magic1='ac42c083ba7b4751a16dba97378c8702', magic2='265ac80eec99497da12c61a46ebfedef', magic3='fd80b620d9aa4686a62f999bbe168297', magic4='080ff485afb14013b3f3e0d84899dc9f', magic5='c2b95849ba6445cba9d217fd26c190e4', bell1='1047b5053ce14341b0de338d454b2698', bell3='181e7c7e9992469891610edaaad08c37', doorcreak='14f8dfab62e4486da5e1f1c7d52dbf6c', dooropen1='93ba02b7e023491e821ad8aae533e9fd', metaldoor='ebb686f9a85b4b75821a2be0542fcda6', thud='06655e76c86d49f3afec654db2aa0f97', slamdoor='015f4d5702b54b879751636e5510df96', clash='b2db0be77d5343579f7803ecc7e9dda7', punch3='7829c8a70da84d8dbe70f5e9da7d3802', tick1='5b43a74cae2f41de93f3db7f9b94f063')
# name: (source, how, length, versions, peak dB, filter hi, filter lo, speed)
CUT, AT = 'cut', 'at'
FX = {
  'step-leaves': ('lib/run_leaves', CUT, .26, 6, -14, 120, 9000, 1), 'step-grass': ('lib/run_grass', CUT, .24, 6, -16, 120, 7000, 1), 'step-earth': ('lib/walk_dry', CUT, .22, 6, -13, 60, 5000, 1), 'step-wood': ('lib/run_wood', CUT, .2, 6, -14, 70, 6000, 1), 'step-stone': ('lib/walk_stairs', CUT, .2, 6, -13, 110, 7000, 1.25), 'step-snow': ('lib/run_snow', CUT, .26, 6, -15, 120, 8000, 1), 'step-water': ('lib/splash2', CUT, .34, 6, -16, 250, 7000, 1.35), 'step-ice': ('lib/run_floor', CUT, .18, 6, -15, 260, 9000, 1.3),
  'splash': ('lib/splash2', CUT, .9, 3, -9, 80, 9000, 1), 'plunge': ('lib/splash1', AT, [.2], 1.6, -8, 60, 9000, .85),
  'crack': ('gen/glass', AT, [4.7, 24.15, 28.41], .5, -7, 900, 15000, 1.12), 'shatter': ('gen/glass', AT, [.8, 4.88, 24.62, 25.0], 1.15, -5, 160, 15000, 1), 'glass-hit': ('gen/glass', AT, [28.6, 25.27, 29.6], .34, -11, 700, 15000, 1), 'glass-fall': ('gen/glass', AT, [25.8, 5.3], 1.6, -14, 500, 15000, 1),
  'thread': ('gen/thread', AT, [.2, 1.0, 1.7], .7, -12, 500, 14000, 1), 'thread-snap': ('gen/thread', AT, [1.25, 7.0], .5, -9, 700, 15000, 1.15), 'grow': ('gen/thread', AT, [3.0, 7.4], 2.2, -14, 300, 14000, .92),
  'clink': ('lib/clash', AT, [0.0, .98, 1.72], .3, -12, 700, 12000, 1.1), 'body': ('lib/punch3', AT, [0], .4, -8, 40, 3000, .9), 'thump': ('lib/thud', AT, [.72], .7, -9, 35, 1500, .8), 'knock': ('lib/slamdoor', AT, [0], .5, -10, 60, 5000, 1.1),
  'creak': ('lib/doorcreak', AT, [.25, 4.9, 8.0], 1.5, -15, 120, 6000, .8), 'lever': ('lib/dooropen1', AT, [.02, 3.8, 6.7], .7, -11, 100, 7000, .85), 'latch': ('lib/metaldoor', AT, [.45], .9, -14, 300, 9000, .9),
  'rumble': ('lib/thunder1', AT, [1.3, 8.0], 2.4, -10, 25, 420, 1), 'thunder': ('lib/thunder4', AT, [.62, 3.9], 2.6, -7, 30, 6000, 1), 'boom': ('lib/magic4', AT, [.12, 4.2], 2.0, -6, 30, 3000, 1),
  'gather': ('lib/magic2', AT, [1.6], 1.6, -12, 80, 8000, 1), 'bloom': ('lib/magic3', AT, [.2], 2.2, -11, 150, 9000, 1), 'ward': ('lib/magic5', AT, [.35, 3.8], 1.4, -11, 120, 11000, 1), 'flame': ('lib/fire4', AT, [.1, 8.2, 15.0], 1.1, -10, 200, 9000, 1),
  'bird': ('lib/bird5', AT, [0, 1.1, 2.95, 4.4], .85, -20, 900, 9000, 1),
  'tick': ('lib/run_wood', CUT, .07, 3, -20, 500, 7000, 1.5), 'chime': ('lib/bell3', AT, [0], 2.2, -14, 900, 9000, .75),
  # the Canopy: owls, Old Vine, the gusts between the branches, and the voices of the hatchlings
  'owl': ('gen/owls', AT, [3.0, 4.82, 21.65, 23.75], 1.35, -15, 200, 3000, 1, (.05, .35)), 'owl-short': ('gen/owls', AT, [6.95, 7.95], .6, -16, 200, 3000, 1, (.03, .2)), 'owls': ('gen/owls', AT, [26.4], 3.3, -16, 180, 3500, 1, (.3, .9)), 'feathers': ('gen/owls', AT, [10.0, 16.55], 1.1, -14, 250, 7000, 1, (.06, .4)),
  'vine-creak': ('gen/vine', AT, [5.6, 7.3, 22.9], 1.35, -10, 180, 4200, .9, (.08, .5)), 'vine-groan': ('gen/vine', AT, [14.3, 20.15, .1], 2.7, -8, 34, 900, .85, (.35, .9)), 'vine-slam': ('gen/vine', AT, [8.98], 1.8, -5, 34, 5500, .95, (.004, .8)),
  'leaves-in': ('gen/redwoods', AT, [9.3, 22.4], 3.0, -13, 350, 9000, 1.15, (1.7, .7)), 'leaves-out': ('gen/redwoods', AT, [9, 22], 3.6, -13, 220, 6500, .9, (.5, 2.4)), 'gust': ('lib/wind3', AT, [3, 14], 2.8, -8, 110, 6000, 1.1, (.7, 1.5)),
  'chick': ('gen/chick', AT, [.4, 7.8, 18.15], .5, -15, 500, 9000, 1, (.01, .12)), 'chick-coo': ('gen/chick', AT, [1.22, 23.95], 1.35, -17, 300, 6000, 1, (.05, .4)), 'chick-twitter': ('gen/chick', AT, [2.85, 22.05], 1.15, -17, 900, 11000, 1, (.02, .25)), 'chick-squeak': ('gen/chick', AT, [20.85], 1.05, -16, 900, 11000, 1, (.03, .25)), 'chick-sneeze': ('gen/chick', AT, [19.22], .6, -13, 350, 9000, 1, (.004, .25)),
  # the big creatures. A ninth entry is the slow beginning and end, in seconds.
  'bear-roar': ('gen/bear', AT, [5.55, 22.85], 2.9, -5, 40, 7000, .94, (.03, .7)), 'bear-groan': ('gen/bear', AT, [11.85, 2.9], 2.9, -10, 40, 4200, .86, (.08, .9)), 'bear-huff': ('gen/bear', AT, [.42, 2.35, 10.72], .85, -12, 60, 4500, .92, (.05, .3)),
  'great-roar': ('gen/dragon', AT, [2.65, 9.35], 5.2, -3, 24, 9000, .86, (.06, 2.2)), 'great-breath': ('gen/dragon', AT, [.25], 2.4, -13, 28, 2600, .8, (.5, .8)),
  'howl': ('gen/wolves', AT, [.55, 4.45], 3.75, -10, 180, 6000, 1, (.05, .9)), 'howl-low': ('gen/wolves', AT, [19.15, 23.05], 2.1, -11, 120, 4500, .88, (.12, .6)), 'pup': ('gen/wolves', AT, [15.72, 16.4], .62, -13, 350, 8000, 1.12, (.01, .2)), 'pup-howl': ('gen/wolves', AT, [26.55], 3.2, -15, 300, 7000, 1.25, (.05, .7)),
  'whinny': ('gen/horse', AT, [.3], 3.3, -10, 250, 8000, 1, (.06, .5)), 'whinny-small': ('gen/horse', AT, [4.9], 1.9, -13, 250, 8000, 1.05, (.05, .4)),
  'wingbeat': ('gen/wings', AT, [5.35, 7.75, 3.3], 1.25, -7, 28, 3200, .8, (.4, .7)), 'overhead': ('gen/wings', AT, [2.2], 9, -6, 24, 5000, .9, (1.8, 3.5)),
  'splinter': ('gen/timber', AT, [1.14, 2.48], 1.9, -4, 40, 12000, .9, (.003, .7)), 'branch': ('gen/timber', AT, [7.2, 5.45], .9, -9, 70, 10000, 1, (.003, .3)), 'logdrop': ('gen/timber', AT, [11.85, 13.65], 1.0, -7, 35, 6000, .85, (.003, .4)), 'stonecrack': ('gen/timber', AT, [19.85, 22.55], 1.3, -5, 30, 5500, .72, (.003, .6)),
  # the Caverns: steam, lava, living stone, a bell foundry and a cart
  'steam': ('gen/works', AT, [.12, 16.6], 1.7, -10, 300, 12000, 1, (.02, .9)), 'geyser': ('gen/lava', AT, [4.24, 11.98], 1.5, -6, 60, 12000, .85, (.05, .7)), 'lava': ('gen/lava', AT, [16.4, 17.3, 0], .9, -9, 40, 1800, .8, (.03, .45)), 'ash': ('gen/lava', AT, [19.3], 1.2, -13, 200, 9000, .8, (.05, .7)),
  'stone-grind': ('gen/golem', AT, [14.05, 3.7], 2.3, -8, 30, 2600, .85, (.3, .9)), 'rockfall': ('gen/golem', AT, [7.0, 10.0, 19.3], 1.7, -6, 45, 8000, 1, (.01, 1)), 'golem-step': ('gen/golem', AT, [29.28], .62, -4, 25, 2600, .8, (.003, .4)), 'golem-breath': ('gen/golem', AT, [24.3], 2.6, -8, 26, 800, .72, (.8, 1.2)), 'golem-in': ('gen/golem', AT, [21.0], 2.3, -11, 60, 1500, .9, (1.6, .4)),
  'gears': ('gen/works', AT, [24.6, 26.9], 2.2, -10, 50, 7000, .95, (.1, .6)), 'iron-slam': ('lib/metaldoor', AT, [.45], 1.1, -6, 35, 6500, .58), 'chain': ('gen/cart', AT, [9.7, 26.0], 1.6, -11, 400, 11000, 1.1, (.03, .6)), 'screech': ('lib/doorcreak', AT, [.25, 8.0], .8, -12, 500, 9000, 2.1, (.02, .2)), 'cart-clack': ('gen/cart', AT, [5.88, 15.32, 25.68], .5, -8, 60, 9000, 1, (.004, .25)),
  'anvil': ('gen/bells', AT, [8.18], 1.2, -8, 250, 13000, 1, (.002, .7)), 'quench': ('gen/bells', AT, [4.0], .95, -11, 400, 14000, 1, (.02, .45)), 'bigbell': ('gen/bells', AT, [25.62], 3.6, -6, 40, 7000, 1, (.003, 1.8)), 'smithbell': ('gen/bells', AT, [15.18], 2.6, -10, 300, 9000, 1, (.002, 1.6)), 'hum': ('gen/cello', AT, [4.6], 1.8, -12, 80, 2600, 1, (.35, .8)), 'heart': ('lib/thud', AT, [.72], .7, -8, 28, 260, .55, (.02, .5)), 'rain': ('lib/river2', AT, [2], 5, -16, 500, 9000, 1, (1.5, 2)), 'cloth': ('gen/owls', AT, [6.95], .3, -18, 500, 6000, .6, (.05, .15)),
  # Frostpeak: skates, snow that lets go of a roof, and somebody very big who would like it to be quiet
  'skate': ('gen/winter', AT, [.9, 2.08, 1.45, 3.35], .62, -14, 600, 12000, 1, (.05, .3)), 'skate-stop': ('gen/winter', AT, [16.18, 17.08], .75, -9, 200, 12000, 1, (.01, .4)), 'snowslide': ('gen/winter', AT, [6.48, 5.05], 2.4, -7, 45, 6500, .72, (.05, 1.2)), 'snowfall-soft': ('gen/winter', AT, [24.52], .95, -16, 300, 7000, .8, (.03, .6)), 'sledge-land': ('gen/winter', AT, [6.48, 16.18], .55, -7, 40, 6000, .8, (.004, .3)),
  'rake': ('gen/rake', AT, [3.95, 6.42, 1.75], 1.15, -14, 2500, 10500, 1, (.3, .42)), 'rake-stroke': ('gen/rake', AT, [14.12, .05], .75, -13, 2300, 10500, 1, (.05, .3)),
  'yeti-hum': ('gen/yeti', AT, [11.75, 14.98, 2.15], .92, -11, 50, 1400, .72, (.2, .45)), 'yeti-moan': ('gen/yeti', AT, [19.38, 25.35], 1.15, -9, 45, 2200, .7, (.12, .6)), 'yeti-huff': ('gen/yeti', AT, [3.55, 13.28, 5.35], .5, -12, 80, 5000, .8, (.03, .25)), 'yeti-big': ('gen/yeti', AT, [8.0], 1.6, -6, 35, 3200, .74, (.15, .7)), 'snuffle': ('gen/yeti', AT, [17.88, 24.22], .5, -16, 120, 5000, .9, (.04, .2)),
  # the festival: sixty people who are pleased
  'claps': ('lib/cheer1', AT, [.9, 3.1], 3.2, -10, 150, 8000, 1, (.25, 1.5)), 'laughter': ('lib/laugh1', AT, [3.1, 21.8], 2.6, -13, 150, 6500, 1, (.3, 1.1)),
  'pour': ('lib/river3', AT, [2.0], 2.4, -20, 500, 7000, 1.5, (.25, .4)), 'page': ('gen/winter', AT, [3.38], .5, -21, 900, 9000, .62, (.08, .2)),
}
BED = {  # name: (source, start, length, level LUFS, hi, lo, speed)
  'woods-day': ('gen/redwoods', 0, 30, -30, 90, 6000, 1), 'woods-air': ('lib/wind2', 8, 20, -34, 160, 5000, 1), 'woods-water': ('lib/river2', .2, 11.5, -32, 260, 7500, .72), 'woods-night': ('gen/night', 4, 25, -32, 120, 9000, 1), 'waterfall': ('lib/river5', 1, 26, -28, 60, 6500, 1), 'campfire': ('lib/fire4', 1, 27, -32, 180, 8000, 1), 'binding': ('gen/thread', 3.2, 3.6, -30, 500, 9000, .7), 'wind': ('lib/wind5', 1, 27, -32, 100, 4000, 1), 'canopy': ('gen/redwoods', 2, 26, -31, 180, 7500, .86), 'rush': ('lib/wind3', 2, 24, -28, 160, 7000, 1.15),
  'deep': ('gen/lava', 14.2, 14, -32, 32, 1500, .8), 'works': ('gen/works', 4.4, 10.8, -34, 60, 3800, .85), 'forge': ('lib/fire4', 3, 25, -33, 60, 3500, .7), 'cart': ('gen/cart', .5, 29, -23, 60, 9000, 1), 'still': ('gen/lava', 20.2, 8, -44, 30, 500, .6),
  'crowd': ('gen/festival', .7, 28.5, -32, 130, 6500, 1),
  'storm': ('lib/wind3', 3, 25, -25, 70, 4200, .82), 'indoors': ('lib/wind3', 5, 23, -38, 60, 420, .7), 'high': ('lib/wind2', 2, 26, -38, 220, 5200, .8), 'slide': ('gen/winter', 6.5, 1.55, -20, 35, 3000, .36), 'runners': ('gen/winter', 18.7, 2.7, -25, 180, 6500, .8),
}
NOTE = {  # name: (source, start, end, note asked, partials kept in Hz, loop?) every partial that is not the note's own is taken out
  'box': ('gen/musicbox', 2.59, 5.0, 72, [523.3, 1047, 1570, 2093, 3140], 0), 'harp': ('gen/harp', 4.11, 6.95, 64, [329.6, 659.3, 988.9, 1318.5, 1648, 1977], 0), 'low': ('gen/cello', 4.55, 6.5, 55, [196, 392, 588, 784, 980, 1176, 1372], 1), 'flute': ('gen/flute', 1.95, 4.9, 63, [311.1, 622.3, 933.4, 1244.5, 1555.6, 1866.8, 2178, 2490], 2), 'drum': ('gen/drum', .88, 3.2, 43, None, 0), 'bell': ('lib/bell1', 0, 2.0, 0, None, 0),
}
def load(name):
    for ext in ('.wav', '.mp3'):
        p = f'{SRC}/{name}{ext}'
        if os.path.exists(p): break
    else:
        p = f'{SRC}/{name}.mp3'; os.makedirs(os.path.dirname(p), exist_ok=True); subprocess.run(['curl', '-sS', '-f', '-o', p, f'https://platform.r2.fish.audio/sound_effect_library/{LIB[name[4:]]}.mp3'], check=True)
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
def band(x, hi, lo):
    n = len(x); X = np.fft.rfft(x, n + 4096); f = np.fft.rfftfreq(n + 4096, 1 / SR); X *= 1 / np.sqrt(1 + (hi / np.maximum(f, 1)) ** 6) / np.sqrt(1 + (f / lo) ** 6); return np.fft.irfft(X)[:n].astype(np.float32)
def speed(x, k): return x if k == 1 else np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x).astype(np.float32)
def save(path, x, rate='96k', st=None):
    os.makedirs(os.path.dirname(path), exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', rate, path], input=x.astype(np.float32).tobytes(), check=True)
def ends(x, a=.004, b=.06):
    a, b = max(1, int(a * SR)), min(len(x) // 2, int(b * SR)); x = x.copy(); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b) ** 1.5; return x
def cuts(x, length, n):
    """The n cleanest single hits: loud against what came just before, close to the usual loudness, with nothing else inside."""
    h = 220; e = np.array([np.abs(x[i:i + h * 2]).max() for i in range(0, len(x) - h * 2, h)]); g = []
    for i in range(6, len(e) - int(length * SR / h) - 2):
        if e[i] > 2.2 * e[i - 6:i - 1].max() and e[i] >= e[i:i + 3].max() * .5 and (not g or i - g[-1] > .1 * SR / h): g.append(i)
    lv = [e[i:i + 8].max() for i in g]; m = np.median(lv); L = int(length * SR / h); q = [(abs(np.log(v / m)) + 1.5 * (e[i + L // 2:i + L].max() / v) + e[i - 5:i - 1].max() / v, i) for i, v in zip(g, lv)]; return [i * h - 60 for _, i in sorted(q)[:n]]
def fx(name):
    src, how, ln, n, pk, hi, lo, sp = FX[name][:8]; slow = FX[name][8:]; x = load(src); at = [t / SR for t in cuts(x, ln, n)] if how == CUT else ln; length = ln if how == CUT else n; out = []
    for i, t in enumerate(at):
        s = x[max(0, int(t * SR)):int((t + length * sp) * SR)]; s = ends(band(speed(s, sp), hi, lo), *(slow[0] if slow else ())); s *= 10 ** (pk / 20) / (np.abs(s).max() + 1e-9); save(f'{A}/fx/{name}-{i + 1}.mp3', s); out.append(round(len(s) / SR, 2))
    return name, len(out), out
def bed(name):
    src, a, ln, lv, hi, lo, sp = BED[name]; x = speed(load(src)[int(a * SR):int((a + ln) * SR)], sp); x = band(x, hi, lo); c = int(min(1.5, len(x) / SR / 4) * SR); w = np.sin(np.linspace(0, np.pi / 2, c)); body = x[:-c].copy(); body[:c] = x[:c] * w + x[-c:] * w[::-1]
    # one long swell must not become a pattern: the slow loudness is evened out by half
    h = SR // 2; e = np.array([np.sqrt((body[i:i + h] ** 2).mean()) for i in range(0, len(body), h)]) + 1e-6; k = (np.median(e) / e) ** .55; k = np.interp(np.arange(len(body)), np.arange(len(k)) * h + h / 2, k, period=len(body)); body = body * k; body *= 10 ** (lv / 20) / np.sqrt((body ** 2).mean()); T = len(body) / SR; save(f'{A}/bed/{name}.mp3', np.concatenate([body, body[:int(.4 * SR)]]), '112k'); return name, round(T, 4)
def pitch(x, near):
    n = len(x); X = np.abs(np.fft.rfft(x * np.hanning(n), 8 * n)); f = np.fft.rfftfreq(8 * n, 1 / SR); m = (f > near * .94) & (f < near * 1.06); return f[m][X[m].argmax()]
def note(name):
    src, a, b, midi, keep, loop = NOTE[name]; x = load(src)[int(a * SR):int(b * SR)].copy()
    if keep:
        N = 4096; H = N // 4; w = np.hanning(N); y = np.zeros(len(x) + 2 * N); s = np.zeros_like(y); p = np.concatenate([np.zeros(N), x, np.zeros(N)]); f = np.fft.rfftfreq(N, 1 / SR); m = np.zeros(len(f))
        for q in keep: m = np.maximum(m, np.exp(-((f - q) / 17) ** 2))
        for i in range(0, len(p) - N, H): y[i:i + N] += np.fft.irfft(np.fft.rfft(p[i:i + N] * w) * m) * w; s[i:i + N] += w * w
        y = (y / np.maximum(s, 1e-3))[N:N + len(x)]; t = np.arange(len(x)) / SR; y += band(x, 1500, 9000) * np.exp(-t / .012) * (0 if loop else .5); x = y
    f0 = 440 * 2 ** ((midi - 69) / 12) if midi else 0; got = None
    if midi: got = pitch(x[int(.1 * SR):int(.9 * SR)], keep[0] if keep else 100); 
    out = {'n': round(69 + 12 * np.log2(got / 440), 3) if midi else 0}
    if loop:
        # a held note is held: the slow wander of the pitch is taken out by stretching time a hair
        if loop == 2: q = np.arange(0, len(x) / SR - .3, .06); tr = np.array([pitch(x[int(t * SR):int((t + .3) * SR)], got) for t in q]); tr = np.convolve(np.pad(tr, 2, 'edge'), np.ones(5) / 5, 'valid'); r = np.interp(np.arange(len(x)) / SR, q + .15, got / tr); pos = np.cumsum(r); x = np.interp(np.arange(0, pos[-1]), pos, x).astype(np.float32)
        u = int(.35 * SR); L = len(x) - u; c = int(.5 * SR); z = x[u:].copy(); body = z[:-c].copy(); k = np.sin(np.linspace(0, np.pi / 2, c)); body[:c] = z[:c] * k + z[-c:] * k[::-1]; e = np.array([np.sqrt((body[i:i + 4410] ** 2).mean()) for i in range(0, len(body) - 4410, 4410)]); body *= np.interp(np.arange(len(body)), np.arange(len(e)) * 4410 + 2205, np.median(e) / e); T = len(body) / SR; x = np.concatenate([body, body, body[:SR // 2]]); out['loop'] = round(T, 4)
    else: x = ends(x, .0015, .4)
    x = x * 10 ** (-6 / 20) / np.abs(x).max(); save(f'{A}/note/{name}.mp3', x, '128k')
    if midi:
        P = [1200 * np.log2(pitch(x[int(t * SR):int((t + .4) * SR)], got) / got) for t in (np.arange(.1, min(1.3, len(x) / SR - .5), .2))]; out['drift'] = round(max(abs(v) for v in P), 1); print('  note', name, 'midi', out['n'], 'drift', out['drift'], 'cents')
    return name, out
if __name__ == '__main__':
    only = sys.argv[1:]; p = A + '/fx.json'; J = json.load(open(p)) if only and os.path.exists(p) else {'fx': {}, 'bed': {}, 'note': {}}; pick = lambda T: [k for k in T if not only or k in only]
    with ThreadPoolExecutor(4) as ex:
        for n, k, _ in ex.map(fx, pick(FX)): J['fx'][n] = k
        for n, t in ex.map(bed, pick(BED)): J['bed'][n] = t
        for n, o in ex.map(note, pick(NOTE)): J['note'][n] = o
    json.dump(J, open(p, 'w'), separators=(',', ':')); print(len(J['fx']), 'families,', sum(J['fx'].values()), 'files;', len(J['bed']), 'beds;', len(J['note']), 'notes')
