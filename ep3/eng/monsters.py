"""Criaturas originais (cairo), com sombreamento, contorno de luz e animação própria.
Todas desenhadas com os pés em (0,0), olhando para +x."""
import math, cairo
from chars import rgb, rrect, ik, limb

def _glow(c, x, y, r, col, a):
    g = cairo.RadialGradient(x, y, 0, x, y, r); g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(1, *col, 0)
    c.set_source(g); c.arc(x, y, r, 0, 2 * math.pi); c.fill()

def _shadow(c, w):
    c.save(); c.scale(1, .16); c.set_source_rgba(0, 0, 0, .35); c.arc(0, 0, w, 0, 2 * math.pi); c.fill(); c.restore()

# ------------------------------------------------------------------ RASTEJANTE
def rastejante(c, t, mode='idle', alpha=1.0):
    """Corpo sem braços embrulhado em pele, pernas finas, espasmos."""
    _shadow(c, 70)
    ph = t * (2.6 if mode == 'walk' else 0)
    spasm = math.sin(t * 17) * (1 if (t % 2.3) < .35 else 0)
    c.push_group()
    # pernas magras com joelho invertido
    for i, k in ((1, .7), (0, 1.0)):
        u = (ph / (2 * math.pi) + i * .5) % 1
        fx = (30 - 60 * (u / .5)) if u < .5 else (-30 + 60 * ((u - .5) / .5))
        fy = 0 if u < .5 else -14 * math.sin(math.pi * (u - .5) / .5)
        if mode != 'walk': fx = (-16 if i else 16)
        hx, hy = 0, -150
        kx, ky = ik(hx, hy, fx, fy, 82, 76, bend=-1)
        limb(c, [(hx, hy), (kx, ky), (fx, fy)], 13, rgb('#6e5a52', k))
        c.set_source_rgb(*rgb('#4a3a34', k)); c.save(); c.translate(fx + 4, fy - 3); c.scale(12, 6); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    # corpo (saco de pele)
    c.save(); c.translate(0, -150); c.rotate(.08 + spasm * .12 + math.sin(t * 1.7) * .04)
    body = cairo.LinearGradient(-50, 0, 50, 0)
    body.add_color_stop_rgb(0, *rgb('#5a4842')); body.add_color_stop_rgb(.55, *rgb('#8d746a')); body.add_color_stop_rgb(1, *rgb('#4b3b36'))
    c.set_source(body)
    c.move_to(-34, 10); c.curve_to(-58, -60, -46, -150, -8, -190); c.curve_to(30, -170, 56, -80, 38, 10); c.close_path(); c.fill()
    # costuras / dobras da pele
    c.set_source_rgba(.25, .17, .15, .8); c.set_line_width(3)
    for i, y in enumerate((-40, -80, -118, -150)):
        c.move_to(-36 + i * 4, y); c.curve_to(-10, y + 10, 14, y - 8, 34 - i * 5, y + 4); c.stroke()
    # fenda no topo (onde seria a cabeça) — pulsa
    o = 4 + 4 * abs(math.sin(t * 3.1)) + spasm * 4
    c.set_source_rgb(*rgb('#2a0d0b')); c.save(); c.translate(-6, -178); c.rotate(-.5); c.scale(16, o); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    c.set_source_rgba(.75, .15, .1, .9); c.save(); c.translate(-6, -178); c.rotate(-.5); c.scale(9, o * .5); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    # manchas
    c.set_source_rgba(.4, .12, .1, .55)
    for x, y, r in ((12, -60, 9), (-20, -110, 6), (20, -140, 5), (-12, -20, 7)): c.arc(x, y, r, 0, 2 * math.pi); c.fill()
    c.restore()
    c.pop_group_to_source(); c.paint_with_alpha(alpha)

