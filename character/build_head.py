"""Stylized (Pixar/Disney-leaning) male head, built procedurally with Blender's bpy.

Run:  python build_head.py <out_dir>
Outputs: head.blend plus front.png / three_quarter.png / side.png.

Face is built BEFORE hair on purpose: hair strands are rooted on the scalp
surface, so reshaping the head afterwards would force a regroom.
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "out")
OUT.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def smooth(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def gauss(d2, s):
    return math.exp(-d2 / (2 * s * s))


# ---------------------------------------------------------------- skull/face
# Blender: face looks toward -Y, +Z up, units ~ head height 2.2
bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=64, radius=1.0)
head = bpy.context.active_object
head.name = "Head"
me = head.data
for v in me.vertices:
    x, y, z = v.co
    # base proportions: slightly taller than wide, a touch deep
    x *= 0.88
    y *= 0.98
    z *= 1.10
    front = max(0.0, -y)  # 0 at back, ~1 at face front

    # --- jaw: taper below the cheeks into a squared, strong chin (heroic male)
    low = smooth((0.05 - z) / 1.0)
    x *= 1.0 - 0.30 * low
    y *= 1.0 - 0.10 * low * (1 if y > 0 else 0)  # tuck the back of the jaw
    if z < -0.15 and y < 0:
        chin = smooth((-z - 0.15) / 0.75)
        y -= 0.10 * chin                       # chin projects forward
        z -= 0.10 * chin * gauss(x * x, 0.35)  # and drops, slight cleft shape
    # flatten the underside of the chin for a squarer jaw
    if z < -0.95:
        z = -0.95 - (z + 0.95) * 0.35

    # --- brow ridge
    if y < 0:
        y -= 0.07 * front * gauss((z - 0.20) ** 2, 0.12) * gauss(x * x, 0.55)
    # --- eye sockets (shallow)
    for sx in (-1, 1):
        d2 = (x - sx * 0.30) ** 2 + (z - 0.12) ** 2
        if y < 0:
            y += 0.06 * front * gauss(d2, 0.11)
    # --- cheekbones: pronounced, tapering to a jaw
    for sx in (-1, 1):
        d2 = (x - sx * 0.52) ** 2 + (z + 0.12) ** 2 + (y + 0.55) ** 2
        x += sx * 0.035 * gauss(d2, 0.20)
        if y < 0:
            y -= 0.03 * gauss(d2, 0.20)
    # --- subtle cheek hollow under the cheekbone for a defined face
    for sx in (-1, 1):
        d2 = (x - sx * 0.45) ** 2 + (z + 0.45) ** 2
        if y < 0:
            y += 0.04 * front * gauss(d2, 0.15)
    # --- mouth area pushes out a little (muzzle)
    if y < 0:
        y -= 0.05 * front * gauss((z + 0.50) ** 2, 0.14) * gauss(x * x, 0.22)
    v.co = (x, y, z)

me.update()
bpy.ops.object.shade_smooth()
sub = head.modifiers.new("Subsurf", "SUBSURF")
sub.levels = 1
sub.render_levels = 2


def add_ellipsoid(name, loc, scale, rot=(0, 0, 0), seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=seg, ring_count=seg // 2, radius=1.0, location=loc, rotation=rot
    )
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.shade_smooth()
    return o


# ---------------------------------------------------------------- materials
def skin_mat():
    m = bpy.data.materials.new("Skin")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.62, 0.40, 0.29, 1)
    b.inputs["Roughness"].default_value = 0.5
    b.inputs["Subsurface Weight"].default_value = 0.25
    b.inputs["Subsurface Radius"].default_value = (1.0, 0.35, 0.2)
    b.inputs["Subsurface Scale"].default_value = 0.05
    return m


def simple_mat(name, color, rough=0.4):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = color
    b.inputs["Roughness"].default_value = rough
    return m


SKIN = skin_mat()
head.data.materials.append(SKIN)

# ---------------------------------------------------------------- features
# Nose: bridge + tip + nostril wings
nose_bridge = add_ellipsoid("NoseBridge", (0, -0.90, 0.02), (0.075, 0.12, 0.30), (math.radians(-12), 0, 0))
nose_tip = add_ellipsoid("NoseTip", (0, -1.04, -0.27), (0.13, 0.13, 0.12))
for sx in (-1, 1):
    add_ellipsoid(f"Nostril{sx}", (sx * 0.095, -0.97, -0.29), (0.075, 0.09, 0.075))

# Lips: slightly full, soft smile
upper = add_ellipsoid("UpperLip", (0, -0.935, -0.52), (0.22, 0.07, 0.045))
lower = add_ellipsoid("LowerLip", (0, -0.925, -0.60), (0.20, 0.07, 0.05))
for o, c in ((upper, (0.50, 0.25, 0.22, 1)), (lower, (0.52, 0.27, 0.24, 1))):
    o.data.materials.append(simple_mat(o.name + "Mat", c, 0.45))

# Eyes: large, expressive (stylized proportion)
EYE_X, EYE_Z, EYE_Y = 0.30, 0.12, -0.80
for sx in (-1, 1):
    sclera = add_ellipsoid(f"Eye{sx}", (sx * EYE_X, EYE_Y, EYE_Z), (0.145, 0.12, 0.14))
    sclera.data.materials.append(simple_mat("Sclera", (0.92, 0.90, 0.86, 1), 0.2))
    iris = add_ellipsoid(f"Iris{sx}", (sx * EYE_X, EYE_Y - 0.085, EYE_Z), (0.085, 0.05, 0.085))
    iris.data.materials.append(simple_mat("Iris", (0.18, 0.09, 0.04, 1), 0.15))
    pupil = add_ellipsoid(f"Pupil{sx}", (sx * EYE_X, EYE_Y - 0.125, EYE_Z), (0.04, 0.02, 0.04))
    pupil.data.materials.append(simple_mat("Pupil", (0.0, 0.0, 0.0, 1), 0.1))
    # upper/lower eyelids as skin-coloured caps for a soft, friendly shape
    lid = add_ellipsoid(f"LidUp{sx}", (sx * EYE_X, EYE_Y + 0.0, EYE_Z + 0.075), (0.16, 0.13, 0.07))
    lid.data.materials.append(SKIN)
    lid2 = add_ellipsoid(f"LidLow{sx}", (sx * EYE_X, EYE_Y + 0.0, EYE_Z - 0.085), (0.15, 0.125, 0.05))
    lid2.data.materials.append(SKIN)

# Brows: thick, gently arched (placeholder; becomes strands in the hair step)
for sx in (-1, 1):
    brow = add_ellipsoid(f"Brow{sx}", (sx * 0.31, -0.865, 0.33), (0.17, 0.045, 0.04), (0, math.radians(sx * -8), 0))
    brow.data.materials.append(simple_mat("BrowMat", (0.10, 0.06, 0.04, 1), 0.6))

# Ears
for sx in (-1, 1):
    ear = add_ellipsoid(f"Ear{sx}", (sx * 0.86, 0.05, -0.02), (0.07, 0.15, 0.24), (0, 0, math.radians(sx * 10)))
    ear.data.materials.append(SKIN)

# Neck
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.40, depth=1.0, location=(0, 0.1, -1.35))
neck = bpy.context.active_object
neck.name = "Neck"
bpy.ops.object.shade_smooth()
neck.data.materials.append(SKIN)

# ---------------------------------------------------------------- stage
def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


bpy.ops.object.light_add(type="AREA", location=(-2.5, -3.5, 2.5))
key = bpy.context.active_object
key.data.energy = 600
key.data.size = 3
look_at(key, (0, 0, 0))
bpy.ops.object.light_add(type="AREA", location=(3, -2.0, 1.0))
fill = bpy.context.active_object
fill.data.energy = 200
fill.data.size = 3
look_at(fill, (0, 0, 0))
bpy.ops.object.light_add(type="AREA", location=(0, 3.0, 2.5))
rim = bpy.context.active_object
rim.data.energy = 300
rim.data.size = 2
look_at(rim, (0, 0, 0))

world = bpy.data.worlds.new("W")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.12, 0.13, 0.16, 1)

bpy.ops.object.camera_add(location=(0, -6, 0.2))
cam = bpy.context.active_object
cam.data.lens = 85
scene.camera = cam

scene.render.engine = "CYCLES"
scene.cycles.samples = int(sys.argv[2]) if len(sys.argv) > 2 else 48
scene.cycles.device = "CPU"
scene.cycles.use_denoising = True
scene.render.resolution_x = 700
scene.render.resolution_y = 800

bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "head.blend"))

views = {
    "front": (0, -6.0, 0.2),
    "three_quarter": (-3.9, -4.6, 0.3),
    "side": (-6.0, 0.0, 0.2),
}
for name, loc in views.items():
    cam.location = loc
    look_at(cam, (0, 0, -0.05))
    scene.render.filepath = str(OUT / f"{name}.png")
    bpy.ops.render.render(write_still=True)
    print("rendered", name)
