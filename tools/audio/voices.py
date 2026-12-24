#!/usr/bin/env python3
"""Bring recorded lines from Fish Audio's Story Studio into the game.

  python3 tools/audio/voices.py <export.zip> <rdr-name>
  python3 tools/audio/voices.py --take <line id> <file or address of one better take>

Matches manifest.csv to docs/longform/data/voice/<rdr-name>.json by order and by text, never by file name, and stops if one
text differs. Trims, levels to -18 LUFS, high-pass at 70 Hz, MP3 96 kbit/s mono to assets/audio/voice/<line id>.mp3, and adds
length and jaw curve (20 a second, one base-36 digit each) to assets/audio/voice/lines.json."""
import csv, io, json, os, re, subprocess, sys, zipfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); OUT = ROOT + '/assets/audio/voice'; SR = 44100
plain = lambda t: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>|\[[^\]]*\]', ' ', t.lstrip("'"))).strip().strip('"')

def read(raw):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', str(SR), '-af', 'highpass=f=70', '-f', 'f32le', '-'], input=raw, capture_output=True)
    return np.frombuffer(p.stdout, np.float32)

def loud(x):
    """Integrated loudness as ffmpeg's ebur128 gives it; short lines are repeated so that the gate has enough to measure."""
    y = np.tile(x, max(1, int(np.ceil(3 * SR / len(x))))).astype(np.float32).tobytes()
    p = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=y, capture_output=True, text=False)
    return float(re.findall(rb'I:\s+(-?[\d.]+) LUFS', p.stderr)[-1])

def one(job):
    id_, raw = job; x = read(raw); h = SR // 100; e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)]); top = np.percentile(e, 95); on = np.nonzero(e > max(top * .035, 10 ** (-52 / 20)))[0]
    a, b = max(0, on[0] * h - int(.06 * SR)), min(len(x), (on[-1] + 1) * h + int(.12 * SR)); x = x[a:b].copy(); f = int(.012 * SR); x[:f] *= np.linspace(0, 1, f); x[-f * 3:] *= np.linspace(1, 0, f * 3)
    for _ in range(2):
        x *= 10 ** ((-18 - loud(x)) / 20); pk = 10 ** (-1.5 / 20); k = .72 * pk; over = np.abs(x) > k; x[over] = np.sign(x[over]) * (k + (pk - k) * np.tanh((np.abs(x[over]) - k) / (pk - k)))
    os.makedirs(OUT, exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', f'{OUT}/{id_}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
    n = SR // 20; j = np.array([np.sqrt((x[i:i + n] ** 2).mean()) for i in range(0, len(x), n)]); j = np.clip(j / (np.percentile(j, 92) + 1e-6), 0, 1) ** .7
    return id_, {'t': round(len(x) / SR, 2), 'j': ''.join('0123456789abcdefghijklmnopqrstuvwxyz'[int(v * 35)] for v in j)}, round(loud(x), 1)

def keep(done):
    p = OUT + '/lines.json'; all_ = json.load(open(p)) if os.path.exists(p) else {}; all_.update({i: d for i, d, _ in done}); json.dump(dict(sorted(all_.items())), open(p, 'w'), separators=(',', ':'))
    off = [(i, l) for i, _, l in done if abs(l + 18) > 1.5]; print(f'{len(done)} lines, {sum(d["t"] for _, d, _ in done) / 60:.1f} minutes; outside -18 +- 1.5 LUFS: {off}')

def joined(rows, want):
    """The studio cuts a line in two at a [pause]. Its halves belong to one line again."""
    out = []; k = 0
    for _, t, who in want:
        if k >= len(rows): break
        r = {**rows[k], 'files': [rows[k]['file']]}; k += 1
        while plain(r['text']) != plain(t) and k < len(rows) and rows[k]['role'] == who and plain(t).startswith(plain(r['text'] + ' ' + rows[k]['text'])): r['text'] += ' ' + rows[k]['text']; r['files'].append(rows[k]['file']); k += 1
        out.append(r)
    return out + [{**r, 'files': [r['file']]} for r in rows[k:]]

def spliced(raws, gap=.55):
    parts = [read(r) for r in raws]; x = np.concatenate([q for p in parts for q in (p, np.zeros(int(gap * SR), np.float32))][:-1])
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-f', 'wav', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout

def main():
    if sys.argv[1] == '--take': return keep([one((sys.argv[2], subprocess.run(['curl', '-sS', '-f', sys.argv[3]], capture_output=True, check=True).stdout if '://' in sys.argv[3] else open(sys.argv[3], 'rb').read()))])
    z = zipfile.ZipFile(sys.argv[1]); plan = json.load(open(f'{ROOT}/docs/longform/data/voice/{sys.argv[2]}.json')); want = [(i, l['text'], l['role']) for s in plan['scenes'] for i, l in zip(s['ids'], s['lines'])]
    rows = joined(list(csv.DictReader(io.StringIO(z.read('manifest.csv').decode('utf-8-sig')))), want); bad = []; jobs = []
    if len(rows) != len(want): sys.exit(f'{len(rows)} lines in the export, {len(want)} in the script')
    for r, (i, t, who) in zip(rows, want):
        if plain(r['text']) != plain(t) or r['role'] != who: bad.append((i, t, r['role'], r['text']))
        elif r['status'] == 'ok': jobs.append((i, z.read(r['file']) if len(r['files']) == 1 else spliced([z.read(f) for f in r['files']])))
        elif re.search(r'\w', plain(t)): bad.append((i, t, r['status'], ''))
    if bad: print('Nothing was changed. These differ:'); [print(' ', b) for b in bad]; sys.exit(1)
    with ThreadPoolExecutor(4) as ex: done = list(ex.map(one, jobs))
    keep(done)
if __name__ == "__main__": main()