# ------------------------------------------------------------------ ENFERMEIRA
def enfermeira(c, t, mode='idle', alpha=1.0, lit=0.0):
    """Uniforme sujo, rosto enfaixado, postura curvada, cabeça tremendo; segura um cano."""
    _shadow(c, 55)
    c.push_group()
    ph = t * 1.8 if mode == 'walk' else 0
    twitch = math.sin(t * 31) * (1 if (t % 1.9) < .22 else 0)
    for i, k in ((1, .72), (0, 1.0)):
        u = (ph / (2 * math.pi) + i * .5) % 1
        fx = (22 - 44 * (u / .5)) if u < .5 else (-22 + 44 * ((u - .5) / .5)) if mode == 'walk' else (-10 if i else 10)
        fy = 0 if (u < .5 or mode != 'walk') else -8 * math.sin(math.pi * (u - .5) / .5)
        kx, ky = ik(0, -118, fx, fy, 60, 60, bend=1)
        limb(c, [(0, -118), (kx, ky + 6), (fx, fy - 4)], 14, rgb('#cdb9a6', k))  # meias claras
        c.set_source_rgb(*rgb('#3b302b', k)); c.save(); c.translate(fx + 5, fy - 4); c.scale(12, 6); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    c.save(); c.translate(0, -118); c.rotate(.28 + math.sin(t * .9) * .03)  # curvada para frente
    # vestido
    g = cairo.LinearGradient(-40, 0, 40, 0); g.add_color_stop_rgb(0, *rgb('#7d8a86')); g.add_color_stop_rgb(.6, *rgb('#a7b3ad')); g.add_color_stop_rgb(1, *rgb('#6d7874'))
    c.set_source(g); c.move_to(-42, 24); c.line_to(-30, -120); c.curve_to(-20, -136, 24, -136, 32, -120); c.line_to(44, 24); c.close_path(); c.fill()
    # sujeira e sangue
    c.set_source_rgba(.42, .1, .08, .75)
    for x, y, r in ((10, -20, 14), (-18, 6, 9), (20, -80, 8), (-6, -100, 6)): c.arc(x, y, r, 0, 2 * math.pi); c.fill()
    c.set_source_rgba(.42, .1, .08, .75); c.rectangle(16, -10, 4, 40); c.fill()
    c.set_source_rgb(*rgb('#c9c0b4')); c.rectangle(-34, -40, 72, 7); c.fill()  # avental/cinto
    # braços pendurados, um segura o cano
    sw = math.sin(t * 1.3) * .1
    for sx, k in ((-20, .75), (22, 1.0)):
        limb(c, [(sx, -116), (sx + 16 + sw * 30, -60), (sx + 26, -8)], 11, rgb('#cdb9a6', k))
    c.set_source_rgb(*rgb('#4a4643')); c.set_line_width(8); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(30, 0); c.line_to(60, 110); c.stroke()
    # pescoço + cabeça enfaixada
    c.save(); c.translate(6, -150); c.rotate(-.25 + twitch * .4 + math.sin(t * 2.1) * .06)
    c.set_source_rgb(*rgb('#cdb9a6')); c.rectangle(-7, 0, 14, 20); c.fill()
    c.set_source_rgb(*rgb('#d8cfc2')); c.save(); c.scale(1, 1.15); c.arc(0, -26, 30, 0, 2 * math.pi); c.restore(); c.fill()
    c.set_source_rgba(.55, .5, .45, .9); c.set_line_width(2.5)
    for y in range(-52, 4, 9): c.move_to(-30, y); c.curve_to(-10, y + 6, 10, y - 4, 30, y + 3); c.stroke()
    c.set_source_rgba(.5, .08, .06, .85); c.save(); c.translate(6, -24); c.scale(14, 9); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    # touca
    c.set_source_rgb(*rgb('#e8e2d8')); c.move_to(-26, -56); c.line_to(-20, -70); c.line_to(22, -70); c.line_to(28, -56); c.close_path(); c.fill()
    c.restore(); c.restore()
    c.pop_group_to_source(); c.paint_with_alpha(alpha)
    if lit > 0: _glow(c, 0, -160, 140, (1, .85, .6), .18 * lit)

