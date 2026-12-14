#!/usr/bin/env python3
"""Kip 2's gem clothes made in Blender (Paul, 14 Dec 2026: Blender for gem items and outfit sets, code for the rest):
Candy Hoodie, Denim Jacket, Heart Shades. The other gem items reuse nodes of sets/island.glb (shirt, shorts, sneakers, straw hat).

  python3 tools/blender/kip_outfit_tex.py /tmp/kiptex
  /opt/bvenv/bin/python tools/blender/kip_gems.py /tmp/kiptex assets/characters/kip/sets/gems.glb

Same frames and units as kip_outfit.py (its helpers are reused):
  hoodie_top, jacket_top -> C.body     hoodie_sleeve, jacket_sleeve -> each arm group     face_hearts -> C.head
"""
import sys, os, math
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'kip_outfit.py')).read()
exec(src[:src.index('# ================= body_top')])  # helpers, materials, Kip 2's body numbers

M_PINK = mat('Pink', '#ef6aa8'); M_PINK2 = mat('PinkDark', '#c8508a'); M_CORD = mat('Cord', '#fff4f8')
M_DEN = mat('Denim', '#3f66a0'); M_DEN2 = mat('DenimDark', '#2a4676'); M_STITCH = mat('Stitch', '#e6b45a')
M_HEART = mat('Heart', '#e85a9a'); M_LENS = mat('Lens', '#7a2a52')

def patch(name, y0, y1, p0, p1, off, m, ny=6, nx=10, thick=.005, round_=0.0):
    """A panel lying on Kip's torso between heights y0..y1 and headings p0..p1."""
    V = []; U = []; F = []
    for i in range(ny):
        t = i / (ny - 1); y = y0 + (y1 - y0) * t
        k = 1 - round_ * (1 - math.sin(t * PI)) if round_ else 1
        for j in range(nx):
            s = j / (nx - 1); ph = (p0 + p1) / 2 + (p1 - p0) * (s - .5) * k
            V.append(onsurf(y, ph, off, TORSO)); U.append((s * .2, t * .2))
    for i in range(ny - 1):
        for j in range(nx - 1):
            a = i * nx + j; F.append((a, a + 1, a + nx + 1, a + nx))
    return mesh(name, V, F, U, m, thick)

def long_sleeve(name, m, m2, button=None):
    sl = lathe('sl', chaikin([(.001, .034), (.034, .03), (.051, .012), (.052, -.03), (.05, -.075), (.047, -.1)]), m, seg=24, thick=.005, uvs=(.9, .3),
               rfun=lambda t, ph: 1 + .035 * (1 - t) * math.sin(ph * 5))
    cuff = lathe('cuff', chaikin([(.046, -.094), (.051, -.097), (.051, -.118), (.045, -.121)], 1), m2, seg=24)
    bits = [sl, cuff]
    if button: bits.append(blob('cb', (0, -.108, .052), .008, (1, 1, .45), button, seg=10))
    return join(name, bits)

# ================= Candy Hoodie =================
hd = shell('hood_body', lin(.125, .464, 18), lambda t: .026 + .004 * (1 - t), TORSO, M_PINK, seg=72, thick=.006,
           wob=lambda t, ph: .01 * (1 - t) ** 2 * math.sin(ph * 6 + .4), lift=lambda t, ph: .07 * (1 - t) * max(0, -math.cos(ph)) ** 1.5)
rib = shell('rib', lin(.118, .15, 3), .034, TORSO, M_PINK2, seg=72, lift=lambda t, ph: .07 * max(0, -math.cos(ph)) ** 1.5)
pocket = patch('kpocket', .17, .262, -.62, .62, .037, M_PINK2, thick=.006, round_=.25)
hood = blob('hood', (0, .455, -.15), .1, (1.35, .62, .8), M_PINK, rot=(-.35, 0, 0), seg=20)
hoodrim = blob('hoodrim', (0, .47, -.105), .085, (1.3, .42, .5), M_PINK2, rot=(-.2, 0, 0), seg=18)
cords = []
for sd in (-1, 1):
    for k in range(4):
        y = .43 - k * .022; cords.append(blob('cord', onsurf(y, sd * .2, .036, TORSO), .0065, (1, 1.9, 1), M_CORD, seg=8))
    cords.append(blob('cordend', onsurf(.345, sd * .2, .038, TORSO), .011, (1, 1.5, 1), M_PINK2, seg=10))
