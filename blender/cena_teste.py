"""Teste: cena 3D estilo cartoon (personagem original) com câmera em push-in linear + roll leve.
Uso: blender -b -P scene_test.py -- <saida_dir> <engine EEVEE|CYCLES> <frames> <res_pct>"""
import bpy, math, sys, random
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
OUT, ENGINE, NFR, RES = argv[0], argv[1], int(argv[2]), int(argv[3])
random.seed(3)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------------------------------------------------------------- helpers
def mat(name, rgb, rough=0.85, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = 0.15
    if emit:
        b.inputs["Emission Color"].default_value = (*rgb, 1)
        b.inputs["Emission Strength"].default_value = emit
    return m

def hexc(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)  # sRGB -> linear

def add(prim, loc, scale=(1, 1, 1), rot=(0, 0, 0), m=None, bevel=0.0, subsurf=0, name=None, **kw):
    getattr(bpy.ops.mesh, f"primitive_{prim}_add")(location=loc, rotation=rot, **kw)
    o = bpy.context.active_object; o.scale = scale
    if name: o.name = name
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        b = o.modifiers.new("bev", "BEVEL"); b.width = bevel; b.segments = 4
    if subsurf:
        s = o.modifiers.new("sub", "SUBSURF"); s.levels = s.render_levels = subsurf
    bpy.ops.object.shade_smooth() if (bevel or subsurf or prim in ("uv_sphere", "cylinder")) else None
    if m: o.data.materials.append(m)
    return o

# ---------------------------------------------------------------- paleta
SKIN = mat("skin", hexc("#E8A877"))
WHITE = mat("eyewhite", hexc("#FBF7EE"), 0.4)
DARK = mat("dark", hexc("#2A1C16"))
HAIR = mat("hair", hexc("#3B2A22"))
SCARF = mat("scarf", hexc("#D9A030"))
RED = mat("red", hexc("#B8322C"))
GREEN = mat("green", hexc("#3E8F5A"))
CANVAS = mat("canvas", hexc("#C9A170"))
CANVAS2 = mat("canvas2", hexc("#B88E5E"))
WOOD = mat("wood", hexc("#7A4A2E"))
FLOOR = mat("floor", hexc("#9C3B2C"))
TEAL = mat("teal", hexc("#2F6E70"))
GOLD = mat("gold", hexc("#E3B341"), 0.5)
BOT1 = mat("bot1", hexc("#7FE3B0"), 0.2, 0.6)
BOT2 = mat("bot2", hexc("#6FA2F0"), 0.2, 0.6)
BOT3 = mat("bot3", hexc("#C58CF2"), 0.2, 0.6)
LAMP = mat("lamp", hexc("#FFD27A"), 0.3, 8)
DUST = mat("dust", hexc("#FFF2C8"), 0.3, 6)

# ---------------------------------------------------------------- cenário: interior de tenda
add("plane", (0, 2, 0), (8, 8, 1), m=FLOOR)                                   # chão/tapete
add("cube", (0, 4.2, 2.5), (6, 0.1, 2.6), m=CANVAS, bevel=0.02)                # parede de lona
for i, x in enumerate([-3.5, -1.2, 1.2, 3.5]):                                 # dobras da lona
    add("cylinder", (x, 4.05, 2.5), (0.18, 0.18, 2.6), m=CANVAS2, vertices=24)
add("cone", (0, 4.0, 2.4), (0.55, 0.05, 2.4), rot=(0, 0, 0), m=mat("night", hexc("#1E2747")), vertices=3)  # abertura da tenda
for _ in range(14):
    add("ico_sphere", (random.uniform(-0.35, 0.35), 3.93, random.uniform(0.6, 3.4)), (0.025,) * 3, m=DUST, subdivisions=1)
# tapeçaria
add("cube", (-2.4, 4.0, 2.4), (0.75, 0.03, 1.1), m=RED, bevel=0.01)
for z in (1.9, 2.4, 2.9):
    add("cube", (-2.4, 3.95, z), (0.28, 0.02, 0.28), rot=(0, math.radians(45), 0), m=TEAL)
for x in (-2.9, -1.9):
    add("cube", (x, 3.95, 2.4), (0.04, 0.02, 0.95), m=GOLD)
# mesa + garrafas + livros
add("cube", (2.1, 2.6, 0.75), (1.1, 0.55, 0.06), m=WOOD, bevel=0.02)
for x in (1.2, 3.0):
    add("cube", (x, 2.6, 0.37), (0.06, 0.06, 0.37), m=WOOD)
for x, h, mm in [(2.4, 0.34, BOT1), (2.75, 0.26, BOT2), (3.0, 0.3, BOT3)]:
    add("cylinder", (x, 2.5, 0.81 + h / 2), (0.09, 0.09, h / 2), m=mm, vertices=16)
    add("cylinder", (x, 2.5, 0.81 + h + 0.05), (0.035, 0.035, 0.06), m=WOOD, vertices=12)
for i, mm in enumerate([RED, GREEN, GOLD, RED]):
    add("cube", (1.55, 2.55, 0.86 + i * 0.09), (0.32 - i * 0.03, 0.22, 0.045), m=mm, bevel=0.01)
# lanterna
add("cylinder", (-1.6, 3.4, 3.3), (0.008, 0.008, 0.5), m=DARK)
add("cube", (-1.6, 3.4, 2.7), (0.13, 0.13, 0.18), m=LAMP, bevel=0.03)
add("cone", (-1.6, 3.4, 2.95), (0.17, 0.17, 0.09), m=DARK, vertices=4)

# ---------------------------------------------------------------- personagem original ("a vidente")
cx = -0.35
add("cylinder", (cx, 1.2, 0.55), (0.32, 0.26, 0.55), m=GREEN, vertices=32, bevel=0.06)     # saia
add("cylinder", (cx, 1.2, 1.25), (0.3, 0.24, 0.32), m=RED, vertices=32, bevel=0.08)        # blusa/xale
for s in (-1, 1):                                                                           # braços
    add("cylinder", (cx + s * 0.4, 1.2, 1.18), (0.08, 0.08, 0.28), rot=(0, math.radians(-s * 12), 0), m=RED, vertices=16, bevel=0.03)
    add("uv_sphere", (cx + s * 0.46, 1.17, 0.88), (0.085,) * 3, m=SKIN)
head = add("cube", (cx, 1.2, 1.95), (0.42, 0.36, 0.44), m=SKIN, bevel=0.22, subsurf=2)     # cabeça grande
add("cube", (cx, 1.27, 2.32), (0.46, 0.38, 0.13), m=SCARF, bevel=0.08, subsurf=1)          # lenço
add("cube", (cx, 1.33, 1.75), (0.47, 0.3, 0.5), m=HAIR, bevel=0.15, subsurf=1)             # cabelo atrás
for s in (-1, 1):
    add("uv_sphere", (cx + s * 0.16, 0.86, 2.0), (0.13, 0.05, 0.12), m=WHITE, name=f'eye{s}')               # olhos
    add("uv_sphere", (cx + s * 0.13, 0.795, 1.99), (0.05, 0.02, 0.05), m=DARK, name=f'pup{s}')            # pupilas
    add("cube", (cx + s * 0.17, 0.84, 2.17), (0.12, 0.02, 0.022), rot=(0, math.radians(-s * 16), 0), m=DARK, bevel=0.01, name=f'brow{s}')  # sobrancelhas bravas
add("cube", (cx, 0.84, 1.74), (0.1, 0.02, 0.018), rot=(0, 0, 0), m=DARK, bevel=0.01)       # boca
add("uv_sphere", (cx + 0.43, 1.2, 1.9), (0.04,) * 3, m=GOLD)                                 # brinco

# piscada (frames 30-34) e pupilas olhando para o lado
for s_ in (-1, 1):
    e = bpy.data.objects[f"eye{s_}"]; pu = bpy.data.objects[f"pup{s_}"]
    for f, z in [(1, 1), (29, 1), (31, 0.08), (33, 1)]:
        for o in (e, pu):
            o.scale.z = z; o.keyframe_insert("scale", index=2, frame=f)
    for f, dx in [(1, 0), (14, 0), (17, 0.035), (NFR, 0.035)]:
        pu.location.x = cx + s_ * 0.13 + dx; pu.keyframe_insert("location", index=0, frame=f)
# brilho mágico na mão
add("ico_sphere", (cx + 0.5, 1.05, 0.95), (0.06,) * 3, m=BOT3, subdivisions=2)

# poeira flutuando
for _ in range(40):
    p = add("ico_sphere", (random.uniform(-2.5, 3.5), random.uniform(0.3, 3.5), random.uniform(0.3, 3.6)), (0.012,) * 3, m=DUST, subdivisions=1)
    p.keyframe_insert("location", frame=1)
    p.location.z += random.uniform(0.05, 0.2); p.location.x += random.uniform(-0.1, 0.1)
    p.keyframe_insert("location", frame=NFR)

# ---------------------------------------------------------------- luz
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(55), 0, math.radians(-30)))
sun = bpy.context.active_object.data; sun.energy = 1.6; sun.color = (1, 0.92, 0.8); sun.angle = math.radians(12)
bpy.ops.object.light_add(type="AREA", location=(-1.6, -2.5, 3.2), rotation=(math.radians(70), 0, 0))
a = bpy.context.active_object.data; a.energy = 170; a.size = 4; a.color = (1, 0.95, 0.88)
bpy.ops.object.light_add(type="POINT", location=(-1.6, 3.2, 2.7))
pl = bpy.context.active_object.data; pl.energy = 60; pl.color = (1, 0.75, 0.4)
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.45, 0.38, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 0.6