# ------------------------------------------------------------------ CÃO ESFOLADO
def cao(c, t, mode='run', alpha=1.0):
    _shadow(c, 90)
    c.push_group()
    gal = t * (11 if mode == 'run' else 4)
    bob = math.sin(gal) * (7 if mode == 'run' else 2)
    sp = math.sin(gal)
    c.save(); c.translate(0, -100 + bob)
    meat = rgb('#9c2f25'); dark = rgb('#5e1712')
    # pernas (galope)
    for (bx, ph, k) in ((-62, 0, .7), (-50, .6, 1), (58, 2.2, .7), (70, 2.8, 1)):
        a = math.sin(gal + ph) * (.75 if mode == 'run' else .3)
        kx, ky = bx + math.sin(a) * 36, 50 + math.cos(a) * 6
        fx, fy = kx + math.sin(a * 1.6 - .4) * 30, min(100 - bob, ky + 52)
        limb(c, [(bx, 6), (kx, ky), (fx, fy)], 14, tuple(v * k for v in meat))
    # corpo
    g = cairo.LinearGradient(0, -40, 0, 40); g.add_color_stop_rgb(0, *rgb('#b8473a')); g.add_color_stop_rgb(1, *dark)
    c.set_source(g); c.save(); c.scale(1, .5 + sp * .03); c.arc(0, 0, 82, 0, 2 * math.pi); c.restore(); c.fill()
    c.set_source_rgba(.95, .85, .8, .5); c.set_line_width(4)  # costelas
    for x in range(-30, 40, 15): c.move_to(x, -32); c.curve_to(x - 6, -8, x - 4, 10, x + 2, 26); c.stroke()
    c.set_source_rgba(1, .9, .85, .35); c.set_line_width(3); c.move_to(-70, -26); c.curve_to(-20, -44, 30, -44, 76, -24); c.stroke()  # coluna
    # cabeça
    c.save(); c.translate(88, -14); c.rotate(-.15 + sp * .06)
    c.set_source_rgb(*meat); c.move_to(-14, -24); c.curve_to(30, -34, 64, -14, 70, 4); c.line_to(60, 16); c.curve_to(30, 18, 0, 22, -16, 16); c.close_path(); c.fill()
    jaw = .22 + abs(sp) * .25 if mode == 'run' else .1 + abs(math.sin(t * 3)) * .2
    c.save(); c.rotate(jaw); c.set_source_rgb(*dark); c.move_to(-6, 10); c.line_to(62, 14); c.line_to(54, 26); c.line_to(-6, 24); c.close_path(); c.fill(); c.restore()
    c.set_source_rgb(.95, .92, .85)
    for x in range(8, 62, 9): c.move_to(x, 13); c.line_to(x + 4, 22); c.line_to(x + 8, 13); c.fill()
    c.set_source_rgb(1, .95, .5); c.arc(24, -12, 4.5, 0, 2 * math.pi); c.fill()
    c.restore()
    # rabo
    c.set_source_rgb(*meat); c.set_line_width(7); c.move_to(-78, -10); c.curve_to(-100, -30 + sp * 10, -116, -20, -124, -36 + sp * 12); c.stroke()
    c.restore()
    c.pop_group_to_source(); c.paint_with_alpha(alpha)

