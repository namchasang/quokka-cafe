# Kip's home furniture, real materials (Paul, 15 Dec 2026: 'ปั้นใน Blender ให้มีพื้นผิวตามวัสดุจริง อบเงา ของเฟอนิเจอร์' - start with the English cottage set).
#   /opt/bvenv/bin/python tools/blender/furniture2.py [cottage]   -> /home/claude/blender/split/<id>.glb (copy to lib/models/shop/)
# Same recipe as houses2.py: materials named Tx<Something> get world-scale UVs (times UVS[name]) and the game (part 188-garage, HTX) paints a
# tiling texture for each name; every vertex gets baked ambient occlusion in COLOR_0. Other names (Gold, Chrome, Green...) keep their PAL colour,
# shaded by the same AO. Furniture is built at game size / 1.46 like house-sets.py (the Deco Kit g_ pieces are scaled up by DSCALE in the game).
# Blender: x right, y back, z up; the front faces -y (the game's +z).
import sys, os, math, random
sys.path.insert(0, os.path.dirname(__file__))
from garage_lib import *
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

F = 1 / 1.46
RR = random.Random(31)
def fb(sz, loc, mat, b=.02, rot=(0, 0, 0)): return rbox(tuple(s * F for s in sz), tuple(l * F for l in loc), mat, b=b * F, rot=rot)
def ft(p1, p2, r, mat, v=10): return tube(tuple(c * F for c in p1), tuple(c * F for c in p2), r * F, mat, verts=v, cap=False)
def fs(r, loc, mat, scale=(1, 1, 1), seg=12): return sphere(r * F, tuple(l * F for l in loc), mat, scale=scale, seg=seg)
def fc(r1, r2, h, loc, mat, v=16, rot=(0, 0, 0)): return cone(r1 * F, r2 * F, h * F, tuple(l * F for l in loc), mat, verts=v, rot=rot)
def fcy(r, h, loc, mat, v=20):
    bpy.ops.mesh.primitive_cylinder_add(radius=r * F, depth=h * F, vertices=v, location=tuple(l * F for l in loc)); o = bpy.context.object; bevel(o, min(r, h) * .2 * F, 2); return finish(o, mat)
def ftor(R, r, loc, mat, rot=(0, 0, 0)): return torus(R * F, r * F, tuple(l * F for l in loc), mat, rot=rot, seg=24, mseg=6)

