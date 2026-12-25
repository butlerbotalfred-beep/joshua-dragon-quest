#!/usr/bin/env python3
"""Cut the menus' spoken words out of a few long recordings.

  python3 tools/audio/menus.py <recording> [<recording> ...]      in the order of docs/longform/data/spoken.json
  python3 tools/audio/menus.py --last 9 <recording>               only the last nine lines, recorded later

Every line ends in a pause. The cuts are the pauses for which the pieces come out as long as their words want them to be, so a
pause inside a line is not taken for its end. Writes assets/audio/voice/menu-*.mp3 and their entries in lines.json."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from voices import SR, ROOT, read, one, keep
STEP = SR // 100

def pauses(x):
    """Quiet stretches of an eighth of a second or more: their middles and lengths, in hundredths of a second."""
    e = np.array([np.sqrt((x[i:i + STEP] ** 2).mean()) for i in range(0, len(x) - STEP, STEP)]); quiet = e < max(np.percentile(e, 90) * .05, 10 ** (-50 / 20)); out = []; a = None
    for i, q in enumerate([*quiet, False]):
        if q and a is None: a = i
        elif not q and a is not None:
            if i - a >= 12: out.append((a, i))
            a = None
    return e, out

def cut(x, lines):
    e, gaps = pauses(x); gaps = [g for g in gaps if g[0] > 5]; ends = gaps if gaps[-1][1] >= len(e) - 2 else gaps + [(len(e), len(e))]; want = np.array([24 + 5.6 * len(t) + 38 * sum(t[:-1].count(c) for c in '.,:;') for t in lines], float); n, m = len(lines), len(ends)
    talk = lambda i, j: ends[j][0] - (ends[i][1] if i >= 0 else 0); INF = 1e18; best = np.full((n + 1, m + 1), INF); back = np.zeros((n + 1, m + 1), int); best[0][0] = 0
    for k in range(1, n + 1):
        for j in range(k, m - (n - k) + 1):
            for i in range(max(k - 1, j - 9), j):
                if best[k - 1][i] >= INF: continue
                d = talk(i - 1, j - 1); w = want[k - 1]; g = ends[j - 1]; inner = sum(max(0, ends[q][1] - ends[q][0] - 20) for q in range(i, j - 1)) # a long pause left inside a line is a bad sign
                c = best[k - 1][i] + (np.log(max(d, 4) / w)) ** 2 * 4 + inner * .05 + max(0, 34 - (g[1] - g[0])) * .06 * (j < m)
                if c < best[k][j]: best[k][j] = c; back[k][j] = i
    j = m; out = []
    for k in range(n, 0, -1): i = back[k][j]; out.append((ends[i - 1][1] if i else 0, ends[j - 1][0])); j = i
    return e, out[::-1], best[n][m] / n

def main():
    import subprocess
    a = sys.argv[1:]; last = int(a[a.index('--last') + 1]) if '--last' in a else 0; lines = json.load(open(ROOT + '/docs/longform/data/spoken.json'))['lines'][-last:]; files = [f for i, f in enumerate(a) if f not in ('--list', '--last') and (not i or a[i - 1] != '--last')]; jobs = []; total = sum(len(l[2]) + 1 for l in lines); part = [[] for _ in files]; n = 0
    for l in lines: part[min(len(files) - 1, int(n / total * len(files)))].append(l); n += len(l[2]) + 1
    for f, ls in zip(files, part):
        x = read(open(f, 'rb').read()); e, cuts, cost = cut(x, [l[2] for l in ls]); print(f, len(ls), 'lines, misfit', round(cost, 3))
        for l, (a, b) in zip(ls, cuts):
            if '--list' in sys.argv: print(f'  {a / 100:7.2f} {b / 100:7.2f} {l[2]}')
            y = x[max(0, a - 6) * STEP:(b + 10) * STEP]; jobs.append((l[0], subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-f', 'wav', '-'], input=y.astype(np.float32).tobytes(), capture_output=True, check=True).stdout))
    with ThreadPoolExecutor(4) as p: keep(list(p.map(one, jobs)))

if __name__ == '__main__': main()
