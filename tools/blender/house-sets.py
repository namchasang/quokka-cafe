# Gem house sets for Kip's home (Paul, 14 Dec 2026: 'ทำ shed แบบต่างๆ ขายเป็น gem มีทรงหลายๆ แบบ ทั้ง french riviera, english cottage,
# queenslanders house หรือ australian modern townhouse ลองใช้ engine กับ blender ช่วยกันออกแบบ แต่ละเซทขายรวมเฟอนิเจอเข้าชุด').
#   /opt/bvenv/bin/python tools/blender/house-sets.py   -> /home/claude/blender/split/<id>.glb (copy to lib/models/shop/)
# Blender: x right, y back, z up; the front (door side) faces -y, which is the game's +z.
# Houses are in game units: body 3.6 wide x 2.8 deep (the Quokka Shed / Kip's Home footprint), ground at z 0.
# Furniture is built at game size / 1.46 (the Deco Kit 'g_' pieces are scaled up by DSCALE 1.46 in the game).
# Colours come from the material NAME (PAL in part 188-garage); no textures.
import sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
from garage_lib import *
import bmesh

def poly(verts, faces, mat):
    me = bpy.data.meshes.new('p'); bm = bmesh.new()
    vs = [bm.verts.new(v) for v in verts]
    for f in faces: bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o)
    return finish(o, mat, smooth=False)

def box(sz, loc, mat, b=0.02, rot=(0, 0, 0)):
    return rbox(sz, loc, mat, b=b, rot=rot)

def hip(x0, x1, y0, y1, z0, z1, rx, mat):
    """hip roof: eave rectangle x0..x1, y0..y1 at z0; ridge from -rx..rx (x) at z1 (rx 0 = pyramid)"""
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (cx - rx, cy, z1), (cx + rx, cy, z1)]
    f = [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (0, 3, 2, 1)]
    if rx == 0: v = v[:5]; f = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 3, 2, 1)]
    return poly(v, f, mat)

def gable(x0, x1, y0, y1, z0, z1, mat, t=0.12):
    """gable roof along x: eaves at y0/y1 (z0), ridge at y centre (z1); a slab t thick"""
    cy = (y0 + y1) / 2
    v = [(x0, y0, z0), (x1, y0, z0), (x1, cy, z1), (x0, cy, z1), (x0, y1, z0), (x1, y1, z0),
         (x0, y0, z0 - t), (x1, y0, z0 - t), (x1, cy, z1 - t), (x0, cy, z1 - t), (x0, y1, z0 - t), (x1, y1, z0 - t)]
    f = [(0, 1, 2, 3), (3, 2, 5, 4), (6, 9, 8, 7), (9, 10, 11, 8), (0, 6, 7, 1), (4, 5, 11, 10), (0, 3, 9, 6), (3, 4, 10, 9), (1, 7, 8, 2), (2, 8, 11, 5)]
    return poly(v, f, mat)

def tri_wall(x, y0, y1, z0, z1, mat, t=0.06):
    cy = (y0 + y1) / 2
    v = [(x - t, y0, z0), (x - t, y1, z0), (x - t, cy, z1), (x + t, y0, z0), (x + t, y1, z0), (x + t, cy, z1)]
    return poly(v, [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], mat)

def bush(x, y, z, r, mat='Leaf', n=5, flower=None, seed=1):
    import random; R = random.Random(seed)
    for i in range(n):
        sphere(r * R.uniform(.6, 1), (x + R.uniform(-r, r), y + R.uniform(-r * .5, r * .5), z + R.uniform(0, r)), mat, seg=10)
    if flower:
        for i in range(n * 2):
            sphere(r * .18, (x + R.uniform(-r * 1.1, r * 1.1), y + R.uniform(-r * .8, -r * .2), z + R.uniform(-r * .2, r * 1.3)), flower, seg=8)

def window(x, y, z, w, h, frame='White', panes=(2, 2), side=False, sh=None):
    """a window on the front (y) wall, or on a side (x) wall when side"""
    if side:
        box((0.04, w, h), (x, y, z), 'Window', b=0.01); box((0.06, w + .1, .06), (x, y, z - h / 2 - .03), frame, b=0.01)
        for k in range(1, panes[0]): box((0.05, 0.025, h), (x, y - w / 2 + k * w / panes[0], z), frame, b=0)
        for k in range(1, panes[1]): box((0.05, w, 0.025), (x, y, z - h / 2 + k * h / panes[1]), frame, b=0)
        for s in (-1, 1): box((0.05, 0.04, h + .08), (x, y + s * (w / 2 + .02), z), frame, b=0)
        box((0.05, w + .08, .04), (x, y, z + h / 2 + .02), frame, b=0)
        return
    box((w, 0.04, h), (x, y, z), 'Window', b=0.01); box((w + .12, 0.1, .06), (x, y - .03, z - h / 2 - .03), frame, b=0.01)
    for k in range(1, panes[0]): box((0.025, 0.05, h), (x - w / 2 + k * w / panes[0], y - .01, z), frame, b=0)
    for k in range(1, panes[1]): box((w, 0.05, 0.025), (x, y - .01, z - h / 2 + k * h / panes[1]), frame, b=0)
    for s in (-1, 1): box((0.04, 0.05, h + .08), (x + s * (w / 2 + .02), y - .01, z), frame, b=0)
    box((w + .08, 0.05, .04), (x, y - .01, z + h / 2 + .02), frame, b=0)
    if sh:
        for s in (-1, 1):
            box((w * .52, 0.05, h + .06), (x + s * (w * .78), y - .02, z), sh, b=0.01)
            for k in range(5): box((w * .46, 0.06, 0.018), (x + s * (w * .78), y - .03, z - h / 2 + .1 + k * (h - .2) / 4), sh + 'Dark', b=0)

