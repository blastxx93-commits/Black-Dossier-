"""Amostra '30 Dias em Silent Hill' - animação vetorial gerada por código.
Motion próprio (diferente da referência): câmera na mão com deriva, parallax de névoa,
transições de estática/névoa, closes com grão e vinheta, interface inferior estilo fita."""
import cairo, math, random, subprocess, sys, wave
import numpy as np

W, H, FPS = 1920, 1080, 30
PAD = 0.7
DUR = []
for i in range(1, 7):
    w = wave.open(f"audio/s{i}.wav"); DUR.append(w.getnframes() / w.getframerate() + PAD)
STARTS = np.cumsum([0] + DUR[:-1]); TOTAL = sum(DUR) + 1.0
HOURS = ["07h12", "07h18", "07h25", "07h31", "07h40", "07h46"]

rng = np.random.default_rng(7)
GRAINS = []
for _ in range(6):
    g = rng.integers(0, 255, (H // 2, W // 2), dtype=np.uint8)
    a = np.zeros((H // 2, W // 2, 4), np.uint8); a[..., 0] = a[..., 1] = a[..., 2] = g; a[..., 3] = 255
    GRAINS.append(cairo.ImageSurface.create_for_data(memoryview(a.copy()), cairo.FORMAT_ARGB32, W // 2, H // 2))

def ease(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def lerp(a, b, x): return a + (b - a) * x
def hexc(c, a=1):
    c = c.lstrip('#'); return (int(c[0:2], 16) / 255, int(c[2:4], 16) / 255, int(c[4:6], 16) / 255, a)
def noise1(t, s=0): return math.sin(t * 1.3 + s) * .5 + math.sin(t * 2.7 + s * 2) * .3 + math.sin(t * 5.1 + s * 3) * .2

def sky(c, top, bot):
    g = cairo.LinearGradient(0, 0, 0, H); g.add_color_stop_rgb(0, *hexc(top)[:3]); g.add_color_stop_rgb(1, *hexc(bot)[:3])
    c.set_source(g); c.rectangle(-400, -400, W + 800, H + 800); c.fill()

def fog(c, t, y, alpha, speed, seed, n=7, scale=1.0):
    r = random.Random(seed)
    for i in range(n):
        x0 = r.uniform(-300, W + 300); rw = r.uniform(400, 900) * scale; rh = rw * .22
        x = (x0 + t * speed * r.uniform(.6, 1.4)) % (W + 1400) - 700
        yy = y + r.uniform(-60, 60)
        c.save(); c.translate(x, yy); c.scale(1, rh / rw)
        g = cairo.RadialGradient(0, 0, 0, 0, 0, rw); g.add_color_stop_rgba(0, .85, .85, .86, alpha); g.add_color_stop_rgba(1, .85, .85, .86, 0)
        c.set_source(g); c.arc(0, 0, rw, 0, 2 * math.pi); c.fill(); c.restore()

def ash(c, t, n=90, seed=3, color=(.82, .80, .78)):
    r = random.Random(seed)
    for i in range(n):
        x0, ph, sp, sz = r.uniform(0, W), r.uniform(0, 100), r.uniform(25, 60), r.uniform(2, 5)
        y = (r.uniform(0, H) + t * sp) % (H + 40) - 20
        x = x0 + math.sin(t * .8 + ph) * 30
        c.set_source_rgba(*color, .55); c.save(); c.translate(x, y); c.rotate(t + ph); c.rectangle(-sz, -sz * .6, sz * 2, sz * 1.2); c.fill(); c.restore()

def ground(c, y, col):
    c.set_source_rgba(*hexc(col)); c.rectangle(-400, y, W + 800, H); c.fill()

def town(c, y, col, seed=11, alpha=1):
    r = random.Random(seed); x = -200
    c.set_source_rgba(*hexc(col, alpha))
    while x < W + 200:
        w = r.uniform(70, 180); h = r.uniform(80, 280)
        c.rectangle(x, y - h, w, h)
        if r.random() < .25: c.rectangle(x + w * .4, y - h - 60, 8, 60)
        x += w + r.uniform(0, 30)
    c.fill()

def person(c, x, y, s, t, walk=0.0, crouch=0.0, look=0.0, scared=0.0, arm_up=0.0):
    """Protagonista: cabeça grafite, olhos brancos, jaqueta mostarda, cachecol vermelho."""
    c.save(); c.translate(x, y); c.scale(s, s)
    ph = t * 7.5
    bob = abs(math.sin(ph)) * 6 * walk + math.sin(t * 2.1) * 2 * (1 - walk)  # respiração quando parado
    hip = -150 + crouch * 55
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    # pernas (balanço pendular + joelho dobrando)
    for sgn, shade in ((1, .8), (-1, 1)):
        a = math.sin(ph) * .55 * walk * sgn + .12 * sgn * (1 - walk)
        kx = math.sin(a) * 70 + crouch * 30 * sgn; ky = hip - bob + math.cos(a) * 70 * (1 - crouch * .4)
        fx = kx + math.sin(a - .3 * walk - crouch * .9) * 75 - crouch * 20 * sgn; fy = min(0, ky + 75)
        c.set_source_rgb(.18 * shade, .19 * shade, .23 * shade); c.set_line_width(26)
        c.move_to(0, hip - bob); c.line_to(kx, ky); c.line_to(fx, fy); c.stroke()
        c.set_source_rgb(.1, .08, .07); c.arc(fx + 8, fy - 4, 11, 0, 2 * math.pi); c.fill()
    # tronco
    top = hip - 120 - bob
    c.set_source_rgb(*hexc('#b8863b')[:3])
    c.move_to(-32, hip - bob); c.line_to(-36, top + 10); c.curve_to(-36, top - 8, 36, top - 8, 36, top + 10); c.line_to(32, hip - bob); c.close_path(); c.fill()
    c.set_source_rgb(*hexc('#8c6227')[:3]); c.rectangle(-3, top + 8, 6, hip - top - 8 - bob); c.fill()
    # braços
    for sgn, shade in ((1, .82), (-1, 1)):
        a = -math.sin(ph) * .5 * walk * sgn + scared * .9 * sgn * 0 + (-2.2 * arm_up if sgn == -1 else 0)
        ex = math.sin(a) * 55 + (-25 * scared if sgn == 1 else 0); ey = top + 20 + math.cos(a) * 55
        hx = ex + math.sin(a * 1.2) * 50 + 10 * scared; hy = ey + math.cos(a * 1.2) * 50 - 40 * scared
        c.set_source_rgb(*(np.array(hexc('#8a6226')[:3]) * shade)); c.set_line_width(20)
        c.move_to(0, top + 18); c.line_to(ex, ey); c.line_to(hx, hy); c.stroke()
        c.set_source_rgb(.1, .1, .12); c.arc(hx, hy, 10, 0, 2 * math.pi); c.fill()
    # cachecol
    c.set_source_rgb(*hexc('#9e2b25')[:3]); c.rectangle(-30, top - 6, 60, 16); c.fill()
    tail = math.sin(t * 3) * 6
    c.move_to(18, top + 6); c.line_to(30 + tail, top + 52); c.line_to(14 + tail, top + 54); c.line_to(6, top + 8); c.fill()
    # cabeça (leve inclinação)
    hy = top - 50; tilt = math.sin(t * 1.4) * .04 + look * .12
    c.save(); c.translate(0, hy); c.rotate(tilt)
    c.set_source_rgb(.11, .11, .13); c.arc(0, 0, 50, 0, 2 * math.pi); c.fill()
    c.set_source_rgba(.75, .3, .25, .8); c.set_line_width(4); c.arc(0, 0, 50, math.pi * .9, math.pi * 1.5); c.stroke()
    blink = 1.0 if (t % 3.3) > .12 else .1
    ex = 10 + look * 12; ew = 7 + scared * 4; eh = (9 + scared * 5) * blink
    c.set_source_rgb(.96, .95, .92)
    for dx in (-14, 14):
        c.save(); c.translate(ex + dx, -6); c.scale(ew, eh); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    c.set_line_width(4); c.set_source_rgb(.96, .95, .92)
    if scared > .5: c.arc(ex, 22, 6, 0, 2 * math.pi); c.stroke()
    else: c.move_to(ex - 9, 20); c.line_to(ex + 9, 19); c.stroke()
    c.restore(); c.restore()

def creature(c, x, y, s, t, alpha=1.0, col=(.16, .14, .15)):
    """Silhueta torta: passos travados, cabeça tremendo."""
    c.save(); c.translate(x, y); c.scale(s, s)
    jerk = math.sin(t * 23) * (1 if (t % 1.7) < .25 else 0)
    c.set_source_rgba(*col, alpha); c.set_line_cap(cairo.LINE_CAP_ROUND)
    lean = .22 + math.sin(t * 1.9) * .05
    c.rotate(lean)
    ph = t * 3.2
    for sgn in (1, -1):
        a = math.sin(ph) * .35 * sgn
        c.set_line_width(14); c.move_to(0, -170); c.line_to(math.sin(a) * 85, -85 + abs(a) * 10); c.line_to(math.sin(a) * 85 + 10 * sgn, 0); c.stroke()
    c.set_line_width(42); c.move_to(0, -170); c.curve_to(10, -240, -20, -290, 5, -340); c.stroke()
    c.set_line_width(11)
    c.move_to(-5, -320); c.curve_to(-60, -280, -70, -200, -55, -120); c.stroke()
    c.move_to(10, -320); c.curve_to(40, -260, 60, -230, 85, -200 + math.sin(t * 2) * 15); c.stroke()
    c.save(); c.translate(10, -370); c.rotate(-.9 + jerk * .35)
    c.save(); c.scale(1, 1.35); c.arc(0, 0, 30, 0, 2 * math.pi); c.restore(); c.fill(); c.restore()
    c.restore()

def car_flipped(c, x, y, s):
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(math.pi + .06)
    c.set_source_rgb(*hexc('#5d6b74')[:3])
    c.move_to(-230, 0); c.line_to(-230, -70); c.line_to(-130, -80); c.line_to(-80, -150); c.line_to(90, -150); c.line_to(150, -80); c.line_to(230, -70); c.line_to(230, 0); c.close_path(); c.fill()
    c.set_source_rgb(.15, .17, .2); c.move_to(-60, -138); c.line_to(80, -138); c.line_to(125, -85); c.line_to(-105, -85); c.close_path(); c.fill()
    c.set_source_rgb(.1, .1, .1)
    for wx in (-140, 140): c.arc(wx, 0, 42, 0, 2 * math.pi); c.fill()
    c.set_source_rgb(.45, .45, .45)
    for wx in (-140, 140): c.arc(wx, 0, 16, 0, 2 * math.pi); c.fill()
    c.restore()

def text(c, s, x, y, size, col=(1, 1, 1, 1), bold=True, align=0, font="Inter", spacing=0):
    c.select_font_face(font, 0, 1 if bold else 0); c.set_font_size(size)
    w = c.text_extents(s).x_advance + spacing * len(s)
    xx = x - w * align
    c.set_source_rgba(*col)
    for ch in s:
        c.move_to(xx, y); c.show_text(ch); xx += c.text_extents(ch).x_advance + spacing

def grain(c, f, a):
    c.save(); c.scale(2, 2); c.set_source_surface(GRAINS[f % 6], 0, 0)
    c.paint_with_alpha(a); c.restore()

def vignette(c, a=.75):
    g = cairo.RadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .75)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, a); c.set_source(g); c.paint()

def static_burst(c, f, a):
    if a <= 0: return
    grain(c, f * 7, a)
    r = random.Random(f)
    for _ in range(int(14 * a)):
        y = r.uniform(0, H); h = r.uniform(2, 30)
        c.set_source_rgba(1, 1, 1, r.uniform(.05, .35) * a); c.rectangle(0, y, W, h); c.fill()

# ---------------- cenas ----------------
def scene1(c, t, d, f):  # carro capotado
    sky(c, '#7d7f86', '#b7b4b1'); town(c, 700, '#9a9a9f', alpha=.5)
    fog(c, t, 620, .5, 10, 1)
    ground(c, 760, '#3f3c3a')
    c.set_source_rgba(.42, .4, .38, 1); c.rectangle(-400, 760, W + 800, 18); c.fill()
    car_flipped(c, 760, 760, 1.15)
    up = ease((t - 2.2) / 1.6)
    person(c, lerp(1080, 1150, up), 760 + (1 - up) * 160, 1.15, t, crouch=1 - up, look=-.6 + up * .6, scared=.3)
    fog(c, t, 820, .55, 25, 2, n=6)
    ash(c, t, 60)

def scene2(c, t, d, f):  # placa + caminhada com parallax
    pan = t * 55
    sky(c, '#8a8c92', '#c4c1bd')
    c.save(); c.translate(-pan * .15, 0); town(c, 720, '#a3a3a8', seed=4, alpha=.55); c.restore()
    fog(c, t, 600, .55, 15, 5)
    c.save(); c.translate(-pan * .5, 0)
    ground(c, 780, '#423f3c')
    # placa
    c.set_source_rgb(.25, .22, .2); c.rectangle(600, 560, 14, 220); c.rectangle(980, 560, 14, 220); c.fill()
    c.set_source_rgb(*hexc('#6e3d24')[:3]); c.rectangle(560, 430, 480, 150); c.fill()
    c.set_source_rgb(*hexc('#8a5a3a')[:3]); c.rectangle(572, 442, 456, 126); c.fill()
    c.set_source_rgba(.35, .15, .08, .6)
    for i in range(9): c.arc(600 + i * 51, 450 + (i * 37) % 110, 6 + i % 4 * 4, 0, 2 * math.pi); c.fill()
    text(c, "BEM-VINDO A", 800, 492, 34, (.95, .9, .82, 1), align=.5, spacing=4)
    text(c, "SILENT HILL", 800, 548, 54, (.95, .9, .82, 1), align=.5, spacing=6)
    for i in range(14):
        c.set_source_rgb(.35, .34, .33); c.rectangle(1300 + i * 260, 740, 10, 50); c.fill()
    c.restore()
    person(c, 1150 + t * 18, 780, 1.15, t, walk=1, look=.3 * math.sin(t * .7))
    fog(c, t, 860, .6, 35, 6, n=6, scale=1.2)
    ash(c, t, 140, seed=8)

def scene3(c, t, d, f):  # close no rádio
    sky(c, '#2a2626', '#151213')
    c.save(); c.translate(W / 2, H / 2 + 40); s = lerp(1.0, 1.12, ease(t / d)); c.scale(s, s)
    c.rotate(math.sin(t * .9) * .03)
    # mão
    c.set_source_rgb(*hexc('#c79b7a')[:3]); c.arc(0, 160, 170, math.pi, 2 * math.pi); c.fill()
    c.rectangle(-170, 160, 340, 400); c.fill()
    c.set_source_rgb(*hexc('#b8863b')[:3]); c.rectangle(-180, 330, 360, 300); c.fill()
    # rádio
    c.set_source_rgb(.18, .18, .2); c.rectangle(-150, -170, 300, 330); c.fill()
    c.set_source_rgb(.11, .11, .12)
    for i in range(7): c.rectangle(-120, -130 + i * 26, 240, 12); c.fill()
    c.set_source_rgb(.25, .25, .28); c.rectangle(90, -260, 12, 95); c.fill()
    on = t > d * .55
    led = (.9, .15, .1, 1) if on and (int(t * 8) % 2) else (.3, .1, .1, 1)
    c.set_source_rgba(*led); c.arc(-110, 120, 12, 0, 2 * math.pi); c.fill()
    if on:
        g = cairo.RadialGradient(-110, 120, 0, -110, 120, 80); g.add_color_stop_rgba(0, 1, .2, .1, .5); g.add_color_stop_rgba(1, 1, .2, .1, 0)
        c.set_source(g); c.arc(-110, 120, 80, 0, 2 * math.pi); c.fill()
        # ondas de estática (zig-zag, diferente dos arcos da referência)
        for k in range(3):
            c.set_source_rgba(.9, .85, .8, .5 - k * .12); c.set_line_width(4)
            r = 200 + k * 70 + (t * 120) % 70
            for side in (-1, 1):
                c.move_to(side * r, -120)
                for j in range(9): c.line_to(side * (r + (12 if j % 2 else -12)), -120 + j * 30)
                c.stroke()
    c.restore()
    if on: static_burst(c, f, .12)

def scene4(c, t, d, f):  # diagrama da regra - estilo "manual enferrujado"
    c.set_source_rgb(*hexc('#1d1512')[:3]); c.paint()
    c.set_source_rgba(.6, .3, .2, .12); c.set_line_width(1)
    for x in range(0, W, 60): c.move_to(x, 0); c.line_to(x, H)
    for y in range(0, H, 60): c.move_to(0, y); c.line_to(W, y)
    c.stroke()
    a = ease(t / .6)
    text(c, "REGRA Nº 1", 160, 200, 64, (.85, .35, .25, a), spacing=8)
    c.set_source_rgba(.85, .35, .25, a); c.rectangle(160, 222, 420 * a, 5); c.fill()
    # rádio à esquerda
    rx, ry = 420, 620
    c.save(); c.translate(rx, ry); c.scale(1.8, 1.8); c.translate(-rx, -ry)
    c.set_source_rgb(.8, .78, .74); c.rectangle(rx - 50, ry - 70, 100, 130); c.fill()
    c.set_source_rgb(.2, .18, .17)
    for i in range(4): c.rectangle(rx - 35, ry - 50 + i * 20, 70, 8); c.fill()
    c.restore()
    # criatura aproximando (passos travados)
    p = ease(max(0, (t - 1.0)) / (d - 2.5))
    step = math.floor(p * 6) / 6 * .6 + p * .4
    cx = lerp(1700, 760, step)
    creature(c, cx, 780, .8, t, alpha=1, col=(.85, .35, .25))
    c.set_source_rgba(.85, .35, .25, .8); c.set_line_width(3); c.set_dash([14, 10])
    c.move_to(rx + 120, 520); c.line_to(cx - 80, 520); c.stroke(); c.set_dash([])
    dist = int(lerp(120, 8, step))
    text(c, f"{dist} m", (rx + cx) / 2, 500, 38, (.95, .9, .85, 1), align=.5)
    # medidor de chiado
    lvl = step
    text(c, "CHIADO", 160, 900, 30, (.8, .75, .7, 1), spacing=4)
    for i in range(20):
        on = i / 20 < lvl
        col = (.85, .35, .25, 1) if i > 13 else (.9, .8, .6, 1)
        c.set_source_rgba(*(col if on else (.3, .25, .22, 1))); c.rectangle(360 + i * 34, 870 + (0 if not on else random.Random(f + i).uniform(-4, 4)), 24, 36); c.fill()
    if lvl > .6: static_burst(c, f, (lvl - .6) * .5)

def scene5(c, t, d, f):  # criatura na névoa
    sky(c, '#73757c', '#a9a6a3'); town(c, 700, '#8d8d92', alpha=.4)
    fog(c, t, 600, .55, 12, 9)
    ground(c, 780, '#3d3a38')
    p = t / d
    cx = lerp(1850, 1300, ease(p)) + (math.sin(t * 9) * 6 if (t % 1.3) < .3 else 0)
    creature(c, cx, 780, 1.0, t, alpha=min(1, t / 3))
    fog(c, t, 700, .45, -18, 10, n=5)
    cr = ease((t - 4.5) / .8)
    person(c, lerp(980, 700, cr), 780 + cr * 40, 1.15, t, walk=(1 if .1 < (t - 4.5) / .8 < .9 else 0), crouch=cr, look=1 - cr * 2, scared=1)
    car_flipped(c, 600, 790, 1.25)
    fog(c, t, 900, .3, 30, 12, n=6)
    ash(c, t, 100, seed=12)
    static_burst(c, f, .08 + .25 * ease(p))

def scene6(c, t, d, f):  # sirene
    dark = ease((t - 4.0) / 2.5)
    sky(c, '#5d5f66', '#8f8b88'); town(c, 760, '#3c3c42', seed=21)
    c.set_source_rgb(.2, .2, .23); c.rectangle(1180, 330, 16, 430); c.fill()
    c.rectangle(1140, 320, 96, 50); c.fill()
    for k in range(4):
        r = ((t * 260 + k * 160) % 640)
        c.set_source_rgba(.85, .3, .25, max(0, .6 - r / 640)); c.set_line_width(5)
        c.arc(1188, 345, r, 0, 2 * math.pi); c.stroke()
    fog(c, t, 700, .5, 14, 13)
    ground(c, 820, '#3e3b39')
    person(c, 600, 820, 1.1, t, look=1, scared=.8)
    ash(c, t, 140, seed=14, color=(.6, .55, .52))
    c.set_source_rgba(0, 0, 0, dark * .92); c.paint()
    if t > d - 3.2:
        a = ease((t - (d - 3.2)) / .8)
        text(c, "FALTAM", W / 2, 500, 46, (.85, .82, .78, a), align=.5, spacing=10)
        text(c, "29 DIAS", W / 2, 610, 120, (.85, .3, .25, a), align=.5, spacing=14)

SCENES = [scene1, scene2, scene3, scene4, scene5, scene6]

def ui(c, si, t_scene, f):
    """Interface inferior esquerda estilo etiqueta de fita, com texto datilografado."""
    s = f"DIA 01  ·  {HOURS[si]}"
    n = min(len(s), int(t_scene * 22) + 1)
    c.set_source_rgba(0, 0, 0, .45); c.rectangle(60, H - 120, 390, 64); c.fill()
    c.set_source_rgba(.85, .3, .25, 1); c.rectangle(60, H - 120, 8, 64); c.fill()
    text(c, s[:n], 88, H - 76, 32, (.93, .9, .85, 1), font="DejaVu Sans Mono")
    if (f // 15) % 2 == 0:
        c.set_source_rgba(.85, .3, .25, 1); c.arc(425, H - 88, 7, 0, 2 * math.pi); c.fill()

def frame(f):
    T = f / FPS
    si = max(i for i in range(6) if STARTS[i] <= T) if T < sum(DUR) else 5
    t = T - STARTS[si]; d = DUR[si]
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(surf)
    c.set_source_rgb(0, 0, 0); c.paint()
    # câmera na mão: deriva suave + leve rotação (não zoom Ken Burns)
    shake = 1 + (2.5 if si == 4 else 0) * ease(t / d)
    dx, dy = noise1(T * .6) * 14 * shake, noise1(T * .5, 4) * 9 * shake
    rot = noise1(T * .4, 9) * .006 * shake
    c.save(); c.translate(W / 2 + dx, H / 2 + dy); c.rotate(rot); c.scale(1.04, 1.04); c.translate(-W / 2, -H / 2)
    SCENES[si](c, t, d, f)
    c.restore()
    vignette(c, .8 if si in (2, 3) else .6)
    grain(c, f, .06)
    if si < 6:
        ui(c, si, t, f)
    # transições: entrada de cada cena
    if si in (1, 4):  # névoa engole a tela
        a = 1 - ease(t / .7); c.set_source_rgba(.82, .81, .8, a); c.paint()
    elif si in (2, 3, 5):  # corte de estática
        static_burst(c, f, max(0, 1 - t / .35) * 1.0)
    if si == 0: c.set_source_rgba(0, 0, 0, 1 - ease(t / 1.5)); c.paint()
    if T > TOTAL - 1.0: c.set_source_rgba(0, 0, 0, ease((T - (TOTAL - 1.0)) / .8)); c.paint()
    return surf.get_data()

if __name__ == "__main__":
    only = sys.argv[1:]  # frames de teste
    if only:
        for fr in map(int, only):
            s = cairo.ImageSurface.create_for_data(bytearray(frame(fr)), cairo.FORMAT_ARGB32, W, H); s.write_to_png(f"prev_{fr}.png")
        sys.exit()
    N = int(TOTAL * FPS)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "video_mudo.mp4"], stdin=subprocess.PIPE)
    for fr in range(N):
        p.stdin.write(bytes(frame(fr)))
        if fr % 300 == 0: print(fr, "/", N, flush=True)
    p.stdin.close(); p.wait(); print("ok")
