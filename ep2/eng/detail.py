"""Cenários detalhados: rua com fachadas, calçada cheia de objetos, carros abandonados,
primeiro plano com profundidade, interiores mobiliados e objetos citados pela narração."""
import math, random, cairo
from scenes import (W, H, GY, rect, rr, text, hx, hr, hrand, car, lamp, fog, particles, sky, door_shape,
                    lockers, counter, sign_welcome, phone_booth, is_outro, lerp, ease)

SHOP_NAMES = ['FARMÁCIA', 'MERCADO', 'BAR DO LAGO', 'CINE ROXY', 'LIVRARIA', 'ARMAZÉM', 'BARBEARIA', 'PADARIA', 'FERRAGENS', 'LAVANDERIA']

# ---------------------------------------------------------------- fachadas
def facade(c, x, y, w, h, base, r, outro, shop=True, name=None, t=0):
    """Prédio detalhado com base em (x, y) (canto inferior esquerdo)."""
    k_out = .55 if outro else 1.0
    col = hr(base, k_out); dark = hr(base, .7 * k_out); light = hr(base, 1.12 * k_out)
    rect(c, x, y - h, w, h, (*col, 1))
    # textura de tijolos
    c.set_source_rgba(0, 0, 0, .07); c.set_line_width(1.5)
    for yy in range(int(y - h + 14), int(y), 14):
        c.move_to(x, yy); c.line_to(x + w, yy)
    c.stroke()
    # cornija e topo
    rect(c, x - 8, y - h - 14, w + 16, 16, (*dark, 1)); rect(c, x - 4, y - h + 2, w + 8, 6, (*light, 1))
    if r.random() < .45:  # ar-condicionado / caixa d'água no telhado
        rect(c, x + w * .2, y - h - 46, 50, 32, (*hr('#55524f', k_out), 1))
    if r.random() < .25:
        rect(c, x + w * .6, y - h - 90, 8, 76, (*hr('#3a3634', k_out), 1)); rect(c, x + w * .6 - 30, y - h - 130, 68, 44, (*hr('#4a4542', k_out), 1))
    # janelas com moldura e peitoril
    rows = int((h - 190) // 92)
    cols_ = max(2, int((w - 40) // 74))
    gx = (w - cols_ * 74) / 2 + 10
    for j in range(rows):
        for i in range(cols_):
            wx = x + gx + i * 74; wy = y - h + 40 + j * 92
            rr2 = r.random()
            rect(c, wx - 4, wy - 4, 48, 66, (*dark, 1))
            if outro and rr2 > .9:
                rect(c, wx, wy, 40, 58, (.85, .22, .1, .9))
            elif rr2 < .12:  # quebrada
                rect(c, wx, wy, 40, 58, (.08, .08, .09, 1))
                c.set_source_rgba(*hr('#9aa3a8', k_out), .75)
                c.move_to(wx, wy); c.line_to(wx + 16, wy); c.line_to(wx + 6, wy + 10); c.line_to(wx + 12, wy + 16); c.line_to(wx, wy + 24); c.close_path(); c.fill()
                c.move_to(wx + 40, wy + 58); c.line_to(wx + 24, wy + 58); c.line_to(wx + 32, wy + 48); c.line_to(wx + 40, wy + 40); c.close_path(); c.fill()
                c.move_to(wx + 40, wy); c.line_to(wx + 40, wy + 12); c.line_to(wx + 30, wy); c.close_path(); c.fill()
            elif rr2 < .2:  # tábuas
                rect(c, wx, wy, 40, 58, (.12, .1, .09, 1))
                c.set_source_rgba(*hr('#8a6a48', k_out), 1); c.set_line_width(9)
                c.move_to(wx - 4, wy + 8); c.line_to(wx + 44, wy + 20); c.stroke(); c.move_to(wx - 4, wy + 44); c.line_to(wx + 44, wy + 32); c.stroke()
            else:
                g = cairo.LinearGradient(wx, wy, wx + 40, wy + 58)
                g.add_color_stop_rgb(0, *hr('#4a5257', k_out)); g.add_color_stop_rgb(1, *hr('#2a2f33', k_out))
                c.set_source(g); c.rectangle(wx, wy, 40, 58); c.fill()
                c.set_source_rgba(1, 1, 1, .1); c.move_to(wx + 6, wy + 4); c.line_to(wx + 16, wy + 4); c.line_to(wx + 6, wy + 22); c.close_path(); c.fill()
                if r.random() < .3: rect(c, wx, wy, 40, 20 + r.random() * 30, (*hr('#c9c1b0', k_out * .8), 1))  # cortina
            rect(c, wx - 6, wy + 60, 52, 6, (*light, 1))
    # escada de incêndio
    if r.random() < .35 and rows > 2:
        fx = x + w - 110
        c.set_source_rgba(.12, .11, .11, .9); c.set_line_width(4)
        for j in range(rows - 1):
            yy = y - h + 108 + j * 92
            c.move_to(fx, yy); c.line_to(fx + 90, yy); c.stroke()
            c.move_to(fx + (0 if j % 2 else 90), yy); c.line_to(fx + (90 if j % 2 else 0), yy + 92); c.stroke()
            for kk in range(0, 90, 15): c.move_to(fx + kk, yy); c.line_to(fx + kk, yy - 26); c.stroke()
    # térreo: loja
    if shop:
        sw = w - 30
        rect(c, x + 15, y - 170, sw, 170, (*hr('#2a2627', k_out), 1))
        rect(c, x + 30, y - 150, sw * .6, 120, (*hr('#3e4a4f', k_out), 1))  # vitrine
        c.set_source_rgba(1, 1, 1, .08); c.move_to(x + 40, y - 145); c.line_to(x + 80, y - 145); c.line_to(x + 50, y - 40); c.line_to(x + 30, y - 40); c.close_path(); c.fill()
        rect(c, x + 40 + sw * .6, y - 150, sw * .3, 150, (*hr('#1b1819', k_out), 1))  # porta
        # toldo listrado
        aw = ['#8a3a2e', '#2f5a5a', '#6a5a2a', '#4a4a6a'][r.randrange(4)]
        for kk in range(int(sw // 30)):
            col2 = hr(aw, k_out) if kk % 2 == 0 else hr('#d8d0c0', k_out * .9)
            c.set_source_rgb(*col2); c.move_to(x + 15 + kk * 30, y - 200); c.line_to(x + 45 + kk * 30, y - 200); c.line_to(x + 49 + kk * 30, y - 168); c.line_to(x + 11 + kk * 30, y - 168); c.close_path(); c.fill()
        # letreiro
        nm = name or SHOP_NAMES[r.randrange(len(SHOP_NAMES))]
        rr(c, x + 24, y - 252, min(sw - 20, 34 + len(nm) * 22), 46, 4, (*hr('#1f1d1e', k_out), 1))
        text(c, nm, x + 40, y - 218, 28, (*hr('#e8dcc0', k_out), 1), font="Inter Display")
        if r.random() < .5:  # cartazes colados
            for kk in range(2):
                px = x + 40 + r.uniform(0, sw * .4); rect(c, px, y - 140 + kk * 10, 36, 48, (*hr('#d8cfae', k_out * .9), .9))
                rect(c, px + 6, y - 128 + kk * 10, 24, 6, (.3, .2, .2, .7))

def street_far(c, camx, outro, seed):
    off = camx * .22
    for i in range(int((off - 500) // 260), int((off + W + 500) // 260) + 1):
        r = hrand(seed, 'far', i); x = i * 260 - off; h = r.uniform(220, 520); w = r.uniform(180, 260)
        col = (.6, .6, .63, .42) if not outro else (.22, .08, .06, .85)
        rect(c, x, GY - 70 - h, w, h, col)
        if r.random() < .12:  # torre de igreja / caixa d'água
            c.set_source_rgba(*col); c.move_to(x + w / 2 - 30, GY - 70 - h); c.line_to(x + w / 2, GY - 70 - h - 160); c.line_to(x + w / 2 + 30, GY - 70 - h); c.fill()

def street_mid(c, camx, outro, seed, t, names=None):
    off = camx * .6; step = 420
    cols = ['#7b6f66', '#6e6a6b', '#85786a', '#5f5a58', '#8a7f78', '#7a6458', '#6a7072']
    if outro: cols = ['#7a3a2a', '#6a2e22', '#80402c']
    for i in range(int((off - 900) // step), int((off + W + 900) // step) + 1):
        r = hrand(seed, 'mid', i)
        w = r.uniform(360, 440); h = r.uniform(380, 700); x = i * step - off
        nm = names.get(i % len(names)) if names else None
        facade(c, x, GY - 36, w, h, cols[r.randrange(len(cols))], r, outro, shop=r.random() < .85, name=nm, t=t)
        if outro and r.random() < .6:
            c.set_source_rgba(.1, .04, .03, .9); c.set_line_width(3)
            for kk in range(3):
                cx = x + 30 + kk * (w / 3); c.move_to(cx, GY - 36 - h); c.line_to(cx + 4, GY - 36 - h + r.uniform(80, 260)); c.stroke()
            c.set_source_rgba(.45, .06, .03, .55); c.arc(x + r.uniform(40, w - 40), GY - 36 - r.uniform(100, h - 100), r.uniform(20, 50), 0, 2 * math.pi); c.fill()

def sidewalk(c, camx, outro, seed, t):
    """Calçada (y GY-36..GY) com objetos e postes com fiação."""
    rect(c, 0, GY - 40, W, 40, (*hr('#6e6964' if not outro else '#2a1410'), 1))
    c.set_source_rgba(0, 0, 0, .25)
    for x in range(-120, W + 120, 120): c.rectangle(x - camx % 120, GY - 40, 3, 40)
    c.fill()
    rect(c, 0, GY - 4, W, 8, (*hr('#8a847c' if not outro else '#3a1a12'), 1))  # meio-fio
    step = 230
    poles = []
    for i in range(int((camx - 600) // step), int((camx + W + 600) // step) + 1):
        r = hrand(seed, 'sw', i); x = i * step - camx + r.uniform(-30, 30); kind = r.random()
        if i % 3 == 0:
            lamp(c, x, GY - 20, h=440, lit=0); poles.append((x, GY - 460))
        elif kind < .18:  # hidrante
            rr(c, x - 14, GY - 76, 28, 56, 8, (*hr('#a83a2a' if not outro else '#4a1810'), 1)); rect(c, x - 22, GY - 62, 44, 10, (*hr('#8a2a1e'), 1))
        elif kind < .36:  # lixeira + sacos
            rect(c, x - 22, GY - 90, 44, 70, (*hr('#3a4a3a' if not outro else '#2a1a12'), 1))
            for kk in range(3):
                c.set_source_rgb(*hr('#1c1c1f')); c.arc(x + 40 + kk * 26, GY - 34 - (kk % 2) * 10, 20, 0, 2 * math.pi); c.fill()
        elif kind < .5:  # árvore seca
            c.set_source_rgba(.18, .15, .13, 1); c.set_line_width(12); c.move_to(x, GY - 20); c.line_to(x, GY - 300); c.stroke()
            c.set_line_width(5)
            for kk in range(7):
                a = -math.pi / 2 + r.uniform(-1.1, 1.1); ly = GY - 160 - kk * 20; L = r.uniform(60, 130)
                c.move_to(x, ly); c.line_to(x + math.cos(a) * L, ly + math.sin(a) * L); c.stroke()
        elif kind < .6:  # banco
            rect(c, x - 60, GY - 70, 120, 10, (*hr('#5a4636'), 1)); rect(c, x - 60, GY - 100, 120, 8, (*hr('#5a4636'), 1))
            rect(c, x - 50, GY - 62, 6, 42, (.15, .15, .15, 1)); rect(c, x + 44, GY - 62, 6, 42, (.15, .15, .15, 1))
        elif kind < .7:  # caixa de correio
            rr(c, x - 22, GY - 110, 44, 60, 14, (*hr('#2c4a7a' if not outro else '#2a1612'), 1)); rect(c, x - 5, GY - 50, 10, 30, (.15, .15, .15, 1))
        elif kind < .78:  # semáforo piscando amarelo
            rect(c, x - 5, GY - 380, 10, 360, (.16, .16, .17, 1)); rr(c, x - 22, GY - 470, 44, 110, 8, (.13, .13, .14, 1))
            on = (int(t * 1.5) % 2 == 0)
            c.set_source_rgba(1, .75, .1, .95 if on else .25); c.arc(x, GY - 415, 11, 0, 2 * math.pi); c.fill()
            if on:
                g = cairo.RadialGradient(x, GY - 415, 0, x, GY - 415, 90); g.add_color_stop_rgba(0, 1, .7, .1, .35); g.add_color_stop_rgba(1, 1, .7, .1, 0)
                c.set_source(g); c.arc(x, GY - 415, 90, 0, 2 * math.pi); c.fill()
        if r.random() < .2:  # jornal no chão
            rect(c, x + 70, GY - 12, 40, 8, (.8, .78, .72, .9))
    # fios entre os postes (catenária)
    c.set_source_rgba(.1, .1, .11, .8); c.set_line_width(2)
    for (x0, y0), (x1, y1) in zip(poles, poles[1:]):
        for dy in (0, 14):
            c.move_to(x0 + 70, y0 + dy); c.curve_to(x0 + 70 + (x1 - x0) * .33, y0 + 70 + dy, x0 + 70 + (x1 - x0) * .66, y1 + 70 + dy, x1 + 70, y1 + dy); c.stroke()

def road(c, camx, outro, seed):
    if outro:
        rect(c, 0, GY, W, H - GY, (.11, .06, .05, 1))
        c.set_source_rgba(.35, .18, .12, 1); c.set_line_width(5)
        off = camx % 60
        for x in range(-60, W + 60, 60): c.move_to(x - off, GY); c.line_to(x - off - 40, H); c.stroke()
        for y in range(int(GY), H, 34): c.move_to(0, y); c.line_to(W, y); c.stroke()
        r = hrand(seed, 'holes')
        for i in range(int((camx - 400) // 500), int((camx + W + 400) // 500) + 1):
            rr_ = hrand(seed, 'hole', i)
            if rr_.random() < .5:
                x = i * 500 - camx + rr_.uniform(0, 300)
                c.set_source_rgba(0, 0, 0, .95); c.save(); c.translate(x, GY + 110); c.scale(1, .3); c.arc(0, 0, 90, 0, 2 * math.pi); c.restore(); c.fill()
        g = cairo.LinearGradient(0, GY, 0, H); g.add_color_stop_rgba(0, .5, .08, .04, .35); g.add_color_stop_rgba(1, 0, 0, 0, 0)
        c.set_source(g); c.rectangle(0, GY, W, H - GY); c.fill()
        return
    g = cairo.LinearGradient(0, GY, 0, H); g.add_color_stop_rgb(0, *hr('#47433f')); g.add_color_stop_rgb(1, *hr('#33302e'))
    c.set_source(g); c.rectangle(0, GY, W, H - GY); c.fill()
    off = camx % 260
    for x in range(-260, W + 260, 260): rect(c, x - off, GY + 100, 120, 10, (*hr('#b3a16a'), .9))
    for i in range(int((camx - 500) // 400), int((camx + W + 500) // 400) + 1):
        r = hrand(seed, 'road', i); x = i * 400 - camx
        if r.random() < .5:  # rachaduras
            c.set_source_rgba(.12, .11, .1, .8); c.set_line_width(2.5); xx, yy = x + r.uniform(0, 300), GY + r.uniform(30, 160)
            c.move_to(xx, yy)
            for _ in range(5): xx += r.uniform(10, 40); yy += r.uniform(-12, 12); c.line_to(xx, yy)
            c.stroke()
        if r.random() < .35:  # poça com reflexo
            px, py = x + r.uniform(0, 300), GY + r.uniform(60, 170)
            c.save(); c.translate(px, py); c.scale(1, .22); c.set_source_rgba(.75, .76, .78, .28); c.arc(0, 0, r.uniform(60, 110), 0, 2 * math.pi); c.fill(); c.restore()
        if r.random() < .15:  # bueiro
            c.save(); c.translate(x + 150, GY + 140); c.scale(1, .3); c.set_source_rgba(.15, .14, .14, 1); c.arc(0, 0, 50, 0, 2 * math.pi); c.fill(); c.restore()

def street(c, env, t, camx, seed=1):
    o = is_outro(env)
    if o: sky(c, '#1a0a08', '#3b1510')
    elif env == 'rua_sombra': sky(c, '#4d4e55', '#76737a')
    else: sky(c, '#8b8d93', '#c6c3bf')
    fc = {'rua_outro': (.30, .11, .08), 'rua_sombra': (.55, .55, .58)}.get(env, (.84, .84, .85))
    street_far(c, camx, o, seed)
    fog(c, t, GY - 360, .5 if not o else .4, 8, seed, col=fc, camx=camx, par=.3)
    street_mid(c, camx, o, seed, t)
    fog(c, t, GY - 120, .28 if not o else .25, 12, seed + 1, col=fc, n=5, camx=camx, par=.6)
    sidewalk(c, camx, o, seed, t)
    road(c, camx, o, seed)
    if env == 'rua_sombra': c.set_source_rgba(0, 0, 0, .22); c.paint()

def street_foreground(c, env, t, camx, seed=1):
    """Objetos grandes e escuros na frente da câmera (parallax 1.6) para dar profundidade."""
    o = is_outro(env); off = camx * 1.6
    for i in range(int((off - 800) // 1300), int((off + W + 800) // 1300) + 1):
        r = hrand(seed, 'fg', i)
        if r.random() < .55: continue
        x = i * 1300 - off + r.uniform(0, 400); kind = r.random()
        c.save()
        if kind < .5:  # poste muito perto
            rect(c, x - 22, 0, 44, H, (.06, .06, .07, 1) if not o else (.08, .02, .01, 1))
        else:  # capô de carro no canto inferior
            c.translate(x, H + 150); c.scale(2.6, 2.6)
            c.set_source_rgba(.1, .11, .12, 1) if not o else c.set_source_rgba(.1, .03, .02, 1)
            c.move_to(-240, 0); c.line_to(-240, -95); c.line_to(-95, -175); c.line_to(95, -175); c.line_to(240, -95); c.line_to(240, 0); c.close_path(); c.fill()
        c.restore()

# ---------------------------------------------------------------- interiores
def diner(c, t, camx, outro):
    k = .5 if outro else 1
    rect(c, 0, 0, W, H, (*hr('#9fb3ab' if not outro else '#3a1d16'), 1))
    rect(c, 0, 0, W, 100, (*hr('#e9e2d4' if not outro else '#22100c'), 1))
    for x in range(0, W, 40): rect(c, x - camx % 40, 0, 2, 100, (0, 0, 0, .08))
    off = camx % 960
    for x in range(-960, W + 960, 960):
        xx = x - off
        # janelas com persiana e neblina lá fora
        for wx in (xx + 60, xx + 520):
            rect(c, wx, 190, 380, 300, (*hr('#5a5a5a', k), 1))
            rect(c, wx + 10, 200, 360, 280, (.86, .87, .88, .92) if not outro else (.25, .06, .04, .95))
            for yy in range(205, 330, 14): rect(c, wx + 10, yy, 360, 6, (*hr('#e6e0d0', k), .85))
            rect(c, wx + 185, 200, 10, 280, (*hr('#5a5a5a', k), 1))
        # relógio, cardápio
        c.set_source_rgb(*hr('#f2efe6', k)); c.arc(xx + 470, 150, 34, 0, 2 * math.pi); c.fill()
        c.set_source_rgb(.1, .1, .1); c.set_line_width(4); c.move_to(xx + 470, 150); c.line_to(xx + 470, 126); c.stroke(); c.move_to(xx + 470, 150); c.line_to(xx + 488, 158); c.stroke()
        rr(c, xx + 880, 160, 70, 100, 4, (*hr('#2a2a2c', k), 1)); text(c, "MENU", xx + 888, 190, 18, (1, .9, .7, 1))
        # cabines (mesa + banco vermelho)
        for bx in (xx + 120, xx + 560):
            rr(c, bx, 600, 60, 220, 14, (*hr('#a8322a', k), 1)); rr(c, bx + 260, 600, 60, 220, 14, (*hr('#a8322a', k), 1))
            rect(c, bx + 70, 640, 180, 18, (*hr('#e0d8c8', k), 1)); rect(c, bx + 152, 658, 16, 160, (*hr('#888', k), 1))
            c.set_source_rgb(*hr('#f4f1ea', k)); c.arc(bx + 110, 634, 14, 0, 2 * math.pi); c.fill(); rect(c, bx + 190, 618, 22, 22, (*hr('#e8e2d8', k), 1))
        # jukebox
        rr(c, xx + 450, 560, 90, 260, 36, (*hr('#8a5a2a', k), 1)); rr(c, xx + 462, 590, 66, 90, 26, (*hr('#e8b84a', k), .9))
    rect(c, 0, 520, W, 30, (*hr('#7b2f25' if not outro else '#2a0f0a'), 1))
    rect(c, 0, GY - 40, W, H, (*hr('#e8e1d2' if not outro else '#2a1410'), 1))
    s = 70; off2 = camx % (2 * s)
    for row in range(4):
        for col in range(-2, W // s + 3):
            if (row + col) % 2 == 0: rect(c, col * s - off2, GY - 40 + row * s, s, s, (*hr('#2b2b2e' if not outro else '#140a08'), 1))
    # ventilador de teto
    for x in range(-700, W + 700, 700):
        fx = x - camx % 700 + 350
        rect(c, fx - 3, 100, 6, 40, (.2, .2, .2, 1))
        for kk in range(3):
            a = t * 2.5 + kk * 2.09
            c.save(); c.translate(fx, 142); c.scale(1, .18); c.rotate(a); c.set_source_rgba(.25, .22, .2, 1); c.rectangle(0, -14, 120, 28); c.fill(); c.restore()
    if outro:
        c.set_source_rgba(.4, .05, .03, .5)
        for kk in range(8): c.arc((kk * 260 - camx) % (W + 200) - 100, 300 + (kk % 3) * 120, 40 + (kk % 2) * 30, 0, 2 * math.pi); c.fill()
        for kk in range(5):
            xx = (kk * 420 + 120 - camx) % (W + 300) - 150
            c.set_source_rgba(.2, .08, .05, 1); c.set_line_width(14)
            for yy in range(0, 520, 40): c.move_to(xx, yy); c.line_to(xx + 30, yy + 20); c.stroke()

def corridor(c, env, t, camx):
    o = is_outro(env)
    wall = {'escola': '#c9c3a6', 'hospital': '#cfd9d2', 'hospital_outro': '#3b1a12', 'hotel': '#7a5a4a'}[env]
    rect(c, 0, 0, W, H, hx(wall))
    if env == 'hotel':  # papel de parede
        c.set_source_rgba(0, 0, 0, .1)
        for x in range(-80, W + 80, 80):
            for y in range(130, GY - 300, 80):
                c.save(); c.translate(x - camx % 80 + 40, y + 40); c.rotate(math.pi / 4); c.rectangle(-12, -12, 24, 24); c.restore(); c.fill()
    rect(c, 0, 0, W, 110, hx('#e6e6e0' if not o else '#140705'))
    rect(c, 0, GY - 300, W, 300, hx({'escola': '#8a9a6a', 'hospital': '#7fa194', 'hospital_outro': '#2a0f0a', 'hotel': '#4a2e26'}[env]))
    rect(c, 0, GY - 306, W, 10, hx('#ffffff', .25))
    if env == 'escola':
        lockers(c, 0, W, GY - 30, camx=camx)
        off = camx % 1100
        for x in range(-1100, W + 1100, 1100):
            xx = x - off
            door_shape(c, xx + 700, GY - 30); text(c, "SALA 2B", xx + 640, GY - 400, 22, (.2, .2, .2, 1))
            rr(c, xx + 80, 150, 360, 200, 6, hx('#a97a4a'))  # mural de cortiça
            for kk in range(5):
                r = hrand('mural', kk); rect(c, xx + 100 + kk * 66, 170 + (kk % 2) * 50, 54, 70, (*hr(['#f4f1e6', '#f2d27a', '#a8d0e8', '#f4b0b0', '#c8e6a8'][kk]), 1))
            c.set_source_rgb(.95, .95, .92); c.arc(xx + 980, 200, 40, 0, 2 * math.pi); c.fill()  # relógio parado 11:59
            c.set_source_rgb(.1, .1, .1); c.set_line_width(5); c.move_to(xx + 980, 200); c.line_to(xx + 978, 166); c.stroke(); c.move_to(xx + 980, 200); c.line_to(xx + 972, 176); c.stroke()
            rr(c, xx + 500, 140, 200, 40, 4, hx('#2a4a6a')); text(c, "MIDWICH", xx + 520, 170, 26, (1, .9, .6, 1))
    elif env == 'hotel':
        off = camx % 800
        for x in range(-800, W + 800, 800):
            door_shape(c, x - off + 400, GY - 30)
            rr(c, x - off + 520, 300, 40, 60, 4, hx('#c9a24a'))
            text(c, "320", x - off + 400, GY - 420, 30, (.85, .75, .4, 1), align=.5)
            rr(c, x - off + 620, 220, 180, 130, 4, hx('#3a2a1a')); rect(c, x - off + 632, 232, 156, 106, hx('#6a7a6a'))  # quadro
            for lx in (x - off + 180, x - off + 640):  # arandelas
                rr(c, lx, 400, 30, 50, 10, hx('#e8c88a'))
                g = cairo.RadialGradient(lx + 15, 420, 0, lx + 15, 420, 160); g.add_color_stop_rgba(0, 1, .85, .5, .35); g.add_color_stop_rgba(1, 1, .85, .5, 0)
                c.set_source(g); c.arc(lx + 15, 420, 160, 0, 2 * math.pi); c.fill()
    else:
        off = camx % 900
        for x in range(-900, W + 900, 900):
            xx = x - off
            door_shape(c, xx + 300, GY - 30, outro=o)
            text(c, ['ALA A', 'ALA B', 'ALA C'][(int((camx + x) // 900)) % 3], xx + 240, GY - 400, 26, (.15, .3, .25, 1) if not o else (.6, .2, .15, 1))
            rect(c, xx + 450, GY - 290, 420, 10, hx('#aaa' if not o else '#5a2a1a'))  # corrimão
            rect(c, xx + 520, GY - 140, 220, 20, hx('#ddd' if not o else '#4a3028'))  # maca
            rect(c, xx + 530, GY - 120, 6, 90, hx('#777')); rect(c, xx + 724, GY - 120, 6, 90, hx('#777'))
            c.set_source_rgb(*hr('#cfd6d6' if not o else '#4a3028')); c.arc(xx + 560, GY - 160, 22, 0, 2 * math.pi); c.fill()
            # suporte de soro
            rect(c, xx + 800, GY - 420, 6, 390, hx('#888')); rr(c, xx + 780, GY - 430, 40, 60, 10, (*hr('#cfe6e6' if not o else '#6a1a10'), .8))
            # cadeira de rodas
            c.set_source_rgb(.2, .2, .22); c.set_line_width(5); c.arc(xx + 880, GY - 70, 40, 0, 2 * math.pi); c.stroke()
            rect(c, xx + 860, GY - 150, 60, 12, hx('#444')); rect(c, xx + 912, GY - 220, 8, 80, hx('#444'))
            if o:
                c.set_source_rgba(.45, .05, .03, .75); c.arc(xx + 620, GY - 150, 30, 0, math.pi); c.fill()
                c.set_source_rgba(.4, .04, .02, .6)
                for kk in range(10): c.arc(xx + 100 + kk * 70, GY - 10 + (kk % 2) * 6, 14, 0, 2 * math.pi); c.fill()  # rastro de sangue
                c.set_source_rgba(.15, .06, .04, 1); c.set_line_width(8)
                for yy in range(130, GY - 320, 40): c.move_to(xx + 100, yy); c.line_to(xx + 160, yy); c.stroke()
            else:
                rr(c, xx + 520, 170, 220, 140, 6, hx('#ffffff', .85)); text(c, "SILÊNCIO", xx + 545, 255, 34, (.2, .45, .4, 1))
    rect(c, 0, GY - 30, W, H, hx({'escola': '#9a8f80', 'hospital': '#bfc6c2', 'hospital_outro': '#1c0b08', 'hotel': '#5a1f1f'}[env]))
    c.set_source_rgba(0, 0, 0, .12)
    for x in range(-120, W + 120, 120): c.rectangle(x - camx % 120, GY - 30, 3, H); c.fill()
    for x in range(-500, W + 500, 500):
        lx = x - camx % 500 + 250
        on = 1.0 if not o else (1.0 if (math.sin(t * 9 + x) > .2) else .2)
        col = (1, .97, .9) if not o else (1, .2, .1)
        rect(c, lx - 80, 104, 160, 14, (*col, .9 * on))
        g = cairo.RadialGradient(lx, 110, 0, lx, 110, 420); g.add_color_stop_rgba(0, *col, .22 * on); g.add_color_stop_rgba(1, *col, 0)
        c.set_source(g); c.arc(lx, 110, 420, 0, 2 * math.pi); c.fill()

# ---------------------------------------------------------------- objetos citados
def flipped_car_scene(c, x, y, t, s=1.6, smoke=True):
    """Carro capotado com vidro no chão, pisca-alerta e fumaça."""
    car(c, x, y - 178 * s, s, col='#5d6b74', flipped=True)
    r = random.Random(11)
    c.set_source_rgba(.75, .82, .86, .8)
    for _ in range(26):
        gx, gy = x + r.uniform(-300, 320) * s / 1.6, y + r.uniform(4, 40)
        c.move_to(gx, gy); c.line_to(gx + r.uniform(4, 12), gy - r.uniform(2, 6)); c.line_to(gx + r.uniform(0, 8), gy + 4); c.close_path(); c.fill()
    blink = int(t * 2) % 2 == 0
    for dx in (-236, 236):
        c.set_source_rgba(1, .55, .1, .95 if blink else .25); c.arc(x + dx * s * .98, y - 95 * s, 8 * s, 0, 2 * math.pi); c.fill()
    if smoke:
        for k in range(9):
            ph = (t * .35 + k / 9) % 1
            px = x - 200 * s + math.sin(ph * 6 + k) * 30 + ph * 120; py = y - 60 * s - ph * 420
            c.set_source_rgba(.35, .35, .37, .45 * (1 - ph)); c.arc(px, py, 30 + ph * 90, 0, 2 * math.pi); c.fill()

def abandoned_cars(c, camx0_off, t, seed=4, outro=False):
    """Carros parados no meio da pista, portas abertas, um com pisca-alerta."""
    r = random.Random(seed)
    cols = ['#5d6b74', '#7a4a3a', '#4a5a4a', '#8a8a7a', '#3a4a6a', '#6a3a3a']
    for i in range(6):
        x = 200 + i * 520 - camx0_off; y = GY - 2 + (i % 2) * 6; s = .9 if i % 2 else .98
        if x < -500 or x > W + 500: continue
        car(c, x, y, s, col=cols[i % len(cols)] if not outro else '#3a1a14', door_open=(i % 3 != 1))
        if i % 3 == 0 and int(t * 2) % 2 == 0:
            c.set_source_rgba(1, .6, .1, .9); c.arc(x + 238 * s, y - 88 * s, 9, 0, 2 * math.pi); c.fill()
            c.arc(x - 238 * s, y - 88 * s, 9, 0, 2 * math.pi); c.fill()
        if i == 2:  # um batido no poste
            rect(c, x + 230, y - 470, 14, 470, (.16, .15, .15, 1))

def poster_window(c, x, y, s=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rect(c, -320, -420, 640, 420, (.12, .12, .13, 1)); rect(c, -300, -400, 600, 380, (.32, .38, .4, 1))
    c.set_source_rgba(1, 1, 1, .08); c.move_to(-280, -390); c.line_to(-200, -390); c.line_to(-280, -200); c.close_path(); c.fill()
    c.rotate(-.03)
    rect(c, -150, -370, 300, 330, (.86, .8, .6, 1))
    text(c, "FESTIVAL", 0, -300, 44, (.5, .15, .1, 1), font="Inter Display", align=.5)
    text(c, "DO LAGO", 0, -252, 44, (.5, .15, .1, 1), font="Inter Display", align=.5)
    c.set_source_rgba(.25, .45, .6, .7); c.save(); c.translate(0, -170); c.scale(2, 1); c.arc(0, 0, 50, 0, 2 * math.pi); c.restore(); c.fill()
    text(c, "SÁBADO", 0, -90, 34, (.3, .2, .15, 1), font="Special Elite", bold=False, align=.5)
    text(c, "12 ANOS ATRÁS", 0, -54, 22, (.6, .15, .1, 1), font="Caveat", bold=False, align=.5)
    c.restore()

def landmark(c, kind, x, t, outro=False):
    """Fachadas especiais citadas na narração."""
    y = GY - 36
    if kind == 'mercado':
        rect(c, x - 420, y - 360, 840, 360, hx('#b8b0a0')); rr(c, x - 300, y - 420, 600, 80, 8, hx('#2a5a3a'))
        text(c, "SUPERMERCADO", x, y - 365, 48, (1, 1, 1, 1), font="Inter Display", align=.5, spacing=4)
        for k in range(4): rect(c, x - 380 + k * 200, y - 280, 160, 220, hx('#3e4a4f'))
        for k in range(3):  # carrinhos
            cx = x + 460 + k * 60; c.set_source_rgba(.6, .6, .62, 1); c.set_line_width(4)
            c.rectangle(cx, y + 20, 70, 50); c.stroke(); c.arc(cx + 10, y + 80, 7, 0, 2 * math.pi); c.fill(); c.arc(cx + 60, y + 80, 7, 0, 2 * math.pi); c.fill()
    elif kind == 'delegacia':
        rect(c, x - 380, y - 420, 760, 420, hx('#a8a49a')); rect(c, x - 420, y - 440, 840, 30, hx('#5a5a5e'))
        rr(c, x - 260, y - 400, 520, 70, 6, hx('#1f2b3a')); text(c, "DELEGACIA", x, y - 350, 46, (1, .9, .5, 1), font="Inter Display", align=.5, spacing=6)
        rect(c, x - 70, y - 220, 140, 220, hx('#2a3038'))
        for k in (-1, 1): rect(c, x + k * 240 - 60, y - 280, 120, 120, hx('#3e4a4f'))
        car(c, x + 560, GY + 40, 1.15, col='#e8e8e8')  # viatura
        rect(c, x + 560 - 60, GY + 40 - 210, 120, 16, (.85, .15, .1, 1) if int(t * 3) % 2 else (.15, .25, .85, 1))
    elif kind == 'farmacia':
        rect(c, x - 300, y - 380, 600, 380, hx('#d8d4c8')); rr(c, x - 220, y - 420, 440, 70, 6, hx('#2a6a4a'))
        text(c, "FARMÁCIA", x, y - 372, 44, (1, 1, 1, 1), font="Inter Display", align=.5, spacing=4)
        c.set_source_rgb(.2, .75, .4); rect(c, x + 230, y - 520, 30, 90, (.2, .75, .4, 1)); rect(c, x + 200, y - 490, 90, 30, (.2, .75, .4, 1))
        rect(c, x - 250, y - 290, 300, 220, hx('#3e4a4f')); rect(c, x + 90, y - 260, 120, 260, hx('#2a2a2c'))
    elif kind == 'igreja':
        rect(c, x - 260, y - 520, 520, 520, hx('#9a9088')); c.set_source_rgb(*hr('#7a7068'))
        c.move_to(x - 280, y - 520); c.line_to(x, y - 720); c.line_to(x + 280, y - 520); c.close_path(); c.fill()
        rect(c, x - 14, y - 840, 28, 130, hx('#5a5048')); rect(c, x - 50, y - 800, 100, 24, hx('#5a5048'))
        c.set_source_rgb(.12, .08, .06); c.move_to(x - 90, y); c.line_to(x - 90, y - 220); c.curve_to(x - 90, y - 300, x + 90, y - 300, x + 90, y - 220); c.line_to(x + 90, y); c.close_path(); c.fill()
        for k in range(7):  # velas acesas lá dentro
            fx = x - 60 + k * 20; fl = 1 + .3 * math.sin(t * 9 + k)
            rect(c, fx - 3, y - 60 - (k % 3) * 14, 6, 40, (.95, .92, .85, 1))
            c.set_source_rgba(1, .8, .3, .95); c.arc(fx, y - 66 - (k % 3) * 14, 5 * fl, 0, 2 * math.pi); c.fill()
        g = cairo.RadialGradient(x, y - 90, 0, x, y - 90, 260); g.add_color_stop_rgba(0, 1, .75, .3, .45); g.add_color_stop_rgba(1, 1, .75, .3, 0)
        c.set_source(g); c.arc(x, y - 90, 260, 0, 2 * math.pi); c.fill()
    elif kind == 'onibus':
        s = 1.25; c.save(); c.translate(x, GY + 30); c.scale(s, s)
        rr(c, -380, -260, 760, 220, 20, (.9, .7, .1, 1)); rect(c, -380, -110, 760, 14, (.15, .15, .15, 1))
        for k in range(7): rect(c, -350 + k * 100, -230, 76, 70, (.25, .3, .33, 1))
        text(c, "ESCOLAR", 0, -130, 30, (.1, .1, .1, 1), font="Inter Display", align=.5, spacing=6)
        for wx in (-250, 250): c.set_source_rgb(.08, .08, .09); c.arc(wx, -40, 46, 0, 2 * math.pi); c.fill()
        c.restore()
    elif kind == 'cabine':
        rect(c, x - 120, y - 300, 240, 300, hx('#c8c0b0')); rect(c, x - 140, y - 330, 280, 40, hx('#b83a2a'))
        rect(c, x - 90, y - 260, 180, 130, hx('#3e4a4f')); text(c, "PEDÁGIO", x, y - 302, 28, (1, 1, 1, 1), font="Inter Display", align=.5)
        rect(c, x + 120, y - 160, 420, 16, (.9, .9, .9, 1))
        for k in range(6): rect(c, x + 140 + k * 70, y - 160, 35, 16, (.85, .15, .1, 1))
    elif kind == 'caixa_agua':
        for k in (-1, 1): rect(c, x + k * 110 - 8, y - 420, 16, 420, hx('#4a4642'))
        rr(c, x - 180, y - 640, 360, 240, 40, hx('#6d7377')); text(c, "SILENT HILL", x, y - 510, 34, (.85, .85, .85, 1), font="Inter Display", align=.5)
    elif kind == 'orelhao':
        phone_booth(c, x, GY - 20, ring=1.0, t=t)
    elif kind == 'placa':
        sign_welcome(c, x, GY - 10)
    elif kind == 'lanchonete':
        rect(c, x - 360, y - 380, 720, 380, hx('#c9b79a')); rect(c, x - 360, y - 400, 720, 30, hx('#7b2f25'))
        rect(c, x - 320, y - 310, 220, 200, hx('#3a4448')); rect(c, x + 100, y - 310, 220, 200, hx('#3a4448'))
        rect(c, x - 60, y - 280, 120, 280, hx('#24282b'))
        rr(c, x - 220, y - 560, 440, 120, 18, hx('#2a2a2c')); text(c, "BELA VISTA", x, y - 490, 60, (.95, .55, .45, 1), font="Inter Display", align=.5, spacing=6)
        text(c, "LANCHONETE", x, y - 452, 26, (.9, .9, .85, 1), align=.5, spacing=8)
    elif kind == 'hospital':
        rect(c, x - 560, y - 800, 1120, 800, hx('#b9b5ad'))
        for fy in range(5):
            for fx in range(10): rect(c, x - 510 + fx * 104, y - 760 + fy * 130, 60, 84, hx('#3c4246' if (fx * 7 + fy) % 9 else '#121416'))
        rect(c, x - 100, y - 220, 200, 220, hx('#2a2f33')); rect(c, x - 160, y - 270, 320, 44, hx('#8c2a24'))
        text(c, "HOSPITAL SANTA CLARA", x, y - 240, 26, (1, 1, 1, 1), align=.5, spacing=3)
        c.set_source_rgb(.85, .2, .15); rect(c, x - 18, y - 880, 36, 100, (.85, .2, .15, 1)); rect(c, x - 50, y - 848, 100, 36, (.85, .2, .15, 1))
