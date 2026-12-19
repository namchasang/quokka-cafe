# Shared helpers for the boss models (WO-4). Rigid-part toon monsters: every part is weighted 100% to one bone,
# merged into one mesh with vertex colours + 2 materials (Body, Glow), one armature, shared clip names (contract section 8).
# Blender: Z up, the monster faces -Y (glTF +Z after export). Bones are vertical so local X = pitch, local Y = yaw, local Z = -roll about Y.
import bpy, math, bmesh
from mathutils import Vector, Quaternion, Euler

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    P.clear(); BONES.clear(); ACTS.clear()
P = []; BONES = {}; ACTS = {}

def hexc(h):
    r,g,b = ((h>>16)&255)/255.0, ((h>>8)&255)/255.0, (h&255)/255.0
    f = lambda c: c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4   # sRGB -> linear for the colour attribute
    return (f(r), f(g), f(b), 1.0)

def bone(name, parent, head, length=.3):
    BONES[name] = (parent, Vector(head), length)

def _paint(o, col):
    me = o.data
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    c = hexc(col)
    for i in range(len(me.vertices)): ca.data[i].color = c

def _fin(o, bn, col, glow=False):
    for p in o.data.polygons: p.use_smooth = True
    _paint(o, col)
    vg = o.vertex_groups.new(name=bn)
    vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    o['glow'] = glow
    P.append(o); return o

def ell(loc, scl, bn, col, rot=(0,0,0), seg=12, rings=8, glow=False):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = scl; bpy.ops.object.transform_apply(scale=True, rotation=True)
    return _fin(o, bn, col, glow)

def box(loc, scl, bn, col, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = scl; bpy.ops.object.transform_apply(scale=True, rotation=True)
    m = o.modifiers.new('b','BEVEL'); m.width=min(scl)*.25; m.segments=2; bpy.ops.object.modifier_apply(modifier='b')
    return _fin(o, bn, col)

def aim(o, d):
    o.rotation_mode='QUATERNION'; o.rotation_quaternion = Vector((0,0,1)).rotation_difference(Vector(d).normalized())
    bpy.ops.object.transform_apply(rotation=True)

def cone(base, tip, r, bn, col, verts=6, glow=False, r2=0.0):
    a, b = Vector(base), Vector(tip); d = b-a
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=d.length, location=(a+b)/2)
    o = bpy.context.object; aim(o, d)
    return _fin(o, bn, col, glow)

def tube(p1, p2, r1, r2, bn, col, verts=8):
    return cone(p1, p2, r1, bn, col, verts=verts, r2=r2)

def build(name):
    # armature
    bpy.ops.object.armature_add(enter_editmode=True, location=(0,0,0))
    arm = bpy.context.object; arm.name = name+'_rig'
    ab = arm.data.edit_bones; ab.remove(ab[0])
    for n,(par,head,ln) in BONES.items():
        e = ab.new(n); e.head = head; e.tail = head + Vector((0,0,ln))
    for n,(par,head,ln) in BONES.items():
        if par: ab[n].parent = ab[par]
    bpy.ops.object.mode_set(mode='OBJECT')
    # merge parts
    bpy.ops.object.select_all(action='DESELECT')
    for o in P: o.select_set(True)
    bpy.context.view_layer.objects.active = P[0]
    # materials: Body + Glow by flag, set per polygon before join
    body = bpy.data.materials.new('Body'); glow = bpy.data.materials.new('Glow')
    for o in P:
        o.data.materials.clear(); o.data.materials.append(body); o.data.materials.append(glow)
        if o.get('glow'):
            for p in o.data.polygons: p.material_index = 1
    bpy.ops.object.join()
    mesh = bpy.context.object; mesh.name = name
    mod = mesh.modifiers.new('Armature','ARMATURE'); mod.object = arm
    mesh.parent = arm
    tris = sum(len(p.vertices)-2 for p in mesh.data.polygons)
    return arm, mesh, tris

# ---- animation helpers: rotations given as (pitch, yaw, roll) in radians about world X / Z / Y at the bone head
def kf(arm, act, bn, frames):
    pb = arm.pose.bones[bn]; pb.rotation_mode='XYZ'
    for f, rot, loc in frames:
        pb.rotation_euler = Euler((rot[0], rot[1], -rot[2]) if rot else (0,0,0))
        pb.location = Vector(loc) if loc else Vector((0,0,0))
        pb.keyframe_insert('rotation_euler', frame=f, group=bn)
        pb.keyframe_insert('location', frame=f, group=bn)

def clip(arm, name, length, tracks, loop=True):
    """tracks: {bone: [(frame,(pitch,yaw,roll),(lx,ly,lz) or None), ...]}. Bones with no track stay at rest."""
    act = bpy.data.actions.new(name); act.use_fake_user = True
    if not arm.animation_data: arm.animation_data_create()
    arm.animation_data.action = act
    for pb in arm.pose.bones:
        pb.rotation_euler = Euler((0,0,0)); pb.location = Vector((0,0,0))
    # key every bone at 0 and end so clips never leave stale poses
    for bn in arm.pose.bones.keys():
        t = tracks.get(bn)
        if not t: t = [(0,(0,0,0),None),(length,(0,0,0),None)]
        kf(arm, act, bn, t)
    act.frame_range = (0, length)
    if loop:
        for fc in act.fcurves if hasattr(act,'fcurves') else []:
            m = fc.modifiers.new('CYCLES')
    ACTS[name] = act
    return act

def L(dx=0,dy=0,dz=0):
    """world move -> bone-local (vertical bones: local X=world X, Y=world Z, Z=-world Y)"""
    return (dx,dz,-dy)

def W(n, fn, k=8):
    """sample fn(phase)->(rot) or (rot,loc) k times over n frames (closed loop)"""
    out=[]
    for i in range(k+1):
        r=fn(2*math.pi*i/k)
        rot,loc=(r if (isinstance(r,tuple) and len(r)==2 and isinstance(r[0],tuple)) else (r,None))
        out.append((round(n*i/k),rot,loc))
    return out

def sway(f0, f1, amp, n, phase=0.0, base=0.0):
    """sine keyframes (pitch,yaw,roll lists allowed through a lambda)"""
    return [(f0+(f1-f0)*i/n, amp(math.sin(2*math.pi*i/n+phase)), None) for i in range(n+1)]

def export(arm, mesh, path):
    # one NLA-free export of every action
    for o in bpy.data.objects: o.select_set(False)
    arm.select_set(True); mesh.select_set(True)
    arm.animation_data.action = None
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True,
        export_animations=True, export_animation_mode='ACTIONS', export_apply=False,
        export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True, export_all_vertex_colors=True,
        export_materials='EXPORT', export_force_sampling=True, export_optimize_animation_size=True)
