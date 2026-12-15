# Camp gear in Blender with real materials and baked AO (see below)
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

def leaf(r, loc, mat, rot, sc):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=1, location=loc, rotation=rot); o = bpy.context.object

# Camp gear (Paul, 15 Dec 2026: 'ปั้นใน Blender ให้มีพื้นผิวตามวัสดุจริง อบเงา'): the four shop pieces of the Serpentine camp, made like the
# houses of houses2.py: Tx* materials with world-scale UVs (the game paints each name, part 188-garage HTX), baked ambient occlusion in COLOR_0.
# Names ending in T are tintable: the game multiplies them by the colour the player picked. Game units, front = -y, origin on the ground.
#   /opt/bvenv/bin/python tools/blender/camp-sets.py   -> /home/claude/blender/camp/camp_*.glb  (copy to lib/models/shop/)
random.seed(11)
def stone(r, loc, mat, sc, rot):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=2, location=loc, rotation=rot); o = bpy.context.object
    for v in o.data.vertices: v.co *= 1 + random.uniform(-.13, .13)
    o.scale = sc; bpy.ops.object.transform_apply(scale=True); return finish(o, mat, smooth=True)
def disc(r, z, mat, h=.02, verts=28):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=verts, location=(0, 0, z)); return finish(bpy.context.object, mat, smooth=False)
def cone_(r, h, loc, mat, rz=0):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=0, depth=h, vertices=7, location=(loc[0], loc[1], loc[2] + h / 2), rotation=(0, 0, rz)); return finish(bpy.context.object, mat, smooth=False)

# ---------------- campfire: ring of rough stones, ash, crossed logs, flames ----------------
CUR[0] = 'camp_fire'
for i in range(10):
    a = i / 10 * math.tau + random.uniform(-.05, .05)
    stone(.24, (math.cos(a) * .78, math.sin(a) * .78, .1), 'TxRock', (1.15, .95, .62), (random.uniform(0, .4), random.uniform(0, .4), a * 3))
for i in range(5):                                                                    # a second, smaller course on the back
    a = (i + .5) / 10 * math.tau + 3.4
    stone(.17, (math.cos(a) * .8, math.sin(a) * .8, .27), 'TxRock', (1.1, .9, .6), (0, 0, a * 2))
disc(.64, .035, 'Char', .05)
for i in range(5):
    a = i / 5 * math.tau + .3; r0 = .62
    tube((math.cos(a) * r0, math.sin(a) * r0, .1), (-math.cos(a) * .12, -math.sin(a) * .12, .46), .085, 'TxBark', verts=9, cap=True)
    tube((-math.cos(a) * .12, -math.sin(a) * .12, .46), (-math.cos(a) * .2, -math.sin(a) * .2, .5), .06, 'Char', verts=7)
disc(.34, .12, 'Ember', .03, 16)
for r, h, rz, m in ((.22, .62, 0, 'Flame'), (.15, .5, .5, 'Flame'), (.11, .42, 1.2, 'FlameHi'), (.08, .3, 2, 'FlameHi')):
    cone_(r, h, (random.uniform(-.06, .06), random.uniform(-.06, .06), .17), m, rz)

# ---------------- folding camp chair: steel frame, canvas seat and back (tintable), cup holder ----------------
CUR[0] = 'camp_chair'
for sx in (-1, 1):
    x = sx * .27
    tube((x, .24, .02), (x, -.16, .5), .018, 'Iron', verts=8)             # front legs cross back
    tube((x, -.24, .02), (x, .16, .5), .018, 'Iron', verts=8)
    tube((x, -.25, .5), (x, -.3, .98), .018, 'Iron', verts=8)             # back post
    tube((x, .26, .62), (x, -.05, .64), .02, 'Iron', verts=8)             # arm rest
    tube((x, .26, .5), (x, .26, .64), .018, 'Iron', verts=8)
    sb((.05, .1, .05), (x, .02, .02), 'Dark', b=.01)
tube((-.27, .16, .5), (.27, .16, .5), .018, 'Iron', verts=8); tube((-.27, -.16, .5), (.27, -.16, .5), .018, 'Iron', verts=8)
o = sb((.56, .5, .03), (0, 0, .5), 'TxCanvasT', b=.008)
o = sb((.56, .03, .46), (0, -.29, .75), 'TxCanvasT', b=.008); o.rotation_euler = (-.17, 0, 0)
sb((.6, .04, .05), (0, -.285, .99), 'TxCanvasT', b=.01); sb((.58, .05, .03), (0, .26, .515), 'TxCanvasT', b=.008)
tube((.3, .12, .66), (.3, .12, .6), .055, 'Dark', verts=14, cap=True)       # cup holder
sb((.04, .05, .05), (.27, .27, .64), 'Dark')

# ---------------- barbecue shelter: timber posts, grey-green iron roof (tintable), brick barbecue, wood stack ----------------
CUR[0] = 'camp_bbq'
for x in (-1.2, 1.2):
    for y in (-.9, .9):
        sb((.13, .13, 2.3), (x, y, 1.15), 'TxTimber', b=.012); sb((.2, .2, .06), (x, y, .03), 'TxConcrete')
