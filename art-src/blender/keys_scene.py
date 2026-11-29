# Builds the keystroke close-up from laptop_studio.blend and saves keys.blend.
# The studio laptop types the illustrative answer "It worked out fine." with the
# timing from lib/session-sample.ts (FLIGHT / DWELL). Each key sinks for its hold
# time and its backlight flares teal, then settles to a low glow, so the typed
# keys stay lit as a trace. The "f" after the 0.90 s gap glows amber.
#
#   blender -b laptop_studio.blend --python keys_scene.py            (build + save keys.blend)
#   blender -b keys.blend -a                                          (render frames to keys/)
import bpy, math, os
from mathutils import Vector

HERE = os.path.dirname(bpy.data.filepath)
FPS_MS = 40  # one frame = 40 ms of typing
FLIGHT = [0, 105, 95, 130, 110, 100, 120, 95, 115, 140, 105, 125, 110, 150, 900, 140, 125, 160, 190]
DWELL = [62, 70, 58, 66, 74, 64, 60, 68, 72, 80, 66, 70, 64, 76, 124, 102, 98, 110, 104]
# "It worked out fine." mapped to the studio laptop's key grid (row, col).
KEYS = ['k2_8', 'k2_5', 'kb_4', 'k2_2', 'k2_9', 'k2_4', 'k3_8', 'k2_3', 'k3_3', 'kb_4',
        'k2_9', 'k2_7', 'k2_5', 'kb_4', 'k3_4', 'k2_8', 'k4_6', 'k2_3', 'k4_9']
PAUSE_INDEX = 14
LEAD = 14   # frames before the first key
TAIL = 22   # frames held after the last key

s = bpy.context.scene

# --- keep only the studio laptop -------------------------------------------
keep = set()
root = bpy.data.objects['st_root']
def walk(o):
    keep.add(o.name)
    for c in o.children:
        walk(c)
walk(root)
for o in bpy.data.objects:
    if o.name not in keep and not o.name.startswith('st_'):
        o.hide_render = True
        o.hide_viewport = True

# lid: freeze at its open pose
piv = bpy.data.objects['st_pivot']
s.frame_set(s.frame_end)
open_rot = piv.rotation_euler.copy()
piv.animation_data_clear()
piv.rotation_euler = open_rot
rig = bpy.data.objects['st_rig']
rig.animation_data_clear()

# --- world: the page's night ground (#04161b), so frame edges meet the page ---
def srgb_to_lin(c):
    c = c / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
NIGHT = tuple(srgb_to_lin(v) for v in (4, 22, 27)) + (1.0,)
w = s.world
w.node_tree.nodes.clear()
bg = w.node_tree.nodes.new('ShaderNodeBackground')
out = w.node_tree.nodes.new('ShaderNodeOutputWorld')
bg.inputs['Color'].default_value = NIGHT
bg.inputs['Strength'].default_value = 1.0
w.node_tree.links.new(bg.outputs[0], out.inputs[0])
s.render.film_transparent = False
floor = bpy.data.objects.get('st_floor')
if floor:
    floor.hide_render = True

# --- lights: low, cool, so the key glow carries the frame ---------------------
L = bpy.data.objects
L['st_key'].data.energy = 5
L['st_key'].location = (0.55, -0.75, 0.9)
L['st_top'].data.energy = 2.5
L['st_rimL'].data.energy = 18
L['st_rimR'].data.energy = 18
L['st_rimL'].data.color = (0.45, 0.95, 0.88)
L['st_rimR'].data.color = (0.55, 0.75, 1.0)

# --- materials --------------------------------------------------------------
TEAL = (0.10, 0.85, 0.78, 1)
AMBER = (1.0, 0.46, 0.08, 1)

def glow_mat(name, color):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = color
    em.inputs['Strength'].default_value = 0
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(em.outputs[0], o.inputs[0])
    return m, em

base_key = bpy.data.materials['st_key']

def key_top_mat(name, color):
    m = base_key.copy()
    m.name = name
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Emission Color'].default_value = color
    p.inputs['Emission Strength'].default_value = 0
    return m, p

# frame of every key press
t = 0
press = []
for i, f in enumerate(FLIGHT):
    t += f
    press.append((LEAD + t / FPS_MS, DWELL[i] / FPS_MS))
