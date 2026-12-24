#!/usr/bin/env python3
"""Draw what `npm run audio:check -- --mix <chapter>` recorded: loudness over time, with the music, the voices, the beats and the larger events under it.

  python3 tools/audio/curve.py /tmp/mix out.png 1.6 [1.7 ...]"""
import json, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
src, out, ids = sys.argv[1], sys.argv[2], sys.argv[3:]; W, H = 1900, 230; im = Image.new('RGB', (W, H * len(ids)), '#14161c'); d = ImageDraw.Draw(im); F = ImageFont.load_default(12)
BIG = {'boss', 'bossact', 'charge', 'crash', 'roar', 'dragonpass', 'binding', 'wave', 'thorn', 'lands', 'spotted', 'paneburst', 'phrase', 'waltz', 'avalanche', 'capsize', 'bellfalls', 'greatbell', 'threadbreaks', 'whiteout', 'cloudtears', 'fightWon', 'allTogether', 'learned', 'gatebroken', 'lightout', 'hush', 'birds', 'howl', 'tumble', 'heaved', 'wheel', 'streaks', 'hung', 'logdown', 'unbound', 'checkpoint'}
for k, i in enumerate(ids):
    J = json.load(open(f'{src}/{i}.json')); raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{src}/{i}.mp3', '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True).stdout; a = np.frombuffer(raw, np.int16) / 32768; T = len(a) / 8000; w = 4000
    e = np.array([10 * np.log10((a[j:j + w] ** 2).mean() + 1e-9) for j in range(0, len(a) - w, 800)]); y0 = k * H; X = lambda t: int(t / T * (W - 10)) + 5; Y = lambda v: y0 + 22 + int(np.clip(-v, 0, 60) / 60 * 130)
    for v in (-10, -20, -30, -40, -50): d.line([(0, Y(v)), (W, Y(v))], '#2b2f3a'); d.text((2, Y(v) - 12), str(v), '#666', font=F)
    d.line([(X(j * .1), Y(v)) for j, v in enumerate(e)], '#ffd27a'); l = J['loud']; d.text((40, y0 + 4), f"{i}   {T/60:.1f} min   {l['lufs']} LUFS   range {l['range']}   loudest {l['peak']} dB", '#fff', font=F)
    names = {}; col = ['#4a7bd0', '#c25b5b', '#5bb27a', '#b28ad8', '#c9a04e']
    for t, m, v, n, b, s in J['curve']:
        x = X(t)
        if m: names.setdefault(m, len(names)); d.line([(x, y0 + 156), (x, y0 + 164)], col[names[m] % 5])
        if v: d.line([(x, y0 + 167), (x, y0 + 174)], '#e8e8e8' if not v.startswith('b.') else '#8a8f9c')
        d.line([(x, y0 + 177), (x, y0 + 180)], '#777' if b % 2 else '#444')
    for m, q in names.items(): d.text((400 + q * 190, y0 + 4), m, col[q % 5], font=F)
    last = [-99, -99, -99, -99]
    for t, n, x in J['log']:
        if n in BIG:
            r = min(range(4), key=lambda q: last[q]); r = next((q for q in range(4) if X(t) - last[q] > 62), r); last[r] = X(t); d.text((X(t), y0 + 182 + r * 11), n[:10], '#9ad', font=F); d.line([(X(t), y0 + 22), (X(t), y0 + 152)], '#274055')
im.save(out)
