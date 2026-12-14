import bpy, bmesh, math
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
MATS = {}
def M(name):
    if name not in MATS:
        MATS[name] = bpy.data.materials.new(name)
    return MATS[name]

CUR=['']
def finish(o, mat, smooth=True):
    o['grp']=CUR[0]
    o.data.materials.append(M(mat))
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o

def bevel(o, w, seg=4):
    m = o.modifiers.new('bev', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'
    m.harden_normals = False
    return o

def rbox(size, loc, mat, b=0.015, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if min(size) >= 0.025: bevel(o, min(b, min(size) * 0.45), 3 if min(size) > 0.08 else 2)
    return finish(o, mat, smooth=min(size) >= 0.025)

def tube(p1, p2, r, mat, verts=24, cap=True):
    a, b = Vector(p1), Vector(p2); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, vertices=verts, location=(a + b) / 2)
    o = bpy.context.object
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    if cap: bevel(o, r * 0.45, 3)
    return finish(o, mat)

def cyl_y(r, depth, loc, mat, verts=32, b=0.006):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, vertices=verts, location=loc, rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object; bevel(o, b, 3); return finish(o, mat)

def wheel(x, z, r):
    bpy.ops.mesh.primitive_torus_add(major_radius=r - 0.035, minor_radius=0.036, major_segments=56, minor_segments=18,
                                     location=(x, 0, z), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object
    # flatten the tyre sideways a little
    o.scale = (1, 1, 0.85); bpy.ops.object.transform_apply(scale=True)
    finish(o, 'Tyre')
    cyl_y(r - 0.06, 0.05, (x, 0, z), 'Rim', b=0.008)
    cyl_y(r - 0.075, 0.056, (x, 0, z), 'Dark', b=0.004)
    cyl_y(0.032, 0.075, (x, 0, z), 'Rim')
    for i in range(5):
        a = i * 2 * math.pi / 5
        rbox((0.016, 0.03, r - 0.07), (x + math.sin(a) * (r - 0.07) / 2, 0, z + math.cos(a) * (r - 0.07) / 2), 'Rim', b=0.006, rot=(0, a, 0))

def fender(x, z, r, mat):
    bpy.ops.mesh.primitive_torus_add(major_radius=r + 0.025, minor_radius=0.03, major_segments=48, minor_segments=12,
                                     location=(x, 0, z), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object
    o.scale = (1, 1, 1.9); bpy.ops.object.transform_apply(scale=True)
    bm = bmesh.new(); bm.from_mesh(o.data)
    kill = [v for v in bm.verts if v.co.z < -0.0 or v.co.x > 0.06]
    bmesh.ops.delete(bm, geom=kill, context='VERTS'); bm.to_mesh(o.data); bm.free()
    return finish(o, mat)


def join_by_material(prefix=''):
    groups={}
    for o in list(bpy.data.objects):
        if o.type!='MESH' or not o.data.materials: continue
        groups.setdefault((o.get('grp',''),o.data.materials[0].name),[]).append(o)
    for (g,m),objs in groups.items():
        for o in objs:
            bpy.context.view_layer.objects.active=o
            for mod in list(o.modifiers):
                try: bpy.ops.object.modifier_apply(modifier=mod.name)
                except RuntimeError: o.modifiers.remove(mod)   # a zero-width bevel is disabled and cannot be applied
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]
        if len(objs)>1: bpy.ops.object.join()
        objs[0].name=(g+'__' if g else '')+m

def cone(r1,r2,depth,loc,mat,verts=32,rot=(0,0,0),b=0.0):
    bpy.ops.mesh.primitive_cone_add(radius1=r1,radius2=r2,depth=depth,vertices=verts,location=loc,rotation=rot)
    o=bpy.context.object
    if b: bevel(o,b,3)
    return finish(o,mat)
def sphere(r,loc,mat,scale=(1,1,1),seg=24,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=seg,ring_count=max(8,seg//2),location=loc,rotation=rot)
    o=bpy.context.object;o.scale=scale;bpy.ops.object.transform_apply(scale=True);return finish(o,mat)
def torus(R,r,loc,mat,rot=(0,0,0),scale=(1,1,1),seg=40,mseg=12):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=seg,minor_segments=mseg,location=loc,rotation=rot)
    o=bpy.context.object;o.scale=scale;bpy.ops.object.transform_apply(scale=True);return finish(o,mat)
def ctube(pts,r,mat,res=12):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=3;cu.use_fill_caps=True
    sp=cu.splines.new('NURBS');sp.points.add(len(pts)-1)
    for p,c in zip(sp.points,pts):p.co=(*c,1)
    sp.use_endpoint_u=True;sp.order_u=min(4,len(pts));sp.resolution_u=res
    o=bpy.data.objects.new('c',cu);bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.convert(target='MESH');o=bpy.context.object;return finish(o,mat)
def cut(o,fn):
    bm=bmesh.new();bm.from_mesh(o.data);k=[v for v in bm.verts if fn(v.co)]
    bmesh.ops.delete(bm,geom=k,context='VERTS');bm.to_mesh(o.data);bm.free();return o
def export(path, cap=1000):
    join_by_material()
    for o in bpy.data.objects:
        n=len(o.data.polygons)
        if n>cap:
            m=o.modifiers.new('d','DECIMATE');m.ratio=max(.3,cap/n)
            bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d')
    import os
    d=os.path.join(os.path.dirname(path),'split');os.makedirs(d,exist_ok=True)
    grps=sorted(set(o.name.split('__')[0] for o in bpy.data.objects if '__' in o.name))
    for g in grps:
        bpy.ops.object.select_all(action='DESELECT')
        for o in bpy.data.objects:
            if o.name.startswith(g+'__'): o.select_set(True)
        bpy.ops.export_scene.gltf(filepath=os.path.join(d,g+'.glb'),use_selection=True,export_format='GLB',export_apply=True,export_yup=True,export_texcoords=False,export_materials='EXPORT')
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True,export_yup=True,export_texcoords=False,export_materials='EXPORT')
    print('OBJECTS',len(bpy.data.objects))
