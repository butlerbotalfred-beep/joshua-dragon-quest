#!/usr/bin/env python3
"""Draw one bough of a conifer with its needles, seen from above, as a cut-out picture: assets/textures/bough.webp. The root is at the bottom, the tip at the top."""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = random.Random(11); W, H, K = 512, 1024, 2; im = Image.new('RGBA', (W * K, H * K), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
def needles(x0, y0, x1, y1, ln, shade):
    n = max(3, int(math.hypot(x1 - x0, y1 - y0) / 5.2)); a = math.atan2(y1 - y0, x1 - x0)
    for i in range(n + 1):
        t = i / n; x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        for s in (-1, 1):
            l = ln * (1 - .45 * t) * R.uniform(.75, 1.15); b = a + s * R.uniform(.55, .95) * (1 - .35 * t); g = shade * R.uniform(.72, 1.2); tip = 1 + .5 * t
            c = (int(min(255, 58 * g * tip)), int(min(255, 96 * g * (1 + .22 * t))), int(min(255, 52 * g)), 255); d.line([x * K, y * K, (x + math.cos(b) * l) * K, (y + math.sin(b) * l) * K], fill=c, width=int(3.4 * K))
def twig(x0, y0, x1, y1, w): d.line([x0 * K, y0 * K, x1 * K, y1 * K], fill=(84, 62, 44, 255), width=max(2, int(w * K)))
cx = W / 2; px = lambda t: cx + 14 * math.sin(t * 5)
for layer in (0, 1):      # the lower twigs first and darker, so that the bough has a little depth
    T = 25
    for i in range(T):
        t = .04 + .92 * i / T + layer * .018; y = H * (1 - t) - 8; x = px(t); L = W * .47 * (math.sin(min(1, t * 3.2) * math.pi / 2)) * (1 - t) ** .62 * R.uniform(.78, 1.06) + 16; s = 1 if (i + layer) % 2 else -1; a = -math.pi / 2 + s * R.uniform(.85, 1.12)
        x1, y1 = x + math.cos(a) * L, y + math.sin(a) * L * .9; twig(x, y, x1, y1, 3.4 * (1 - t) + 1); needles(x, y, x1, y1, 25, .74 + layer * .34)
        for q in (.35, .62):      # and twigs on the twigs
            bx, by = x + (x1 - x) * q, y + (y1 - y) * q; l2 = L * .34 * (1 - q * .4)
            for s2 in (-1, 1): b = a + s2 * .75; needles(bx, by, bx + math.cos(b) * l2, by + math.sin(b) * l2, 19, .7 + layer * .36)
for i in range(60): t0, t1 = i / 60 * .97, (i + 1) / 60 * .97; twig(px(t0), H * (1 - t0) - 6, px(t1), H * (1 - t1) - 6, 8 * (1 - t0) + 1.5)
needles(px(.8), H * .2, px(.985), 14, 22, 1.15)
im = im.resize((W, H), Image.LANCZOS); a = np.asarray(im).astype(np.float32); rgb, al = a[..., :3], a[..., 3:] / 255
# color runs on under the cut edge, so that smaller versions of the picture have no dark rim
acc, w = rgb * al, al.copy(); far = Image.fromarray((np.dstack([rgb * al, al * 255])).clip(0, 255).astype(np.uint8), 'RGBA')
for r in (2, 6, 18, 60):
    b = np.asarray(far.filter(ImageFilter.GaussianBlur(r))).astype(np.float32); k = (1 - w) * .999; acc += b[..., :3] * k; w += b[..., 3:] / 255 * k
out = np.dstack([(acc / np.maximum(w, 1e-3)).clip(0, 255), al * 255]).astype(np.uint8); p = os.path.join(os.path.dirname(__file__), '../../assets/textures/bough.webp'); Image.fromarray(out, 'RGBA').save(p, quality=86, method=6, exact=True); print(os.path.getsize(p) // 1024, 'KB, filled', round(float((al > .4).mean()), 2))
v = Image.new('RGB', (W, H), '#9aa7b4'); v.paste(im, (0, 0), im); v.resize((256, 512)).save('/tmp/bough.png')