# ============================ HOUSES (game units) ============================
W, D = 3.6, 2.8; X0, X1, Y0, Y1 = -1.8, 1.8, -1.4, 1.4

# ---------- French Riviera villa: cream stucco, terracotta tiles, blue shutters, bougainvillea, an iron balcony ----------
CUR[0] = 'hs_riviera'
box((W + .14, D + .14, .18), (0, 0, .09), 'StoneGrey', b=.03)
box((W, D, 2.55), (0, 0, .18 + 1.275), 'Stucco', b=.04)
box((W + .08, D + .08, .1), (0, 0, 2.7), 'Cream', b=.03)                                 # cornice
hip(X0 - .3, X1 + .3, Y0 - .3, Y1 + .3, 2.75, 3.75, .7, 'Terracotta')
for i in range(15):                                                                      # barrel tile ribs down the front and back slopes
    x = X0 - .2 + i * (W + .4) / 14
    for sy in (-1, 1):
        tx = x * (1 if abs(x) < .7 else .99)
        tube((x, sy * (D / 2 + .32), 2.78), (max(-.7, min(.7, x * .55)), 0, 3.73), .035, 'TerracottaDark', verts=8)
box((1.5, .14, .1), (0, 0, 3.78), 'TerracottaDark', b=.04)                                # ridge
box((.45, .45, .9), (1.0, .5, 3.6), 'Stucco', b=.04); box((.55, .55, .08), (1.0, .5, 4.08), 'Terracotta', b=.02)   # chimney
# arched door with a stone surround
box((.84, .07, 1.55), (0, Y0 - .02, .18 + .78), 'ShutterBlue', b=.02)
o = cyl_y(.42, .07, (0, Y0 - .02, 1.73), 'ShutterBlue', b=.01); cut(o, lambda c: c.z < 1.73)
o = cyl_y(.52, .09, (0, Y0 - .03, 1.73), 'StoneGrey', b=.01); cut(o, lambda c: c.z < 1.73 or (c.x * c.x + (c.z - 1.73) ** 2) < .4 ** 2)
for s in (-1, 1): box((.1, .09, 1.55), (s * .47, Y0 - .03, .18 + .78), 'StoneGrey', b=.02)
sphere(.04, (.25, Y0 - .08, 1.0), 'Gold', seg=10)
box((1.1, .5, .08), (0, Y0 - .25, .04), 'Terracotta', b=.02)                              # door step
for x in (-1.12, 1.12): window(x, Y0 - .01, 1.45, .52, .85, frame='Cream', panes=(2, 3), sh='ShutterBlue')
for x in (X0 - .01, X1 + .01): window(x, -.1, 1.45, .62, .85, frame='Cream', panes=(2, 3), side=True)
# little iron balcony under the right window
box((.9, .3, .05), (1.12, Y0 - .16, .95), 'Iron', b=.01)
for k in range(9): box((.018, .018, .36), (.72 + k * .1, Y0 - .3, 1.15), 'Iron', b=0)
tube((.68, Y0 - .3, 1.33), (1.56, Y0 - .3, 1.33), .02, 'Iron', verts=8)
for k in range(4): torus(.04, .008, (.8 + k * .22, Y0 - .3, 1.2), 'Iron', rot=(math.pi / 2, 0, 0), seg=14, mseg=4)
# striped awning over the left window
for k in range(6):
    box((.13, .5, .03), (-1.42 + k * .12, Y0 - .3, 2.12), 'ShutterBlue' if k % 2 == 0 else 'White', b=0, rot=(-.45, 0, 0))
