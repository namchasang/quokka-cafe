#!/usr/bin/env python3
"""Kip's first Blender-made outfit (sample set 'Island': flower straw hat, open hibiscus shirt over a white palm tee,
khaki shorts with a belt, blue sneakers). Paul, 14 Dec 2026: 'ปั้นเสื้อผ้าใน blender เปนตัวอย่างมาชุดนึง'.

  python3 tools/blender/kip_outfit_tex.py /tmp/kiptex
  /opt/bvenv/bin/python tools/blender/kip_outfit.py /tmp/kiptex assets/characters/kip/sets/island.glb

Every piece is modelled in the local frame of the Anime Character Engine group it hangs on (lib/engines/characters/anime.js,
quokka, ah 1.25), in the engine's own axes (y up, +z front); the node name says where it goes:
  head_hat      -> C.head            body_top / body_bottom -> C.body
  arm_sleeve    -> each arm's upper group      leg_short -> each leg's upper group      foot_shoe -> each leg's lower group
"""
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
TEX, OUT = argv[0], argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)

# ---- Kip's body numbers, straight from createAnimal() ----
Ht = 1.25; R = Ht * .16; hipY = Ht * .2; T = Ht * .38; bw = Ht * .17
PI = math.pi

MATS = {}
def mat(name, col, tex=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name)
    import warnings
    with warnings.catch_warnings():
        warnings.simplefilter('ignore'); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    c = [int(col[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92 for v in c]
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .9
    if tex:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(TEX + '/' + tex)
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    MATS[name] = m; return m

def B(p):  # engine axes (x, y up, z front) -> Blender (x, -z, y)
    return (p[0], -p[2], p[1])

def mesh(name, verts, faces, uvs, m, thick=0, smooth=True):
    """verts in engine axes; uvs per vertex; quads wound outward."""
    me = bpy.data.meshes.new(name); me.from_pydata([B(v) for v in verts], [], faces); me.update()
    uv = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        for li in poly.loop_indices: uv.data[li].uv = uvs[me.loops[li].vertex_index]
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(m)
    if thick:
        s = o.modifiers.new('solid', 'SOLIDIFY'); s.thickness = thick; s.offset = -1; s.use_rim = True
    return o

def chaikin(pts, n=2):
    for _ in range(n):
        q = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            q.append((a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25)); q.append((a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75))
        q.append(pts[-1]); pts = q
    return pts

def lathe(name, prof, m, seg=48, ph0=0.0, ph1=2 * PI, zs=1.0, thick=0, rfun=None, yfun=None, uvs=(1, 1), gap=None, off=(0, 0, 0)):
    """Spin a profile [(r, y)] round the y axis. phi 0 is the front (+z), like THREE.LatheGeometry.
    rfun(t, phi) scales the radius, yfun(t, phi) shifts y (t = 0 bottom .. 1 top). gap(t) = half-angle left open at the front."""
    n = len(prof); V = []; U = []; F = []
    for i, (r, y) in enumerate(prof):
        t = i / (n - 1); a0, a1 = ph0, ph1
        if gap: g = gap(t); a0, a1 = g, 2 * PI - g
        for j in range(seg + 1):
            ph = a0 + (a1 - a0) * j / seg
            rr = r * (rfun(t, ph) if rfun else 1)
            yy = y + (yfun(t, ph) if yfun else 0)
            V.append((off[0] + rr * math.sin(ph), off[1] + yy, off[2] + rr * math.cos(ph) * zs))
            U.append((ph / (2 * PI) + .5 if uvs[0] == 1 else ph / (2 * PI) * uvs[0], t * uvs[1]))  # uvs[0] == 1: the front sits at u = .5
    for i in range(n - 1):
        for j in range(seg):
            a = i * (seg + 1) + j; b = a + 1; c = b + seg + 1; d = a + seg + 1
            F.append((a, b, c, d))
    return mesh(name, V, F, U, m, thick)

def blob(name, loc, rad, scale, m, rot=(0, 0, 0), seg=16):
    """An ellipsoid given in engine axes."""
    bpy.ops.mesh.primitive_uv_sphere_add(radius=rad, segments=seg, ring_count=max(6, seg // 2), location=(0, 0, 0))
    o = bpy.context.object; o.name = name
    M = Matrix.Translation(Vector(B(loc))) @ Matrix.Rotation(rot[0], 4, 'X') @ Matrix.Rotation(-rot[2], 4, 'Y') @ Matrix.Rotation(rot[1], 4, 'Z') \
        @ Matrix.Diagonal((scale[0], scale[2], scale[1], 1))
    o.data.transform(M); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o

def box(name, loc, size, m, rot_y=0.0, bev=.004):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0)); o = bpy.context.object; o.name = name
    M = Matrix.Translation(Vector(B(loc))) @ Matrix.Rotation(rot_y, 4, 'Z') @ Matrix.Diagonal((size[0], size[2], size[1], 1))
    o.data.transform(M); o.data.materials.append(m)
    if bev: b = o.modifiers.new('bev', 'BEVEL'); b.width = bev; b.segments = 2
    for p in o.data.polygons: p.use_smooth = True
    return o

def join(name, objs):
    dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:  # bake modifiers first
        if o.modifiers:
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.object; o.name = name; o.data.name = name
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    for p in o.data.polygons: p.use_smooth = True
    return o

# ---- materials ----
M_SHIRT = mat('Shirt', '#ffffff', 'hibiscus.png'); M_TEE = mat('Tee', '#ffffff', 'tee.png'); M_STRAW = mat('Straw', '#ffffff', 'straw.png')
M_KHAKI = mat('Khaki', '#d9c08e'); M_KHAKI2 = mat('KhakiDark', '#bfa572'); M_BELT = mat('Belt', '#6a3f22'); M_GOLD = mat('Gold', '#e6bf4a')
M_BLUE = mat('Blue', '#2a63c4'); M_BLUE2 = mat('BlueDark', '#1f4c9c'); M_WHITE = mat('White', '#f6f4ee'); M_SOLE = mat('Sole', '#fbfaf6')
M_BAND = mat('Band', '#2a4fa0'); M_PETAL = mat('Petal', '#fff6e0'); M_YEL = mat('Yellow', '#f6c93a'); M_LEAF = mat('Leaf', '#4a9a5a'); M_BTN = mat('Button', '#fdfcf8')

# ================= body_top: white tee (tucked) + open hibiscus shirt =================
tee = lathe('tee', chaikin([(bw * 1.04, T * .22), (bw * 1.05, T * .32), (bw * 1.03, T * .45), (bw * .91, T * .66), (bw * .68, T * .86), (bw * .55, T * .935)]), M_TEE,
            seg=48, zs=.97, uvs=(1, 1))
neck = lathe('neck', chaikin([(bw * .57, T * .915), (bw * .60, T * .945), (bw * .545, T * .955)], 1), M_WHITE, seg=32, zs=.97)
# the shirt hangs open: the gap is wide at the hem (the belt shows) and narrow at the collar; soft folds grow towards the hem
sp = chaikin([(bw * 1.22, T * .10), (bw * 1.19, T * .2), (bw * 1.13, T * .42), (bw * .99, T * .66), (bw * .76, T * .86), (bw * .64, T * .93)])
shirt = lathe('shirt', sp, M_SHIRT, seg=64, zs=.99, thick=.008, uvs=(4, 1.55),
              gap=lambda t: .34 + .44 * (1 - t) ** 1.5,
              rfun=lambda t, ph: 1 + (.035 * (1 - t) ** 2) * math.sin(ph * 7 + .6) + .012 * (1 - t) * math.sin(ph * 13))
# collar: a rolled band whose front points drop onto the chest
def col_y(t, ph):
    d = min(ph, 2 * PI - ph)
    return -T * .085 * math.exp(-((d - .36) / .34) ** 2) * t
def col_r(t, ph):
    d = min(ph, 2 * PI - ph)
    return 1 + .16 * math.exp(-((d - .36) / .34) ** 2) * t
collar = lathe('collar', chaikin([(bw * .60, T * .905), (bw * .63, T * .965), (bw * .72, T * .972), (bw * .82, T * .925), (bw * .86, T * .885)], 1), M_SHIRT,
               seg=48, zs=.99, thick=.006, uvs=(3, .25), gap=lambda t: .36, yfun=col_y, rfun=col_r)
# chest pocket on Kip's left (viewer's right), with a folded top
pk = lathe('pocket', [(bw * 1.075, T * .50), (bw * 1.06, T * .56), (bw * 1.015, T * .64)], M_SHIRT, seg=6, ph0=.62, ph1=.98, zs=.99, thick=.006, uvs=(4, 1.55))
pkt = lathe('pockettop', [(bw * 1.03, T * .625), (bw * 1.025, T * .65)], M_BLUE2, seg=6, ph0=.60, ph1=1.0, zs=.99, thick=.008)
btns = []
for k, tt in enumerate((.34, .52, .70)):
    i = int(tt * (len(sp) - 1)); r, y = sp[i]; g = .34 + .44 * (1 - tt) ** 1.5 + .07
    ph = 2 * PI - g
    btns.append(blob('btn%d' % k, (r * 1.01 * math.sin(ph), y, r * 1.01 * math.cos(ph) * .99), .011, (1, 1, .45), M_BTN, rot=(0, ph, 0), seg=10))
body_top = join('body_top', [tee, neck, shirt, collar, pk, pkt] + btns)

# ================= arm_sleeve: short flared sleeve with a turned cuff (arm upper group: shoulder at 0, arm runs down -y) =================
sl = lathe('sleeve', chaikin([(.001, Ht * .034), (Ht * .028, Ht * .03), (Ht * .043, Ht * .012), (Ht * .046, -Ht * .02), (Ht * .05, -Ht * .058), (Ht * .052, -Ht * .066)]), M_SHIRT,
           seg=24, thick=.006, uvs=(.9, .3), rfun=lambda t, ph: 1 + .03 * (1 - t) * math.sin(ph * 5))
cuff = lathe('cuff', chaikin([(Ht * .0515, -Ht * .052), (Ht * .0555, -Ht * .058), (Ht * .0545, -Ht * .068), (Ht * .05, -Ht * .069)], 1), M_BLUE2, seg=24)
arm_sleeve = join('arm_sleeve', [sl, cuff])

# ================= body_bottom: khaki shorts waist with belt, loops and buckle =================
waist = lathe('waist', chaikin([(bw * .55, -T * .1), (bw * .86, -T * .06), (bw * 1.04, T * .0), (bw * 1.12, T * .1), (bw * 1.115, T * .2), (bw * 1.07, T * .262), (bw * 1.0, T * .268)]), M_KHAKI,
              seg=48, zs=.95)
belt = lathe('belt', chaikin([(bw * 1.105, T * .192), (bw * 1.135, T * .198), (bw * 1.135, T * .242), (bw * 1.1, T * .248)], 1), M_BELT, seg=48, zs=.95)
bits = [waist, belt]
for ph in (.55, -.55, 2.3, -2.3, PI):
    bits.append(box('loop', (bw * 1.14 * math.sin(ph), T * .22, bw * 1.14 * math.cos(ph) * .95), (.018, T * .075, .008), M_KHAKI2, rot_y=ph, bev=.002))
bits.append(box('buckle', (0, T * .22, bw * 1.14 * .95), (.05, .04, .012), M_GOLD, bev=.004))
bits.append(box('buckle2', (0, T * .22, bw * 1.14 * .95 + .005), (.03, .022, .008), M_BELT, bev=.002))
for s in (-1, 1):  # slanted pocket seams
    bits.append(box('pocketseam', (s * bw * .78, T * .12, bw * .78 * .95), (.006, T * .14, .006), M_KHAKI2, rot_y=s * .78, bev=.002))
body_bottom = join('body_bottom', bits)

# ================= leg_short: one shorts leg with a rolled cuff (leg upper group: hip at 0) =================
lg = lathe('leg', chaikin([(Ht * .06, Ht * .03), (Ht * .08, Ht * .018), (Ht * .086, -Ht * .01), (Ht * .089, -Ht * .05), (Ht * .093, -Ht * .092)]), M_KHAKI, seg=28,
           rfun=lambda t, ph: 1 + .025 * (1 - t) * math.sin(ph * 4 + 1))
lc = lathe('legcuff', chaikin([(Ht * .092, -Ht * .074), (Ht * .098, -Ht * .078), (Ht * .098, -Ht * .094), (Ht * .09, -Ht * .097), (Ht * .07, -Ht * .095)], 1), M_KHAKI2, seg=28)
leg_short = join('leg_short', [lg, lc])

# ================= foot_shoe: sneaker (leg lower group; the paw sits at y -0.0925, z 0.075, ground at y -0.12) =================
def shoe_ring(y, zb, zf, hw, sq=2.6, n=28):
    """A rounded footprint from heel zb to toe zf, half width hw."""
    cz = (zb + zf) / 2; hl = (zf - zb) / 2; pts = []
    for k in range(n):
        a = 2 * PI * k / n; c, s = math.cos(a), math.sin(a)
        x = hw * (abs(s) ** (2 / sq)) * (1 if s >= 0 else -1) * (1 - .12 * max(0, c))  # a little narrower at the toe
        z = cz + hl * (abs(c) ** (2 / sq)) * (1 if c >= 0 else -1)
        pts.append((x, y, z))
    return pts

def loft(name, rings, m, cap_top=True, cap_bot=True):
    n = len(rings[0]); V = [p for r in rings for p in r]; F = []; U = [(k % n / n, k // n / max(1, len(rings) - 1)) for k in range(len(V))]
    for i in range(len(rings) - 1):
        for j in range(n):
            a = i * n + j; b = i * n + (j + 1) % n; d = (i + 1) * n + j; c = (i + 1) * n + (j + 1) % n
            F.append((a, b, c, d))
    if cap_bot: F.append(tuple(range(n)))
    if cap_top: F.append(tuple(range((len(rings) - 1) * n, len(rings) * n))[::-1])
    return mesh(name, V, F, U, m)

G = -.12; zb, zf, hw = -.078, .235, .064
sole = loft('sole', [shoe_ring(G, zb + .006, zf - .006, hw * .97), shoe_ring(G + .006, zb, zf, hw * 1.03), shoe_ring(G + .024, zb, zf, hw * 1.03), shoe_ring(G + .028, zb + .004, zf - .004, hw)], M_SOLE)
stripe = loft('stripe', [shoe_ring(G + .011, zb - .001, zf + .001, hw * 1.036), shoe_ring(G + .016, zb - .001, zf + .001, hw * 1.036)], M_BLUE, cap_top=False, cap_bot=False)
upper = loft('upper', [shoe_ring(G + .026, zb + .004, zf - .006, hw * .98), shoe_ring(G + .046, zb + .002, zf - .016, hw * .97), shoe_ring(G + .06, zb + .004, zf - .05, hw * .92),
                       shoe_ring(G + .072, zb + .008, .075, hw * .86), shoe_ring(G + .084, zb + .014, .03, hw * .8), shoe_ring(G + .088, zb + .022, .02, hw * .66)], M_BLUE)
toe = blob('toe', (0, G + .04, zf - .04), .05, (1.12, .56, .92), M_SOLE, seg=18)
heel = box('heel', (0, G + .062, zb + .004), (.03, .05, .008), M_SOLE, bev=.003)
tongue = box('tongue', (0, G + .078, .078), (.06, .012, .07), M_WHITE, bev=.004)
parts = [sole, stripe, upper, toe, heel, tongue]
for k, z in enumerate((.075, .105, .135)):
    parts.append(box('lace%d' % k, (0, G + .071 - k * .0075, z), (.082 - k * .006, .008, .012), M_WHITE, bev=.003))
foot_shoe = join('foot_shoe', parts)

# ================= head_hat: flower straw hat, tipped back a little (head group: the head is a sphere of radius R at 0) =================
def brim_y(t, ph):
    return 0
bp = [(.001, R * .9)] + [(R * 1.66 * k / 8, R * .9 - R * .11 * (k / 8) ** 2 + (R * .045 if k == 8 else 0)) for k in range(1, 9)]
brim = lathe('brim', bp, M_STRAW, seg=56, thick=.012, uvs=(3, 1), yfun=lambda t, ph: R * .05 * t * t * math.sin(ph * 3 + .8))
crown = lathe('crown', chaikin([(R * .88, R * .86), (R * .9, R * 1.0), (R * .87, R * 1.3), (R * .74, R * 1.52), (R * .45, R * 1.63), (.001, R * 1.6)]), M_STRAW, seg=48, uvs=(3, .75))
band = lathe('band', chaikin([(R * .9, R * .93), (R * .935, R * .95), (R * .925, R * 1.13), (R * .885, R * 1.15)], 1), M_BAND, seg=48)
hat = [brim, crown, band]
fc = (R * .66, R * 1.08, R * .66)  # flower on the band, front right
fa = math.atan2(fc[0], fc[2])
for p in range(5):
    a = p * 2 * PI / 5 + .3; ux, uz = math.cos(fa), -math.sin(fa)  # tangent of the band there
    px, py = math.cos(a) * R * .2, math.sin(a) * R * .2
    hat.append(blob('petal%d' % p, (fc[0] + ux * px + math.sin(fa) * R * .03, fc[1] + py, fc[2] + uz * px + math.cos(fa) * R * .03), R * .19, (1, 1, .28), M_PETAL, rot=(0, fa, 0), seg=14))
hat.append(blob('stamen', (fc[0] + math.sin(fa) * R * .1, fc[1], fc[2] + math.cos(fa) * R * .1), R * .08, (1, 1, 1), M_YEL, seg=10))
hat.append(blob('leaf', (fc[0] - math.cos(fa) * R * .3, fc[1] - R * .1, fc[2] + math.sin(fa) * R * .3 + R * .02), R * .2, (1.2, .5, .22), M_LEAF, rot=(0, fa, 0), seg=12))
head_hat = join('head_hat', hat)
head_hat.data.transform(Matrix.Rotation(-.16, 4, 'X'))  # tip it back (engine x axis = Blender x axis)

for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_yup=True, export_image_format='AUTO')
import os
print('wrote', OUT, os.path.getsize(OUT), 'bytes', {o.name: len(o.data.vertices) for o in bpy.data.objects})
