# Kip's home styles, round 2 (Paul, 15 Dec 2026: 'ใช้ blender ออกแบบบ้านให้มีรายละเอียดสมจริง ตึกมีพื้นผิวตามวัสดุ เช่นเป็นผนังไม้ ผนังอิฐ
# ผนังปูนทาสี หลังคามีกระเบื้องลายสมจริงตามวัสดุ ประตู หน้าต่าง ... ให้แสงเงาที่กระทบดูไม่สว่างฟุ้งจนเกินไป').
#   /opt/bvenv/bin/python tools/blender/houses2.py   -> /home/claude/blender/split/hs_*.glb (copy to lib/models/shop/)
# The four houses only (the furniture stays in house-sets.py; run that first, this one overwrites its hs_*.glb).
# What is new: materials named Tx<Something> carry world-scale UVs (1 UV = 1 game unit, v up the wall / up the roof slope), and the
# game (part 188-garage, HTX) paints a tiling texture for each name (brick, stucco, weatherboards, barrel tiles, thatch, corrugated iron...).
# Every vertex also gets baked ambient occlusion in COLOR_0 (ray casts against the whole house + the ground), so eaves, reveals and
# corners are shaded without any light of their own. Blender: x right, y back, z up; the front faces -y (the game's +z).
import sys, os, math, random
sys.path.insert(0, os.path.dirname(__file__))
from garage_lib import *
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

_tube = tube
def tube(p1, p2, r, mat, verts=8, cap=False): return _tube(p1, p2, r, mat, verts=verts, cap=cap)

def sb(sz, loc, mat, rot=(0, 0, 0), b=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = sz
    bpy.ops.object.transform_apply(scale=True)
    if b: bevel(o, b, 2)
    return finish(o, mat, smooth=False)

def poly(verts, faces, mat):
    me = bpy.data.meshes.new('p'); bm = bmesh.new()
    vs = [bm.verts.new(v) for v in verts]
    for f in faces: bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o)
    return finish(o, mat, smooth=False)

def frust(a, za, b, zb, mat, t=.06):
    """a roof ring: eave rectangle a=(x0,x1,y0,y1) at za up to rectangle b at zb (b with zero size = a ridge/apex), t thick"""
    def ring(r, z): return [(r[0], r[2], z), (r[1], r[2], z), (r[1], r[3], z), (r[0], r[3], z)]
    v = ring(a, za) + ring(b, zb) + ring(a, za - t)
    f = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (8, 9, 1, 0), (9, 10, 2, 1), (10, 11, 3, 2), (11, 8, 0, 3), (11, 10, 9, 8)]
    return poly(v, f, mat)

def gable(x0, x1, y0, y1, z0, z1, mat, t=0.12):
    cy = (y0 + y1) / 2
    v = [(x0, y0, z0), (x1, y0, z0), (x1, cy, z1), (x0, cy, z1), (x0, y1, z0), (x1, y1, z0),
         (x0, y0, z0 - t), (x1, y0, z0 - t), (x1, cy, z1 - t), (x0, cy, z1 - t), (x0, y1, z0 - t), (x1, y1, z0 - t)]
    f = [(0, 1, 2, 3), (3, 2, 5, 4), (6, 9, 8, 7), (9, 10, 11, 8), (0, 6, 7, 1), (4, 5, 11, 10), (0, 3, 9, 6), (3, 4, 10, 9), (1, 7, 8, 2), (2, 8, 11, 5)]
    return poly(v, f, mat)

def tri_wall(x, y0, y1, z0, z1, mat, t=0.05):
    cy = (y0 + y1) / 2
    v = [(x - t, y0, z0), (x - t, y1, z0), (x - t, cy, z1), (x + t, y0, z0), (x + t, y1, z0), (x + t, cy, z1)]
    return poly(v, [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], mat)

def ico(r, loc, mat, sub=2):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=sub, location=loc); return finish(bpy.context.object, mat, smooth=sub > 1)

def bush(x, y, z, r, mat='Leaf', n=5, flower=None, seed=1):
    R = random.Random(seed)
    for i in range(n):
        ico(r * R.uniform(.6, 1), (x + R.uniform(-r, r), y + R.uniform(-r * .5, r * .5), z + R.uniform(0, r)), mat, 2)
    if flower:
        for i in range(n * 2):
            ico(r * .16, (x + R.uniform(-r * 1.1, r * 1.1), y + R.uniform(-r * .8, -r * .2), z + R.uniform(-r * .2, r * 1.3)), flower, 1)

