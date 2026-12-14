#!/usr/bin/env python3
"""Kip 2's whole wardrobe as Blender shapes (Paul, 14 Dec 2026: 'ทุกชิ้นที่อยู่ใน studio' made like the Island sample).
Shapes only: every piece uses neutral materials named by role (Main, Trim, Inner, Dark, Sole, Lace, Lens, Gold, Button, ...)
and the game paints them per item (colour or a pattern texture on Main; part 188-kipsets). One shape serves every colour.

  python3 tools/blender/kip_outfit_tex.py /tmp/kiptex
  /opt/bvenv/bin/python tools/blender/kip_wardrobe.py /tmp/kiptex assets/characters/kip/sets/wardrobe.glb

Node name = <slot/part>_<where>: *_top, *_bottom, body_* -> C.body; *_sleeve, arm_* -> arm group; foot_*, *_cuff -> foot group;
head_*, face_* -> C.head. Same frames and units as kip_outfit.py (its helpers and kip_gems.py's are reused).
"""
import sys, os, math
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'kip_gems.py')).read()
exec(src[src.index('import sys'):src.index('# ================= Candy Hoodie')].replace("'kip_outfit.py'", "'kip_outfit.py'"))
so = open(os.path.join(HERE, 'kip_outfit.py')).read()
exec(so[so.index('def shoe_ring'):so.index('G = -.034')])

MAIN = mat('Main', '#cfcfcf'); TRIM = mat('Trim', '#8a8a8a'); INNER = mat('Inner', '#f6f4ee'); DARK = mat('Dark', '#555555')
SOLE = mat('Sole', '#fbfaf6'); LACE = mat('Lace', '#f6f4ee'); LENS = mat('Lens', '#1e1e24'); GOLD = mat('Gold', '#e6bf4a'); BTN = mat('Button', '#f6f4ee')
POM = mat('Pom', '#f3ebdd'); STRAP = mat('Strap', '#6a3a22'); CUP = mat('Cup', '#fbf7ee'); CUPBAND = mat('CupBand', '#8fa98a'); ROLL = mat('Roll', '#4f7f8c')
back_lift = lambda k: (lambda t, ph: k * (1 - t) * max(0, -math.cos(ph)) ** 1.5)

def short_sleeve(name, m, m2):
    sl = lathe('sl', chaikin([(.001, .03), (.03, .028), (.046, .012), (.048, -.03), (.052, -.075), (.053, -.082)]), m, seg=24, thick=.005, uvs=(1, 1),
               rfun=lambda t, ph: 1 + .03 * (1 - t) * math.sin(ph * 5))
    cuff = lathe('cuff', chaikin([(.052, -.072), (.056, -.076), (.055, -.09), (.05, -.091)], 1), m2, seg=24)
    return join(name, [sl, cuff])

# ---------------- tops ----------------
tee = shell('tee', lin(.155, .458, 16), .014, TORSO, MAIN, seg=56, thick=.004, wob=lambda t, ph: .006 * (1 - t) ** 2 * math.sin(ph * 6), lift=back_lift(.06))
join('tee_top', [tee, shell('neck', lin(.448, .468, 3), .021, [BODY], TRIM, seg=48)])
short_sleeve('tee_sleeve', MAIN, TRIM)

tank = shell('tank', lin(.15, .428, 14), .013, TORSO, MAIN, seg=56, thick=.004, lift=back_lift(.06))
join('tank_top', [tank, shell('tband', lin(.416, .436, 3), .019, TORSO, TRIM, seg=48), shell('them', lin(.146, .166, 3), .019, TORSO, TRIM, seg=56, lift=lambda t, ph: .06 * max(0, -math.cos(ph)) ** 1.5)])

SG = lambda t: .30 + .42 * (1 - t) ** 1.6
bits = [shell('inner', lin(.2, .455, 14), .007, [BODY, BELLY], INNER, seg=48),
        shell('shirt', lin(.165, .462, 16), lambda t: .022 + .006 * (1 - t), TORSO, MAIN, seg=64, gap=SG, thick=.006,
              wob=lambda t, ph: .012 * (1 - t) ** 2 * math.sin(ph * 7 + .6), lift=back_lift(.075))]
for sd in (-1, 1):
    V = []; U = []; F = []; rows = lin(.37, .455, 6)
    for i, y in enumerate(rows):
        t = i / 5; g = SG((y - .165) / .297); w = .1 + .18 * t
        for j in range(5):
            V.append(onsurf(y, sd * (g + w * j / 4), .034 + .008 * (1 - j / 4), TORSO)); U.append((j / 4 * .2, t * .3))
    for i in range(5):
        for j in range(4):
            a = i * 5 + j; q = (a, a + 1, a + 6, a + 5); F.append(q if sd > 0 else q[::-1])
    bits.append(mesh('lapel', V, F, U, TRIM, thick=.005))
