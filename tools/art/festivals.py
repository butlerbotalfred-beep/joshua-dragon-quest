"""The painted wall of 4.4: four festivals in one picture, cut out of their gilded borders and set edge to edge.
Use: python3 tools/art/festivals.py picture.jpg assets/pictures/festivals.webp"""
import sys
from PIL import Image
a = Image.open(sys.argv[1]).convert('RGB'); k = a.size[0] / 1530
BOX = [(18, 18, 752, 319), (778, 18, 1512, 319), (18, 342, 752, 641), (778, 342, 1512, 641)]
o = Image.new('RGB', (4096, 1680))
for i, b in enumerate(BOX):
    o.paste(a.crop([round(v * k) for v in b]).resize((2048, 840), Image.LANCZOS), (i % 2 * 2048, i // 2 * 840))
o.save(sys.argv[2], quality=84, method=5)