# ---------------------------------------------------------------- câmera (regras da análise)
bpy.ops.object.empty_add(location=(cx + 0.55, 1.2, 1.8)); target = bpy.context.active_object
bpy.ops.object.camera_add(location=(0.9, -4.2, 1.95)); cam = bpy.context.active_object; sc.camera = cam
cam.data.lens = 50
cam.data.dof.use_dof = True; cam.data.dof.focus_object = target; cam.data.dof.aperture_fstop = 2.8
tr = cam.constraints.new("TRACK_TO"); tr.target = target; tr.track_axis = "TRACK_NEGATIVE_Z"; tr.up_axis = "UP_Y"
# push-in ~2,3 %/s (linear) + truck leve + roll de ~1,5° ao longo do plano
secs = NFR / 24
cam.keyframe_insert("location", frame=1)
d = (target.location - cam.location).normalized()
cam.location += d * (4.2 * 0.023 * secs) + Vector((-0.012 * secs, 0, 0))
cam.keyframe_insert("location", frame=NFR)
cam.data.keyframe_insert("lens", frame=1)
# roll: girar o "up" via rotação extra num empty pai seria mais limpo; aqui uso o offset do alvo
target.keyframe_insert("location", frame=1)
target.location.x += 0.03; target.keyframe_insert("location", frame=NFR)
for o in (cam, target):
    if o.animation_data:
        for fc in o.animation_data.action.fcurves:
            for k in fc.keyframe_points: k.interpolation = "LINEAR"