# bougainvillea up the left corner and over the door, lavender and a lemon pot out front
bush(X0 + .05, Y0 - .1, .3, .28, 'Leaf', n=6, flower='Bougain', seed=2); bush(X0 + .1, Y0 - .1, 1.2, .3, 'Leaf', n=6, flower='Bougain', seed=3)
bush(X0 + .4, Y0 - .1, 2.1, .32, 'Leaf', n=7, flower='Bougain', seed=4); bush(-.55, Y0 - .12, 2.25, .22, 'Leaf', n=5, flower='Bougain', seed=5)
for x in (-.75, .75):
    cone(.17, .2, .3, (x, Y0 - .38, .15), 'Pot');
    for k in range(9): cone(.02, .005, .3, (x - .12 + (k % 3) * .12, Y0 - .38 + (k // 3 - 1) * .06, .45), 'Lavender', verts=6)
box((.4, .6, .4), (1.95, Y0 + .6, .2), 'Terracotta', b=.05)

# ---------- English cottage: whitewashed stone, a thatched roof, roses round the door, a chimney ----------
CUR[0] = 'hs_cottage'
box((W + .12, D + .12, .45), (0, 0, .225), 'StoneGrey', b=.05)
box((W, D, 2.25), (0, 0, .45 + 1.125), 'Whitewash', b=.05)   # walls up to 2.7: the KIP'S HOME sign (y 2.38) sits under the eave
for x in (X0 - .01, X1 + .01): tri_wall(x, Y0, Y1, 2.69, 3.95, 'Whitewash')
gable(X0 - .35, X1 + .35, Y0 - .45, Y1 + .45, 2.62, 4.2, 'Thatch', t=.32)
tube((X0 - .35, Y0 - .45, 2.5), (X1 + .35, Y0 - .45, 2.5), .14, 'ThatchDark', verts=12)    # rolled eave fringe
tube((X0 - .35, Y1 + .45, 2.5), (X1 + .35, Y1 + .45, 2.5), .14, 'ThatchDark', verts=12)
tube((X0 - .3, 0, 4.22), (X1 + .3, 0, 4.22), .13, 'ThatchDark', verts=12)                   # ridge roll
for k in range(7):                                                                         # liggers (pegged stripes) along the ridge
    x = X0 + .1 + k * (W - .2) / 6
    for sy in (-1, 1): tube((x - .12, sy * .3, 3.96), (x + .12, sy * .3, 3.96), .02, 'WoodLight', verts=6)
box((.5, .5, 2.4), (1.25, .35, 3.9), 'StoneGrey', b=.04);
for k in range(2): cone(.08, .07, .22, (1.15 + k * .2, .35, 5.2), 'Pot')
# door with a little gabled hood, small-pane windows with flower boxes
box((.8, .07, 1.5), (0, Y0 - .02, .45 + .75), 'DoorGreen', b=.02)
for k in range(3): box((.7, .08, .02), (0, Y0 - .03, .6 + k * .45), 'DoorGreenDark', b=0)
sphere(.04, (.27, Y0 - .08, 1.15), 'Gold', seg=10)
gable(-.62, .62, Y0 - .55, Y0 + .02, 2.0, 2.3, 'WoodDark', t=.06)
for s in (-1, 1): tube((s * .55, Y0 - .5, 2.0), (s * .45, Y0 - .02, 1.65), .03, 'WoodDark', verts=8)
for x in (-1.15, 1.15):
    window(x, Y0 - .01, 1.45, .62, .62, frame='White', panes=(3, 3))
    box((.72, .2, .16), (x, Y0 - .12, 1.04), 'WoodDark', b=.02)
    for k in range(7): sphere(.05, (x - .3 + k * .1, Y0 - .14, 1.16), ('Rose', 'PetalWhite', 'PetalYellow')[k % 3], seg=8)
for x in (X0 - .01, X1 + .01): window(x, -.2, 1.45, .6, .6, frame='White', panes=(3, 3), side=True)
bush(-.62, Y0 - .1, .5, .22, 'Leaf', n=5, flower='Rose', seed=11); bush(-.62, Y0 - .08, 1.3, .22, 'Leaf', n=5, flower='Rose', seed=12)
bush(.62, Y0 - .1, .5, .22, 'Leaf', n=5, flower='Rose', seed=13); bush(.62, Y0 - .08, 1.35, .22, 'Leaf', n=5, flower='Rose', seed=14)
bush(-.2, Y0 - .1, 2.05, .2, 'Leaf', n=5, flower='Rose', seed=15)
bush(-1.6, Y0 - .4, .1, .3, 'Leaf', n=6, flower='Lavender', seed=16); bush(1.6, Y0 - .4, .1, .3, 'Leaf', n=6, flower='PetalPink', seed=17)
for k in range(5): box((.36, .28, .04), (0, Y0 - .45 - k * .42, .02), 'StoneGrey', b=.02, rot=(0, 0, .2 * (k % 2) - .1))   # stepping stones

# ---------- Queenslander: weatherboards up on stumps, a wraparound verandah with lattice and fretwork, a red iron roof ----------
CUR[0] = 'hs_queenslander'
FL = .65
for x in (-1.9, -.65, .65, 1.9):
    for y in (-1.85, -.4, 1.0, 1.45): box((.1, .1, FL), (x, y, FL / 2), 'Stump', b=.02)
box((4.0, 3.5, .1), (0, -.25, FL), 'Wood', b=.02)                                            # floor + verandah
for (a, b2, ln) in (((-2.0, -2.0), (2.0, -2.0), 'f'), ((-2.0, -2.0), (-2.0, 1.4), 's'), ((2.0, -2.0), (2.0, 1.4), 's')):
    pass
for k in range(20):                                                                           # lattice skirt (diagonal slats) along the front
    x = -2.0 + k * .2
    box((.02, .02, .8), (x + .1, -1.99, FL / 2), 'White', b=0, rot=(0, .75, 0)); box((.02, .02, .8), (x + .1, -1.99, FL / 2), 'White', b=0, rot=(0, -.75, 0))
box((W - .4, D - .4, 2.0), (0, 0, FL + 1.0), 'Weatherboard', b=.03)
for k in range(10):
    z = FL + .12 + k * .2
    box((W - .38, .02, .03), (0, -1.21, z), 'WeatherboardShade', b=0)
    for sx in (-1, 1): box((.02, D - .38, .03), (sx * 1.61, 0, z), 'WeatherboardShade', b=0)
posts = [(-1.98, -1.98), (-.7, -1.98), (.7, -1.98), (1.98, -1.98), (-1.98, -.3), (1.98, -.3), (-1.98, 1.3), (1.98, 1.3)]
for (x, y) in posts:
    box((.09, .09, 1.95), (x, y, FL + .975), 'White', b=.02)
    for sx in (-1, 1):
        if abs(x) < 1.9 or y == -1.98:
            pass
# fretwork brackets under the verandah beam and a top beam all round
for (a, b2) in (((-2.0, -2.0), (2.0, -2.0)), ((-2.0, -2.0), (-2.0, 1.4)), ((2.0, -2.0), (2.0, 1.4))):
    tube((a[0], a[1], FL + 1.92), (b2[0], b2[1], FL + 1.92), .05, 'White', verts=8)
    tube((a[0], a[1], FL + .82), (b2[0], b2[1], FL + .82), .035, 'White', verts=8)              # verandah rail
    n = int(math.hypot(b2[0] - a[0], b2[1] - a[1]) / .14)
    for k in range(n + 1):
        t = k / n; x = a[0] + (b2[0] - a[0]) * t; y = a[1] + (b2[1] - a[1]) * t
        if abs(x) < .45 and abs(y + 2.0) < .05: continue                                      # the step gap
        box((.025, .025, .74), (x, y, FL + .45), 'White', b=0)
for (x, y) in posts[:4]:
    for s in (-1, 1):
        if (x == -1.98 and s < 0) or (x == 1.98 and s > 0): continue
        o = torus(.22, .02, (x + s * .22, y, FL + 1.7), 'White', rot=(math.pi / 2, 0, 0), seg=20, mseg=4); cut(o, lambda c, s=s, x=x: c.z < FL + 1.7 or (c.x - x) * s < 0)
# red corrugated pyramid roof over the verandah, with a little gablet and finial
hip(-2.25, 2.25, -2.25, 1.65, FL + 1.98, FL + 3.25, .25, 'RoofRed')
for i in range(17):
    x = -2.15 + i * .27
    tube((x, -2.27, FL + 2.0), (x * .12, -.3, FL + 3.22), .018, 'RoofRedDark', verts=6)
cone(.05, .0, .35, (0, -.3, FL + 3.45), 'White', verts=8)
# door, windows with hoods, steps up the middle
box((.8, .07, 1.6), (0, -1.22, FL + .82), 'Teal', b=.02); sphere(.035, (.27, -1.28, FL + .8), 'Gold', seg=10)
window(0, -1.22, FL + 1.85, .5, .14, frame='White', panes=(3, 1))                              # fanlight
for x in (-1.0, 1.0):
    window(x, -1.22, FL + 1.05, .55, .85, frame='White', panes=(1, 2))
    for k in range(5): box((.13, .4, .02), (x - .26 + k * .13, -1.38, FL + 1.62), 'RoofRed' if k % 2 == 0 else 'White', b=0, rot=(-.5, 0, 0))
for k in range(4):
    box((.9, .32, .1), (0, -2.15 - k * .28, FL - .08 - k * FL / 4), 'Wood', b=.02)
for s in (-1, 1): tube((s * .45, -2.0, FL + .82), (s * .45, -3.1, .45), .03, 'White', verts=8)
bush(-2.2, -2.2, .1, .3, 'Leaf', n=6, flower='Bougain', seed=21); bush(2.2, -2.2, .1, .3, 'Leaf', n=6, flower='PetalYellow', seed=22)
cone(.15, .18, .3, (1.4, -1.75, FL + .2), 'Pot'); bush(1.4, -1.75, FL + .45, .2, 'Leaf', n=5, seed=23)

# ---------- Australian modern townhouse: white render below, timber cladding above, big glass, a flat roof ----------
CUR[0] = 'hs_townhouse'
box((W, D, 2.45), (0, 0, 1.225), 'Render', b=.03)
box((W + .2, D + .35, 2.0), (0, -.17, 3.45), 'Cladding', b=.03)
for k in range(19): box((.035, .02, 1.96), (-1.85 + k * .205, Y0 - .36, 3.45), 'CladdingDark', b=0)      # board joints
box((W + .5, D + .6, .14), (0, -.25, 4.5), 'Dark', b=.02)                                         # roof slab
box((W + .5, .1, .3), (0, Y0 - .55, 4.62), 'Dark', b=.01)
# ground floor: a wide glass front with black frames, a timber pivot door, a concrete step
box((1.9, .05, 1.9), (-.75, Y0 - .01, 1.15), 'Window', b=.01)
for k in range(4): box((.04, .07, 1.95), (-1.7 + k * .633, Y0 - .02, 1.15), 'Dark', b=0)
box((1.95, .07, .05), (-.75, Y0 - .02, 2.12), 'Dark', b=0); box((1.95, .07, .05), (-.75, Y0 - .02, .2), 'Dark', b=0)
box((.85, .07, 2.05), (1.05, Y0 - .02, 1.05), 'WoodLight', b=.02); box((.03, .08, .8), (1.38, Y0 - .06, 1.1), 'Dark', b=0)
box((1.4, .6, .12), (.75, Y0 - .3, .06), 'Concrete', b=.02)
box((.12, .06, .12), (1.6, Y0 - .05, 2.0), 'Dark', b=.01); sphere(.05, (1.6, Y0 - .09, 1.94), 'Light', seg=10)
# upper floor: a balcony with a glass balustrade and sliding doors
box((W, .9, .1), (0, Y0 - .75, 2.5), 'Concrete', b=.02)
box((W - .1, .03, .8), (0, Y0 - 1.18, 2.95), 'GlassBlue', b=0)
tube((-1.75, Y0 - 1.18, 3.36), (1.75, Y0 - 1.18, 3.36), .03, 'Dark', verts=8)
for x in (-1.75, 1.75): box((.05, .05, .85), (x, Y0 - 1.18, 2.95), 'Dark', b=0)
box((2.4, .05, 1.7), (-.4, Y0 - .37, 3.4), 'Window', b=.01)
for k in range(3): box((.05, .07, 1.75), (-1.6 + k * 1.2, Y0 - .38, 3.4), 'Dark', b=0)
for k in range(8): box((.05, .08, 1.7), (1.15 + k * .085, Y0 - .38, 3.4), 'WoodLight', b=0)       # timber battens
# planters with grasses and a little tree
for x in (-1.55, 1.95):
    box((.5 if x < 0 else .4, .5, .45), (x, Y0 - .45 if x < 0 else Y0 + .4, .225), 'Concrete', b=.03)
    for k in range(7): cone(.03, .0, .55, (x - .15 + (k % 3) * .15, (Y0 - .45 if x < 0 else Y0 + .4) - .1 + (k // 3) * .1, .65), 'Leaf', verts=5, rot=(.2 * (k % 2) - .1, .2 * (k % 3 - 1), 0))
for x in (X0 - .01,): window(x, 0, 1.3, 1.0, 1.0, frame='Dark', panes=(1, 1), side=True)

# ============================ FURNITURE (game size / 1.46) ============================
F = 1 / 1.46
def fb(sz, loc, mat, b=.02, rot=(0, 0, 0)): return rbox(tuple(s * F for s in sz), tuple(l * F for l in loc), mat, b=b * F, rot=rot)
def ft(p1, p2, r, mat, v=10): return tube(tuple(c * F for c in p1), tuple(c * F for c in p2), r * F, mat, verts=v)
def fs(r, loc, mat, scale=(1, 1, 1), seg=14): return sphere(r * F, tuple(l * F for l in loc), mat, scale=scale, seg=seg)
def fc(r1, r2, h, loc, mat, v=16, rot=(0, 0, 0)): return cone(r1 * F, r2 * F, h * F, tuple(l * F for l in loc), mat, verts=v, rot=rot)
def fcy(r, h, loc, mat, v=20):
    bpy.ops.mesh.primitive_cylinder_add(radius=r * F, depth=h * F, vertices=v, location=tuple(l * F for l in loc)); o = bpy.context.object; bevel(o, min(r, h) * .2 * F, 2); return finish(o, mat)
def ftor(R, r, loc, mat, rot=(0, 0, 0)): return torus(R * F, r * F, tuple(l * F for l in loc), mat, rot=rot, seg=24, mseg=6)

def bed(head, base, sheet, quilt, pill='Sheet', w=1.3, l=2.1):
    """game-size bed like the Timber Town bed: x width, y length, headboard at +y (the game's -z), mattress top ~.5"""
    fb((w, l, .22), (0, 0, .3), base); fb((w - .06, l - .1, .18), (0, -.02, .5), sheet, b=.06)
    fb((w - .02, l * .62, .08), (0, -l * .18, .6), quilt, b=.04)
    for s in (-1, 1): fb((w * .38, .32, .12), (s * w * .22, l / 2 - .3, .64), pill, b=.05)
    return head

# --- French Riviera ---
CUR[0] = 'rv_bed'                                                     # iron daybed with a blue-striped cover
bed(None, 'Iron', 'Sheet', 'ShutterBlue')
for k in range(5): fb((1.27, .06, .01), (0, -.85 + k * .32, .645), 'White', b=0)
for s in (-1, 1):
    ft((s * .66, 1.05, .1), (s * .66, 1.05, 1.15), .035, 'Iron'); ft((s * .66, -1.05, .1), (s * .66, -1.05, .75), .035, 'Iron')
    fs(.06, (s * .66, 1.05, 1.18), 'Gold'); fs(.05, (s * .66, -1.05, .78), 'Gold')
ft((-.66, 1.05, 1.0), (.66, 1.05, 1.0), .03, 'Iron'); ft((-.66, -1.05, .7), (.66, -1.05, .7), .03, 'Iron')
for k in range(4): ftor(.12, .02, (-.36 + k * .24, 1.05, .82), 'Iron', rot=(math.pi / 2, 0, 0))
CUR[0] = 'rv_bistro'                                                  # wrought-iron bistro set (a seat)
fcy(.36, .04, (0, 0, .74), 'Terracotta'); ft((0, 0, .1), (0, 0, .72), .04, 'Iron'); ftor(.2, .025, (0, 0, .05), 'Iron')
for k in range(9): fb((.1, .1, .012), (-.18 + (k % 3) * .18, -.18 + (k // 3) * .18, .765), ('ShutterBlue', 'White', 'Gold')[k % 3], b=0)
for s in (-1, 1):
    fcy(.2, .04, (s * .62, 0, .46), 'Iron')
    for a in range(4): ft((s * .62 + .14 * math.cos(a * 1.57 + .78), .14 * math.sin(a * 1.57 + .78), .44), (s * .62 + .17 * math.cos(a * 1.57 + .78), .17 * math.sin(a * 1.57 + .78), 0), .018, 'Iron', v=6)
    ftor(.18, .02, (s * .78, 0, .82), 'Iron', rot=(0, math.pi / 2, 0)); ft((s * .8, -.12, .46), (s * .8, -.12, .72), .015, 'Iron', v=6); ft((s * .8, .12, .46), (s * .8, .12, .72), .015, 'Iron', v=6)
    fb((.36, .36, .05), (s * .62, 0, .5), 'ShutterBlue', b=.02)
CUR[0] = 'rv_buffet'                                                  # painted Provence buffet with plates
fb((1.5, .5, .85), (0, 0, .45), 'Cream', b=.04); fb((1.6, .56, .06), (0, 0, .9), 'WoodLight', b=.02)
for x in (-.5, 0, .5): fb((.42, .03, .6), (x, -.26, .45), 'ShutterBlue', b=.02); fs(.03, (x + .15, -.29, .5), 'Gold')
for s in (-1, 1): fb((.07, .07, .08), (s * .68, -.2, .02), 'WoodLight', b=.01)
for k in range(3): fcy(.14, .02, (-.4 + k * .4, .1, 1.08), 'White'); fcy(.1, .022, (-.4 + k * .4, .1, 1.08), 'ShutterBlue')
for k in range(3): fb((.03, .2, .3), (-.4 + k * .4, .16, 1.08), 'White', b=.01)
fc(.08, .06, .22, (.62, 0, 1.04), 'Terracotta');
for k in range(6): fc(.015, .004, .25, (.6 + (k % 3) * .02, (k // 3) * .03, 1.25), 'Lavender', v=5)
CUR[0] = 'rv_lemon'                                                   # lemon tree in a terracotta pot
fc(.3, .36, .5, (0, 0, .25), 'Terracotta'); ftor(.36, .04, (0, 0, .5), 'TerracottaDark'); fcy(.32, .04, (0, 0, .47), 'Soil')
ft((0, 0, .5), (0, 0, 1.3), .05, 'Trunk')
import random; RR = random.Random(31)
for k in range(9): fs(.26, (RR.uniform(-.25, .25), RR.uniform(-.25, .25), 1.45 + RR.uniform(-.15, .2)), 'Leaf', seg=10)
for k in range(9): fs(.06, (RR.uniform(-.38, .38), RR.uniform(-.45, -.1), 1.35 + RR.uniform(-.2, .3)), 'Gold', scale=(1, 1, 1.25), seg=8)
CUR[0] = 'rv_lavender'                                                # lavender trough
fb((1.2, .38, .35), (0, 0, .18), 'StoneGrey', b=.05); fb((1.12, .3, .04), (0, 0, .34), 'Soil', b=0)
for k in range(30):
    x = -.5 + (k % 10) * .11; y = -.1 + (k // 10) * .1
    ft((x, y, .34), (x + RR.uniform(-.04, .04), y, .72), .008, 'Stem', v=4); fc(.025, .008, .14, (x, y, .76), 'Lavender', v=5)

# --- English cottage ---
CUR[0] = 'ec_bed'                                                     # brass bed with a patchwork quilt
bed(None, 'WoodDark', 'Sheet', 'Quilt')
for k in range(12): fb((.2, .2, .012), (-.5 + (k % 6) * .2, -.6 + (k // 6) * .25, .645), ('Rose', 'Cream', 'Sage', 'PetalYellow')[k % 4], b=0)
for s in (-1, 1):
    ft((s * .66, 1.05, .1), (s * .66, 1.05, 1.25), .035, 'Gold'); ft((s * .66, -1.05, .1), (s * .66, -1.05, .85), .035, 'Gold')
    fs(.07, (s * .66, 1.05, 1.3), 'Gold'); fs(.06, (s * .66, -1.05, .9), 'Gold')
for z in (1.15, .75): ft((-.66, 1.05, z), (.66, 1.05, z), .025, 'Gold')
for k in range(7): ft((-.45 + k * .15, 1.05, .75), (-.45 + k * .15, 1.05, 1.15), .015, 'Gold', v=6)
ft((-.66, -1.05, .8), (.66, -1.05, .8), .025, 'Gold')
CUR[0] = 'ec_armchair'                                                # floral wingback (a seat)
fb((.85, .8, .4), (0, 0, .3), 'Rose', b=.08); fb((.72, .62, .12), (0, -.05, .55), 'Cream', b=.05)
fb((.85, .18, .95), (0, .33, .85), 'Rose', b=.08)
for s in (-1, 1): fb((.14, .7, .35), (s * .4, 0, .65), 'Rose', b=.07); fb((.16, .2, .45), (s * .38, .25, 1.05), 'Rose', b=.08)
for k in range(14): fs(.035, (RR.uniform(-.35, .35), .23, RR.uniform(.5, 1.2)), ('PetalWhite', 'Sage')[k % 2], scale=(1, .4, 1), seg=8)
for s in (-1, 1):
    for t in (-1, 1): fc(.035, .025, .12, (s * .32, t * .3, .06), 'WoodDark', v=8)
CUR[0] = 'ec_range'                                                   # cottage range cooker (cooks like the kitchen range)
fb((1.2, .7, .85), (0, 0, .45), 'Green', b=.06); fb((1.25, .74, .05), (0, 0, .9), 'Chrome', b=.02)
for x in (-.3, .3): fcy(.2, .05, (x, .05, .95), 'Chrome'); fcy(.17, .02, (x, .05, .98), 'Dark')
for x in (-.3, .3):
    fb((.42, .03, .3), (x, -.36, .62), 'GreenDark', b=.03); ft((x - .14, -.42, .8), (x + .14, -.42, .8), .015, 'Chrome', v=6)
    fb((.42, .03, .25), (x, -.36, .22), 'GreenDark', b=.03)
ft((-.55, -.42, .88), (.55, -.42, .88), .02, 'Chrome', v=8)
fcy(.12, .2, (-.3, .05, 1.08), 'Red'); ft((-.3, .05, 1.2), (-.3, .05, 1.27), .02, 'Dark', v=6)
fb((.12, .1, .9), (.4, .3, 1.35), 'StoneGrey', b=.02)
CUR[0] = 'ec_dresser'                                                 # Welsh dresser with blue plates
fb((1.4, .5, .8), (0, 0, .4), 'WoodDark', b=.04); fb((1.5, .56, .05), (0, 0, .82), 'Wood', b=.02)
fb((1.4, .22, 1.0), (0, .14, 1.35), 'WoodDark', b=.03); fb((1.5, .3, .06), (0, .12, 1.88), 'Wood', b=.02)
for z in (1.12, 1.48): fb((1.34, .2, .03), (0, .06, z), 'Wood', b=0)
for z in (1.27, 1.63):
    for k in range(4): fcy(.11, .02, (-.48 + k * .32, .06, z), 'White'); fcy(.07, .022, (-.48 + k * .32, .05, z), 'ShutterBlue')
for k in range(4): fb((.15, .2, .3), (-.48 + k * .32, .06, z), 'White', b=.01) if False else None
for x in (-.35, .35): fb((.6, .03, .55), (x, -.26, .4), 'Wood', b=.02); fs(.03, (x + .2, -.29, .45), 'Gold')

# --- Queenslander ---
CUR[0] = 'ql_bed'                                                     # timber four-poster with a mosquito net
bed(None, 'Wood', 'Sheet', 'Sage')
for s in (-1, 1):
    for t in (-1, 1): ft((s * .66, t * 1.05, .1), (s * .66, t * 1.05, 2.0), .04, 'Wood')
for (a, b2) in (((-.66, -1.05), (.66, -1.05)), ((-.66, 1.05), (.66, 1.05)), ((-.66, -1.05), (-.66, 1.05)), ((.66, -1.05), (.66, 1.05))):
    ft((a[0], a[1], 2.0), (b2[0], b2[1], 2.0), .03, 'Wood', v=8)
fc(.95, .2, .5, (0, 0, 2.15), 'Net', v=24)
for s in (-1, 1):
    for t in (-1, 1): fc(.16, .04, 1.4, (s * .6, t * .98, 1.3), 'Net', v=10)
fb((1.3, .08, .6), (0, 1.05, .9), 'Wood', b=.03)
CUR[0] = 'ql_lounge'                                                  # cane lounge (a seat)
fb((1.6, .75, .32), (0, 0, .3), 'Wicker', b=.08); fb((1.5, .62, .12), (0, -.04, .5), 'Sage', b=.05)
fb((1.6, .16, .55), (0, .32, .65), 'Wicker', b=.07)
for s in (-1, 1): fb((.15, .72, .35), (s * .78, 0, .55), 'Wicker', b=.06)
for x in (-.4, .4): fb((.5, .14, .36), (x, .22, .74), 'Cream', b=.06)
for k in range(8): ft((-.75 + k * .214, -.38, .14), (-.75 + k * .214, -.38, .45), .012, 'WickerDark', v=5)
for s in (-1, 1):
    for t in (-1, 1): fc(.035, .03, .14, (s * .7, t * .3, .07), 'WickerDark', v=8)
CUR[0] = 'ql_rocker'                                                  # cane rocking chair (a seat)
fb((.62, .6, .1), (0, 0, .5), 'Wicker', b=.04); fb((.62, .1, .75), (0, .3, .9), 'Wicker', b=.04, rot=(-.2, 0, 0))
for k in range(5): ft((-.24 + k * .12, .32, .55), (-.24 + k * .12, .4, 1.22), .012, 'WickerDark', v=5)
for s in (-1, 1):
    o = ftor(.6, .035, (s * .3, 0, .62), 'Wood', rot=(0, math.pi / 2, 0)); cut(o, lambda c: c.z > .2 * F)
    ft((s * .3, -.25, .12), (s * .3, -.25, .5), .025, 'Wood', v=8); ft((s * .3, .25, .12), (s * .3, .25, .5), .025, 'Wood', v=8)
    ft((s * .32, -.3, .75), (s * .32, .3, .75), .03, 'Wood', v=8); ft((s * .32, -.28, .5), (s * .32, -.28, .75), .02, 'Wood', v=6)
fb((.5, .5, .08), (0, -.02, .57), 'Cream', b=.03)
CUR[0] = 'ql_fan'                                                     # pedestal fan
fcy(.22, .04, (0, 0, .02), 'Dark'); ft((0, 0, .04), (0, 0, 1.2), .025, 'Chrome', v=8)
fs(.1, (0, .05, 1.25), 'Cream', scale=(1, 1.4, 1)); ftor(.32, .012, (0, -.12, 1.25), 'Chrome', rot=(math.pi / 2, 0, 0))
for k in range(3):
    a = k * 2.094; fb((.1, .02, .26), (math.sin(a) * .15, -.1, 1.25 + math.cos(a) * .15), 'Teal', b=.01, rot=(0, a, 0))
for k in range(6): ftor(.08 + k * .045, .006, (0, -.13, 1.25), 'Chrome', rot=(math.pi / 2, 0, 0))
CUR[0] = 'ql_icebox'                                                  # old timber ice chest (opens like the fridge)
fb((.8, .55, .95), (0, 0, .55), 'Wood', b=.04); fb((.86, .6, .05), (0, 0, 1.04), 'WoodDark', b=.02)
for z in (.35, .78): fb((.66, .03, .32), (0, -.28, z), 'WoodLight', b=.02); fb((.06, .05, .1), (.25, -.31, z), 'Chrome', b=.01)
for s in (-1, 1):
    for t in (-1, 1): fc(.04, .03, .1, (s * .34, t * .22, .05), 'WoodDark', v=8)

# --- Modern townhouse ---
CUR[0] = 'mt_bed'                                                     # low platform bed
bed(None, 'WoodLight', 'Sheet', 'Charcoal', pill='Cream')
fb((1.7, .1, .8), (0, 1.1, .55), 'Charcoal', b=.04)
for s in (-1, 1): fb((.4, .4, .38), (s * .95, .85, .19), 'WoodLight', b=.03); fcy(.06, .2, (s * .95, .85, .5), 'Cream')
fb((1.2, .5, .02), (0, -.6, .63), 'Cream', b=0)
CUR[0] = 'mt_sofa'                                                    # modular sofa (a seat)
fb((2.0, .9, .32), (0, 0, .2), 'Charcoal', b=.06)
for x in (-.65, 0, .65): fb((.62, .72, .15), (x, -.04, .43), 'Stone', b=.06); fb((.62, .2, .45), (x, .36, .6), 'Stone', b=.07)
for s in (-1, 1): fb((.16, .9, .42), (s * 1.02, 0, .4), 'Charcoal', b=.06)
for x in (-.6, .6): fb((.38, .12, .32), (x, .22, .72), 'Ochre', b=.05)
fb((2.4, 1.4, .02), (0, -.5, .01), 'Rug', b=0)
CUR[0] = 'mt_island'                                                  # kitchen island with two stools (makes coffee)
fb((1.6, .7, .9), (0, 0, .45), 'White', b=.03); fb((1.7, .8, .06), (0, 0, .93), 'Concrete', b=.02)
for k in range(3): fb((.48, .02, .8), (-.52 + k * .52, .36, .45), 'WoodLight', b=.01)
fcy(.09, .14, (-.5, 0, 1.03), 'Chrome'); fb((.22, .18, .3), (.5, .1, 1.11), 'Dark', b=.03); fcy(.04, .08, (.45, -.01, 1.0), 'Cup')
for x in (-.4, .4):
    fcy(.17, .05, (x, -.65, .68), 'Ochre'); ft((x, -.65, .1), (x, -.65, .66), .025, 'Dark', v=8); ftor(.14, .015, (x, -.65, .3), 'Dark')
CUR[0] = 'mt_lamp'                                                    # arc floor lamp
fcy(.18, .06, (0, 0, .03), 'Dark'); ctube([(0, 0, .06), (0, 0, 1.2), (.2 * 0, -.3, 1.75), (0, -.7, 1.8), (0, -.95, 1.6)], .02 * F, 'Chrome')
fc(.18, .06, .22, (0, -.95, 1.5), 'Charcoal', v=20); fs(.06, (0, -.95, 1.4), 'Light', seg=10)
CUR[0] = 'mt_plant'                                                   # fiddle-leaf fig in a white pot
fc(.24, .2, .5, (0, 0, .25), 'White'); fcy(.22, .03, (0, 0, .49), 'Soil')
ft((0, 0, .5), (.04, 0, 1.55), .035, 'Trunk')
for k in range(14):
    z = .8 + k * .06; a = k * 2.4
    fs(.14, (math.cos(a) * .2, math.sin(a) * .2, z + .1), 'Leaf', scale=(1, .35, 1.3), seg=10)

export('/home/claude/blender/housesets.glb', cap=2200)
