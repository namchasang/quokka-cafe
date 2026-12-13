from garage_lib import *
import math
# Blender coords: x forward, y side, z up; ground at z=0. 'Body' takes the player's paint colour in the game.

def car_wheel(x, y, z=0.2, R=0.2, w=0.16, white=False):
    bpy.ops.mesh.primitive_torus_add(major_radius=R - 0.065, minor_radius=0.075, major_segments=40, minor_segments=14,
                                     location=(x, y, z), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object; o.scale = (1, 1, w / 0.15); bpy.ops.object.transform_apply(scale=True); finish(o, 'Tyre')
    cyl_y(R - 0.08, w * 0.9, (x, y, z), 'White' if white else 'Rim', b=0.012)
    s = 1 if y > 0 else -1
    sphere(0.045, (x, y + s * w * 0.48, z), 'Rim', scale=(1, 0.5, 1), seg=16)

def ute_front(x0=0.0, tray=True):
    """cab + bonnet of a little Aussie ute, front at +x"""
    rbox((2.3, 1.02, 0.36), (x0, 0, 0.5), 'Body', b=0.12)
    rbox((0.9, 1.0, 0.55), (x0 + 0.3, 0, 0.98), 'Body', b=0.14)
    rbox((0.05, 0.84, 0.32), (x0 + 0.76, 0, 1.06), 'Glass', b=0.04); rbox((0.04, 0.8, 0.26), (x0 - 0.15, 0, 1.08), 'Glass', b=0.04)
    for s in (-1, 1):
        rbox((0.5, 0.03, 0.26), (x0 + 0.3, s * 0.5, 1.08), 'Glass', b=0.04)
        sphere(0.08, (x0 + 1.15, s * 0.34, 0.58), 'Light', scale=(0.4, 1.1, 0.8))
        sphere(0.05, (x0 - 1.16, s * 0.4, 0.6), 'Tail', scale=(0.4, 1, 1))
        car_wheel(x0 + 0.72, s * 0.48); car_wheel(x0 - 0.72, s * 0.48)
        rbox((0.06, 0.03, 0.1), (x0 + 0.55, s * 0.53, 0.98), 'Dark', b=0.02)  # mirrors
    rbox((0.1, 1.06, 0.1), (x0 + 1.17, 0, 0.42), 'Rim', b=0.04); rbox((0.1, 1.06, 0.1), (x0 - 1.17, 0, 0.42), 'Rim', b=0.04)
    rbox((0.04, 0.6, 0.12), (x0 + 1.16, 0, 0.56), 'Dark', b=0.03)  # grille
    for k in range(4): rbox((0.045, 0.56, 0.012), (x0 + 1.165, 0, 0.51 + k * 0.03), 'Rim', b=0.004)
    torus(0.12, 0.02, (x0 + 0.55, -0.22, 0.95), 'Dark', rot=(0, -1.0, 0))
    if tray:
        for s in (-1, 1): rbox((1.05, 0.06, 0.2), (x0 - 0.6, s * 0.48, 0.78), 'Body', b=0.03)
        rbox((0.06, 1.0, 0.22), (x0 - 1.12, 0, 0.78), 'Body', b=0.03)
        rbox((1.0, 0.92, 0.03), (x0 - 0.6, 0, 0.7), 'Dark', b=0.01)

# ================= ute + camper trailer =================
CUR[0] = 'utetrailer'
ute_front(0.0)
rbox((0.3, 0.36, 0.3), (-0.55, 0.15, 0.86), 'Crate', b=0.03)
rbox((0.3, 0.3, 0.22), (-0.75, -0.2, 0.82), 'Sack', b=0.04)
# tow bar
tube((-1.2, 0, 0.42), (-1.45, 0, 0.42), 0.03, 'Dark'); sphere(0.04, (-1.45, 0, 0.45), 'Rim', seg=12)
# drawbar A-frame
tube((-1.47, 0, 0.45), (-1.95, 0.3, 0.45), 0.03, 'Dark'); tube((-1.47, 0, 0.45), (-1.95, -0.3, 0.45), 0.03, 'Dark')
rbox((0.22, 0.4, 0.2), (-1.75, 0, 0.58), 'Rim', b=0.03)  # gas bottle box
for s in (-1, 1): cyl_y(0.07, 0.24, (-1.72, s * 0.08, 0.76), 'White', b=0.01) if False else cone(0.07, 0.07, 0.24, (-1.72, s * 0.09, 0.82), 'White', verts=16, b=0.01)
# trailer box
TX = -2.85
rbox((1.8, 1.04, 0.62), (TX, 0, 0.78), 'Cream', b=0.1)
rbox((1.82, 1.06, 0.1), (TX, 0, 0.5), 'Body', b=0.03)   # paint band at the foot
rbox((1.82, 1.06, 0.06), (TX, 0, 0.98), 'Body', b=0.02)  # paint stripe
# pop-top canvas roof
rbox((1.7, 0.98, 0.12), (TX, 0, 1.14), 'White', b=0.05)
rbox((1.6, 0.94, 0.3), (TX, 0, 1.35), 'Sail', b=0.05)
rbox((1.72, 1.0, 0.08), (TX, 0, 1.53), 'White', b=0.04)
for s in (-1, 1):
    rbox((0.5, 0.03, 0.2), (TX + 0.2, s * 0.48, 1.35), 'Glass', b=0.03)  # mesh windows
    car_wheel(TX - 0.1, s * 0.56, R=0.22, w=0.14)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.27, minor_radius=0.03, major_segments=32, minor_segments=8, location=(TX - 0.1, s * 0.6, 0.24), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object; cut(o, lambda c: c.z < 0.24 - 0.001); finish(o, 'Dark')  # mudguard
rbox((0.05, 0.36, 0.5), (TX - 0.91, 0, 0.75), 'Wood', b=0.02)  # rear kitchen hatch
for k in range(3): rbox((0.06, 0.32, 0.01), (TX - 0.94, 0, 0.6 + k * 0.15), 'WoodDark', b=0.003)
rbox((0.03, 0.4, 0.5), (TX + 0.2, 0.53, 0.74), 'Wood', b=0.02)  # door
sphere(0.02, (TX + 0.1, 0.55, 0.74), 'Rim', seg=10)
rbox((1.0, 0.05, 0.05), (TX, 0.6, 1.14), 'Awning', b=0.02)  # rolled awning
for s in (-1, 1): sphere(0.045, (TX - 0.91, s * 0.4, 0.55), 'Tail', scale=(0.4, 1, 1))
tube((TX - 0.6, -0.45, 0.45), (TX - 0.6, -0.45, 0.02), 0.025, 'Rim')  # jockey legs
tube((TX + 0.6, -0.45, 0.45), (TX + 0.6, -0.45, 0.02), 0.025, 'Rim')

# ================= camper ute (slide-on camper on the tray) =================
CUR[0] = 'camperute'
ute_front(0.0, tray=False)
for s in (-1, 1): rbox((1.05, 0.06, 0.2), (-0.6, s * 0.48, 0.78), 'Body', b=0.03)
rbox((1.25, 1.08, 0.66), (-0.6, 0, 1.06), 'Cream', b=0.1)            # camper box on the tray
rbox((0.62, 1.02, 0.36), (0.12, 0, 1.46), 'Cream', b=0.12)          # luton over the cab
rbox((1.27, 1.1, 0.07), (-0.6, 0, 0.82), 'Body', b=0.02)            # paint band
rbox((0.64, 1.04, 0.06), (0.12, 0, 1.33), 'Body', b=0.02)
rbox((0.03, 0.4, 0.2), (0.43, 0, 1.46), 'Glass', b=0.03)            # luton window
for s in (-1, 1):
    rbox((0.45, 0.03, 0.22), (-0.45, s * 0.55, 1.18), 'Glass', b=0.03)
    sphere(0.04, (-1.22, s * 0.42, 0.62), 'Tail', scale=(0.4, 1, 1))
rbox((0.03, 0.42, 0.56), (-1.23, 0, 1.05), 'Wood', b=0.02)           # back door
rbox((0.03, 0.22, 0.18), (-1.25, 0, 1.18), 'Glass', b=0.02)
rbox((0.12, 0.42, 0.05), (-1.32, 0, 0.52), 'Rim', b=0.02)            # step
for x in (-0.95, -0.25): rbox((0.04, 0.9, 0.05), (x, 0, 1.42), 'Rim', b=0.015)  # roof rails
rbox((0.8, 0.55, 0.06), (-0.6, 0, 1.47), 'Dark', b=0.02)             # solar panel
for k in range(4): rbox((0.004, 0.53, 0.065), (-0.9 + k * 0.2, 0, 1.47), 'Rim', b=0.001)
rbox((0.9, 0.05, 0.05), (-0.6, 0.57, 1.36), 'Awning', b=0.02)        # rolled awning
cyl_y(0.12, 0.26, (-0.95, -0.62, 1.05), 'Rim', b=0.01)                  # water tank

# ================= round city hatch (two-tone, white roof) =================
CUR[0] = 'hatch'
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=40, ring_count=20, location=(0, 0, 0.52))
o = bpy.context.object; o.scale = (0.98, 0.52, 0.3); bpy.ops.object.transform_apply(scale=True)
for v in o.data.vertices:  # boxier sides, flat bottom
    v.co.y = max(-0.5, min(0.5, v.co.y * 1.18))
    if v.co.z < 0.36: v.co.z = 0.36
