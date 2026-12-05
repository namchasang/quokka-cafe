# Kip's café as a Blender model (trial, 6 Dec 2026). Runs headless with Blender's Python module:
#   /opt/bvenv/bin/python tools/blender/kip_cafe.py lib/models/cafe/kip-cafe.glb [preview.png]
# Same footprint as the game's café (part 017): back wall x -5.2..5.2 at z -5, open front under the roof,
# roof 11.2 x 3.5 centred at z -3.45. Game coords: x = Blender x, y = Blender z, z = -Blender y.
# Island style: limestone-cream walls, warm sand stone plinth, sea-teal shutters and trim, terracotta roof,
# striped awning, flower boxes, a chalk menu board and a little chimney. Flat colours only (tiny file).
import bpy, bmesh, math, sys
from mathutils import Vector

out = sys.argv[-2] if sys.argv[-1].endswith('.png') else sys.argv[-1]
png = sys.argv[-1] if sys.argv[-1].endswith('.png') else None

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
col = bpy.data.collections.new('KipCafe'); S.collection.children.link(col)

def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92 for v in c] + [1]

MATS = {}
def mat(name, hx, rough=.85, emit=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexc(hx); b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = hexc(emit); b.inputs['Emission Strength'].default_value = 1.0
    MATS[name] = m; return m

P = dict(wall='#efe2bf', plinth='#d8c08e', trim='#f8f1de', teal='#2f8f8c', roof='#c2603e', roof2='#a84d31',
         wood='#8a5a36', dark='#3a2c26', glass='#9fd3d6', chalk='#2e3b36', white='#fbf8ef', green='#5c9a4a',
         flower1='#f08a8a', flower2='#f6d36b', flower3='#b78ad8', stripe='#f2ead6', lamp='#ffe3a0', cream='#fff6dc')

def obj_from(bm, name, m):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    if isinstance(m, list):
        for mm in m: o.data.materials.append(mm)
    else: o.data.materials.append(m)
    return o

def G(x, y, z):  # game coords -> Blender
    return (x, -z, y)

def box(name, gx, gy, gz, w, h, d, m, bevel=.03, rz=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * w, v.co.y * d, v.co.z * h))
    o = obj_from(bm, name, m); o.location = G(gx, gy, gz); o.rotation_euler[2] = rz
    if bevel:
        b = o.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = 1; b.limit_method = 'ANGLE'
    return o

def cyl(name, gx, gy, gz, r, h, m, n=10, r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)
    o = obj_from(bm, name, m); o.location = G(gx, gy, gz); return o

def blob(name, gx, gy, gz, r, m, sub=1, sq=1.0):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    for v in bm.verts: v.co.z *= sq
    o = obj_from(bm, name, m); o.location = G(gx, gy, gz); return o

W, BZ, SD = 10.4, -5.0, 2.7          # wall width, back wall z, side wall depth
H = 2.9                               # wall height
# plinth and floor
box('plinth', 0, .18, BZ + SD / 2 - .1, W + .5, .36, SD + .55, mat('plinth', P['plinth']), .06)
box('floor', 0, .37, -3.1, W + .2, .04, 4.0, mat('wood', P['wood']), 0)
# back and side walls, soft rounded limestone
box('back', 0, .36 + H / 2, BZ, W, H, .3, mat('wall', P['wall']), .07)
for s in (-1, 1):
    box('side%d' % s, s * (W / 2 - .15), .36 + H / 2, BZ + SD / 2, .3, H, SD, mat('wall', P['wall']), .07)
    # corner pillars that hold the front of the roof
    box('pillar%d' % s, s * (W / 2 - .15), .36 + H / 2, -1.85, .34, H, .34, mat('trim', P['trim']), .05)