# ---------------------------------------------------------------- English cottage ----------------------------------------------------------
def cottage():
    CUR[0] = 'ec_bed'                                   # carved timber bed, brass rails and knobs, patchwork quilt
    W, L = 1.3, 2.1
    fb((W + .1, L, .2), (0, 0, .28), 'TxWalnut', b=.03)                                           # frame
    fb((W - .04, L - .12, .2), (0, -.02, .48), 'TxLinen', b=.07)                                   # mattress
    fb((W - .02, L * .64, .09), (0, -L * .17, .6), 'TxQuilt', b=.05)                               # quilt
    fb((W - .02, .22, .1), (0, -L * .17 - L * .32 + .02, .56), 'TxQuilt', b=.05)                    # quilt hanging over the foot
    for s in (-1, 1): fb((W * .4, .34, .13), (s * W * .22, L / 2 - .3, .66), 'TxLinen', b=.06)      # pillows
    fb((W + .1, .1, 1.2), (0, L / 2 + .02, .8), 'TxWalnut', b=.03)                                 # headboard
    fb((W - .2, .03, .7), (0, L / 2 - .04, .85), 'TxOak', b=.02)                                   # raised panel
    fb((W + .1, .1, .6), (0, -L / 2 - .02, .6), 'TxWalnut', b=.03)                                 # footboard
    fb((W - .2, .03, .3), (0, -L / 2 + .04, .6), 'TxOak', b=.02)
    for s in (-1, 1):
        ft((s * .67, L / 2, 1.2), (s * .67, L / 2, 1.38), .035, 'Gold'); fs(.07, (s * .67, L / 2, 1.42), 'Gold', seg=10)
        ft((s * .67, -L / 2, .85), (s * .67, -L / 2, .9), .035, 'Gold'); fs(.055, (s * .67, -L / 2, .94), 'Gold', seg=10)
        for t in (-1, 1): fc(.05, .04, .16, (s * .65, t * (L / 2 - .08), .08), 'TxWalnut', v=10)   # turned feet
    CUR[0] = 'ec_armchair'                              # floral wingback (a seat)
    fb((.85, .8, .36), (0, 0, .3), 'TxFloral', b=.09)                                              # base
    fb((.7, .6, .13), (0, -.06, .55), 'TxLinen', b=.06)                                            # loose cushion
    fb((.85, .2, .95), (0, .33, .88), 'TxFloral', b=.1)                                            # back
    for s in (-1, 1):
        fb((.15, .72, .36), (s * .4, 0, .66), 'TxFloral', b=.07)                                   # arms
        fb((.16, .22, .48), (s * .38, .25, 1.08), 'TxFloral', b=.09)                               # wings
        for t in (-1, 1): fc(.04, .028, .14, (s * .33, t * .3, .07), 'TxWalnut', v=10)
    for k in range(7): fs(.026, (-.3 + (k % 4) * .2, .225, .7 + (k // 4) * .3), 'Cream', seg=6)      # buttons on the back
    CUR[0] = 'ec_range'                                 # cottage range cooker (cooks like the kitchen range)
    fb((1.2, .7, .85), (0, 0, .45), 'Green', b=.06); fb((1.25, .74, .05), (0, 0, .9), 'Chrome', b=.02)
    for x in (-.3, .3):
        fcy(.2, .05, (x, .05, .95), 'Chrome'); fcy(.17, .02, (x, .05, .98), 'Dark')
        fb((.42, .03, .3), (x, -.36, .62), 'GreenDark', b=.03); fb((.3, .01, .16), (x, -.375, .64), 'Dark', b=.005)   # oven doors with a window
        ft((x - .14, -.42, .8), (x + .14, -.42, .8), .015, 'Chrome', v=6)
        fb((.42, .03, .25), (x, -.36, .22), 'GreenDark', b=.03)
    ft((-.55, -.42, .88), (.55, -.42, .88), .02, 'Chrome', v=8)
    for s in (-1, 1): fb((.04, .06, .86), (s * .62, -.36, .43), 'Chrome', b=.01)                    # rail ends
    fcy(.12, .2, (-.3, .05, 1.08), 'Red'); ft((-.3, .05, 1.2), (-.3, .05, 1.27), .02, 'Dark', v=6)  # kettle
    fb((.5, .18, 1.1), (.4, .3, 1.45), 'TxStone', b=.02)                                           # chimney breast
    CUR[0] = 'ec_dresser'                               # Welsh dresser with blue plates
    fb((1.4, .5, .8), (0, 0, .4), 'TxWalnut', b=.04); fb((1.5, .56, .05), (0, 0, .82), 'TxOak', b=.02)
    fb((1.4, .22, 1.0), (0, .14, 1.35), 'TxWalnut', b=.03); fb((1.5, .3, .06), (0, .12, 1.88), 'TxOak', b=.02)
    fb((1.3, .02, .9), (0, .27, 1.35), 'TxOak', b=.01)                                             # back board
    for z in (1.12, 1.48): fb((1.34, .2, .03), (0, .06, z), 'TxOak', b=0)
    for z in (1.27, 1.63):
        for k in range(4): fcy(.11, .02, (-.48 + k * .32, .06, z), 'White'); fcy(.07, .022, (-.48 + k * .32, .05, z), 'ShutterBlue')
    for k in range(4): ft((-.5 + k * .33, .0, 1.5), (-.5 + k * .33, .0, 1.5), .001, 'Gold')
    for k in range(4): fs(.035, (-.5 + k * .33, -.04, 1.5), 'Gold', seg=6)
    for x in (-.35, .35):
        fb((.6, .03, .55), (x, -.26, .4), 'TxOak', b=.02); fb((.5, .01, .45), (x, -.28, .4), 'TxWalnut', b=.01); fs(.03, (x + .2, -.29, .45), 'Gold', seg=8)
    fcy(.07, .16, (.55, .06, .96), 'White'); fcy(.05, .02, (.55, .06, 1.05), 'ShutterBlue')      # a jug on the counter

PIECES = {'cottage': cottage}
want = [a for a in sys.argv[sys.argv.index('--') + 1:] if a in PIECES] if '--' in sys.argv else [a for a in sys.argv[1:] if a in PIECES]
for k in (want or ['cottage']): PIECES[k]()

# ---------------------------------------------------------------- join, subdivide, bake AO, project UVs, export --------------------------------
join_by_material()
for o in bpy.data.objects:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

UVS = {'TxWalnut': 2.4, 'TxOak': 2.4, 'TxFloral': 1.5, 'TxQuilt': .95, 'TxLinen': 2.6, 'TxStone': 1.6}
NOSUB = ('Gold', 'Chrome', 'Dark', 'White', 'ShutterBlue', 'Cream', 'Red', 'Cup')
def subdivide(o, L=.13):
    bm = bmesh.new(); bm.from_mesh(o.data)
    for it in range(4):
        es = [e for e in bm.edges if e.calc_length() > L and any(f.calc_area() > .012 for f in e.link_faces)]
        if not es: break
        bmesh.ops.subdivide_edges(bm, edges=es, cuts=1, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()

random.seed(5)
RAYS = []
while len(RAYS) < 24:
    v = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(.1, 1)))
    if v.length <= 1: RAYS.append(v.normalized())
RANGE = .3
def bake(objs):
    vs, fs_ = [], []
    for o in objs:
        b = len(vs); vs += [v.co.copy() for v in o.data.vertices]; fs_ += [[b + i for i in p.vertices] for p in o.data.polygons]
    b = len(vs); vs += [Vector((-9, -9, 0)), Vector((9, -9, 0)), Vector((9, 9, 0)), Vector((-9, 9, 0))]; fs_.append([b, b + 1, b + 2, b + 3])
    T = BVHTree.FromPolygons(vs, fs_)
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
                    c = me.vertices[vi].co + n * .004; occ = 0.0
                    for r in RAYS:
                        d = t * r.x + bt * r.y + n * r.z
                        h = T.ray_cast(c, d, RANGE)
                        if h[0] is not None: occ += (1 - h[3] / RANGE) * r.z
                    a = 1 - occ / sum(r.z for r in RAYS); a = round(.55 + .45 * max(0, min(1, a * 1.15)), 2); cache[key] = a
                col.data[li].color = (a, a, a, 1)
def uvs(o):
    me = o.data
    while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
    nm = o.name.split('__')[1]
    if not nm.startswith('Tx'): return
    k = UVS.get(nm, 1.0)
    uv = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        n = p.normal
        if abs(n.z) > .95: t, bt = Vector((1, 0, 0)), Vector((0, 1, 0))
        else: t = Vector((0, 0, 1)).cross(n).normalized(); bt = n.cross(t)
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = (c.dot(t) * k, c.dot(bt) * k)

out = '/home/claude/blender/split'; os.makedirs(out, exist_ok=True)
for g in sorted(set(o.name.split('__')[0] for o in bpy.data.objects if '__' in o.name)):
    objs = [o for o in bpy.data.objects if o.name.startswith(g + '__')]
    for o in objs:
        if not o.name.split('__')[1].startswith(NOSUB): subdivide(o)
    bake(objs)
    for o in objs: uvs(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, g + '.glb'), use_selection=True, export_format='GLB', export_apply=True, export_yup=True,
                              export_texcoords=True, export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=True,
                              export_active_vertex_color_when_no_material=True)
    print(g, 'tris', sum(len(o.data.polygons) for o in objs), 'kB', os.path.getsize(os.path.join(out, g + '.glb')) // 1024)