finish(o, 'Body'); bevel(o, 0.02, 2)
rbox((0.9, 0.8, 0.3), (-0.14, 0, 0.92), 'Glass', b=0.06)          # glasshouse (tinted)
rbox((1.0, 0.88, 0.07), (-0.14, 0, 1.1), 'White', b=0.035)         # white roof
for s in (-1, 1):
    for x in (0.29, -0.57): rbox((0.06, 0.05, 0.3), (x, s * 0.4, 0.92), 'White', b=0.02)   # pillars
    sphere(0.1, (0.9, s * 0.32, 0.66), 'Light', scale=(0.45, 1, 1)); torus(0.1, 0.02, (0.9, s * 0.32, 0.66), 'Rim', rot=(0, math.pi / 2, 0))
    sphere(0.045, (-0.97, s * 0.38, 0.62), 'Tail', scale=(0.4, 1, 1.3))
    car_wheel(0.58, s * 0.44, R=0.19, w=0.14, white=True); car_wheel(-0.6, s * 0.44, R=0.19, w=0.14, white=True)
    sphere(0.05, (0.38, s * 0.5, 0.86), 'Body', scale=(0.6, 0.4, 0.5))  # mirrors
    rbox((0.28, 0.02, 0.012), (0.1, s * 0.515, 0.72), 'Rim', b=0.003)    # door handle line