# cornice band on top of the walls
box('cornice', 0, .36 + H + .06, BZ, W + .2, .14, .42, mat('trim', P['trim']), .03)
# arched windows with teal shutters on the back wall
for wx in (-3.6, 3.6):
    box('win%g' % wx, wx, 1.75, BZ + .17, 1.1, 1.3, .05, mat('glass', P['glass'], .2), .02)
    box('winTop%g' % wx, wx, 2.45, BZ + .17, 1.25, .12, .08, mat('trim', P['trim']), .02)
    box('sill%g' % wx, wx, 1.05, BZ + .25, 1.3, .1, .22, mat('trim', P['trim']), .02)
    for s in (-1, 1):
        box('shut%g%d' % (wx, s), wx + s * .8, 1.75, BZ + .19, .42, 1.3, .06, mat('teal', P['teal']), .02)
    # flower box under each window
    box('fbox%g' % wx, wx, .9, BZ + .38, 1.2, .26, .3, mat('teal', P['teal']), .03)
    for k in range(5):
        c = (P['flower1'], P['flower2'], P['flower3'])[k % 3]
        blob('fl%g%d' % (wx, k), wx - .48 + k * .24, 1.1, BZ + .4, .13, mat('f%d' % (k % 3), c), 1)
        blob('lf%g%d' % (wx, k), wx - .48 + k * .24, 1.03, BZ + .45, .12, mat('green', P['green']), 1, .7)
# serving counter along the front with a wood top
box('counter', 0, .9, -2.35, 6.2, 1.0, .6, mat('teal', P['teal']), .05)
box('counterTop', 0, 1.43, -2.35, 6.5, .08, .78, mat('wood', P['wood']), .02)
box('counterBase', 0, .44, -2.08, 6.2, .14, .1, mat('dark', P['dark']), 0)
# back shelf with cups and a coffee machine
box('shelf', 0, 2.0, BZ + .3, 4.8, .08, .32, mat('wood', P['wood']), .01)
for k in range(8):
    cyl('cup%d' % k, -2.0 + k * .57, 2.13, BZ + .3, .08, .16, mat('white', P['white']), 8)
box('machine', 1.2, 1.72, -2.45, .7, .5, .45, mat('chrome', '#c9ccd0', .3), .04)
box('grinder', -1.4, 1.65, -2.45, .3, .36, .3, mat('dark', P['dark']), .03)
# roof: terracotta gable over the whole café, with a striped awning valance at the front
RW, RD, RY, RISE, RZ = 11.2, 3.9, 3.3, 1.05, -3.3
bm = bmesh.new()
hw, hd = RW / 2, RD / 2
vs = [bm.verts.new(G(x, y, z)) for (x, y, z) in [(-hw, RY, RZ - hd), (hw, RY, RZ - hd), (hw, RY + RISE, RZ), (-hw, RY + RISE, RZ),
                                                    (-hw, RY, RZ + hd), (hw, RY, RZ + hd)]]
bm.faces.new([vs[0], vs[1], vs[2], vs[3]]); bm.faces.new([vs[3], vs[2], vs[5], vs[4]])
bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.14)
roof = obj_from(bm, 'roof', mat('roof', P['roof']))
# roof tiles as raised rows
for k in range(7):
    t = (k + .5) / 7
    for s in (-1, 1):
        z = RZ + s * hd * (1 - t); y = RY + RISE * t + .09
        o = box('tiles%d%d' % (k, s), 0, y, z, RW - .1, .07, .12, mat('roof2', P['roof2']), .02)
        o.rotation_euler[0] = -s * math.atan2(RISE, hd)
box('ridge', 0, RY + RISE + .06, RZ, RW + .1, .14, .22, mat('roof2', P['roof2']), .03)
# gable ends in cream
for s in (-1, 1):
    bm = bmesh.new()
    a = bm.verts.new(G(s * hw * .985, RY, RZ - hd + .2)); b2 = bm.verts.new(G(s * hw * .985, RY, RZ + hd - .2)); c = bm.verts.new(G(s * hw * .985, RY + RISE * .9, RZ))
    bm.faces.new([a, b2, c]) if s > 0 else bm.faces.new([c, b2, a])
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.06)
    obj_from(bm, 'gable%d' % s, mat('cream', P['cream']))
    # round vent in the gable
    cyl('vent%d' % s, s * (hw + .02), RY + .42, RZ, .16, .05, mat('teal', P['teal']), 12).rotation_euler[1] = math.pi / 2
# striped awning valance: scallops in teal and cream
n = 18
for k in range(n):
    x = -RW / 2 + (k + .5) * RW / n
    m = mat('teal', P['teal']) if k % 2 == 0 else mat('stripe', P['stripe'])
    box('val%d' % k, x, RY - .12, RZ + hd + .03, RW / n, .3, .05, m, .01)
    cyl('sc%d' % k, x, RY - .27, RZ + hd + .03, RW / n / 2, .05, m, 10).rotation_euler[0] = math.pi / 2
