import bpy as b, json, math
from pathlib import Path
d=Path.cwd()
b.context.preferences.filepaths.save_version=0
scene=b.context.scene
scene.render.fps=60
scene.frame_start=0
scene.frame_end=300
b.ops.object.select_all(action='SELECT')
b.ops.object.delete()
objects=[]
materials={}
for a in json.loads((d/'sylvara-rig.json').read_text()):
 if 'type' in a:
  k=a['type']
  if k==0:b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10)
  elif k==1:
   b.ops.mesh.primitive_ico_sphere_add(subdivisions=1)
  else:
   b.ops.mesh.primitive_cone_add(vertices=10,radius1=.035,radius2=1,depth=2)
   b.context.object.data.transform(__import__('mathutils').Matrix.Rotation(-math.pi/2,4,'X'))
  o=b.context.object
  if k!=1:b.ops.object.shade_smooth()
  c=a['c']
  if c not in materials:
   mat=b.data.materials.new(hex(c))
   mat.diffuse_color=[((c>>p&255)/255)**2.2 for p in (16,8,0)]+[1]
   mat.metallic=.66 if c==0xf2ad55 else .22
   mat.roughness=.32
   materials[c]=mat
  o.data.materials.append(materials[c])
 else:b.ops.object.empty_add(type='PLAIN_AXES');o=b.context.object;o.empty_display_size=.12
 objects.append(o)
 o.name=a['name']
 if a['p']>=0:o.parent=objects[a['p']]
 o.location=a['x'];o.scale=a['s'];o.rotation_euler=a['r']
 for f,x,r in a['keys']:
  o.location=x;o.rotation_euler=r
  for prop in ('location','rotation_euler'):o.keyframe_insert(data_path=prop,frame=f)
objects[0].rotation_euler.x=math.pi/2
for f,n in [(0,'Idle'),(60,'Walk'),(156,'Charge'),(228,'Strike'),(240,'Defeat')]:scene.timeline_markers.new(n,frame=f)
scene.frame_set(0)
b.ops.wm.save_as_mainfile(filepath=str(d/'Sylvara.blend'))
b.ops.export_scene.gltf(filepath=str(d/'Sylvara.glb'),export_animation_mode='SCENE',export_frame_step=4)