for y in (-.9, .9): sb((2.7, .11, .13), (0, y, 2.26), 'TxTimber', b=.01)
for x in (-1.2, 1.2): sb((.1, 1.9, .1), (x, 0, 2.2), 'TxTimber', b=.01)
for s in (-1, 1):                                                           # two roof sheets meeting at the ridge, ribs along the slope
    o = sb((3.1, 1.28, .05), (0, s * .58, 2.55), 'TxCorrT'); o.rotation_euler = (s * .4, 0, 0)
sb((3.14, .12, .06), (0, 0, 2.83), 'Iron', b=.01)
sb((1.5, .8, .06), (0, 0, .03), 'TxConcrete')                               # slab
sb((1.4, .72, .72), (0, 0, .42), 'TxBrick', b=.01)
sb((1.5, .8, .06), (0, 0, .81), 'TxStone', b=.01)                          # stone top
sb((1.1, .52, .05), (0, 0, .87), 'Dark'); sb((1.1, .5, .02), (0, 0, .93), 'Iron')
for k in range(-6, 7): sb((.012, .5, .012), (k * .085, 0, .955), 'Chrome')          # grill bars
sb((.62, .04, .05), (0, -.34, .91), 'Chrome'); sb((.03, .03, .1), (-.3, -.34, .9), 'Chrome'); sb((.03, .03, .1), (.3, -.34, .9), 'Chrome')
sb((.34, .06, .22), (-.5, .52, 1.02), 'Dark', b=.01)                         # hanging tin tray
for i in range(5):
    for j in range(3 - (i % 2)):
        tube((-.98 + i * .0, .42 + .0, .1), (-.98, .42, .1), .01, 'Dark')
for j in range(3):
    for i in range(3 - j): tube((.62 + i * .17 + j * .085, .62, .08 + j * .15), (.62 + i * .17 + j * .085, .22, .08 + j * .15), .075, 'TxBark', verts=8, cap=True)
tube((.5, -.55, .06), (.72, -.55, .06), .03, 'Dark')

# ---------------- bush toilet cabin: weatherboard, tin roof, door (tintable), vent, step ----------------
CUR[0] = 'camp_loo'
sb((1.5, 1.5, .08), (0, 0, .04), 'TxConcrete')
sb((1.34, 1.34, 2.15), (0, 0, 1.15), 'TxWBoard')
for s in (-1, 1): sb((.06, 1.42, 2.15), (s * .68, 0, 1.15), 'Cream', b=.008); sb((1.42, .06, 2.15), (0, s * .68, 1.15), 'Cream', b=.008)
o = sb((1.74, 1.66, .06), (0, 0, 2.34), 'TxCorr2'); o.rotation_euler = (.1, 0, 0)
sb((1.74, .08, .1), (0, -.83, 2.36), 'Iron', b=.01)
sb((.68, .05, 1.72), (0, -.7, .94), 'TxDoorT', b=.008)
for k in (-1, 1): sb((.03, .06, 1.7), (k * .3, -.72, .94), 'Cream')
sb((.68, .06, .06), (0, -.72, 1.82), 'Cream'); sb((.68, .06, .06), (0, -.72, .08), 'Cream')
sb((.06, .09, .14), (.24, -.76, .95), 'Gold', b=.01)
sb((.5, .03, .22), (0, -.71, 1.55), 'TxLouvreBlue')                         # door vent
sb((.5, .05, .24), (0, -.71, 2.0), 'White'); sb((.14, .06, .16), (-.12, -.73, 2.0), 'Dark'); sb((.14, .06, .16), (.12, -.73, 2.0), 'Dark')   # sign plate
sb((.7, .5, .09), (0, -1.0, .125), 'TxConcrete', b=.01)                       # step
sb((.5, .03, .22), (0, .7, 1.75), 'TxLouvreBlue'); sb((.56, .05, .28), (0, .7, 1.75), 'Cream')   # back vent
tube((.5, .45, 2.3), (.5, .45, 2.95), .05, 'Iron', verts=10, cap=True); tube((.5, .45, 2.95), (.5, .45, 3.0), .075, 'Iron', verts=10)
sb((.14, .1, .06), (-.62, -.7, 1.1), 'Dark')

join_by_material()
for o in bpy.data.objects:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

NOSUB = ('Ember','Flame','FlameHi','Chrome','Iron','Wire','Gold','Char','Dark','Leaf', 'GreenDark', 'Bougain', 'Rose', 'Lavender', 'Petal', 'Pot', 'Light', 'HGlass', 'Gold', 'Trunk')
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
                    a = 1 - occ / sum(r.z for r in RAYS); a = round(.58 + .42 * max(0, min(1, a * 1.15)), 2); cache[key] = a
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

out = '/home/claude/blender/camp'; os.makedirs(out, exist_ok=True)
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

