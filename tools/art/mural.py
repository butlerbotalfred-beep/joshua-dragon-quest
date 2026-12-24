"""The painted wall of 3.7. The picture came with its dragons flying toward the small man with the lantern; they have to leave him.
Everything above the hills is turned round, the hills and the man stay, and the two are joined along a line through bare rock.
Use: python3 tools/art/mural.py picture.jpg assets/pictures/leaving.webp"""
import sys
from PIL import Image, ImageOps, ImageDraw, ImageFilter
a = Image.open(sys.argv[1]).convert('RGB'); w, h = a.size
JOIN = [(0, 1850), (900, 1850), (1400, 1950), (2300, 2165), (2600, 2150), (3000, 2095), (3500, 2085), (3900, 2030), (4150, 2030), (4680, 2030), (4900, 1930), (5180, 1790), (5380, 1870), (5700, 1900), (6122, 1890)]
m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon([(x * w / 6122, y * h / 2624) for x, y in JOIN] + [(w, h), (0, h)], fill=255)
o = Image.composite(a, ImageOps.mirror(a), m.filter(ImageFilter.GaussianBlur(34))).resize((4096, 1756), Image.LANCZOS)
o.save(sys.argv[2], quality=84, method=5)