last = press[-1][0]
s.frame_start = 0
s.frame_end = int(math.ceil(last + TAIL))
print('frames', s.frame_start, s.frame_end)

def kf(sock, frame, value):
    sock.default_value = value
    sock.keyframe_insert('default_value', frame=frame)

# group the presses per key object
per_key = {}
for i, k in enumerate(KEYS):
    per_key.setdefault(k, []).append(i)

DEPTH = 0.0011
for k, idxs in per_key.items():
    obj = bpy.data.objects['st_' + k]
    amber = PAUSE_INDEX in idxs and k == KEYS[PAUSE_INDEX]
    col = AMBER if amber else TEAL
    # halo under the key: light leaking around its edges
    bpy.ops.mesh.primitive_plane_add(size=1)
    halo = bpy.context.active_object
    halo.name = 'halo_' + k
    halo.parent = obj.parent
    halo.location = obj.location + Vector((0, 0, 0.00005 - obj.location.z + 0.013))
    halo.scale = (obj.dimensions.x + 0.0026, obj.dimensions.y + 0.0026, 1)
    hm, hem = glow_mat('halo_' + k, col)
    halo.data.materials.append(hm)
    tm, tp = key_top_mat('top_' + k, col)
    obj.data = obj.data.copy()
    obj.data.materials.clear()
    obj.data.materials.append(tm)
    z0 = obj.location.z
    obj.keyframe_insert('location', index=2, frame=0)
    kf(hem.inputs['Strength'], 0, 0)
    kf(tp.inputs['Emission Strength'], 0, 0)
    for i in idxs:
        f0, d = press[i]
        # sink while held
        obj.location.z = z0
        obj.keyframe_insert('location', index=2, frame=f0 - 0.6)
        obj.location.z = z0 - DEPTH
        obj.keyframe_insert('location', index=2, frame=f0 + 0.4)
        obj.keyframe_insert('location', index=2, frame=f0 + max(d, 1.2))
        obj.location.z = z0
        obj.keyframe_insert('location', index=2, frame=f0 + max(d, 1.2) + 1.2)
        # flare, then settle to the trace level
        # gentle peaks and a slow rise: scrubbing must never strobe (flash safety)
        peak = 34 if amber else 18
        rest = 12 if amber else 5
        kf(hem.inputs['Strength'], f0 - 0.6, rest if i != idxs[0] else 0)
        kf(hem.inputs['Strength'], f0 + 2.5, peak)
        kf(hem.inputs['Strength'], f0 + 14, rest)
        kf(tp.inputs['Emission Strength'], f0 - 0.6, 0.0 if i == idxs[0] else rest * 0.06)
        kf(tp.inputs['Emission Strength'], f0 + 2.5, 0.9 if amber else 0.45)
        kf(tp.inputs['Emission Strength'], f0 + 14, rest * 0.06)
    obj.location.z = z0

# shift held for the capital I
sh = bpy.data.objects['st_k4_0']
z0 = sh.location.z
sh.keyframe_insert('location', index=2, frame=0)
sh.location.z = z0
sh.keyframe_insert('location', index=2, frame=LEAD - 3)
sh.location.z = z0 - DEPTH
sh.keyframe_insert('location', index=2, frame=LEAD - 2)
sh.keyframe_insert('location', index=2, frame=LEAD + 2)
sh.location.z = z0
sh.keyframe_insert('location', index=2, frame=LEAD + 3)

# smooth, no overshoot
for o in bpy.data.objects:
    ad = o.animation_data
    if ad and ad.action:
        for fc in getattr(ad.action, 'fcurves', []):
            for p in fc.keyframe_points:
                p.interpolation = 'BEZIER'
for m in bpy.data.materials:
    if m.node_tree and m.node_tree.animation_data and m.node_tree.animation_data.action:
        for fc in getattr(m.node_tree.animation_data.action, 'fcurves', []):
            for p in fc.keyframe_points:
                p.interpolation = 'LINEAR'