bits.append(patch('pocket', .305, .372, .47, .8, .031, TRIM, ny=4, nx=6))
for y in (.25, .32, .39):
    ph = -(SG((y - .165) / .297) + .06); bits.append(blob('btn', onsurf(y, ph, .03, TORSO), .009, (1, 1, .45), BTN, rot=(0, ph, 0), seg=10))
join('shirt_top', bits); short_sleeve('shirt_sleeve', MAIN, TRIM)

sw = shell('sw', lin(.12, .462, 18), lambda t: .03 + .004 * (1 - t), TORSO, MAIN, seg=64, thick=.008, wob=lambda t, ph: .008 * (1 - t) ** 2 * math.sin(ph * 5), lift=back_lift(.07))
join('sweater_top', [sw, shell('roll', lin(.45, .478, 4), lambda t: .036 + .012 * math.sin(t * PI), [BODY], TRIM, seg=48),
                     shell('rib', lin(.112, .146, 3), .04, TORSO, TRIM, seg=64, lift=lambda t, ph: .07 * max(0, -math.cos(ph)) ** 1.5)])
long_sleeve('sweater_sleeve', MAIN, TRIM)

# sets: puffer vest (quilted), hi-vis vest, barista apron + cup, backpack with bedroll
VG = lambda t: .1 + .05 * (1 - t)
pv = shell('puff', lin(.16, .46, 25), lambda t: .03 + .012 * abs(math.sin(t * PI * 4)), TORSO, MAIN, seg=64, gap=VG, thick=.008, lift=back_lift(.06))
vb = [pv, shell('pcollar', lin(.44, .475, 4), lambda t: .04 + .012 * math.sin(t * PI), [BODY], MAIN, seg=48, gap=lambda t: .16),
      shell('phem', lin(.152, .172, 3), .04, TORSO, TRIM, seg=64, gap=lambda t: VG(0), lift=lambda t, ph: .06 * max(0, -math.cos(ph)) ** 1.5)]
for y in (.22, .3, .38): vb.append(blob('snap', onsurf(y, VG((y - .16) / .3) + .05, .046, TORSO), .009, (1, 1, .45), GOLD, seg=10))
join('vest_top', vb)
HG = lambda t: .2 + .16 * (1 - t)
hv = [shell('hv', lin(.17, .458, 14), .022, TORSO, MAIN, seg=64, gap=HG, thick=.005, lift=back_lift(.06))]
for (y0, y1) in ((.225, .255), (.335, .365)): hv.append(shell('band', lin(y0, y1, 3), .03, TORSO, TRIM, seg=64, gap=lambda t: HG(.4)))
for sd in (-1, 1): hv.append(patch('vband', .26, .45, sd * .5 - .05, sd * .5 + .05, .03, TRIM, ny=6, nx=3))
join('hivis_top', hv)
ap = [patch('bib', .3, .44, -.42, .42, .02, MAIN, ny=6, nx=10, thick=.005), patch('skirt', .1, .305, -.95, .95, .024, MAIN, ny=8, nx=16, thick=.005),
      patch('appocket', .16, .24, -.3, .3, .032, TRIM, ny=4, nx=8, thick=.004), shell('tie', lin(.29, .31, 3), .026, TORSO, TRIM, seg=64)]
for sd in (-1, 1): ap.append(patch('strap', .43, .47, sd * .3 - .06, sd * .3 + .06, .022, TRIM, ny=3, nx=3))
ap.append(blob('bow', onsurf(.3, PI, .04, TORSO), .03, (1.6, .7, .5), TRIM, seg=12))
join('body_apron', ap)
cup = [lathe('cup', chaikin([(.001, -.042), (.033, -.042), (.042, .042), (.001, .042)], 1), CUP, seg=20), lathe('cband', [(.0375, -.02), (.0415, .02)], CUPBAND, seg=20),
       lathe('lid', chaikin([(.046, .04), (.046, .054), (.03, .06), (.001, .06)], 1), CUP, seg=20)]
