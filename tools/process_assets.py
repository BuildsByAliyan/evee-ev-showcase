"""
Evee showcase — asset pipeline.
Run:  python3 tools/process_assets.py        (needs: pillow, numpy, opencv-python-headless)

Reads the original photos / brand files from  design-source/  and writes the
optimised web assets into  public/.
  1.jpg  front three-quarter studio photo   -> cut-out + colourways
  2.jpg  chassis    3.jpg wheel    4.jpg exploded    5.jpg headlight
"""
import cv2, numpy as np, os
from PIL import Image, ImageDraw

SRC = os.path.join(os.path.dirname(__file__), '..', 'design-source')
OUT = os.path.join(os.path.dirname(__file__), '..', 'public')
def src(n): return os.path.join(SRC, n)
def out(*p):
    path = os.path.join(OUT, *p); os.makedirs(os.path.dirname(path), exist_ok=True); return path

# ---------------------------------------------------------------- brand
def dark_to_alpha(path):
    """black-background logo -> transparent PNG (alpha from brightness)."""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    alpha = a.max(-1)
    alpha = np.clip((alpha - 14) / (255 - 14), 0, 1)
    rgb = np.where(alpha[..., None] > 0.02, a / np.maximum(alpha[..., None], 0.02), 0)
    rgb = np.clip(rgb, 0, 255)
    rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    bbox = im.split()[3].point(lambda v: 255 if v > 24 else 0).getbbox()
    return im.crop(bbox)

logo = dark_to_alpha(src('logo.jpg'))
pad = int(logo.height * 0.0)
logo.thumbnail((1100, 400)); logo.save(out('brand', 'logo.png'), optimize=True)

