# Draws the floor plates of the Caverns' machines: riveted bronze, worn bright where feet go, green in the joints.
# python3 tools/art/plates.py  writes assets/textures/plates_c.webp (color) and plates_n.webp (x and y of the normal, roughness)
import numpy as np
from PIL import Image
N = 1024; rng = np.random.default_rng(7); yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
def noise(f, seed):
    g = np.random.default_rng(seed).random((f, f)).astype(np.float32); x = xx / N * f; y = yy / N * f; i = x.astype(int); j = y.astype(int); u = x - i; v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
    a, b, c, d = g[j % f, i % f], g[j % f, (i + 1) % f], g[(j + 1) % f, i % f], g[(j + 1) % f, (i + 1) % f]; return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v
def fbm(f, o, s): return sum(noise(f * 2 ** k, s + k) * .5 ** (k + 1) for k in range(o)) / (1 - .5 ** o)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * t[..., None]; C = lambda *c: np.array(c, np.float32) / 255
rows = [(0, [0, .42, .8]), (.27, [.16, .6]), (.5, [.05, .36, .74]), (.77, [.24, .7])]; edge = np.full((N, N), 1e3, np.float32); tone = np.zeros((N, N), np.float32); rivet = np.zeros((N, N), np.float32); tread = np.zeros((N, N), np.float32)
for r, (y0, cuts) in enumerate(rows):
    y1 = rows[r + 1][0] if r + 1 < len(rows) else 1; inside = (yy >= y0 * N) & (yy < y1 * N)
    for c, x0 in enumerate(cuts):
        x1 = cuts[c + 1] if c + 1 < len(cuts) else cuts[0] + 1; u = (xx / N - x0) % 1; m = inside & (u < x1 - x0); e = np.minimum(np.minimum(u, x1 - x0 - u), np.minimum(yy / N - y0, y1 - yy / N)) * N; edge = np.where(m, e, edge); tone[m] = rng.random(); w, h = (x1 - x0) * N, (y1 - y0) * N
        for k in range(int(w // 62)):
            for side in (20, h - 20):
                px, py = (x0 * N + 31 + k * (w - 62) / max(1, w // 62 - 1)), y0 * N + side; d = np.hypot((xx - px + N / 2) % N - N / 2, yy - py); rivet = np.maximum(rivet, ss(9, 5, d))
        if (r + c) % 2 == 0:
            a, b = (u * N + yy) / 34, (u * N - yy) / 34; t = np.where((np.floor(a) + np.floor(b)) % 2 == 0, np.abs(a % 1 - .5) * 2, np.abs(b % 1 - .5) * 2); tread[m] = (ss(.42, .2, t) * ss(34, 44, e))[m]
wear, grime, fine = fbm(4, 5, 11), fbm(6, 5, 31), fbm(48, 3, 51); joint = ss(1.5, 5, edge + (fine - .5) * 4)
h = .45 * joint + .28 * rivet + .2 * tread + .10 * fine + .08 * wear
col = mix(np.broadcast_to(C(58, 42, 32), (N, N, 3)), np.broadcast_to(C(142, 104, 66), (N, N, 3)), np.clip(ss(.3, .75, wear) * .75 + .35 * tread + .3 * rivet, 0, 1)); col = col * (.72 + .5 * tone)[..., None]
green = np.clip(ss(26, 4, edge) * .8 + ss(.56, .74, grime) * .75, 0, 1) * (.35 + .65 * ss(.4, .6, fine)); col = mix(col, np.broadcast_to(C(62, 92, 82), (N, N, 3)), green * .7); col = col * (.18 + .82 * joint)[..., None] * (.8 + .4 * fine)[..., None]
rough = np.clip(.62 - .22 * ss(.4, .8, wear) - .1 * tread + .3 * green + .25 * (1 - joint), .2, 1)
gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 7; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 7; l = np.sqrt(gx * gx + gy * gy + 1)
Image.fromarray(np.clip(col * 255, 0, 255).astype(np.uint8)).save('assets/textures/plates_c.webp', quality=84, method=4)
Image.fromarray(np.clip(np.dstack([(-gx / l) * .5 + .5, (gy / l) * .5 + .5, rough]) * 255, 0, 255).astype(np.uint8)).save('assets/textures/plates_n.webp', quality=88, method=4)