rbox((0.6, 0.06, 0.02), (0.5, 0.14, 0.82), 'White', b=0.01); rbox((0.6, 0.06, 0.02), (0.5, -0.14, 0.82), 'White', b=0.01)  # bonnet stripes
rbox((0.08, 1.0, 0.09), (0.98, 0, 0.42), 'Chrome', b=0.04); rbox((0.08, 1.0, 0.09), (-1.0, 0, 0.42), 'Chrome', b=0.04)
rbox((0.03, 0.34, 0.12), (0.97, 0, 0.56), 'Dark', b=0.03)
for k in range(3): rbox((0.035, 0.3, 0.012), (0.975, 0, 0.52 + k * 0.035), 'Chrome', b=0.004)
rbox((0.5, 0.36, 0.05), (-0.15, 0, 1.2), 'Rim', b=0.02)  # roof rack
rbox((0.4, 0.3, 0.12), (-0.15, 0, 1.28), 'Sack', b=0.04)

# ================= big touring bike =================
def moto_wheel(x, r, w=0.11, white=False, disc=True):
    bpy.ops.mesh.primitive_torus_add(major_radius=r - 0.06, minor_radius=0.06, major_segments=40, minor_segments=12,
                                     location=(x, 0, r), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object; o.scale = (1, 1, w / 0.12); bpy.ops.object.transform_apply(scale=True); finish(o, 'Tyre')
    if white: torus(r - 0.09, 0.018, (x, 0.04, r), 'White', rot=(math.pi / 2, 0, 0), seg=40, mseg=6); torus(r - 0.09, 0.018, (x, -0.04, r), 'White', rot=(math.pi / 2, 0, 0), seg=40, mseg=6)
    cyl_y(r - 0.12, 0.05, (x, 0, r), 'Dark', b=0.006)
    for k in range(5):
        a = k * 2 * math.pi / 5
        rbox((0.02, 0.05, r - 0.12), (x + math.sin(a) * (r - 0.12) / 2, 0, r + math.cos(a) * (r - 0.12) / 2), 'Rim', b=0.006, rot=(0, a, 0))
    cyl_y(0.05, 0.12, (x, 0, r), 'Rim', b=0.01)
    if disc: cyl_y(r * 0.55, 0.012, (x, 0.07, r), 'Chrome', b=0.003); rbox((0.1, 0.04, 0.08), (x - 0.12, 0.09, r + 0.12), 'Red', b=0.015)

CUR[0] = 'bigbike'
FX, RX, R = 0.85, -0.82, 0.36
moto_wheel(FX, R); moto_wheel(RX, R, w=0.14)
for s in (-1, 1): tube((FX, s * 0.09, R), (FX - 0.28, s * 0.1, 1.08), 0.032, 'Chrome')   # forks
bpy.ops.mesh.primitive_torus_add(major_radius=R + 0.03, minor_radius=0.03, major_segments=32, minor_segments=8, location=(FX, 0, R), rotation=(math.pi / 2, 0, 0))
o = bpy.context.object; o.scale = (1, 1, 2.6); bpy.ops.object.transform_apply(scale=True); cut(o, lambda c: c.z < R + 0.06 or c.x < FX - 0.25); finish(o, 'Body')  # front mudguard
rbox((0.7, 0.34, 0.42), (0.0, 0, 0.62), 'Engine', b=0.08)             # engine block
for s in (-1, 1): cyl_y(0.14, 0.08, (0.02, s * 0.2, 0.6), 'Chrome', b=0.02)   # boxer heads
rbox((0.62, 0.4, 0.26), (0.18, 0, 1.0), 'Body', b=0.12)               # tank
rbox((0.4, 0.62, 0.5), (0.62, 0, 1.0), 'Body', b=0.16)                # fairing
rbox((0.05, 0.48, 0.34), (0.68, 0, 1.38), 'GlassBlue', b=0.04, rot=(0, -0.35, 0))  # screen
sphere(0.09, (0.84, 0, 0.98), 'Light', scale=(0.45, 1.3, 0.8))
rbox((0.7, 0.36, 0.12), (-0.38, 0, 1.0), 'Dark', b=0.05)              # seat
rbox((0.3, 0.38, 0.18), (-0.66, 0, 1.12), 'Dark', b=0.06)             # pillion back
for s in (-1, 1):
    rbox((0.62, 0.2, 0.38), (-0.6, s * 0.34, 0.75), 'Body', b=0.08)  # panniers
    rbox((0.6, 0.21, 0.04), (-0.6, s * 0.345, 0.86), 'Dark', b=0.01)
    tube((0.1, s * 0.14, 0.38), (-0.9, s * 0.2, 0.42), 0.04, 'Chrome')   # exhausts
    tube((0.45, s * 0.1, 1.2), (0.38, s * 0.42, 1.22), 0.016, 'Dark'); sphere(0.03, (0.38, s * 0.44, 1.22), 'Grip', seg=10)  # bars
    sphere(0.05, (0.55, s * 0.36, 1.2), 'Dark', scale=(0.6, 1, 0.6))  # mirrors
    tube((0.02, s * 0.2, 0.42), (-0.1, s * 0.24, 0.42), 0.02, 'Dark')  # footpegs
sphere(0.05, (-0.98, 0, 0.98), 'Tail', scale=(0.4, 1.4, 0.6))
rbox((0.35, 0.36, 0.05), (-0.7, 0, 0.92), 'Dark', b=0.02)             # tail rack
tube((RX, 0.12, R), (-0.05, 0.12, 0.5), 0.03, 'Dark'); tube((RX, -0.12, R), (-0.05, -0.12, 0.5), 0.03, 'Dark')  # swingarm

# ================= cruiser motorbike =================
CUR[0] = 'chopper'
FX, RX = 1.0, -0.82
moto_wheel(FX, 0.33, w=0.09, white=True); moto_wheel(RX, 0.35, w=0.16, white=True, disc=False)
for s in (-1, 1): tube((FX, s * 0.08, 0.33), (FX - 0.42, s * 0.09, 1.08), 0.026, 'Chrome')   # raked forks
for k, (xx, zz) in enumerate(((0.55, 0.5), (0.15, 0.32))): pass
tube((0.55, 0, 1.0), (0.0, 0, 0.3), 0.03, 'Dark'); tube((0.0, 0, 0.3), (0.55, 0, 0.32), 0.03, 'Dark'); tube((0.55, 0, 0.32), (0.62, 0, 0.98), 0.03, 'Dark'); tube((0.55, 0, 1.0), (-0.3, 0, 0.82), 0.03, 'Dark')   # frame
sphere(0.2, (0.28, 0, 0.92), 'Body', scale=(1.6, 0.75, 0.75))           # teardrop tank
rbox((0.06, 0.3, 0.02), (0.3, 0, 1.06), 'Chrome', b=0.01)              # tank strip
for s in (-1, 1):
    tube((0.0, 0, 0.42), (0.12 + s * 0.12, 0, 0.78), 0.075, 'Chrome', verts=16)   # V-twin cylinders
    for k in range(5): torus(0.08, 0.012, (0.04 + s * 0.06 + k * 0.024 * s, 0, 0.5 + k * 0.06), 'Engine', rot=(0, -s * 0.4, 0), seg=16, mseg=6)
    tube((0.05, s * 0.13, 0.36), (-1.05, s * 0.18, 0.3), 0.04, 'Chrome')   # long pipes
    tube((FX - 0.4, s * 0.06, 1.12), (FX - 0.52, s * 0.4, 1.38), 0.016, 'Chrome'); sphere(0.03, (FX - 0.52, s * 0.42, 1.38), 'Grip', seg=10)  # ape bars
    tube((0.5, 0, 0.33), (0.5, s * 0.3, 0.34), 0.022, 'Dark')       # forward pegs
rbox((0.42, 0.36, 0.1), (-0.3, 0, 0.82), 'Saddle', b=0.05)                # low saddle
rbox((0.22, 0.26, 0.22), (-0.55, 0, 0.92), 'Saddle', b=0.06)
for k in range(6): sphere(0.012, (-0.45 + k * 0.06, 0.18, 0.84), 'Chrome', seg=8)
bpy.ops.mesh.primitive_torus_add(major_radius=0.4, minor_radius=0.07, major_segments=32, minor_segments=8, location=(RX, 0, 0.35), rotation=(math.pi / 2, 0, 0))
o = bpy.context.object; o.scale = (1, 1, 2.0); bpy.ops.object.transform_apply(scale=True); cut(o, lambda c: c.z < 0.42 or c.x > RX + 0.2); finish(o, 'Body')   # deep rear fender
sphere(0.1, (FX - 0.36, 0, 1.0), 'Chrome', scale=(0.6, 1, 1)); sphere(0.08, (FX - 0.3, 0, 1.0), 'Light', scale=(0.4, 1, 1))
sphere(0.04, (RX - 0.42, 0, 0.62), 'Tail', scale=(0.4, 1.2, 0.8))
for s in (-1, 1): rbox((0.22, 0.12, 0.2), (-0.62, s * 0.3, 0.62), 'Saddle', b=0.04)   # leather saddlebags

export('/home/claude/blender/vehicles3.glb', cap=1400)