o = join('arm_cup', cup); o.data.transform(Matrix.Translation(Vector(B((0, -.17, .035)))) @ Matrix.Rotation(1.1, 4, 'X'))
pk = [box('pack', (0, .33, -.235), (.2, .2, .1), MAIN, bev=.02), box('ppocket', (0, .29, -.29), (.13, .09, .03), TRIM, bev=.01), box('flap', (0, .415, -.24), (.2, .05, .11), TRIM, bev=.015)]
rl = lathe('roll', chaikin([(.001, -.12), (.046, -.12), (.046, .12), (.001, .12)], 1), ROLL, seg=16); rl.data.transform(Matrix.Translation(Vector(B((0, .475, -.235)))) @ Matrix.Rotation(PI / 2, 4, 'Y')); pk.append(rl)
for sd in (-1, 1):
    pk.append(patch('pstrap', .2, .45, sd * .62 - .04, sd * .62 + .04, .05, DARK, ny=8, nx=3))
    pk.append(box('rstrap', (sd * .07, .475, -.235), (.02, .1, .1), DARK, bev=.004))
join('body_pack', pk)

# ---------------- bottoms ----------------
bb = [shell('board', lin(.062, .238, 12), .014, TORSO, MAIN, seg=64, wob=lambda t, ph: .005 * (1 - t) * math.sin(ph * 9)), shell('bwaist', lin(.216, .244, 3), .021, TORSO, TRIM, seg=64)]
for sd in (-1, 1):
    bb.append(patch('bstripe', .068, .214, sd * 1.5 - .09, sd * 1.5 + .09, .019, TRIM, ny=6, nx=4)); bb.append(blob('cordend', onsurf(.19, sd * .09, .03, TORSO), .009, (1, 1.8, 1), INNER, seg=8))
join('board_bottom', bb)
def pants(name, cargo):
    b = [shell('pants', lin(.04, .245, 14), .014, TORSO, MAIN, seg=64, wob=lambda t, ph: .004 * (1 - t) * math.sin(ph * 9)), shell('pbelt', lin(.214, .243, 3), .021, TORSO, DARK, seg=64)]
    b.append(blob('pbtn', onsurf(.228, 0, .03, TORSO), .011, (1, 1, .45), GOLD, seg=10)); b.append(patch('fly', .14, .212, -.015, .015, .018, DARK, ny=4, nx=2, thick=.002))
    for sd in (-1, 1):
        b.append(patch('seam', .05, .21, sd * 1.52 - .012, sd * 1.52 + .012, .019, DARK, ny=8, nx=2, thick=.002))
        b.append(patch('hip', .165, .205, sd * .62, sd * 1.0, .019, DARK, ny=3, nx=5, thick=.002))
        if cargo:
            b.append(patch('cpk', .085, .165, sd * 1.3 - .2, sd * 1.3 + .2, .03, MAIN, ny=4, nx=6, thick=.008)); b.append(patch('cflap', .15, .178, sd * 1.3 - .22, sd * 1.3 + .22, .042, DARK, ny=3, nx=6))
    join(name, b)
pants('pants_bottom', False); pants('cargo_bottom', True)
cu = [lathe('leg', chaikin([(.06, -.012), (.064, .0), (.062, .04), (.056, .062)], 1), MAIN, seg=24, zs=1.2, off=(0, 0, -.055)), lathe('lhem', [(.063, -.014), (.067, -.008), (.066, .004)], DARK, seg=24, zs=1.2, off=(0, 0, -.055))]
join('pants_cuff', cu)

# ---------------- shoes (foot group; ground at y -.034) ----------------
G = -.034; zb, zf, hw = -.158, .162, .068
bt = [loft('bsole', [shoe_ring(G, zb, zf, hw * 1.02), shoe_ring(G + .012, zb - .004, zf + .004, hw * 1.08), shoe_ring(G + .024, zb - .004, zf + .004, hw * 1.08), shoe_ring(G + .027, zb, zf, hw * 1.02)], SOLE),
      loft('bupper', [shoe_ring(G + .025, zb + .004, zf - .006, hw), shoe_ring(G + .046, zb + .004, zf - .012, hw * .98), shoe_ring(G + .064, zb + .008, zf - .04, hw * .92),
                      shoe_ring(G + .082, zb + .012, .05, hw * .86), shoe_ring(G + .1, zb + .016, .0, hw * .8), shoe_ring(G + .112, zb + .02, -.02, hw * .78)], MAIN, cap_top=False),
      loft('collar', [shoe_ring(G + .104, zb + .012, -.014, hw * .84), shoe_ring(G + .118, zb + .012, -.014, hw * .86), shoe_ring(G + .122, zb + .018, -.02, hw * .8)], TRIM, cap_top=False, cap_bot=False),
      blob('btoe', (0, G + .036, zf - .04), .05, (1.15, .6, .95), TRIM, seg=18)]
