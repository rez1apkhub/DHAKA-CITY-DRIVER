"""Generate all app icons from the supplied artwork (scripts/icon-source.png).
Usage: python3 scripts/make-icons.py   (requires Pillow)
The artwork is only resized; nothing is redrawn."""
from PIL import Image, ImageDraw
import os
SRC = os.path.join(os.path.dirname(__file__), 'icon-source.png')
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'icons')
os.makedirs(OUT, exist_ok=True)
src = Image.open(SRC).convert('RGBA')
W = src.size[0]
# 1) full squircle artwork, preserve its transparent corners.
rgba = src.convert('RGBA')
GOLD = (8, 39, 29)  # DCD dark emerald
def save(img, name, size):
    img.resize((size, size), Image.LANCZOS).save(os.path.join(OUT, name), optimize=True)
for s in (192, 512):
    save(rgba, f'icon-{s}.png', s)
save(rgba, 'favicon-32.png', 32)
# 2) Apple touch icon: iOS needs an opaque square, corners filled with dark navy
opaque = Image.new('RGB', (W, W), GOLD); opaque.paste(rgba, (0, 0), rgba)
save(opaque, 'apple-touch-icon.png', 180)
# 3) Maskable: artwork at 55% centred on DCD emerald; all four corners fit the circular safe zone
for s in (192, 512):
    canvas = Image.new('RGB', (s, s), GOLD)
    inner = int(s * 0.55)
    art = rgba.resize((inner, inner), Image.LANCZOS)
    canvas.paste(art, ((s - inner) // 2, (s - inner) // 2), art)
    canvas.save(os.path.join(OUT, f'icon-maskable-{s}.png'), optimize=True)
# 4) favicon.ico (16/32/48)
rgba.resize((48, 48), Image.LANCZOS).save(os.path.join(OUT, '..', 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])
# 5) in-game logo (menu), 384px
save(rgba, 'logo-384.png', 384)
# Android legacy and adaptive icons, derived directly from approved art.
native = os.path.join(os.path.dirname(__file__), '..', 'android', 'app', 'src', 'main', 'res', 'drawable-nodpi')
os.makedirs(native, exist_ok=True)
rgba.resize((512, 512), Image.LANCZOS).save(os.path.join(native, 'dcd_launcher.png'), optimize=True)
# Dedicated legacy icon avoids the old opaque square adaptive background.
rgba.resize((512, 512), Image.LANCZOS).save(os.path.join(native, 'dcd_squircle.png'), optimize=True)
# Adaptive icon viewport 108dp; preserve entire square artwork inside the 66dp safe circle.
fg = Image.new('RGBA', (432, 432), (0, 0, 0, 0))
side = 180
art = rgba.resize((side, side), Image.LANCZOS)
fg.paste(art, ((432-side)//2, (432-side)//2))
fg.save(os.path.join(native, 'dcd_foreground.png'), optimize=True)
print('icons done')