# ------------------------------------------------------------------ VOADOR
def voador(c, t, alpha=1.0):
    """Desenhado centrado no corpo. Bate asas de couro."""
    c.push_group()
    flap = math.sin(t * 6.5)
    for side, k in ((-1, .7), (1, 1.0)):
        c.save(); c.scale(1, 1); col = rgb('#3a2c2a', k)
        c.set_source_rgb(*col)
        tipy = -150 * flap * side * 0 - 120 * flap
        c.move_to(-10, -6)
        c.curve_to(-60, -40 + tipy * .5, -170, tipy - 20, -210 + side * 30, tipy * 1.0 + 10)
        c.line_to(-160, tipy * .5 + 40); c.line_to(-120, tipy * .3 + 30); c.line_to(-80, tipy * .2 + 34); c.line_to(-40, 20); c.close_path(); c.fill()
        c.set_source_rgba(*rgb('#6b4b45'), .7); c.set_line_width(3)
        c.move_to(-14, -4); c.line_to(-210 + side * 30, tipy + 10); c.stroke()
        c.restore()
    g = cairo.LinearGradient(-60, 0, 80, 0); g.add_color_stop_rgb(0, *rgb('#3a2c2a')); g.add_color_stop_rgb(1, *rgb('#7a5a50'))
    c.set_source(g); c.move_to(-90, 0); c.curve_to(-40, -26, 40, -24, 70, -8); c.curve_to(40, 14, -40, 18, -90, 0); c.fill()
    c.set_source_rgb(*rgb('#2a1f1d')); c.move_to(-90, 0); c.line_to(-140, -10 + flap * 6); c.line_to(-136, 8); c.close_path(); c.fill()
    # cabeça e bico de faca
    c.set_source_rgb(*rgb('#6a4b43')); c.arc(78, -10, 18, 0, 2 * math.pi); c.fill()
    c.set_source_rgb(*rgb('#c8bfb2')); c.move_to(90, -18); c.line_to(170, -4 + math.sin(t * 9) * 2); c.line_to(92, 0); c.close_path(); c.fill()
    c.set_source_rgb(1, .3, .2); c.arc(84, -14, 3.5, 0, 2 * math.pi); c.fill()
    c.pop_group_to_source(); c.paint_with_alpha(alpha)