mark = dark_to_alpha(src('favicon.jpg'))
side = int(max(mark.size) * 1.18)
sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
sq.paste(mark, ((side - mark.width) // 2, (side - mark.height) // 2), mark)
big = sq.resize((512, 512), Image.LANCZOS); big.save(out('brand', 'logo-mark.png'), optimize=True)
big.save(out('favicon-512.png'))
big.resize((192, 192), Image.LANCZOS).save(out('favicon-192.png'))
big.resize((48, 48), Image.LANCZOS).save(out('favicon-48.png'))
big.resize((32, 32), Image.LANCZOS).save(out('favicon-32.png'))
big.resize((16, 16), Image.LANCZOS).save(out('favicon-16.png'))
bg = Image.new('RGBA', (180, 180), (7, 7, 9, 255))
m = big.resize((140, 140), Image.LANCZOS); bg.paste(m, (20, 20), m)
bg.convert('RGB').save(out('apple-touch-icon.png'))
big.save(out('favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])

# ---------------------------------------------------------------- bike cut-out (from 1.jpg)
img = cv2.imread(src('1.jpg'))
h, w = img.shape[:2]
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32)
H, S, V = hsv[..., 0], hsv[..., 1] / 255, hsv[..., 2]
fg = (((H < 12) | (H > 165)) & (S > 0.45) & (V > 40)) | (V < 50) | (V > 178)
hull = np.array([[330,540],[340,420],[400,330],[470,250],[470,150],[540,60],[650,50],[760,50],[820,110],[890,170],[900,260],[890,420],[880,450],[870,520],[850,590],[790,598],[740,570],[705,545],[620,570],[520,640],[430,690],[350,670]], np.int32) * 2
hm = np.zeros((h, w), np.uint8); cv2.fillPoly(hm, [hull], 255)
fg = (fg & (hm > 0)).astype(np.uint8) * 255
fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
manual = [  # hand-traced areas the colour rule cannot separate from the grey studio wall
 [(1588,392),(1620,383),(1740,383),(1768,392),(1770,430),(1745,478),(1700,488),(1620,486),(1590,470),(1586,420)],
 [(1665,484),(1702,484),(1702,548),(1665,548)],
 [(1387,577),(1430,545),(1500,532),(1610,528),(1710,528),(1722,555),(1705,603),(1640,640),(1540,703),(1400,722),(1300,712),(1252,700),(1250,672),(1262,630),(1300,588),(1340,577)],
 [(1720,550),(1767,573),(1760,587),(1707,613),(1673,607)],
 [(1250,720),(1540,703),(1515,807),(1500,833),(1270,900),(1250,753)],
 [(925,148),(985,140),(995,205),(985,215),(930,212),(920,160)],
 [(965,213),(985,210),(1006,300),(990,306)],
 [(1400,135),(1520,128),(1516,162),(1476,206),(1395,213),(1380,190)],
 [(1283,298),(1298,298),(1392,208),(1380,200)],
]
for p in manual: cv2.fillPoly(fg, [np.array(p, np.int32)], 255)
n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
keep = np.zeros_like(fg)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] > 1500: keep[lab == i] = 255
cnts, _ = cv2.findContours(keep, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
filled = np.zeros_like(keep); cv2.drawContours(filled, cnts, -1, 255, -1)
filled = cv2.morphologyEx(filled, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
filled = cv2.erode(filled, np.ones((3, 3), np.uint8))
alpha = cv2.GaussianBlur(filled, (0, 0), 1.6)
ys, xs = np.where(alpha > 8); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
img_c = img[y0:y1 + 1, x0:x1 + 1]; alpha_c = alpha[y0:y1 + 1, x0:x1 + 1]

def colourway(name, kind):
    hsv = cv2.cvtColor(img_c, cv2.COLOR_BGR2HSV).astype(np.float32)
    Hh, Ss, Vv = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    d = np.minimum(Hh, 180 - Hh)                      # distance from red hue (0..90)
    redish = np.clip((24 - d) / 9, 0, 1)
    wgt = redish * np.clip((Ss / 255 - 0.10) / 0.15, 0, 1) * np.clip((Vv - 10) / 25, 0, 1)
    wgt = cv2.GaussianBlur(wgt, (0, 0), 0.7)
    H2, S2, V2 = Hh.copy(), Ss.copy(), Vv.copy()
    if kind == 'black':  H2, S2, V2 = Hh, Ss * 0.0, Vv * 0.40 + np.maximum(0, Vv - 190) * 0.75
    elif kind == 'white': H2, S2, V2 = Hh, Ss * 0.0, np.minimum(255, Vv * 0.62 + 95)
    elif kind == 'blue':  H2, S2, V2 = np.full_like(Hh, 108), Ss * 0.95, Vv * 0.95
    elif kind == 'green': H2, S2, V2 = np.full_like(Hh, 74),  Ss * 0.85, Vv * 0.82
    elif kind == 'orange':H2, S2, V2 = np.full_like(Hh, 15),  np.minimum(255, Ss * 1.0), np.minimum(255, Vv * 1.12)
    new = np.stack([H2, S2, V2], -1).astype(np.float32)
    mix = np.stack([Hh, Ss, Vv], -1) * (1 - wgt[..., None]) + new * wgt[..., None]
    # hue wrap-safe: for non-red source pixels wgt=0 so no blend across the wrap
    bgr = cv2.cvtColor(np.clip(mix, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR)
    rgba = np.dstack([cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB), alpha_c.astype(np.uint8)])
    im = Image.fromarray(rgba, 'RGBA')
    im.thumbnail((1300, 1300), Image.LANCZOS)
    im.save(out('images', 'bike', f'evee-{name}.webp'), quality=90, method=6)

colourway('red', 'red')   # the real studio photo, cut out (no synthetic colours)

# ---------------------------------------------------------------- studio photos
def photo(srcname, outname, width, q=84):
    im = Image.open(src(srcname)).convert('RGB')
    im.thumbnail((width, width * 2), Image.LANCZOS)
    im.save(out('images', 'photos', outname), quality=q, method=6)

photo('1.jpg', 'studio-front.webp', 2200)
photo('2.jpg', 'chassis.webp', 2000)
# exploded view: 2576px original -> Lanczos 4000px + light sharpen (less blocky when the camera zooms in)
from PIL import ImageFilter
_im = Image.open(src('4.jpg')).convert('RGB')
_im = _im.resize((4000, round(4000 * _im.height / _im.width)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=70, threshold=2))
_im.save(out('images', 'photos', 'exploded.webp'), quality=84, method=6)
photo('5.jpg', 'headlight.webp', 2000)

# wheel: circular transparent cut-out
im = Image.open(src('3.jpg')).convert('RGB')
cx, cy, r = 1290, 722, 566
crop = im.crop((cx - r, cy - r, cx + r, cy + r)).resize((1024, 1024), Image.LANCZOS)
mask = Image.new('L', (1024, 1024), 0); ImageDraw.Draw(mask).ellipse((2, 2, 1022, 1022), fill=255)
wheel = Image.new('RGBA', (1024, 1024)); wheel.paste(crop, (0, 0), mask)
wheel.save(out('images', 'photos', 'wheel.webp'), quality=90, method=6)
photo('3.jpg', 'wheel-studio.webp', 2000)

# social card 1200x630
card = Image.new('RGB', (1200, 630), (7, 7, 9))
glow = Image.new('RGB', (1200, 630), (7, 7, 9))
gd = ImageDraw.Draw(glow)
for i in range(60, 0, -1):
    c = int(10 + (60 - i) * 2.4)
    gd.ellipse((760 - i * 8, 300 - i * 6, 760 + i * 8, 300 + i * 6), fill=(c, 6, 10))
card = glow
bk = Image.open(out('images', 'bike', 'evee-red.webp')).convert('RGBA'); bk.thumbnail((620, 600))
card.paste(bk, (760 - bk.width // 2 + 40, 315 - bk.height // 2), bk)
lg = Image.open(out('brand', 'logo.png')).convert('RGBA'); lg.thumbnail((360, 120))
card.paste(lg, (70, 90), lg)
d = ImageDraw.Draw(card); d.rectangle((70, 470, 150, 474), fill=(237, 28, 36))
card.save(out('images', 'og-cover.jpg'), quality=88)

# ---------------------------------------------------------------- model line-up (8 real Evee scooters)
MODEL_FILES = {1: 's1-air', 2: 'gen-z', 3: 'mito-plus', 4: 'gen-z-pro', 5: 's1', 6: 's1-3w', 7: 'sqube', 8: 'lx'}
for n, mid in MODEL_FILES.items():
    im = Image.open(os.path.join(SRC, 'models', f'{n}.jpg')).convert('RGB')
    big = im.copy(); big.thumbnail((1200, 1500), Image.LANCZOS)
    big.save(out('images', 'models', f'{mid}.webp'), quality=86, method=6)
    th = im.copy(); th.thumbnail((560, 700), Image.LANCZOS)
    th.save(out('images', 'models', f'{mid}-thumb.webp'), quality=82, method=6)
# ---- per-model detail shots: 3 crops (front & lights / wheel & brake / seat & rear) cut from the real photos, 4:3
#  (cx, cy, h) = crop centre and height as fractions of the photo; width = 1.667*h so the crop is 4:3 in pixels
CROPS = {
    's1-air':    [(.58, .36, .30), (.56, .72, .30), (.30, .50, .30)],
    'gen-z':     [(.62, .42, .32), (.66, .72, .30), (.28, .52, .30)],
    'mito-plus': [(.63, .42, .30), (.63, .68, .30), (.33, .55, .30)],
    'gen-z-pro': [(.66, .47, .32), (.74, .75, .30), (.28, .52, .30)],
    's1':        [(.46, .36, .32), (.58, .74, .30), (.24, .46, .30)],
    's1-3w':     [(.68, .40, .32), (.72, .77, .30), (.28, .66, .32)],
    'sqube':     [(.62, .33, .32), (.66, .69, .30), (.28, .55, .30)],
    'lx':        [(.70, .36, .30), (.84, .72, .30), (.28, .58, .32)],
}
for n, mid in MODEL_FILES.items():
    im = Image.open(os.path.join(SRC, 'models', f'{n}.jpg')).convert('RGB')
    W, H = im.size
    for k, (cx, cy, h) in enumerate(CROPS[mid], 1):
        bw = h * 1.667 * W; bh = bw * 3 / 4
        x0 = min(max(cx * W - bw / 2, 0), W - bw); y0 = min(max(cy * H - bh / 2, 0), H - bh)
        im.crop((int(x0), int(y0), int(x0 + bw), int(y0 + bh))).resize((800, 600), Image.LANCZOS).save(out('images', 'models', f'{mid}-d{k}.webp'), quality=84, method=6)
print('assets ok')
