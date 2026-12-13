"""Generate all app icons from the supplied artwork (scripts/icon-source.png).
Usage: python3 scripts/make-icons.py   (requires Pillow)
The artwork is only resized; nothing is redrawn."""
from PIL import Image, ImageDraw
import os
SRC = os.path.join(os.path.dirname(__file__), 'icon-source.png')
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'icons')
os.makedirs(OUT, exist_ok=True)
src = Image.open(SRC).convert('RGB')
W = src.size[0]
# 1) full square artwork, unchanged (its dark corners blend with the dark navy app background)
rgba = src.convert('RGBA')
GOLD = (8, 16, 40)  # dark navy, matches the icon's dark outer edge
def save(img, name, size):
    img.resize((size, size), Image.LANCZOS).save(os.path.join(OUT, name), optimize=True)
for s in (192, 512):
    save(rgba, f'icon-{s}.png', s)
save(rgba, 'favicon-32.png', 32)
# 2) Apple touch icon: iOS needs an opaque square, corners filled with dark navy
opaque = Image.new('RGB', (W, W), GOLD); opaque.paste(rgba, (0, 0), rgba)
save(opaque, 'apple-touch-icon.png', 180)
# 3) Maskable: artwork at 80% (safe zone) centred on a gold square
for s in (192, 512):
    canvas = Image.new('RGB', (s, s), GOLD)
    inner = int(s * 0.80)
    art = rgba.resize((inner, inner), Image.LANCZOS)
    canvas.paste(art, ((s - inner) // 2, (s - inner) // 2), art)
    canvas.save(os.path.join(OUT, f'icon-maskable-{s}.png'), optimize=True)
# 4) favicon.ico (16/32/48)
rgba.resize((48, 48), Image.LANCZOS).save(os.path.join(OUT, '..', 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])
# 5) in-game logo (menu), 384px
save(rgba, 'logo-384.png', 384)
print('icons done')
