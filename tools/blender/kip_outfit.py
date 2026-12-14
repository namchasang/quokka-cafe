#!/usr/bin/env python3
"""Kip's first Blender-made outfit (sample set 'Island': flower straw hat, open hibiscus shirt over a white palm tee,
khaki shorts with a belt, blue sneakers). Paul, 14 Dec 2026: 'ปั้นเสื้อผ้าใน blender เปนตัวอย่างมาชุดนึง'.

  python3 tools/blender/kip_outfit_tex.py /tmp/kiptex
  /opt/bvenv/bin/python tools/blender/kip_outfit.py /tmp/kiptex assets/characters/kip/sets/island.glb

Every piece is modelled in the local frame of the Anime Character Engine group it hangs on (lib/engines/characters/anime.js,
Kip 2, look 'kip2', createKip2), in the engine's own axes (y up, +z front) and in Kip 2's own units (before its scale S = ah/.9);
the node name says where it goes:
  head_hat   -> C.head (head group, y .5 above the feet)      body_top / body_bottom -> C.body (at Kip's origin)
  arm_sleeve -> each arm group (body child at (+-.15, .4, .05), the arm hangs down -y)
  foot_shoe  -> each foot group (Kip child at (+-.105, .034, .085); the foot is an ellipsoid .06 x .034 x .145)
Kip 2 has no separate legs: the shorts are one piece over the hips and haunches (body_bottom).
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

# ---- Kip 2's body as ellipsoids (centre, radii), copied from createKip2 ----
BODY = ((0, .29, 0), (.19, .235, .185))
BELLY = ((0, .265, .04), (.14, .18, .155))
HAUNCH = [((s * .115, .165, -.03), (.11, .135, .15)) for s in (-1, 1)]

def ray(y, ph, parts):
    """How far a ray from the axis at height y, heading ph (0 = front), stays inside the union of the ellipsoids."""
    dx, dz = math.sin(ph), math.cos(ph); best = 0.0
    for (c, r) in parts:
        a = (dx / r[0]) ** 2 + (dz / r[2]) ** 2
        b = -2 * (dx * c[0] / r[0] ** 2 + dz * c[2] / r[2] ** 2)
        k = (c[0] / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2 + (c[2] / r[2]) ** 2 - 1
        d = b * b - 4 * a * k
        if d >= 0: best = max(best, (-b + math.sqrt(d)) / (2 * a))
    return best

def shell(name, ys, off, parts, m, seg=64, gap=None, uv=(1, 1), thick=0, wob=None, lift=None):
    """A sleeve of cloth round Kip: rows at heights ys, each point 'off' outside the body along its ray.
    gap(t) = half-angle left open at the front (t 0 = bottom row .. 1 = top row); wob(t, ph) adds folds."""
    V = []; U = []; F = []; n = len(ys)
    for i, y in enumerate(ys):
        t = i / (n - 1); a0, a1 = 0.0, 2 * PI
        if gap: g = gap(t); a0, a1 = g, 2 * PI - g
        for j in range(seg + 1):
            ph = a0 + (a1 - a0) * j / seg
            yy = y + (lift(t, ph) if lift else 0)
            rr = max(ray(yy, ph, parts), .02) + (off(t) if callable(off) else off) + (wob(t, ph) if wob else 0)
            V.append((rr * math.sin(ph), yy, rr * math.cos(ph)))
            U.append(((ph / (2 * PI) + .5) if uv[0] == 1 else ph / (2 * PI) * uv[0], t * uv[1]))
    for i in range(n - 1):
        for j in range(seg):
            a = i * (seg + 1) + j; F.append((a, a + 1, a + seg + 2, a + seg + 1))
    return mesh(name, V, F, U, m, thick)

def onsurf(y, ph, off, parts):
    r = ray(y, ph, parts) + off; return (r * math.sin(ph), y, r * math.cos(ph))

TORSO = [BODY, BELLY] + HAUNCH
lin = lambda a, b, n: [a + (b - a) * k / (n - 1) for k in range(n)]

# ================= body_top: white palm tee + the open hibiscus shirt (stops under the scarf) =================
tee = shell('tee', lin(.2, .455, 14), .007, [BODY, BELLY], M_TEE, seg=56)
SGAP = lambda t: .30 + .42 * (1 - t) ** 1.6
shirt = shell('shirt', lin(.165, .462, 16), lambda t: .022 + .006 * (1 - t), TORSO, M_SHIRT, seg=72, gap=SGAP, uv=(4, 1.4), thick=.006,
              wob=lambda t, ph: .012 * (1 - t) ** 2 * math.sin(ph * 7 + .6),
              lift=lambda t, ph: .075 * (1 - t) * max(0, -math.cos(ph)) ** 1.5)  # hem curves up at the back, clear of the tail
# collar: two lapels that fold back from the opening and drop onto the chest under the scarf
lap = []
for sd in (-1, 1):
    V = []; U = []; F = []
    rows = lin(.37, .455, 6)
    for i, y in enumerate(rows):
        t = i / (len(rows) - 1); g = SGAP((y - .165) / (.462 - .165))
        w = .1 + .18 * t  # lapel width (radians) grows towards the top
        for j in range(5):
            ph = sd * (g + w * j / 4)
            x, yy, z = onsurf(y, ph, .034 + .008 * (1 - j / 4), TORSO)
            V.append((x, yy, z)); U.append((j / 4 * .2, t * .3))
    for i in range(len(rows) - 1):
        for j in range(4):
            a = i * 5 + j; q = (a, a + 1, a + 6, a + 5); F.append(q if sd > 0 else q[::-1])
    lap.append(mesh('lapel', V, F, U, M_SHIRT, thick=.005))
# chest pocket on Kip's left, buttons on the right edge
pk = []
pc = onsurf(.34, .62, .03, TORSO); pk.append(box('pocket', pc, (.075, .07, .006), M_SHIRT, rot_y=.62, bev=.004))
pk.append(box('pockettop', (pc[0], pc[1] + .033, pc[2] + .002), (.078, .014, .008), M_BLUE2, rot_y=.62, bev=.003))
for k, y in enumerate((.25, .32, .39)):
    ph = -(SGAP((y - .165) / (.462 - .165)) + .06)
    pk.append(blob('btn%d' % k, onsurf(y, ph, .03, TORSO), .009, (1, 1, .45), M_BTN, rot=(0, ph, 0), seg=10))
body_top = join('body_top', [tee, shirt] + lap + pk)

# ================= arm_sleeve: short flared sleeve with a turned cuff (arm group; the arm is a capsule r .034 from y +.009 to -.139) =================
sl = lathe('sleeve', chaikin([(.001, .03), (.03, .028), (.046, .012), (.048, -.03), (.052, -.075), (.053, -.082)]), M_SHIRT,
           seg=24, thick=.005, uvs=(.9, .3), rfun=lambda t, ph: 1 + .03 * (1 - t) * math.sin(ph * 5))
cuff = lathe('cuff', chaikin([(.052, -.072), (.056, -.076), (.055, -.09), (.05, -.091)], 1), M_BLUE2, seg=24)
arm_sleeve = join('arm_sleeve', [sl, cuff])

# ================= body_bottom: khaki shorts over hips and haunches, belt, loops, buckle =================
sh_rows = lin(.075, .245, 12)
shorts = shell('shorts', sh_rows, .012, TORSO, M_KHAKI, seg=64, wob=lambda t, ph: .004 * (1 - t) * math.sin(ph * 9))
hem = shell('hem', lin(.068, .092, 3), .02, TORSO, M_KHAKI2, seg=64)
belt = shell('belt', lin(.212, .242, 3), .02, TORSO, M_BELT, seg=64)
bits = [shorts, hem, belt]
for ph in (.6, -.6):  # front loops only: the shirt covers the back
    p = onsurf(.227, ph, .026, TORSO); bits.append(box('loop', p, (.016, .042, .008), M_KHAKI2, rot_y=ph, bev=.002))
bp = onsurf(.227, 0, .03, TORSO)
bits.append(box('buckle', bp, (.044, .036, .01), M_GOLD, bev=.004))
bits.append(box('buckle2', (bp[0], bp[1], bp[2] + .004), (.026, .02, .008), M_BELT, bev=.002))
for sd in (-1, 1):
    p = onsurf(.17, sd * .95, .015, TORSO); bits.append(box('pocketseam', p, (.005, .07, .005), M_KHAKI2, rot_y=sd * .95, bev=.002))
body_bottom = join('body_bottom', bits)

# ================= foot_shoe: sneaker on Kip 2's long hind foot (foot group; ground at y -.034, heel z -.145, toe z .145) =================
def shoe_ring(y, zb, zf, hw, sq=2.6, n=28):
    cz = (zb + zf) / 2; hl = (zf - zb) / 2; pts = []
    for k in range(n):
        a = 2 * PI * k / n; c, s = math.cos(a), math.sin(a)
        x = hw * (abs(s) ** (2 / sq)) * (1 if s >= 0 else -1) * (1 - .1 * max(0, c))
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

G = -.034; zb, zf, hw = -.158, .162, .068
sole = loft('sole', [shoe_ring(G, zb + .006, zf - .006, hw * .97), shoe_ring(G + .005, zb, zf, hw * 1.03), shoe_ring(G + .019, zb, zf, hw * 1.03), shoe_ring(G + .022, zb + .004, zf - .004, hw)], M_SOLE)
stripe = loft('stripe', [shoe_ring(G + .009, zb - .001, zf + .001, hw * 1.036), shoe_ring(G + .013, zb - .001, zf + .001, hw * 1.036)], M_BLUE, cap_top=False, cap_bot=False)
upper = loft('upper', [shoe_ring(G + .02, zb + .004, zf - .006, hw * .98), shoe_ring(G + .038, zb + .004, zf - .014, hw * .96), shoe_ring(G + .054, zb + .01, zf - .04, hw * .88),
                       shoe_ring(G + .066, zb + .018, .07, hw * .78), shoe_ring(G + .074, zb + .03, .02, hw * .66), shoe_ring(G + .077, zb + .045, -.01, hw * .5)], M_BLUE)
toe = blob('toe', (0, G + .03, zf - .036), .046, (1.15, .55, .95), M_SOLE, seg=18)
heel = box('heel', (0, G + .045, zb + .006), (.028, .04, .008), M_SOLE, bev=.003)
tongue = box('tongue', (0, G + .066, .045), (.056, .012, .07), M_WHITE, bev=.004)
parts = [sole, stripe, upper, toe, heel, tongue]
for k, z in enumerate((.035, .065, .095)):
    parts.append(box('lace%d' % k, (0, G + .064 - k * .007, z), (.078 - k * .006, .008, .011), M_WHITE, bev=.003))
foot_shoe = join('foot_shoe', parts)

# ================= head_hat: flower straw hat, tipped back a little (head group; the head is an ellipsoid .215 x .185 x .2 at y .18) =================
Y0 = .31
bp_ = [(.001, Y0 + .012)] + [(.275 * k / 8, Y0 + .012 - .026 * (k / 8) ** 2 + (.01 if k == 8 else 0)) for k in range(1, 9)]
brim = lathe('brim', bp_, M_STRAW, seg=56, thick=.012, uvs=(3, 1), yfun=lambda t, ph: .012 * t * t * math.sin(ph * 3 + .8))
crown = lathe('crown', chaikin([(.152, Y0), (.156, Y0 + .04), (.15, Y0 + .1), (.12, Y0 + .14), (.07, Y0 + .158), (.001, Y0 + .155)]), M_STRAW, seg=48, uvs=(3, .75))
band = lathe('band', chaikin([(.155, Y0 + .012), (.161, Y0 + .016), (.16, Y0 + .052), (.154, Y0 + .056)], 1), M_BAND, seg=48)
hat = [brim, crown, band]
fa = .62; fr = .165; fc = (fr * math.sin(fa), Y0 + .034, fr * math.cos(fa))
for p in range(5):
    a = p * 2 * PI / 5 + .3; ux, uz = math.cos(fa), -math.sin(fa)
    px, py = math.cos(a) * .036, math.sin(a) * .036
    hat.append(blob('petal%d' % p, (fc[0] + ux * px + math.sin(fa) * .006, fc[1] + py, fc[2] + uz * px + math.cos(fa) * .006), .034, (1, 1, .28), M_PETAL, rot=(0, fa, 0), seg=14))
hat.append(blob('stamen', (fc[0] + math.sin(fa) * .018, fc[1], fc[2] + math.cos(fa) * .018), .014, (1, 1, 1), M_YEL, seg=10))
hat.append(blob('leaf', (fc[0] - math.cos(fa) * .055, fc[1] - .016, fc[2] + math.sin(fa) * .055 + .004), .036, (1.2, .5, .22), M_LEAF, rot=(0, fa, 0), seg=12))
head_hat = join('head_hat', hat)
head_hat.data.transform(Matrix.Translation((0, 0, .18)) @ Matrix.Rotation(-.14, 4, 'X') @ Matrix.Translation((0, 0, -.18)))  # tip it back round the head's centre

for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_yup=True, export_image_format='AUTO')
import os
print('wrote', OUT, os.path.getsize(OUT), 'bytes', {o.name: len(o.data.vertices) for o in bpy.data.objects})
