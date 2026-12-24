#!/usr/bin/env python3
"""Read every recorded line back with a free speech reader and compare the words with the script.

  python3 tools/audio/readback.py <folder of sherpa-onnx-whisper-small.en> [prefix ...]

Needs `pip install sherpa-onnx`. Prints the share of words found and every line under 85%, and keeps the result in
docs/longform/build/evidence/voices.json."""
import difflib, glob, json, os, re, subprocess, sys, time
from multiprocessing import Pool
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); V = ROOT + '/assets/audio/voice'; OUT = ROOT + '/docs/longform/build/evidence/voices.json'
NUM = dict(zip('0 1 2 3 4 5 6 7 8 9 10 12 20 30 100 300'.split(), 'zero one two three four five six seven eight nine ten twelve twenty thirty hundred threehundred'.split()))
def words(t):
    t = re.sub(r'\([^)]*\)|\[[^\]]*\]|<[^>]+>', ' ', t).lower().replace('’', "'").replace('okay', 'ok').replace('-', ' '); return [NUM.get(w, w).replace("'", '') for w in re.findall(r"[a-z0-9']+", t)]
def load(i): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{V}/{i}.mp3', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
R = None
def start(d):
    global R; import sherpa_onnx; e = glob.glob(d + '/*encoder.int8.onnx')[0]; R = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=e, decoder=e.replace('encoder', 'decoder'), tokens=glob.glob(d + '/*tokens.txt')[0], num_threads=1)
def hear(batch):
    ids, gap = batch, np.zeros(int(16000 * .5), np.float32); x = np.concatenate([p for i in ids for p in (load(i), gap)]); s = R.create_stream(); s.accept_waveform(16000, x); R.decode_stream(s); return ids, s.result.text
def main():
    d, pre = sys.argv[1], tuple(sys.argv[2:]); L = json.load(open(V + '/lines.json')); T = {}
    for f in glob.glob(ROOT + '/docs/longform/data/voice/rdr-*.json'):
        for s in json.load(open(f))['scenes']:
            for i, l in zip(s['ids'], s['lines']): T[i] = l['text']
    ids = [i for i in L if i in T and (not pre or i.startswith(pre))]; batches = [[]]; t = 0
    for i in ids:
        if t + L[i]['t'] + .5 > 27 and batches[-1]: batches.append([]); t = 0
        batches[-1].append(i); t += L[i]['t'] + .5
    t0 = time.time(); found = {}
    with Pool(4, start, (d,)) as p: heard = p.map(hear, batches, 1)
    again = []
    def score(ids, text):
        w = [(i, x) for i in ids for x in words(T[i])]; h = words(text); n = {i: 0 for i in ids}
        for a, _, k in difflib.SequenceMatcher(None, [x for _, x in w], h, False).get_matching_blocks():
            for q in range(a, a + k): n[w[q][0]] += 1
        for i in ids: m = max(1, len(words(T[i]))); found[i] = max(found.get(i, (0,))[0], n[i] / m), text if len(ids) == 1 else ''
    for ids_, text in heard: score(ids_, text)
    low = [i for i in found if found[i][0] < .85]
    with Pool(4, start, (d,)) as p:
        for ids_, text in p.imap_unordered(hear, [[i] for i in low]): score(ids_, text)
    tot = sum(len(words(T[i])) for i in found); ok = sum(found[i][0] * len(words(T[i])) for i in found); keep = json.load(open(OUT)) if os.path.exists(OUT) else {}; keep.update({i: round(v[0], 2) for i, v in found.items()}); os.makedirs(os.path.dirname(OUT), exist_ok=True); json.dump(dict(sorted(keep.items())), open(OUT, 'w'), separators=(',', ':'))
    print(f'{len(found)} lines, {ok / tot:.1%} of {tot} words heard as written, {time.time() - t0:.0f} s')
    for i in sorted(found, key=lambda i: found[i][0]):
        if found[i][0] < .85: print(f'  {found[i][0]:.0%} {i}\n     written: {T[i]}\n     heard:   {found[i][1].strip()}')
if __name__ == '__main__': main()