# ------------------------------------------------------------------ CARRASCO
def carrasco(c, t, mode='idle', alpha=1.0, raise_blade=0.0):
    """Gigante com gaiola de ferro na cabeça, avental de couro, arrasta lâmina enorme."""
    _shadow(c, 120)
    c.push_group()
    ph = t * 1.15 if mode == 'walk' else 0
    heavy = abs(math.sin(ph * math.pi)) if mode == 'walk' else 0
    skin, skin_d = rgb('#8a7468'), rgb('#5a4a42')
    for i, k in ((1, .7), (0, 1.0)):
        u = (ph / 2 + i * .5) % 1
        if mode == 'walk':
            fx = (40 - 80 * (u / .5)) if u < .5 else (-40 + 80 * ((u - .5) / .5)); fy = 0 if u < .5 else -12 * math.sin(math.pi * (u - .5) / .5)
        else: fx, fy = (-26 if i else 26), 0
        kx, ky = ik(0, -170, fx, fy, 92, 88, bend=1)
        limb(c, [(0, -170 - heavy * 3), (kx, ky), (fx, fy - 6)], 34, rgb('#3a2e28', k))
        c.set_source_rgb(*rgb('#1c1612', k)); c.save(); c.translate(fx + 10, fy - 8); c.scale(28, 12); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    c.save(); c.translate(0, -170 - heavy * 3)
    # tronco nu musculoso
    g = cairo.LinearGradient(-80, 0, 80, 0); g.add_color_stop_rgb(0, *skin_d); g.add_color_stop_rgb(.6, *skin); g.add_color_stop_rgb(1, *skin_d)
    c.set_source(g); c.move_to(-60, 10); c.curve_to(-80, -80, -90, -170, -60, -200); c.line_to(60, -200); c.curve_to(92, -170, 82, -80, 60, 10); c.close_path(); c.fill()
    c.set_source_rgba(.3, .22, .18, .5); c.set_line_width(4)
    c.move_to(0, -180); c.line_to(0, -40); c.stroke(); c.move_to(-40, -150); c.curve_to(-20, -130, 20, -130, 40, -150); c.stroke()
    # avental de couro sujo
    ga = cairo.LinearGradient(0, -110, 0, 120); ga.add_color_stop_rgb(0, *rgb('#5c4636')); ga.add_color_stop_rgb(1, *rgb('#2e221a'))
    c.set_source(ga); c.move_to(-54, -100); c.line_to(54, -100); c.line_to(66, 130); c.line_to(-66, 130); c.close_path(); c.fill()
    c.set_source_rgba(.35, .06, .04, .7)
    for x, y, r in ((10, -40, 16), (-24, 20, 12), (30, 60, 10), (-10, 90, 14)): c.arc(x, y, r, 0, 2 * math.pi); c.fill()
    c.set_source_rgb(.2, .16, .13); c.set_line_width(5); c.move_to(-54, -100); c.line_to(-40, -196); c.move_to(54, -100); c.line_to(40, -196); c.stroke()
    # braço de trás
    limb(c, [(-50, -180), (-70, -100), (-60, -30)], 30, skin_d)
    # gaiola de ferro na cabeça (no lugar da cabeça)
    c.save(); c.translate(6, -250 + math.sin(t * 1.1) * 2)
    c.set_source_rgb(*rgb('#2a1c16')); c.arc(0, 10, 40, 0, 2 * math.pi); c.fill()  # sombra da cabeça dentro
    rust = rgb('#7a4a2c'); rust_l = rgb('#a8663a')
    c.set_line_width(9); c.set_line_cap(cairo.LINE_CAP_BUTT)
    for x in range(-56, 64, 22):
        c.set_source_rgb(*(rust_l if x == 10 else rust)); c.move_to(x, -62); c.line_to(x * 1.05, 56); c.stroke()
    c.set_source_rgb(*rust); c.set_line_width(12)
    for y in (-62, -6, 56): c.move_to(-62, y); c.line_to(66, y); c.stroke()
    c.set_source_rgb(*rust_l); c.move_to(-64, -62); c.curve_to(-40, -100, 40, -100, 68, -62); c.stroke()
    _glow(c, 22, 4, 26, (1, .25, .1), .55 + .25 * math.sin(t * 2.3))  # brasa lá dentro
    c.restore()
    # braço da frente + lâmina enorme
    sway = (math.sin(t * 1.15 * math.pi) * .03 if mode == 'walk' else 0)
    c.save(); c.translate(52, -170)
    arm_a = -raise_blade * 2.0
    c.rotate(arm_a)
    limb(c, [(0, 0), (24, 70), (30, 150)], 30, skin)
    c.translate(30, 150)
    # lâmina arrastando para trás até o chão; ao erguer, aponta para cima
    c.rotate(1.06 + sway - raise_blade * 0.75)
    gb = cairo.LinearGradient(0, 0, 60, 0); gb.add_color_stop_rgb(0, *rgb('#6e6a66')); gb.add_color_stop_rgb(.7, *rgb('#b3aea6')); gb.add_color_stop_rgb(1, *rgb('#e8e2d8'))
    c.set_source_rgb(.2, .16, .12); c.rectangle(-8, -14, 16, 40); c.fill()  # cabo
    c.set_source(gb); c.move_to(-14, 20); c.line_to(46, 20); c.line_to(70, 330); c.line_to(-40, 330); c.close_path(); c.fill()
    c.set_source_rgba(.45, .25, .15, .75)
    for x, y, r in ((0, 120, 18), (30, 220, 14), (-20, 290, 16), (20, 70, 9)): c.arc(x, y, r, 0, 2 * math.pi); c.fill()
    c.restore()
    c.restore()
    c.pop_group_to_source(); c.paint_with_alpha(alpha)

def sparks(c, x, y, t, n=10):
    """Faíscas da lâmina raspando o chão."""
    import random
    r = random.Random(int(t * 30))
    for _ in range(n):
        a = r.uniform(math.pi * 1.05, math.pi * 1.6); l = r.uniform(10, 50)
        c.set_source_rgba(1, r.uniform(.6, .9), .3, r.uniform(.5, 1)); c.set_line_width(2)
        c.move_to(x, y); c.line_to(x + math.cos(a) * l, y + math.sin(a) * l); c.stroke()

DRAW = {'rastejante': rastejante, 'enfermeira': enfermeira, 'cao': cao, 'carrasco': carrasco}
HEIGHT = {'rastejante': 345, 'enfermeira': 300, 'cao': 160, 'carrasco': 520, 'voador': 120}
