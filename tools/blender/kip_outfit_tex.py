#!/usr/bin/env python3
"""Textures for Kip's Blender-made sample outfit (Island set). Run with the system python (needs Pillow):
   python3 tools/blender/kip_outfit_tex.py <out_dir>
Writes hibiscus.png (tiling shirt print), tee.png (white tee with a palm print), straw.png (hat weave)."""
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter

out = sys.argv[1] if len(sys.argv) > 1 else '.'
random.seed(7)


def petal(d, cx, cy, ang, ln, wd, fill):
    pts = []
    for i in range(21):
        t = i / 20
        w = math.sin(t * math.pi) ** .75 * wd
        x, y = t * ln, w
        pts.append((x, y))
    for i in range(20, -1, -1):
        t = i / 20
        w = math.sin(t * math.pi) ** .75 * wd
        pts.append((t * ln, -w))
    ca, sa = math.cos(ang), math.sin(ang)
    d.polygon([(cx + x * ca - y * sa, cy + x * sa + y * ca) for x, y in pts], fill=fill)


def hibiscus():
    S = 1024
    im = Image.new('RGB', (S, S), '#2a66c8')
    d = ImageDraw.Draw(im)
    spots = [(170, 190, 112, .2), (650, 140, 96, 1.1), (420, 530, 118, 2.0), (870, 560, 100, .7), (150, 810, 102, 2.6), (660, 880, 108, 1.6)]
    # leaves first, in a lighter blue
    for (x, y, r, a) in spots:
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                for k in range(3):
                    petal(d, x + ox, y + oy, a + 1.0 + k * 2.1, r * 1.3, r * .2, '#1f4fa6')
    for (x, y, r, a) in spots:
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                cx, cy = x + ox, y + oy
                for p in range(5):
                    petal(d, cx, cy, a + p * 2 * math.pi / 5, r, r * .36, '#ffffff')
                for p in range(5):
                    petal(d, cx, cy, a + p * 2 * math.pi / 5, r * .45, r * .08, '#dfe9fb')
                d.ellipse([cx - r * .2, cy - r * .2, cx + r * .2, cy + r * .2], fill='#f6c93a')
    # small filler blossoms
    for i in range(0):
        x, y = random.randrange(S), random.randrange(S)
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                d.ellipse([x + ox - 9, y + oy - 9, x + ox + 9, y + oy + 9], fill='#bcd3f6')
    im.resize((512, 512), Image.LANCZOS).save(out + '/hibiscus.png')


def tee():
    W, H = 1024, 256
    im = Image.new('RGB', (W, H), '#f7f5ef')
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 150  # image y grows down; v = 1 - y/H, print sits on the chest
    d.ellipse([cx - 4, cy - 62, cx + 44, cy - 14], fill='#f6a23a')  # sun
    # trunk
    d.line([(cx - 10, cy + 40), (cx - 4, cy + 8), (cx + 6, cy - 22)], fill='#8a5a32', width=9)
    # fronds
    for a, ln in ((-2.7, 46), (-2.1, 50), (-1.4, 44), (-.7, 48), (-.15, 46), (3.5, 40)):
        petal(d, cx + 6, cy - 24, a, ln, 9, '#2f9a8a')
    d.arc([cx - 46, cy + 30, cx + 46, cy + 54], 180, 360, fill='#2f9a8a', width=5)
    im.save(out + '/tee.png')


def straw():
    S = 512
    im = Image.new('RGB', (S, S), '#d9ae62')
    d = ImageDraw.Draw(im)
    for y in range(0, S, 64):
        d.line([(0, y), (S, y)], fill='#b88a40', width=9)
        d.line([(0, y + 30), (S, y + 30)], fill='#ecc880', width=7)
        for x in range((y // 64 % 2) * 32, S, 64):
            d.line([(x, y + 6), (x + 30, y + 58)], fill='#c2954a', width=7)
    im.filter(ImageFilter.GaussianBlur(.6)).save(out + '/straw.png')


hibiscus(); tee(); straw()
print('textures ->', out)
