# Card pictures that fill the frame: exact 4:3 crops (monsters, bosses) and 4:5 crops (Kip job cards) from Paul's sheets.
from PIL import Image, ImageFilter
import random, sys
random.seed(5)
def heal(src, box, pool_boxes, cond=None, blur=2.2):
    px = src.load(); pool = []
    for (x0, y0, x1, y1) in pool_boxes:
        pool += [px[x, y] for x in range(x0, x1) for y in range(y0, y1)]
    if cond: pool = [p for p in pool if cond(p)] or pool
    x0, y0, x1, y1 = box
    for x in range(x0, x1):
        for y in range(y0, y1): px[x, y] = random.choice(pool)
    b = src.filter(ImageFilter.GaussianBlur(blur)); src.paste(b.crop(box), box[:2])
def rows(src, box, sx):  # sky: copy each row's colour from a clean column
    px = src.load(); x0, y0, x1, y1 = box
    for y in range(y0, y1):
        c = [px[sx + i, y] for i in range(-3, 4)]
        for x in range(x0, x1):
            r, g, b = random.choice(c); n = random.randint(-2, 2); px[x, y] = (r + n, g + n, b + n)
    b = src.filter(ImageFilter.GaussianBlur(1.6)); src.paste(b.crop(box), box[:2])
def clone(src, dst, srcbox, feather=5):  # fill dst with real texture copied (mirrored, tiled) from srcbox, soft seams
    x0, y0, x1, y1 = dst; t = src.crop(srcbox); tw, th = t.size; flip = t.transpose(Image.FLIP_LEFT_RIGHT)
    patch = Image.new('RGB', (x1 - x0, y1 - y0)); x = x1 - x0; i = 0
    while x > 0:
        tile = (flip if i % 2 == 0 else t).resize((tw, y1 - y0)); x -= tw; patch.paste(tile, (x, 0)); i += 1
    src.paste(patch, (x0, y0))
    for band in ((x0, y0 - feather, x1 + feather, y0 + feather), (x1 - feather, y0 - feather, x1 + feather, y1)):
        bb = src.crop(band).filter(ImageFilter.GaussianBlur(2.4)); src.paste(bb, band[:2])
def flat(src, box, pool_box):  # plain parchment
    heal(src, box, [pool_box], None, 1.2)
O = Image.open('art/monsters/sheet-outback.webp').convert('RGB')
R = Image.open('art/monsters/sheet-regional.webp').convert('RGB')
flat(O, (40, 872, 320, 895), (100, 897, 250, 906)); flat(O, (40, 1044, 320, 1062), (100, 1030, 250, 1040))   # goanna-brute panel: header band and frame line
rows(R, (40, 80, 320, 156), 326); clone(R, (40, 346, 300, 392), (304, 346, 474, 392))                         # goanna-fiend
rows(R, (596, 82, 840, 108), 846); rows(R, (596, 108, 770, 152), 846)                                         # platycrab (header + name box, sky)
rows(R, (40, 410, 306, 484), 310); clone(R, (40, 658, 242, 722), (352, 658, 440, 722))                        # thorny-strider
rows(R, (606, 436, 770, 484), 776); clone(R, (606, 660, 730, 704), (876, 660, 940, 704))                      # frost-beast
C = {'scuttler': (O, (62, 178, 274, 337)), 'emu': (O, (76, 415, 284, 571)), 'wombat': (O, (82, 656, 276, 801.5)), 'goanna': (O, (62, 884, 288, 1053.5)),
     'goanna_fiend': (R, (62, 104, 441, 388)), 'platycrab': (R, (606, 92, 950, 350)), 'thorny_strider': (R, (60, 436, 420, 706)), 'frost_beast': (R, (615, 458, 935, 698))}
tiles = []
for k, (src, b) in C.items():
    im = src.crop(b); w, h = im.size; r = w / h
    assert abs(r - 4 / 3) < .03, (k, r)
    im = im.resize((480, 360), Image.LANCZOS); im.save(f'art/cards/{k}.webp', quality=88); tiles.append(im)
for j in ('brewmaster', 'guardian', 'ranger', 'tidemage'):
    im = Image.open(f'art/jobs/kip-job-{j}.webp').convert('RGB').crop((0, 62, 360, 512)).resize((480, 600), Image.LANCZOS)
    im.save(f'art/cards/kip_{j}.webp', quality=88); tiles.append(im.resize((288, 360)))
m = Image.new('RGB', (480 * 4, 360 * 3), 'white'); x = 0
for i, t in enumerate(tiles): m.paste(t, ((i % 4) * 480 + (96 if i >= 8 else 0), (i // 4) * 360))
m.resize((1440, 810)).save('/tmp/card-art-check.jpg', quality=84)