join('hoodie_top', [hd, rib, pocket, hood, hoodrim] + cords)
long_sleeve('hoodie_sleeve', M_PINK, M_PINK2)

# ================= Denim Jacket (cropped, open over a white tee) =================
tee = shell('jtee', lin(.2, .455, 14), .007, [BODY, BELLY], M_WHITE, seg=56)
JG = lambda t: .26 + .34 * (1 - t) ** 1.5
jk = shell('jacket', lin(.2, .462, 16), lambda t: .024 + .004 * (1 - t), TORSO, M_DEN, seg=72, gap=JG, thick=.007, wob=lambda t, ph: .006 * (1 - t) ** 2 * math.sin(ph * 7))
jhem = shell('jhem', lin(.192, .222, 3), .033, TORSO, M_DEN2, seg=72, gap=lambda t: JG(0))
bits = [tee, jk, jhem]
for sd in (-1, 1):  # collar lapels
    V = []; U = []; F = []; rows = lin(.385, .458, 6)
    for i, y in enumerate(rows):
        t = i / 5; g = JG((y - .2) / .262); w = .12 + .2 * t
        for j in range(5):
            V.append(onsurf(y, sd * (g + w * j / 4), .037 + .008 * (1 - j / 4), TORSO)); U.append((j / 4 * .2, t * .3))
    for i in range(5):
        for j in range(4):
            a = i * 5 + j; q = (a, a + 1, a + 6, a + 5); F.append(q if sd > 0 else q[::-1])
    bits.append(mesh('jlapel', V, F, U, M_DEN2, thick=.006))
    c = (.94 if sd > 0 else -.94)  # chest pockets with a flap and a brass button
    bits.append(patch('jpk', .3, .365, c - .2, c + .2, .034, M_DEN, ny=4, nx=6))
    bits.append(patch('jflap', .352, .378, c - .22, c + .22, .04, M_DEN2, ny=3, nx=6))
    bits.append(blob('jpb', onsurf(.357, c, .047, TORSO), .009, (1, 1, .45), M_STITCH, rot=(0, c, 0), seg=10))
    for y in (.24, .3, .36):  # buttons down each front edge
        ph = sd * (JG((y - .2) / .262) + .07); bits.append(blob('jb', onsurf(y, ph, .034, TORSO), .0085, (1, 1, .45), M_STITCH, rot=(0, ph, 0), seg=10))
    bits.append(patch('jseam', .225, .45, sd * 1.5 - .012, sd * 1.5 + .012, .033, M_STITCH, ny=8, nx=2, thick=.002))
join('jacket_top', bits)
long_sleeve('jacket_sleeve', M_DEN, M_DEN2, button=M_STITCH)

# ================= Heart Shades (head group; eyes at (+-.102, .205, .168)) =================
def heart(name, c, yaw, size, m, fwd=0.0, depth=.012, n=40):
    r = (math.cos(yaw), 0, -math.sin(yaw)); f = (math.sin(yaw), 0, math.cos(yaw))
    pts = []
    for k in range(n):
        t = 2 * PI * k / n; pts.append((16 * math.sin(t) ** 3 / 17 * size, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t) + 2.5) / 17 * size))
    V = []; F = []
    for w in (fwd + depth, fwd):
        V.append(tuple(c[i] + f[i] * w for i in range(3)))
        for (u, v) in pts: V.append((c[0] + r[0] * u + f[0] * w, c[1] + v, c[2] + r[2] * u + f[2] * w))
    N = n + 1
    for k in range(n):
        a = 1 + k; b = 1 + (k + 1) % n
        F.append((0, a, b)); F.append((N, N + b, N + a)); F.append((a, N + a, N + b, b))
    return mesh(name, V, F, [(0, 0)] * len(V), m, smooth=False)
hs = []
for sd in (-1, 1):
    yaw = .5 * sd; c = (.104 * sd, .204, .176)
    hs.append(heart('hf', c, yaw, .052, M_HEART)); hs.append(heart('hl', c, yaw, .037, M_LENS, fwd=.004, depth=.011))
    hs.append(box('temple', (.19 * sd, .214, .075), (.008, .012, .2), M_HEART, rot_y=-.16 * sd, bev=.002))
hs.append(box('bridge', (0, .214, .212), (.07, .012, .01), M_HEART, bev=.003))
join('face_hearts', hs)

for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_yup=True, export_image_format='AUTO')
print('wrote', OUT, os.path.getsize(OUT), 'bytes', {o.name: len(o.data.vertices) for o in bpy.data.objects})
