#!/usr/bin/env python3
"""Measure the recorded tracks: loudness, length, tempo, and a loop that ends on the bar. Writes assets/audio/music.json."""
import glob, json, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
A = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../assets/audio')); SR = 22050
def one(p):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr; lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); N, H = 1024, 256
    F = np.lib.stride_tricks.sliding_window_view(x, N)[::H] * np.hanning(N).astype(np.float32); S = np.log1p(100 * np.abs(np.fft.rfft(F, axis=1))[:, :300]).astype(np.float32); on = np.maximum(np.diff(S, axis=0), 0).sum(1); on -= np.convolve(on, np.ones(64) / 64, 'same'); fr = SR / H
    n = len(on); ac = np.fft.irfft(np.abs(np.fft.rfft(on, 2 * n)) ** 2)[:n]; bpm = np.arange(56, 168, .1); sc = [sum(np.interp(k * 60 / b * fr, np.arange(n), ac) / k for k in (1, 2, 4)) * np.exp(-.5 * (np.log2(b / 100) / .8) ** 2) for b in bpm]; b = float(bpm[int(np.argmax(sc))]); beat = 60 / b
    # the loop: two places a whole number of beats apart, as far apart as possible, whose surroundings sound the same
    e = S[:, :200].reshape(len(S), 40, 5).mean(2); e /= np.linalg.norm(e, axis=1, keepdims=True) + 1e-6; T = len(x) / SR; w = int(2 * fr); best = (-9, 0, 0)
    for a in np.arange(3, T * .4, beat):
        for z in np.arange(max(a + T * .45, T * .6), T - 4.5, beat / 2):
            i, j = int(a * fr), int(z * fr); s = float((e[i:i + w] * e[j:j + w]).sum(1).mean()) + .06 * (z - a) / T
            if s > best[0]: best = (s, a, z)
    s, a, z = best; i, j = int(a * fr), int(z * fr); q = int(.09 * fr); d = max(range(-q, q + 1), key=lambda k: float((on[i:i + w] * on[j + k:j + k + w]).sum())); z += d / fr
    return os.path.basename(p)[:-4], {'lufs': lufs, 't': round(T, 2), 'bpm': round(b, 1), 'loop': [round(float(a), 3), round(float(z), 3)], 'same': round(s, 3)}
with ThreadPoolExecutor(4) as ex: J = dict(ex.map(one, sorted(glob.glob(A + '/*.mp3'))))
json.dump(J, open(A + '/music.json', 'w'), indent=1); [print(k, v) for k, v in J.items()]