for k, z in enumerate((.03, .058, .086)): bt.append(box('blace', (0, G + .076 - k * .009, z), (.08 - k * .006, .008, .011), LACE, bev=.003))
for sd in (-1, 1): bt.append(blob('eye', (sd * .04, G + .08, .035), .007, (1, 1, 1), GOLD, seg=8))
join('foot_boot', bt)
sd_ = [loft('ssole', [shoe_ring(G, zb, zf, hw * 1.04), shoe_ring(G + .014, zb, zf, hw * 1.06)], MAIN)]
for (z, r) in ((.06, .07), (-.02, .072)):
    st = lathe('sstrap', [(r, -.011), (r + .004, 0), (r, .011)], TRIM, seg=24, ph0=-PI / 2, ph1=PI / 2)
    st.data.transform(Matrix.Translation(Vector(B((0, G + .012, z)))) @ Matrix.Rotation(PI / 2, 4, 'X') @ Matrix.Diagonal((1, 1, .78, 1))); sd_.append(st)
join('foot_sandal', sd_)

# ---------------- hats (head group; head ellipsoid .215 x .185 x .2 at y .18; ears at x +-.165, y .3) ----------------
HEAD = [((0, .18, 0), (.215, .185, .2))]
def crown(name, y0, y1, off, m, n=10, seg=48, uv=(1, 1)):  # a cap of cloth over the top of the head from height y0 up
    ys = lin(y0, y1, n); o = shell(name, ys, off, HEAD, m, seg=seg, uv=uv, thick=0)
    return [o, blob(name + 'top', (0, y1 - .004, 0), 1, (ray(y1, 0, HEAD) + (off(1) if callable(off) else off) + .004,) * 1 + (.012, ray(y1, 0, HEAD) + (off(1) if callable(off) else off) + .004), m, seg=20)]
def tilt(o, a=-.14, b=0.0):
    o.data.transform(Matrix.Translation((0, 0, .18)) @ Matrix.Rotation(a, 4, 'X') @ Matrix.Rotation(b, 4, 'Y') @ Matrix.Translation((0, 0, -.18))); return o
TOP = .358
cap = crown('cap', .285, TOP, .012, MAIN)
peak = lathe('peak', [(.19, .0), (.3, -.02), (.305, -.012), (.19, .012)], TRIM, seg=20, ph0=-.75, ph1=.75, zs=1.05, off=(0, .29, 0))
tilt(join('head_cap', cap + [peak, blob('capbtn', (0, TOP + .012, 0), .018, (1, .6, 1), TRIM, seg=10), shell('capband', lin(.283, .298, 3), .016, HEAD, TRIM, seg=48)]), -.1)
bk = crown('bucket', .29, TOP, .012, MAIN)
bbrim = lathe('bbrim', chaikin([(.17, .305), (.215, .285), (.262, .25), (.268, .243)], 1), MAIN, seg=48, thick=.01, yfun=lambda t, ph: .006 * math.sin(ph * 3))
tilt(join('head_bucket', bk + [bbrim, shell('bband', lin(.296, .318, 3), .017, HEAD, TRIM, seg=48)]), -.12)
bn = crown('beanie', .27, TOP + .012, lambda t: .016 + .01 * math.sin(t * PI), MAIN)
tilt(join('head_beanie', bn + [shell('bfold', lin(.262, .302, 4), lambda t: .028 + .006 * math.sin(t * PI), HEAD, TRIM, seg=48), blob('pom', (0, TOP + .05, 0), .042, (1, 1, 1), POM, seg=14)]), -.1)
rb = lathe('rbrim', [(.001, .31)] + [(.3 * k / 8, .31 + .014 * (k / 8) ** 2) for k in range(1, 9)], MAIN, seg=56, thick=.012, yfun=lambda t, ph: .008 * t * t * math.sin(ph * 2))
rc = lathe('rcrown', chaikin([(.155, .31), (.158, .35), (.14, .42), (.1, .455), (.05, .44), (.001, .425)]), MAIN, seg=48, rfun=lambda t, ph: 1 - .1 * t * abs(math.sin(ph * 2)))
tilt(join('head_ranger', [rb, rc, lathe('rband', chaikin([(.157, .322), (.163, .326), (.162, .352), (.156, .356)], 1), TRIM, seg=48), blob('badge', (0, .34, .165), .016, (1, 1, .4), GOLD, seg=10)]), -.12)
hl = crown('helmet', .262, TOP + .02, lambda t: .022 + .012 * math.sin(t * PI * .8), MAIN)
hp = hl + [shell('hrim', lin(.256, .272, 3), .028, HEAD, TRIM, seg=48)]
for i in (-1, 0, 1): hp.append(blob('vent', (.07 * i, TOP + .03 - .016 * abs(i), 0), .1, (.2, .14, 1.3), TRIM, seg=12))
hp.append(lathe('visor', [(.2, .0), (.262, -.012), (.266, -.004), (.2, .01)], TRIM, seg=16, ph0=-.6, ph1=.6, off=(0, .272, 0)))
for sd in (-1, 1): hp.append(box('chin', (sd * .2, .17, .03), (.008, .19, .02), DARK, bev=.002))
tilt(join('head_helmet', hp), -.08)
bd = crown('bandana', .275, TOP, .01, MAIN)
bd.append(shell('bdfold', lin(.27, .295, 3), .016, HEAD, MAIN, seg=48)); bd.append(blob('knot', (0, .285, -.215), .026, (1.1, 1, 1), MAIN, seg=10))
for sd in (-1, 1): bd.append(blob('tail', (sd * .035, .245, -.235), .045, (.45, 1.1, .22), MAIN, rot=(.5, 0, sd * .45), seg=10))
tilt(join('head_bandana', bd), -.16)
hh = crown('hard', .27, TOP + .03, lambda t: .024 + .014 * math.sin(t * PI * .8), MAIN)
hh.append(lathe('hbrim', [(.19, 0), (.262, -.004), (.266, .006), (.19, .012)], MAIN, seg=48, zs=1.1, off=(0, .268, .012)))
hh.append(blob('ridge', (0, TOP + .046, -.01), .1, (.16, .1, 1.25), TRIM, seg=12))
tilt(join('head_hard', hh), -.08)