for o in bpy.data.objects:
    if o.animation_data and o.animation_data.action:
        for fc in o.animation_data.action.fcurves:
            for k in fc.keyframe_points: k.interpolation = "LINEAR"
# roll via rotação Z local depois do track: constraint "Transform" simples

# roll leve (~1,5°) com um empty pai girando no eixo da lente
cam.constraints.clear()
d0 = (target.location - cam.location)
cam.rotation_euler = d0.to_track_quat("-Z", "Y").to_euler()
cam.keyframe_insert("rotation_euler", frame=1)
cam.rotation_euler.rotate_axis("Z", math.radians(-1.5)); cam.keyframe_insert("rotation_euler", frame=NFR)
for fc in cam.animation_data.action.fcurves:
    for k in fc.keyframe_points: k.interpolation = "LINEAR"

# ---------------------------------------------------------------- render
sc.frame_start, sc.frame_end = 1, NFR
sc.render.fps = 24
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 1080, RES
sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"; sc.view_settings.exposure = -0.1
if ENGINE == "EEVEE":
    sc.render.engine = "BLENDER_EEVEE"
    e = sc.eevee; e.use_gtao = True; e.gtao_distance = 0.6; e.use_soft_shadows = True
    e.use_bloom = True; e.bloom_intensity = 0.03; e.taa_render_samples = 32
    e.shadow_cube_size = "1024"; e.shadow_cascade_size = "2048"
else:
    sc.render.engine = "CYCLES"; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.cycles.device = "CPU"
sc.render.image_settings.file_format = "PNG"
sc.render.filepath = OUT + "/fr_"
bpy.ops.wm.save_as_mainfile(filepath=OUT + "/cena_teste.blend")
bpy.ops.render.render(animation=True)