class Face:
    """a wall face to hang things on: side 0 front (-y), 2 back (+y), 1 right (+x), -1 left (-x). Local: dx along the wall, dy<0 = out of it."""
    def __init__(s, x, y, side=0): s.x, s.y, s.side = x, y, side
    def pt(s, dx, dy, dz):
        if s.side == 0: return (s.x + dx, s.y + dy, dz)
        if s.side == 2: return (s.x - dx, s.y - dy, dz)
        return (s.x - s.side * dy, s.y + s.side * dx, dz)
    def box(s, sz, loc, mat, b=0):
        w, d, h = sz
        return sb((w, d, h) if s.side in (0, 2) else (d, w, h), s.pt(*loc), mat, b=b)

def window(F, dx, zc, w, h, frame='White', panes=(2, 2), glass='HGlass', sill='TxStone', lintel=None, sh=None, fw=.05):
    F.box((w, .03, h), (dx, -.006, zc), glass)
    for s in (-1, 1): F.box((fw, .07, h + fw * 2), (dx + s * (w / 2 + fw / 2), -.02, zc), frame)
    for s in (-1, 1): F.box((w, .07, fw), (dx, -.02, zc + s * (h / 2 + fw / 2)), frame)
    for k in range(1, panes[0]): F.box((.022, .05, h), (dx - w / 2 + k * w / panes[0], -.015, zc), frame)
    for k in range(1, panes[1]): F.box((w, .05, .022), (dx, -.015, zc - h / 2 + k * h / panes[1]), frame)
    if sill: F.box((w + fw * 2 + .12, .13, .05), (dx, -.05, zc - h / 2 - fw - .025), sill)
    if lintel: F.box((w + fw * 2 + .16, .05, .12), (dx, -.015, zc + h / 2 + fw + .06), lintel)
    if sh:
        for s in (-1, 1):
            F.box((w / 2 + .03, .035, h + fw * 2), (dx + s * (w / 2 + fw + w / 4 + .03), -.03, zc), sh)
            for q in (-1, 1): F.box((.03, .045, h + fw * 2), (dx + s * (w / 2 + fw + w / 4 + .03) + q * (w / 4), -.035, zc), sh)

def door(F, dx, z0, w, h, mat, frame='White', panels=(2, 3), knob='Gold', step='TxStone', fw=.06):
    F.box((w, .05, h), (dx, -.01, z0 + h / 2), mat)
    for s in (-1, 1): F.box((fw, .09, h + fw), (dx + s * (w / 2 + fw / 2), -.03, z0 + (h + fw) / 2), frame)
    F.box((w + fw * 2, .09, fw), (dx, -.03, z0 + h + fw / 2), frame)
    if panels:
        pw = (w - .1) / panels[0]; ph = (h - .14) / panels[1]
        for i in range(panels[0]):
            for j in range(panels[1]):
                F.box((pw - .07, .02, ph - .07), (dx - w / 2 + .05 + pw * (i + .5), -.04, z0 + .07 + ph * (j + .5)), mat, b=.008)
    if knob: sphere(.035, F.pt(dx + w / 2 - .1, -.08, z0 + h * .47), knob, seg=10)
    if step: F.box((w + .5, .34, .1), (dx, -.19, z0 - .05), step)

def quoins(x0, x1, y0, y1, z0, z1, mat='TxStone', hh=.27):
    n = int((z1 - z0) / hh)
    for sx, cx in ((-1, x0), (1, x1)):
        for sy, cy in ((-1, y0), (1, y1)):
            for k in range(n):
                a, b = (.38, .22) if k % 2 == 0 else (.22, .38)
                sb((a, b, hh - .03), (cx - sx * (a / 2 - .025), cy - sy * (b / 2 - .025), z0 + hh * (k + .5)), mat)

W, D = 3.6, 2.8; X0, X1, Y0, Y1 = -1.8, 1.8, -1.4, 1.4
FR, BK, RT, LF = Face(0, Y0, 0), Face(0, Y1, 2), Face(X1, 0, 1), Face(X0, 0, -1)

# =================== French Riviera villa: painted stucco, stone quoins, barrel-tile hip roof, louvred shutters ===================
CUR[0] = 'hs_riviera'
sb((W + .12, D + .12, .3), (0, 0, .15), 'TxStone')
sb((W, D, 2.5), (0, 0, 1.55), 'TxStucco')
quoins(X0, X1, Y0, Y1, .3, 2.75)
sb((W + .14, D + .14, .09), (0, 0, 2.8), 'Cream'); sb((W + .26, D + .26, .07), (0, 0, 2.88), 'Terracotta')      # cornice + tile course
EA = (X0 - .4, X1 + .4, Y0 - .4, Y1 + .4)
frust(EA, 2.93, (-.75, .75, 0, 0), 4.0, 'TxBarrel', t=.07)
tube((-.78, 0, 4.02), (.78, 0, 4.02), .07, 'Terracotta', verts=10)                                               # ridge and hip caps
for sx in (-1, 1):
    for sy in (-1, 1): tube((sx * .75, 0, 4.0), (sx * (X1 + .4), sy * (Y1 + .4), 2.95), .06, 'Terracotta', verts=8)