# --- camera: a crane from the whole keyboard down to the keys ---------------
# Frame 0 sees the open laptop from above; by the pause (frame ~52) the camera
# is low over the home row; during the pause it pushes in on the "f"; then it
# glides right as the answer ends. Scroll scrubs this, so it reads as a move.
cam_data = bpy.data.cameras.new('keys_cam')
cam_data.dof.use_dof = True
cam = bpy.data.objects.new('keys_cam', cam_data)
s.collection.objects.link(cam)
target = bpy.data.objects.new('keys_target', None)
s.collection.objects.link(target)
tr = cam.constraints.new('TRACK_TO')
tr.target = target
tr.track_axis = 'TRACK_NEGATIVE_Z'
tr.up_axis = 'UP_Y'
cam_data.dof.focus_object = target
s.camera = cam
F_END = s.frame_end
SHOTS = [
    # frame, camera, target, lens, f-stop
    (0, (-0.22, -0.36, 0.25), (-0.05, 0.06, 0.035), 32, 6.0),
    (28, (-0.17, -0.26, 0.15), (0.0, 0.036, 0.013), 38, 4.0),
    (52, (-0.075, -0.19, 0.07), (-0.012, 0.034, 0.013), 46, 2.6),
    (74, (-0.066, -0.12, 0.05), (-0.0477, 0.0262, 0.013), 56, 2.2),
    (F_END, (0.075, -0.17, 0.08), (0.01, 0.03, 0.013), 46, 2.6),
]
for f, loc, tgt, lens, fs in SHOTS:
    cam.location = loc
    cam.keyframe_insert('location', frame=f)
    target.location = tgt
    target.keyframe_insert('location', frame=f)
    cam_data.lens = lens
    cam_data.keyframe_insert('lens', frame=f)
    cam_data.dof.aperture_fstop = fs
    cam_data.dof.keyframe_insert('aperture_fstop', frame=f)
for ad in (cam.animation_data, target.animation_data, cam_data.animation_data):
    for fc in getattr(ad.action, 'fcurves', []):
        for p in fc.keyframe_points:
            p.interpolation = 'BEZIER'
            p.easing = 'EASE_IN_OUT'

alu = bpy.data.materials['st_alu'].node_tree.nodes['Principled BSDF']
alu.inputs['Base Color'].default_value = (0.42, 0.44, 0.46, 1)
alu.inputs['Roughness'].default_value = 0.3
# screen: dim, it sits out of focus behind the keys
scr = bpy.data.materials['st_screen']
for n in scr.node_tree.nodes:
    if n.type == 'EMISSION':
        n.inputs['Strength'].default_value *= 0.07

# bloom on the glow
try:
    ng = bpy.data.node_groups.new('keys_comp', 'CompositorNodeTree')
    s.compositing_node_group = ng
    gi = ng.interface.new_socket('Image', in_out='INPUT', socket_type='NodeSocketColor')
    go = ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    rl = ng.nodes.new('CompositorNodeRLayers')
    gl = ng.nodes.new('CompositorNodeGlare')
    for name, val in (('Type', 'Bloom'), ('Quality', 'High'), ('Threshold', 1.2), ('Strength', 0.3), ('Size', 0.5)):
        if name in gl.inputs:
            try: gl.inputs[name].default_value = val
            except Exception as e: print('glare', name, e)
    gout = ng.nodes.new('NodeGroupOutput')
    ng.links.new(rl.outputs['Image'], gl.inputs['Image'])
    ng.links.new(gl.outputs['Image'], gout.inputs[0])
    print('compositor ok', [i.name for i in gl.inputs])
except Exception as e:
    print('compositor failed', e)

# --- render settings --------------------------------------------------------
s.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
for dev in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = dev
        prefs.get_devices()
        for d in prefs.devices:
            d.use = d.type != 'CPU'
        break
    except Exception as e:
        print('no', dev, e)
s.cycles.device = 'GPU'
s.cycles.samples = 32
s.cycles.use_denoising = True
s.render.resolution_x = 1600
s.render.resolution_y = 1000
s.render.resolution_percentage = 100
s.view_settings.view_transform = 'AgX'
s.view_settings.look = 'AgX - Medium High Contrast'
s.render.fps = 25
s.render.image_settings.file_format = 'PNG'
s.render.image_settings.color_mode = 'RGB'
s.render.filepath = os.path.join(HERE, 'keys', 'k')

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'keys.blend'))
print('saved keys.blend', s.frame_start, s.frame_end)
