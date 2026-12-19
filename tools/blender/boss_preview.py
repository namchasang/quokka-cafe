# Contact sheet of a boss GLB from 8 directions + key clip frames (QA for the contract's "check before handing over"). Usage: boss_preview.py <glb> <out.png> [clip frame]
import bpy, sys, math, os
from mathutils import Vector
glb, out = sys.argv[1], sys.argv[2]
clipn = sys.argv[3] if len(sys.argv) > 3 else None; fr = float(sys.argv[4]) if len(sys.argv) > 4 else 0
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
if clipn:
    a = bpy.data.actions.get(clipn) or next(x for x in bpy.data.actions if x.name.startswith(clipn))
    arm.animation_data_create(); arm.animation_data.action = a; bpy.context.scene.frame_set(int(fr))
sc = bpy.context.scene; sc.render.engine = 'BLENDER_WORKBENCH'
sh = sc.display.shading; sh.light = 'STUDIO'; sh.color_type = 'VERTEX'; sh.show_object_outline = True
sc.render.resolution_x = 360; sc.render.resolution_y = 300; sc.render.film_transparent = False
w = bpy.data.worlds.new('w'); w.color = (.72,.86,.92); sc.world = w
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
mn = Vector((1e9,)*3); mx = Vector((-1e9,)*3)
for o in meshes:
    for c in o.bound_box:
        v = o.matrix_world @ Vector(c); mn = Vector(map(min, mn, v)); mx = Vector(map(max, mx, v))
ctr = (mn+mx)/2; size = max(mx-mn)
print('bbox', [round(x,2) for x in (mx-mn)])
from PIL import Image
tiles = []
for i in range(8):
    ang = i*math.pi/4 + math.pi    # glTF front (+Z) is Blender -Y; i=0 looks at the front
    cam.location = ctr + Vector((math.sin(ang)*size*1.5, math.cos(ang)*size*1.5, size*.55)); 
    cam.rotation_euler = (ctr - cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO'; cam.data.ortho_scale = size*1.15
    sc.render.filepath = '/tmp/_bp%d.png' % i; bpy.ops.render.render(write_still=True)
    tiles.append(Image.open('/tmp/_bp%d.png' % i).convert('RGB'))
W,H = tiles[0].size; sheet = Image.new('RGB',(W*4,H*2))
for i,t in enumerate(tiles): sheet.paste(t,((i%4)*W,(i//4)*H))
sheet.save(out)