# chimney with a cap
box('chim', -3.4, RY + RISE + .1, RZ - .9, .5, 1.1, .5, mat('plinth', P['plinth']), .04)
box('chimCap', -3.4, RY + RISE + .7, RZ - .9, .66, .1, .66, mat('trim', P['trim']), .02)
# sign board over the front with a cup emblem
box('sign', 0, RY + RISE * .5, RZ + hd + .12, 3.5, .55, .1, mat('cream', P['cream']), .04)
box('signRim', 0, RY + RISE * .5, RZ + hd + .09, 3.7, .7, .06, mat('teal', P['teal']), .03)
cyl('emCup', -1.45, RY + RISE * .5, RZ + hd + .19, .14, .05, mat('roof', P['roof']), 12).rotation_euler[0] = math.pi / 2
# name on the sign (text turned into a mesh)
bpy.ops.object.text_add(location=G(.2, RY + RISE * .5 - .13, RZ + hd + .18)); t = bpy.context.active_object
t.data.body = "QUOKKA CAFE"; t.data.size = .3; t.data.extrude = .015; t.data.align_x = 'CENTER'; t.rotation_euler = (math.pi / 2, 0, 0)
for o in list(S.collection.objects):
    if o == t: S.collection.objects.unlink(o)
col.objects.link(t); bpy.ops.object.select_all(action='DESELECT'); t.select_set(True); bpy.context.view_layer.objects.active = t
bpy.ops.object.convert(target='MESH'); t.data.materials.clear(); t.data.materials.append(mat('tealText', P['teal']))
# chalk menu board on a stand by the front
box('menu', 4.35, 1.05, -1.2, .7, .95, .06, mat('chalk', P['chalk']), .02)
box('menuRim', 4.35, 1.05, -1.23, .8, 1.05, .04, mat('wood', P['wood']), .02)
for k in range(4):
    box('menuLine%d' % k, 4.35, 1.3 - k * .17, -1.17, .44 - (k % 2) * .12, .03, .01, mat('white', P['white']), 0)
# string lights between the pillars
for k in range(15):
    t = k / 14; x = -W / 2 + .15 + t * (W - .3); y = RY - .45 - math.sin(t * math.pi) * .28
    blob('bulb%d' % k, x, y, RZ + hd - .05, .06, mat('lamp', P['lamp'], .4, P['lamp']), 1)
# potted plants at the corners
for x in (-5.0, 5.0):
    cyl('pot%g' % x, x, .62, -1.35, .3, .5, mat('roof', P['roof']), 10, .22)
    blob('bush%g' % x, x, 1.12, -1.35, .42, mat('green', P['green']), 1, .9)

# soft normals then join everything into one mesh per material on export
for o in col.objects:
    if o.type == 'MESH':
        o.select_set(True); bpy.context.view_layer.objects.active = o
for o in list(col.objects):
    bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
bpy.ops.object.select_all(action='SELECT'); bpy.context.view_layer.objects.active = col.objects[0]
bpy.ops.object.join()
cafe = bpy.context.view_layer.objects.active; cafe.name = 'KipCafe'
bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
tris = sum(len(p.vertices) - 2 for p in cafe.data.polygons)
print('tris', tris, 'materials', len(cafe.data.materials))

import os; os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=False, export_yup=True, export_apply=True)
print('glb', out, os.path.getsize(out))

if png:  # quick look render
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam)
    cam.location = G(7.5, 9, 9); S.camera = cam
    tg = bpy.data.objects.new('tg', None); S.collection.objects.link(tg); tg.location = G(0, 1.6, -3.2)
    tc = cam.constraints.new('TRACK_TO'); tc.target = tg; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); S.collection.objects.link(sun)
    sun.data.energy = 3.5; sun.rotation_euler = (math.radians(45), math.radians(-15), math.radians(20))
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = hexc('#bfe3ee'); w.node_tree.nodes['Background'].inputs[1].default_value = .9
    S.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'CYCLES'
    if S.render.engine == 'CYCLES': S.cycles.samples = 24; S.cycles.device = 'CPU'
    S.render.resolution_x, S.render.resolution_y = 960, 600; S.render.filepath = png
    bpy.ops.render.render(write_still=True); print('png', png)