for k in range(23):                                                                                               # round tile ends along the eaves
    x = EA[0] + .1 + k * (EA[1] - EA[0] - .2) / 22
    for sy in (-1, 1): tube((x, sy * (Y1 + .41), 2.9), (x, sy * (Y1 + .3), 2.93), .05, 'Terracotta', verts=8, cap=False)
for k in range(18):
    y = EA[2] + .1 + k * (EA[3] - EA[2] - .2) / 17
    for sx in (-1, 1): tube((sx * (X1 + .41), y, 2.9), (sx * (X1 + .3), y, 2.93), .05, 'Terracotta', verts=8, cap=False)
sb((.46, .46, 1.0), (1.05, .5, 3.75), 'TxStucco'); sb((.58, .58, .06), (1.05, .5, 4.26), 'Cream'); gable(.74, 1.36, .2, .8, 4.36, 4.52, 'TxBarrel', t=.05)
for s in (-1, 1): sb((.06, .06, .12), (1.05 + s * .2, .5, 4.3), 'TxStucco')
# arched plank door in a stone surround, two steps
z0 = .3
FR.box((.86, .05, 1.5), (0, -.01, z0 + .75), 'TxDoorBlue')
o = cyl_y(.43, .05, (0, Y0 - .01, z0 + 1.5), 'TxDoorBlue', b=0); cut(o, lambda c: c.z < z0 + 1.5 - .001)
o = cyl_y(.56, .1, (0, Y0 - .03, z0 + 1.5), 'TxStone', b=0); cut(o, lambda c: c.z < z0 + 1.5 - .001 or (c.x * c.x + (c.z - z0 - 1.5) ** 2) < .43 ** 2 - .001)
for s in (-1, 1): FR.box((.13, .1, 1.5), (s * .495, -.03, z0 + .75), 'TxStone')
FR.box((.16, .12, .2), (0, -.04, z0 + 2.04), 'TxStone')                                                            # keystone
for k in range(3): FR.box((.03, .06, 1.45), (-.215 + k * .215, -.025, z0 + .74), 'TxDoorBlue')                       # cover strips
for zz in (.45, 1.25): FR.box((.8, .03, .06), (0, -.045, z0 + zz), 'Iron')                                           # strap hinges
torus(.06, .012, FR.pt(.25, -.07, z0 + .8), 'Iron', rot=(math.pi / 2, 0, 0), seg=14, mseg=5)
FR.box((1.5, .5, .15), (0, -.27, .075), 'TxStone'); FR.box((1.2, .3, .15), (0, -.17, .225), 'TxStone')
for dx in (-1.12, 1.12): window(FR, dx, 1.62, .5, 1.05, frame='Cream', panes=(2, 3), sh='TxLouvreBlue', lintel='TxStone')
for F_ in (RT, LF): window(F_, -.1, 1.62, .5, 1.05, frame='Cream', panes=(2, 3), sh='TxLouvreBlue', lintel='TxStone')
window(BK, 0, 1.62, .6, 1.05, frame='Cream', panes=(2, 3), sh='TxLouvreBlue', lintel='TxStone')
# wrought-iron balconette under the right window, a wall lantern, a copper downpipe
FR.box((1.0, .3, .05), (1.12, -.2, 1.0), 'TxStone')
for k in range(10): FR.box((.016, .016, .42), (.67 + k * .1, -.33, 1.24), 'Iron')
FR.box((1.0, .03, .03), (1.12, -.33, 1.46), 'Iron'); FR.box((1.0, .02, .02), (1.12, -.33, 1.06), 'Iron')
for s in (-1, 1): FR.box((.016, .28, .016), (1.12 + s * .49, -.19, 1.46), 'Iron')
for k in range(4): torus(.045, .008, FR.pt(.8 + k * .21, -.33, 1.26), 'Iron', rot=(math.pi / 2, 0, 0), seg=12, mseg=4)
FR.box((.05, .12, .05), (-.62, -.06, 2.2), 'Iron'); FR.box((.13, .13, .2), (-.62, -.14, 2.08), 'Light'); FR.box((.17, .17, .03), (-.62, -.14, 2.2), 'Iron')
tube((X1 - .08, Y0 - .05, 2.85), (X1 - .08, Y0 - .05, .3), .035, 'Copper', verts=8)
# bougainvillea up the left corner and over the door, lavender pots, a lemon tree in a pot
bush(X0 + .05, Y0 - .1, .4, .26, 'Leaf', n=6, flower='Bougain', seed=2); bush(X0 + .08, Y0 - .1, 1.2, .28, 'Leaf', n=6, flower='Bougain', seed=3)
bush(X0 + .3, Y0 - .1, 2.1, .3, 'Leaf', n=7, flower='Bougain', seed=4); bush(-.9, Y0 - .1, 2.5, .22, 'Leaf', n=5, flower='Bougain', seed=5)
for x in (-.95, .95):
    cone(.17, .2, .3, (x, Y0 - .5, .15), 'Pot', verts=14)
    for k in range(9): cone(.02, .004, .3, (x - .1 + (k % 3) * .1, Y0 - .5 + (k // 3 - 1) * .07, .45), 'Lavender', verts=5)
cone(.2, .24, .36, (1.6, Y0 - .55, .18), 'Pot', verts=14); tube((1.6, Y0 - .55, .3), (1.6, Y0 - .55, 1.0), .03, 'Trunk', verts=6)
bush(1.6, Y0 - .5, 1.05, .26, 'GreenDark', n=6, flower='PetalYellow', seed=7)

# =================== English cottage: red brick, stone quoins and lintels, thatch, leaded windows, roses ===================
CUR[0] = 'hs_cottage'
sb((W + .12, D + .12, .4), (0, 0, .2), 'TxStone')
sb((W, D, 2.3), (0, 0, .4 + 1.15), 'TxBrick')
for x in (X0 + .05, X1 - .05): tri_wall(x, Y0, Y1, 2.69, 3.95, 'TxBrick')
quoins(X0, X1, Y0, Y1, .4, 2.7)
gable(X0 - .35, X1 + .35, Y0 - .45, Y1 + .45, 2.62, 4.2, 'TxThatch', t=.3)
for sy in (-1, 1): tube((X0 - .35, sy * (Y1 + .45), 2.48), (X1 + .35, sy * (Y1 + .45), 2.48), .15, 'TxThatch', verts=10)   # rolled eaves
gable(X0 - .37, X1 + .37, -.62, .62, 3.72, 4.28, 'TxThatchDark', t=.08)                                           # block ridge
for sy in (-1, 1):
    for zz, yy in ((3.86, .46), (4.08, .22)): tube((X0 - .3, sy * yy, zz + .03), (X1 + .3, sy * yy, zz + .03), .018, 'WoodLight', verts=5)
sb((.55, .55, 2.6), (1.2, .35, 3.9), 'TxBrick'); sb((.67, .67, .1), (1.2, .35, 5.2), 'TxStone')
for k in range(2): cone(.09, .075, .26, (1.08 + k * .24, .35, 5.38), 'Pot', verts=10)
# plank door with strap hinges under a little tiled hood, a stone step
door(FR, 0, .4, .82, 1.55, 'TxDoorGreen', frame='TxStone', panels=None, knob=None)
for k in range(1, 5): FR.box((.012, .06, 1.5), (-.41 + k * .164, -.012, .4 + .775), 'Dark')
for zz in (.72, 1.6): FR.box((.66, .03, .05), (-.06, -.045, zz), 'Iron')
torus(.05, .012, FR.pt(.27, -.07, 1.2), 'Iron', rot=(math.pi / 2, 0, 0), seg=12, mseg=5)
gable(-.66, .66, Y0 - .6, Y0 + .04, 2.12, 2.42, 'TxSlate', t=.05)
for s in (-1, 1):
    tube((s * .58, Y0 - .55, 2.08), (s * .58, Y0 - .03, 1.72), .035, 'WoodDark', verts=6); FR.box((.07, .56, .07), (s * .58, -.28, 2.08), 'WoodDark')
for dx in (-1.13, 1.13):
    window(FR, dx, 1.5, .66, .7, frame='White', panes=(2, 1), glass='TxLead', lintel='TxStone')
    FR.box((.8, .2, .17), (dx, -.14, 1.02), 'WoodDark')
    for k in range(8): sphere(.05, FR.pt(dx - .32 + k * .09, -.16, 1.14 + (k % 2) * .03), ('Rose', 'PetalWhite', 'PetalYellow', 'PetalPink')[k % 4], seg=6)
    for k in range(5): sphere(.06, FR.pt(dx - .3 + k * .15, -.2, 1.08), 'Leaf', seg=6)
for F_ in (RT, LF): window(F_, -.25, 1.5, .62, .7, frame='White', panes=(2, 1), glass='TxLead', lintel='TxStone')
window(BK, 0, 1.5, .66, .7, frame='White', panes=(2, 1), glass='TxLead', lintel='TxStone')
FR.box((.05, .12, .05), (.62, -.06, 2.02), 'Iron'); FR.box((.12, .12, .18), (.62, -.14, 1.9), 'Light')
bush(-.66, Y0 - .1, .5, .2, 'Leaf', n=5, flower='Rose', seed=11); bush(-.68, Y0 - .08, 1.25, .2, 'Leaf', n=5, flower='Rose', seed=12)
bush(-.7, Y0 - .08, 1.95, .18, 'Leaf', n=4, flower='Rose', seed=18)
bush(X1 - .1, Y0 - .1, .5, .24, 'Leaf', n=6, flower='PetalWhite', seed=13); bush(X1 - .05, Y0 - .08, 1.3, .24, 'Leaf', n=6, flower='PetalWhite', seed=14)
bush(X1 - .1, Y0 - .06, 2.1, .2, 'Leaf', n=5, flower='PetalWhite', seed=15)
bush(-1.5, Y0 - .45, .1, .3, 'Leaf', n=6, flower='Lavender', seed=16); bush(1.45, Y0 - .5, .1, .28, 'Leaf', n=6, flower='PetalPink', seed=17)
for k in range(4): sb((.4, .3, .05), (.05 * (k % 2) - .02, Y0 - .62 - k * .4, .025), 'TxStone', rot=(0, 0, .25 * (k % 2) - .12))
tube((X0 + .08, Y0 - .05, 2.5), (X0 + .08, Y0 - .05, .4), .03, 'Iron', verts=8)

# =================== Queenslander: weatherboards on stumps, a wrap-around verandah, lattice, a corrugated iron roof ===================
CUR[0] = 'hs_queenslander'
FL = .7; VX, VY0, VY1 = 2.05, -2.05, 1.45                       # verandah edge
for x in (-1.95, -.65, .65, 1.95):
    for y in (-1.95, -.6, .55, 1.35):
        sb((.13, .13, FL - .06), (x, y, (FL - .06) / 2), 'TxConcrete'); sb((.22, .22, .02), (x, y, FL - .06), 'Iron')
sb((VX * 2, VY1 - VY0, .09), (0, (VY0 + VY1) / 2, FL), 'TxDeck'); sb((VX * 2 + .04, VY1 - VY0 + .04, .12), (0, (VY0 + VY1) / 2, FL - .1), 'White')
sb((VX * 2 - .1, .02, FL - .2), (0, VY0 + .04, (FL - .16) / 2), 'TxLattice')                                       # lattice skirt
for s in (-1, 1): sb((.02, VY1 - VY0 - .1, FL - .2), (s * (VX - .04), (VY0 + VY1) / 2, (FL - .16) / 2), 'TxLattice')
HX, HY0, HY1 = 1.55, -1.15, 1.4
sb((HX * 2, HY1 - HY0, 2.1), (0, (HY0 + HY1) / 2, FL + 1.09), 'TxWBoard')
for sx in (-1, 1):
    for y in (HY0, HY1): sb((.09, .09, 2.1), (sx * HX, y, FL + 1.09), 'White')                                     # corner boards
QF, QR, QL = Face(0, HY0, 0), Face(HX, .1, 1), Face(-HX, .1, -1)
door(QF, 0, FL + .05, .78, 1.6, 'TxDoorTeal', frame='White', panels=(2, 2), step=None)
QF.box((.78, .03, .2), (0, -.006, FL + 1.83), 'GlassAmber'); QF.box((.9, .07, .05), (0, -.02, FL + 1.955), 'White')
for k in (-1, 1): QF.box((.022, .05, .2), (k * .13, -.015, FL + 1.83), 'White')
for dx in (-.98, .98):
    window(QF, dx, FL + 1.1, .56, 1.0, frame='White', panes=(2, 2), sill='White')
    o = QF.box((.8, .34, .03), (dx, -.2, FL + 1.82), 'TxCorr'); o.rotation_euler = (-.5, 0, 0)                      # window hood
    for s in (-1, 1): QF.box((.03, .3, .22), (dx + s * .4, -.16, FL + 1.74), 'White')
for F_ in (QR, QL): window(F_, 0, FL + 1.1, .6, 1.0, frame='White', panes=(2, 2), sill='White')
# verandah: posts, rails, balusters, a lattice valance, fretwork brackets
posts = [(-2.0, -2.0), (-.68, -2.0), (.68, -2.0), (2.0, -2.0), (-2.0, -.6), (2.0, -.6), (-2.0, .7), (2.0, .7)]
for (x, y) in posts:
    sb((.1, .1, 2.0), (x, y, FL + 1.04), 'White'); sb((.15, .15, .05), (x, y, FL + 1.78), 'White'); sb((.15, .15, .07), (x, y, FL + .08), 'White')
runs = (((-2.0, -2.0), (-.68, -2.0)), ((.68, -2.0), (2.0, -2.0)), ((-2.0, -2.0), (-2.0, 1.4)), ((2.0, -2.0), (2.0, 1.4)))
for a, b2 in runs:
    L = math.hypot(b2[0] - a[0], b2[1] - a[1]); mx, my = (a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2; alongx = a[1] == b2[1]
    for zz, hh in ((FL + .86, .05), (FL + .2, .04)): sb((L, .06, hh) if alongx else (.06, L, hh), (mx, my, zz), 'White')
    n = int(L / .13)
    for k in range(1, n):
        t = k / n; sb((.028, .028, .62), (a[0] + (b2[0] - a[0]) * t, a[1] + (b2[1] - a[1]) * t, FL + .53), 'White')
for a, b2 in (((-2.0, -2.0), (2.0, -2.0)), ((-2.0, -2.0), (-2.0, 1.4)), ((2.0, -2.0), (2.0, 1.4))):
    L = math.hypot(b2[0] - a[0], b2[1] - a[1]); mx, my = (a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2; alongx = a[1] == b2[1]
    sb((L, .1, .1) if alongx else (.1, L, .1), (mx, my, FL + 2.02), 'White')
    sb((L, .02, .2) if alongx else (.02, L, .2), (mx, my, FL + 1.87), 'TxLattice')
for (x, y) in posts[:4]:
    for s in (-1, 1):
        if (x == -2.0 and s < 0) or (x == 2.0 and s > 0): continue
        o = torus(.24, .022, (x + s * .24, y, FL + 1.52), 'White', rot=(math.pi / 2, 0, 0), seg=20, mseg=4); cut(o, lambda c, s=s, x=x: c.z < FL + 1.52 or (c.x - x - s * .24) * s > 0)
# roofs: a low verandah skirt, then the steep main pyramid, corrugated iron; gutters and a finial
frust((-2.3, 2.3, -2.3, 1.7), FL + 2.07, (-1.62, 1.62, -1.22, 1.48), FL + 2.42, 'TxCorr', t=.05)
frust((-1.7, 1.7, -1.3, 1.55), FL + 2.4, (-.45, .45, .12, .12), FL + 3.5, 'TxCorr', t=.05)
tube((-.47, .12, FL + 3.52), (.47, .12, FL + 3.52), .05, 'RoofRedDark', verts=8)
for sx in (-1, 1):
    for sy, yy in ((-1, -1.3), (1, 1.55)): tube((sx * .45, .12, FL + 3.5), (sx * 1.7, yy, FL + 2.42), .04, 'RoofRedDark', verts=6)
for a, b2 in (((-2.32, -2.32), (2.32, -2.32)), ((-2.32, -2.32), (-2.32, 1.72)), ((2.32, -2.32), (2.32, 1.72))):
    tube((a[0], a[1], FL + 2.03), (b2[0], b2[1], FL + 2.03), .045, 'White', verts=8)
for s in (-1, 1): cone(.05, .0, .4, (s * .45, .12, FL + 3.72), 'White', verts=6)
tube((2.28, -2.28, FL + 2.0), (2.08, -2.08, FL + 1.9), .03, 'White', verts=6); tube((2.08, -2.08, FL + 1.9), (2.08, -2.08, .1), .03, 'White', verts=6)
# front steps with stringers and handrails, pot plants and a hanging fern
for k in range(4): sb((1.1, .27, .05), (0, -2.2 - k * .27, FL - .02 - (k + 1) * FL / 5), 'TxDeck')
for s in (-1, 1):
    o = sb((.05, 1.3, .16), (s * .58, -2.62, FL / 2 - .05), 'White'); o.rotation_euler = (-.53, 0, 0)
    tube((s * .62, -2.0, FL + .86), (s * .62, -3.2, .86), .028, 'White', verts=6); sb((.07, .07, .86), (s * .62, -3.2, .43), 'White')
cone(.14, .17, .28, (1.55, -1.7, FL + .19), 'Pot', verts=12); bush(1.55, -1.7, FL + .42, .2, 'Leaf', n=5, flower='Bougain', seed=23)
cone(.14, .17, .28, (-1.55, -1.7, FL + .19), 'Pot', verts=12); bush(-1.55, -1.7, FL + .42, .2, 'GreenDark', n=5, seed=24)
tube((-1.3, -2.0, FL + 1.95), (-1.3, -2.0, FL + 1.6), .008, 'Iron', verts=4); bush(-1.3, -2.0, FL + 1.4, .17, 'Leaf', n=6, seed=25)
bush(-2.35, -2.35, .1, .3, 'Leaf', n=6, flower='PetalYellow', seed=21); bush(2.35, -2.35, .1, .3, 'GreenDark', n=6, flower='Bougain', seed=22)

# =================== Modern townhouse: render + dark brick below, timber cladding above, black steel, a seamed metal roof ===================
CUR[0] = 'hs_townhouse'
sb((W, D, 2.5), (0, 0, 1.25), 'TxRender')
FR.box((1.5, .06, 2.5), (1.05, -.03, 1.25), 'TxBrickDark'); RT.box((D, .04, 2.5), (0, -.02, 1.25), 'TxBrickDark')    # brick entry wall wraps the corner
UY = -.2
sb((W + .2, D + .4, 2.0), (0, UY, 3.5), 'TxClad')
sb((W + .3, D + .5, .1), (0, UY, 2.48), 'Charcoal'); sb((W + .34, D + .54, .16), (0, UY, 4.56), 'Charcoal')         # floor band + parapet cap
o = sb((W + .1, D + .3, .05), (0, UY, 4.68), 'TxSeam'); o.rotation_euler = (.045, 0, 0)                             # low mono-pitch metal roof
for k in range(3): o = sb((.7, 1.1, .04), (-1.0 + k * .8, UY + .5, 4.76), 'TxSolar'); o.rotation_euler = (.2, 0, 0)
UF = Face(0, UY - (D + .4) / 2, 0)
# ground floor: sliding glass doors in black frames, a timber door in the brick wall, a light, a number, a concrete porch
FR.box((1.9, .03, 2.0), (-.78, -.006, 1.1), 'HGlass')
for k in range(4): FR.box((.05, .08, 2.06), (-1.73 + k * .633, -.02, 1.1), 'Dark')
for zz in (.09, 2.12): FR.box((1.95, .08, .05), (-.78, -.02, zz), 'Dark')
FR.box((1.95, .12, .06), (-.78, -.05, .04), 'TxConcrete')
D2 = Face(0, Y0 - .06, 0)
D2.box((.84, .05, 2.05), (1.0, -.01, 1.08), 'TxDoorWood'); D2.box((.035, .07, .9), (1.3, -.06, 1.15), 'Chrome')
for s in (-1, 1): D2.box((.05, .08, 2.1), (1.0 + s * .445, -.02, 1.08), 'Dark')
D2.box((.94, .08, .05), (1.0, -.02, 2.13), 'Dark'); D2.box((.3, .02, .3), (1.62, -.012, 1.7), 'Charcoal')
D2.box((.1, .08, .26), (.38, -.04, 1.75), 'Dark'); D2.box((.07, .06, .2), (.38, -.09, 1.75), 'Light')
sb((1.6, .8, .1), (1.0, Y0 - .44, .05), 'TxConcrete'); sb((.5, 1.0, .05), (1.0, Y0 - 1.3, .025), 'TxConcrete')
# upper floor: big black-framed glass, a timber batten screen, a balcony with a glass balustrade
UF.box((2.3, .03, 1.5), (-.45, -.006, 3.45), 'HGlass')
for k in range(3): UF.box((.05, .08, 1.56), (-1.6 + k * 1.15, -.02, 3.45), 'Dark')
for zz in (2.68, 4.22): UF.box((2.36, .08, .05), (-.45, -.02, zz), 'Dark')
for k in range(9): UF.box((.05, .07, 1.9), (.95 + k * .1, -.05, 3.5), 'TxClad')
BY = UF.y - .9
sb((W + .2, .9, .1), (0, UF.y - .45, 2.5), 'TxConcrete')
sb((W + .1, .025, .85), (0, BY + .04, 3.0), 'HGlassClear')
for s in (-1, 1): sb((.025, .82, .85), (s * (W / 2 + .05), UF.y - .45, 3.0), 'HGlassClear')
for x in (-1.85, -.62, .62, 1.85): sb((.04, .04, .9), (x, BY + .04, 3.0), 'Dark')
sb((W + .16, .05, .04), (0, BY + .04, 3.45), 'Dark')
for s in (-1, 1): sb((.05, .86, .04), (s * (W / 2 + .05), UF.y - .45, 3.45), 'Dark')
window(LF, .1, 1.35, 1.0, 1.0, frame='Dark', panes=(1, 1), sill=None, fw=.04)
window(Face(X0 - .1, UY, -1), 0, 3.5, .5, 1.3, frame='Dark', panes=(1, 1), sill=None, fw=.04)
window(Face(X1 + .1, UY, 1), 0, 3.5, .5, 1.3, frame='Dark', panes=(1, 1), sill=None, fw=.04)
# planters with grasses, a small tree, a letterbox
sb((1.0, .4, .42), (-1.25, Y0 - .62, .21), 'TxConcrete')
for k in range(12): cone(.03, .0, .5, (-1.65 + (k % 6) * .16, Y0 - .68 + (k // 6) * .13, .64), 'Leaf', verts=4, rot=(.2 * (k % 2) - .1, .18 * (k % 3 - 1), 0))
sb((.45, .45, .45), (2.1, Y0 - .5, .225), 'TxConcrete'); tube((2.1, Y0 - .5, .45), (2.1, Y0 - .5, 1.5), .035, 'Trunk', verts=6)
for k in range(12):
    a = k * 2.4; sphere(.17, (2.1 + math.cos(a) * .22, Y0 - .5 + math.sin(a) * .22, 1.5 + k * .055), 'GreenDark', scale=(1, .5, 1.25), seg=8)
sb((.06, .06, .9), (.25, Y0 - 1.5, .45), 'Dark'); sb((.3, .2, .2), (.25, Y0 - 1.5, .95), 'Charcoal')

# ============================ subdivide, bake AO, project UVs, export ============================
join_by_material()
for o in bpy.data.objects:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

NOSUB = ('Leaf', 'GreenDark', 'Bougain', 'Rose', 'Lavender', 'Petal', 'Pot', 'Light', 'HGlass', 'Gold', 'Trunk')
def subdivide(o, L=.34):
    bm = bmesh.new(); bm.from_mesh(o.data)
    for it in range(5):
        es = [e for e in bm.edges if e.calc_length() > L and any(f.calc_area() > .1 for f in e.link_faces)]
        if not es: break
        bmesh.ops.subdivide_edges(bm, edges=es, cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()

random.seed(5)
RAYS = []
while len(RAYS) < 20:
    v = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(.12, 1)))
    if v.length <= 1: RAYS.append(v.normalized())
def bake(objs):
    vs, fs = [], []
    for o in objs:
        if o.name.split('__')[1] in ('HGlassClear', 'TxLattice'): continue
        b = len(vs); vs += [v.co.copy() for v in o.data.vertices]; fs += [[b + i for i in p.vertices] for p in o.data.polygons]
    b = len(vs); vs += [Vector((-9, -9, 0)), Vector((9, -9, 0)), Vector((9, 9, 0)), Vector((-9, 9, 0))]; fs.append([b, b + 1, b + 2, b + 3])
    T = BVHTree.FromPolygons(vs, fs)
    for o in objs:
        me = o.data; col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = col
        cache = {}
        for p in me.polygons:
            n = p.normal
            if n.z > .999: t = Vector((1, 0, 0))
            else: t = Vector((0, 0, 1)).cross(n); t = t.normalized() if t.length > 1e-4 else Vector((1, 0, 0))
            bt = n.cross(t)
            for li in p.loop_indices:
                vi = me.loops[li].vertex_index; key = (vi, round(n.x, 1), round(n.y, 1), round(n.z, 1))
                a = cache.get(key)
                if a is None:
                    c = me.vertices[vi].co + n * .012; occ = 0.0
                    for r in RAYS:
                        d = t * r.x + bt * r.y + n * r.z
                        h = T.ray_cast(c, d, .75)
                        if h[0] is not None: occ += (1 - h[3] / .75) * r.z
                    a = 1 - occ / sum(r.z for r in RAYS); a = round(.5 + .5 * max(0, min(1, a * 1.15)), 2); cache[key] = a
                col.data[li].color = (a, a, a, 1)
def uvs(o):
    me = o.data
    while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
    if not o.name.split('__')[1].startswith('Tx'): return
    uv = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        n = p.normal
        if abs(n.z) > .95: t, bt = Vector((1, 0, 0)), Vector((0, 1, 0))
        else: t = Vector((0, 0, 1)).cross(n).normalized(); bt = n.cross(t)
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = (c.dot(t), c.dot(bt))

out = '/home/claude/blender/split'; os.makedirs(out, exist_ok=True)
for g in sorted(set(o.name.split('__')[0] for o in bpy.data.objects if '__' in o.name)):
    objs = [o for o in bpy.data.objects if o.name.startswith(g + '__')]
    for o in objs:
        if not o.name.split('__')[1].startswith(NOSUB): subdivide(o)
    bake(objs)
    print(g, sorted(((len(o.data.polygons), o.name.split('__')[1]) for o in objs), reverse=True)[:8])
    for o in objs: uvs(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, g + '.glb'), use_selection=True, export_format='GLB', export_apply=True, export_yup=True,
                              export_texcoords=True, export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=True,
                              export_active_vertex_color_when_no_material=True)
    print(g, 'tris', sum(len(o.data.polygons) for o in objs), 'kB', os.path.getsize(os.path.join(out, g + '.glb')) // 1024)