# ---------------- face, bag ----------------
def lens(name, c, yaw, w, h, m, fwd, depth, n=32, sq=3.2):
    r = (math.cos(yaw), 0, -math.sin(yaw)); f = (math.sin(yaw), 0, math.cos(yaw)); V = []; F = []
    for d in (fwd + depth, fwd):
        V.append(tuple(c[i] + f[i] * d for i in range(3)))
        for k in range(n):
            a = 2 * PI * k / n; cs, sn = math.cos(a), math.sin(a)
            u = w * abs(sn) ** (2 / sq) * (1 if sn >= 0 else -1); v = h * abs(cs) ** (2 / sq) * (1 if cs >= 0 else -1) * (1 if cs >= 0 else .9)
            V.append((c[0] + r[0] * u + f[0] * d, c[1] + v, c[2] + r[2] * u + f[2] * d))
    N = n + 1
    for k in range(n):
        a = 1 + k; b = 1 + (k + 1) % n; F.append((0, a, b)); F.append((N, N + b, N + a)); F.append((a, N + a, N + b, b))
    return mesh(name, V, F, [(0, 0)] * len(V), m, smooth=False)
sh = []
for sd in (-1, 1):
    c = (.104 * sd, .206, .176); sh.append(lens('frame', c, .5 * sd, .05, .038, MAIN, 0, .012)); sh.append(lens('glass', c, .5 * sd, .041, .03, LENS, .004, .011))
    sh.append(box('temple', (.19 * sd, .216, .075), (.008, .012, .2), MAIN, rot_y=-.16 * sd, bev=.002))
sh.append(box('bridge', (0, .218, .212), (.07, .012, .01), MAIN, bev=.003))
join('face_shades', sh)
sb = []  # satchel: a strap from Kip's left shoulder to his right hip, the bag on the hip
V = []; U = []; F = []; n = 40
for k in range(n + 1):
    a = 2 * PI * k / n; y = .315 + .13 * math.sin(a)  # high at Kip's left shoulder (ph +PI/2), low at the right hip
    for j, dy in enumerate((-.013, .013)):
        V.append(onsurf(y + dy, a, .034, TORSO)); U.append((k / n, j))
for k in range(n): a = k * 2; F.append((a, a + 2, a + 3, a + 1))
sb.append(mesh('strap', V, F, U, STRAP, thick=.006))
bc = onsurf(.2, -PI / 2 + .25, .06, TORSO)
sb += [box('bag', bc, (.095, .09, .05), MAIN, rot_y=-PI / 2 + .25, bev=.012), box('bflap', (bc[0], bc[1] + .022, bc[2]), (.1, .05, .056), TRIM, rot_y=-PI / 2 + .25, bev=.012),
       blob('bbuckle', onsurf(.19, -PI / 2 + .25, .09, TORSO), .011, (1, 1.2, .5), GOLD, rot=(0, -PI / 2 + .25, 0), seg=8)]
join('body_satchel', sb)

for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_yup=True, export_image_format='AUTO')
print('wrote', OUT, os.path.getsize(OUT), 'bytes', {o.name: len(o.data.vertices) for o in bpy.data.objects})
