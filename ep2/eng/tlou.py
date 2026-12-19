"""Mundo de The Last of Us (versão original do canal): cidade tomada pela natureza, zona de quarentena,
metrô com esporos, esgoto, floresta, neve, represa, casa, shopping; Inchado; objetos citados."""
import math, random, cairo
from scenes import W, H, GY, rect, rr, text, hx, hr, hrand, car, fog, particles, sky, lerp, ease
import detail as D

GREEN = ['#4f6b3a', '#5f7a44', '#3e5a30', '#6e8a4e']

def vines(c, x, y, w, h, r, dens=1.0):
    c.set_line_width(4)
    for i in range(int(6 * dens)):
        vx = x + r.uniform(0, w); c.set_source_rgba(*hr(GREEN[i % 4]), .95)
        c.move_to(vx, y - h); yy = y - h; xx = vx
        for _ in range(8):
            yy += h / 8 * r.uniform(.6, 1.1); xx += r.uniform(-14, 14); c.line_to(xx, yy)
        c.stroke()
    for i in range(int(40 * dens)):  # folhas
        c.set_source_rgba(*hr(GREEN[i % 4]), .9); c.arc(x + r.uniform(0, w), y - h + r.uniform(0, h * .7), r.uniform(5, 13), 0, 2 * math.pi); c.fill()
    c.set_source_rgba(*hr('#3e5a30'), .95)  # musgo no topo
    for i in range(int(w // 22)): c.arc(x + i * 22, y - h, r.uniform(10, 22), math.pi, 2 * math.pi); c.fill()

def tree(c, x, y, s, r, col='#3e5a30', snow=False):
    c.set_source_rgb(*hr('#4a3a2a')); c.rectangle(x - 10 * s, y - 220 * s, 20 * s, 220 * s); c.fill()
    for k in range(5):
        c.set_source_rgba(*hr(col, .85 + k * .05), 1)
        c.arc(x + r.uniform(-60, 60) * s, y - (230 + k * 40) * s, r.uniform(70, 110) * s, 0, 2 * math.pi); c.fill()
    if snow:
        c.set_source_rgba(.95, .96, .98, .9)
        for k in range(4): c.arc(x + r.uniform(-50, 50) * s, y - (300 + k * 30) * s, r.uniform(30, 50) * s, math.pi, 2 * math.pi); c.fill()

def pine(c, x, y, s, snow=False, col='#2e4a30'):
    rect(c, x - 8 * s, y - 60 * s, 16 * s, 60 * s, hx('#4a3a2a'))
    for k in range(4):
        w = (120 - k * 24) * s; yy = y - 40 * s - k * 70 * s
        c.set_source_rgb(*hr(col)); c.move_to(x - w, yy); c.line_to(x, yy - 130 * s); c.line_to(x + w, yy); c.close_path(); c.fill()
        if snow:
            c.set_source_rgba(.95, .96, .98, .95); c.move_to(x - w * .5, yy - 65 * s); c.line_to(x, yy - 130 * s); c.line_to(x + w * .5, yy - 65 * s); c.close_path(); c.fill()

def overgrown_building(c, x, y, w, h, r, night=False):
    k = .55 if night else 1
    base = ['#8a8478', '#7a7468', '#94887a', '#6e6a62'][r.randrange(4)]
    rect(c, x, y - h, w, h, (*hr(base, k), 1))
    for j in range(int((h - 120) // 90)):
        for i in range(max(2, int((w - 40) // 70))):
            wx = x + 26 + i * 70; wy = y - h + 40 + j * 90
            if wx + 40 > x + w - 10: continue
            q = r.random()
            col = hr('#1c1e1e', k) if q < .5 else hr('#3a4446', k)
            rect(c, wx, wy, 40, 56, (*col, 1))
            if q < .2: rect(c, wx, wy + 30, 40, 26, (*hr(GREEN[j % 4], k), 1))
    if r.random() < .3:  # parte desabada
        c.set_source_rgb(*hr('#2a2a28', k)); c.move_to(x + w * .6, y - h); c.line_to(x + w, y - h); c.line_to(x + w, y - h * .6); c.close_path(); c.fill()
    vines(c, x, y, w, h, r, dens=1.2)

def city(c, t, camx, seed=2, night=False):
    k = .5 if night else 1
    if night: sky(c, '#14182a', '#2a3048')
    else: sky(c, '#9ab4c4', '#dfe6dc')
    if not night:
        g = cairo.RadialGradient(1500, 160, 0, 1500, 160, 500); g.add_color_stop_rgba(0, 1, .97, .85, .55); g.add_color_stop_rgba(1, 1, .97, .85, 0)
        c.set_source(g); c.paint()
    off = camx * .2
    for i in range(int((off - 400) // 300), int((off + W + 400) // 300) + 1):  # silhueta distante, arranha-céus quebrados
        r = hrand(seed, 'f', i); x = i * 300 - off; h = r.uniform(300, 640)
        rect(c, x, GY - 80 - h, 220, h, (*hr('#8a98a0', k), .6))
        if r.random() < .3: c.set_source_rgba(*hr('#8a98a0', k), .6); c.move_to(x, GY - 80 - h); c.line_to(x + 110, GY - 80 - h - 80); c.line_to(x + 220, GY - 80 - h); c.fill()
    fog(c, t, GY - 340, .25, 6, seed, col=(.85, .9, .85) if not night else (.3, .34, .45), camx=camx, par=.3)
    off = camx * .6
    for i in range(int((off - 700) // 430), int((off + W + 700) // 430) + 1):
        r = hrand(seed, 'm', i); x = i * 430 - off
        overgrown_building(c, x, GY - 30, r.uniform(360, 420), r.uniform(360, 680), r, night)
    # calçada rachada com mato
    rect(c, 0, GY - 34, W, 34, (*hr('#7a776e', k), 1))
    c.set_source_rgb(*hr('#3a2e22', k)); c.rectangle(0, GY, W, H - GY); c.fill()
    rect(c, 0, GY, W, H - GY, (*hr('#4a4a44', k), 1))
    for i in range(int((camx - 400) // 200), int((camx + W + 400) // 200) + 1):
        r = hrand(seed, 'g', i); x = i * 200 - camx
        c.set_source_rgba(*hr(GREEN[i % 4], k), 1)
        for kk in range(10):  # tufos de mato
            gx = x + r.uniform(0, 200); gy = GY + r.uniform(-30, 190)
            for b in range(5): c.move_to(gx, gy); c.line_to(gx + r.uniform(-16, 16), gy - r.uniform(14, 40)); c.set_line_width(3); c.stroke()
        if r.random() < .25: tree(c, x + 100, GY + 40, .9, r)
        if r.random() < .2:  # carro enterrado no mato
            car(c, x + 60, GY + 60, .9, col=['#6a5a4a', '#4a5a6a', '#7a3a2a'][i % 3])
            c.set_source_rgba(*hr(GREEN[i % 4], k), .95)
            for kk in range(14): c.arc(x + 60 + r.uniform(-220, 220) * .9, GY + r.uniform(20, 60), r.uniform(10, 24), 0, 2 * math.pi); c.fill()
    particles(c, t, 40, seed, (.95, .95, .8), size=(1.5, 3), fall=(5, 15), alpha=.5)  # pólen

def qz(c, t, camx, night=False):
    k = .45 if night else 1
    if night: sky(c, '#121520', '#262a36')
    else: sky(c, '#8a8e94', '#c2c0bb')
    off = camx * .25
    for i in range(int((off - 400) // 260), int((off + W + 400) // 260) + 1):
        r = hrand('qzf', i); x = i * 260 - off; h = r.uniform(250, 500); rect(c, x, GY - 140 - h, 200, h, (*hr('#7a7e82', k), .6))
    # muro de concreto com arame farpado e torres
    rect(c, 0, GY - 520, W, 380, (*hr('#8a8780', k), 1))
    for x in range(-200, W + 200, 160): rect(c, x - camx * .5 % 160, GY - 520, 6, 380, (0, 0, 0, .12))
    c.set_source_rgba(.15, .15, .15, 1); c.set_line_width(2)
    for x in range(-40, W + 40, 40):
        xx = x - camx * .5 % 40; c.move_to(xx, GY - 520); c.line_to(xx + 20, GY - 545); c.line_to(xx + 40, GY - 520); c.stroke()
    for i in range(int((camx * .5 - 400) // 900), int((camx * .5 + W + 400) // 900) + 1):
        x = i * 900 - camx * .5 + 300
        rect(c, x - 10, GY - 820, 20, 300, hx('#3a3a3a')); rr(c, x - 80, GY - 900, 160, 90, 6, hx('#4a4a48'))
        if night:
            a = math.sin(t * .6 + i) * .5
            c.save(); c.translate(x, GY - 860); c.rotate(a + math.pi / 2); c.set_source_rgba(1, 1, .85, .18)
            c.move_to(0, 0); c.line_to(-120, 900); c.line_to(120, 900); c.close_path(); c.fill(); c.restore()
    # barracas e varais
    off2 = camx
    for i in range(int((off2 - 400) // 380), int((off2 + W + 400) // 380) + 1):
        r = hrand('qzb', i); x = i * 380 - off2
        col = ['#6a5a3a', '#4a5a6a', '#7a4a3a', '#5a6a4a'][i % 4]
        c.set_source_rgb(*hr(col, k)); c.move_to(x, GY - 20); c.line_to(x + 150, GY - 220); c.line_to(x + 300, GY - 20); c.close_path(); c.fill()
        c.set_source_rgb(*hr(col, k * .7)); c.move_to(x + 150, GY - 220); c.line_to(x + 190, GY - 20); c.line_to(x + 110, GY - 20); c.close_path(); c.fill()
        c.set_source_rgba(.1, .1, .1, .8); c.set_line_width(2); c.move_to(x + 150, GY - 220); c.curve_to(x + 260, GY - 180, x + 380, GY - 190, x + 530, GY - 220); c.stroke()
        for kk in range(4): rect(c, x + 200 + kk * 70, GY - 200 + kk % 2 * 6, 34, 44, (*hr(['#c9c1b0', '#8a3a2e', '#2f5a5a', '#c9a24a'][kk], k), 1))
        if night:  # lampião
            g = cairo.RadialGradient(x + 330, GY - 120, 0, x + 330, GY - 120, 160); g.add_color_stop_rgba(0, 1, .7, .3, .45); g.add_color_stop_rgba(1, 1, .7, .3, 0)
            c.set_source(g); c.arc(x + 330, GY - 120, 160, 0, 2 * math.pi); c.fill(); rect(c, x + 322, GY - 135, 16, 22, (1, .8, .4, 1))
    rect(c, 0, GY - 20, W, H, (*hr('#5a5650', k), 1))
    c.set_source_rgba(0, 0, 0, .2)
    for x in range(-200, W + 200, 200): c.rectangle(x - camx % 200, GY - 20, 3, H)
    c.fill()

def metro(c, t, camx, sewer=False):
    if sewer:
        rect(c, 0, 0, W, H, hx('#2a2c26'))
        c.set_source_rgb(*hr('#3a3c34'))
        for x in range(-400, W + 400, 400):
            xx = x - camx % 400
            c.arc(xx + 200, GY - 100, 520, math.pi, 2 * math.pi); c.set_line_width(30); c.set_source_rgba(.22, .23, .2, 1); c.stroke()
        for y in range(80, GY - 100, 60):
            for x in range(-120, W + 120, 120): rect(c, x - camx % 120 + (y // 60 % 2) * 60, y, 116, 56, hx('#34362f'))
        g = cairo.LinearGradient(0, GY - 60, 0, H); g.add_color_stop_rgb(0, *hr('#3a4a3a')); g.add_color_stop_rgb(1, *hr('#1e2a22'))
        c.set_source(g); c.rectangle(0, GY - 60, W, H); c.fill()
        c.set_source_rgba(.7, .8, .7, .15); c.set_line_width(2)
        for k in range(10):
            y = GY - 40 + k * 22; x = (k * 300 - camx + t * 20) % (W + 300) - 150; c.move_to(x, y); c.line_to(x + 100, y); c.stroke()
        return
    rect(c, 0, 0, W, H, hx('#26282a'))
    for y in range(140, GY - 200, 50):
        for x in range(-100, W + 100, 100): rect(c, x - camx % 100, y, 96, 46, hx('#d8d4c8', .22))
    rect(c, 0, 0, W, 130, hx('#121314'))
    for x in range(-1200, W + 1200, 1200):
        xx = x - camx % 1200
        rr(c, xx + 300, 200, 420, 60, 4, hx('#1f3a5a')); text(c, "ESTAÇÃO CENTRAL", xx + 320, 242, 32, (1, 1, 1, .85), font="Inter Display")
        # vagão tombado
        rr(c, xx + 800, GY - 330, 600, 260, 20, hx('#5a6a6e')); for_ = None
        for k in range(5): rect(c, xx + 830 + k * 110, GY - 300, 80, 70, hx('#1a1c1c'))
    # fungo nas paredes
    r = random.Random(3)
    for k in range(70):
        x = (r.uniform(0, 3000) - camx) % (W + 400) - 200; y = GY - 70 - abs(r.gauss(0, 160)); rad = r.uniform(6, 22)
        c.set_source_rgba(*hr(['#6a5a3a', '#7a6646', '#4e4230'][k % 3]), .9)
        for q in range(3): c.arc(x + q * rad * .9, y - (q % 2) * rad * .6, rad * (1 - q * .2), 0, 2 * math.pi); c.fill()
        c.set_source_rgba(.95, .8, .45, .35); c.arc(x, y, rad * .3, 0, 2 * math.pi); c.fill()
    rect(c, 0, GY - 60, W, H, hx('#3a3836'))
    rect(c, 0, GY + 60, W, 14, hx('#6a6460')); rect(c, 0, GY + 140, W, 14, hx('#6a6460'))
    for x in range(-80, W + 80, 80): rect(c, x - camx % 80, GY + 50, 40, 110, hx('#2a2622'))
    particles(c, t, 160, 9, (1, .9, .55), size=(1.2, 2.5), fall=(4, 12), alpha=.55, up=True)  # esporos brilhando

def forest(c, t, camx, snow=False):
    if snow: sky(c, '#b8c0c8', '#e8ecef')
    else: sky(c, '#8ab0c8', '#e0ead8')
    for par, sc, col, a in ((.2, .7, '#6a8a7a', .55), (.5, 1.0, '#3e5a40', .85)):
        off = camx * par
        for i in range(int((off - 300) // 140), int((off + W + 300) // 140) + 1):
            r = hrand('pine', par, i)
            c.push_group(); pine(c, i * 140 - off + r.uniform(-30, 30), GY - (160 if par < .4 else 40), sc * r.uniform(.9, 1.3), snow, col)
            c.pop_group_to_source(); c.paint_with_alpha(a)
    if not snow:
        fog(c, t, GY - 200, .3, 6, 3, col=(.9, .95, .9), camx=camx, par=.4)
        rect(c, 0, GY - 20, W, H, hx('#4a5a30'))
        for i in range(int((camx - 300) // 60), int((camx + W + 300) // 60) + 1):
            r = hrand('grass', i); x = i * 60 - camx
            c.set_source_rgba(*hr(GREEN[i % 4]), 1); c.set_line_width(3)
            for b in range(6): c.move_to(x + b * 10, GY + r.uniform(-10, 180)); c.rel_line_to(r.uniform(-8, 8), -r.uniform(14, 30)); c.stroke()
    else:
        rect(c, 0, GY - 20, W, H, hx('#e8edf2'))
        c.set_source_rgba(.7, .76, .84, .5)
        for i in range(int((camx - 300) // 300), int((camx + W + 300) // 300) + 1):
            c.save(); c.translate(i * 300 - camx, GY + 60); c.scale(1, .15); c.arc(0, 0, 160, 0, 2 * math.pi); c.restore(); c.fill()
        # casas da cidadezinha de montanha
        off = camx * .6
        for i in range(int((off - 500) // 700), int((off + W + 500) // 700) + 1):
            x = i * 700 - off + 200
            rect(c, x, GY - 280, 300, 260, hx('#6a4a3a')); c.set_source_rgb(.95, .96, .98)
            c.move_to(x - 30, GY - 280); c.line_to(x + 150, GY - 420); c.line_to(x + 330, GY - 280); c.close_path(); c.fill()
            rect(c, x + 40, GY - 220, 70, 80, hx('#2a2a2e')); rect(c, x + 190, GY - 220, 70, 80, hx('#2a2a2e')); rect(c, x + 230, GY - 470, 30, 120, hx('#5a4a3a'))
        particles(c, t, 220, 4, (1, 1, 1), size=(2, 4), fall=(40, 90), alpha=.85)

def dam(c, t, camx):
    sky(c, '#7a8a9a', '#d8dccf')
    for i in range(-2, 6):  # montanhas
        x = i * 520 - (camx % 520) * .15; c.set_source_rgb(*hr('#5a6a64')); c.move_to(x, GY - 200); c.line_to(x + 260, GY - 560); c.line_to(x + 520, GY - 200); c.close_path(); c.fill()
        c.set_source_rgb(.95, .96, .98); c.move_to(x + 200, GY - 485); c.line_to(x + 260, GY - 560); c.line_to(x + 320, GY - 485); c.close_path(); c.fill()
    x0 = 960 - ((camx % 1200) - 600) * .35
    c.set_source_rgb(*hr('#a8a49a')); c.move_to(x0 - 900, GY - 520); c.line_to(x0 + 900, GY - 520); c.line_to(x0 + 1000, GY - 40); c.line_to(x0 - 1000, GY - 40); c.close_path(); c.fill()
    for k in range(-8, 9): rect(c, x0 + k * 110, GY - 520, 8, 480, (0, 0, 0, .1))
    rect(c, x0 - 920, GY - 560, 1840, 40, hx('#7a766e'))
    for k in range(-6, 7):  # luzes no topo
        on = .7 + .3 * math.sin(t * 2 + k)
        c.set_source_rgba(1, .9, .6, on); c.arc(x0 + k * 140, GY - 578, 7, 0, 2 * math.pi); c.fill()
    rect(c, x0 - 140, GY - 520, 280, 480, (.82, .86, .9, .5))  # vertedouro
    c.set_source_rgba(1, 1, 1, .5); c.set_line_width(3)
    for k in range(12): xx = x0 - 130 + k * 22; yy = (t * 160 + k * 40) % 480; c.move_to(xx, GY - 520 + yy); c.line_to(xx, GY - 520 + yy + 60); c.stroke()
    # escadaria
    for k in range(18): rect(c, x0 + 980 - k * 30, GY - 40 - k * 26, 220, 26, hx('#8a867c' if k % 2 else '#7a766e'))
    rect(c, 0, GY - 40, W, H, hx('#5a5c50'))
    fog(c, t, GY - 120, .35, 6, 5, camx=camx, par=.6)

def house(c, t, camx):
    rect(c, 0, 0, W, H, hx('#8a7a64'))
    for x in range(-60, W + 60, 60): rect(c, x - camx % 60, 0, 28, GY - 260, (1, 1, 1, .05))
    rect(c, 0, GY - 260, W, 30, hx('#5a4a3a'))
    off = camx % 1100
    for x in range(-1100, W + 1100, 1100):
        xx = x - off
        rect(c, xx + 100, 200, 360, 300, hx('#3a3228')); rect(c, xx + 112, 212, 336, 276, (.85, .9, .82, .85))
        c.set_source_rgba(*hr('#4f6b3a'), .9)
        for k in range(12): c.arc(xx + 120 + (k * 37) % 330, 220 + (k * 53) % 120, 16, 0, 2 * math.pi); c.fill()  # planta entrando
        for k, col in enumerate(('#c9a24a', '#7a5a8a', '#4a6a8a')):  # porta-retratos
            rr(c, xx + 560 + k * 110, 260 + (k % 2) * 30, 80, 100, 4, hx('#3a2a1a')); rect(c, xx + 570 + k * 110, 270 + (k % 2) * 30, 60, 80, hx(col, .7))
        rr(c, xx + 650, GY - 230, 420, 150, 30, hx('#6a3a32')); rr(c, xx + 650, GY - 300, 420, 90, 30, hx('#7a4a40'))  # sofá rasgado
        rect(c, xx + 900, 200, 120, 160, hx('#f0ece0')); text(c, "MAIO", xx + 915, 240, 24, (.6, .1, .1, 1), font="Inter Display")
        for k in range(30): rect(c, xx + 912 + (k % 7) * 15, 255 + (k // 7) * 20, 10, 12, hx('#c0b8a8'))
    rect(c, 0, GY - 30, W, H, hx('#5a4430'))
    for x in range(-90, W + 90, 90): rect(c, x - camx % 90, GY - 30, 3, H, (0, 0, 0, .2))
    particles(c, t, 50, 7, (1, .95, .8), size=(1.5, 3), fall=(3, 8), alpha=.4, up=True)  # poeira na luz

def mall(c, t, camx, night=True):
    rect(c, 0, 0, W, H, hx('#2a2826'))
    for x in range(-700, W + 700, 700):
        xx = x - camx % 700
        rect(c, xx + 50, 160, 560, 420, hx('#3a3634')); rect(c, xx + 80, 260, 500, 300, hx('#1e1c1b'))
        rr(c, xx + 120, 180, 420, 60, 6, hx('#4a2a28')); text(c, ['MODAS', 'CALÇADOS', 'BRINQUEDOS', 'ÓTICA'][int((camx + x) // 700) % 4], xx + 150, 222, 34, (.9, .75, .6, 1), font="Inter Display")
    rect(c, 0, 590, W, 18, hx('#6a6460'))
    # barricada de carrinhos e tambores com fogo
    for x in range(-500, W + 500, 500):
        xx = x - camx % 500
        c.set_source_rgba(.55, .55, .57, 1); c.set_line_width(4)
        for k in range(4): c.rectangle(xx + 40 + k * 60, GY - 120 - (k % 2) * 40, 70, 50); c.stroke()
        rect(c, xx + 330, GY - 130, 70, 110, hx('#3a2a22'))
        for k in range(6):
            ph = (t * 1.3 + k / 6) % 1; fx = xx + 365 + math.sin(t * 7 + k) * 12; fy = GY - 130 - ph * 120
            c.set_source_rgba(1, .5 + .4 * (1 - ph), .1, .8 * (1 - ph)); c.arc(fx, fy, 22 * (1 - ph) + 6, 0, 2 * math.pi); c.fill()
        g = cairo.RadialGradient(xx + 365, GY - 180, 0, xx + 365, GY - 180, 380); g.add_color_stop_rgba(0, 1, .6, .2, .35); g.add_color_stop_rgba(1, 1, .6, .2, 0)
        c.set_source(g); c.arc(xx + 365, GY - 180, 380, 0, 2 * math.pi); c.fill()
    rect(c, 0, GY - 20, W, H, hx('#4a4642'))
    for x in range(-100, W + 100, 100): rect(c, x - camx % 100, GY - 20, 2, H, (1, 1, 1, .06))

def hospital_qz(c, t, camx):
    import detail
    detail.corridor(c, 'hospital', t, camx)

ENVS = {'zq': lambda c, t, cx: qz(c, t, cx), 'zq_noite': lambda c, t, cx: qz(c, t, cx, True),
        'cidade': lambda c, t, cx: city(c, t, cx), 'cidade_noite': lambda c, t, cx: city(c, t, cx, night=True),
        'metro': lambda c, t, cx: metro(c, t, cx), 'esgoto': lambda c, t, cx: metro(c, t, cx, sewer=True),
        'floresta': lambda c, t, cx: forest(c, t, cx), 'neve': lambda c, t, cx: forest(c, t, cx, snow=True),
        'represa': dam, 'casa': house, 'shopping': mall}
FOGC = {'zq': (.8, .8, .82), 'zq_noite': (.25, .27, .33), 'cidade': (.88, .92, .88), 'cidade_noite': (.25, .28, .38),
        'metro': (.35, .32, .22), 'esgoto': (.3, .34, .28), 'floresta': (.9, .95, .9), 'neve': (.95, .96, .98),
        'represa': (.88, .9, .9), 'casa': (.8, .75, .65), 'shopping': (.3, .22, .16)}

# ------------------------------------------------------------------ INCHADO
def inchado(c, t, mode='walk', alpha=1.0, throw=0.0):
    c.save(); c.scale(1, .16); c.set_source_rgba(0, 0, 0, .35); c.arc(0, 0, 150, 0, 2 * math.pi); c.fill(); c.restore()
    c.push_group()
    ph = t * 1.0 if mode == 'walk' else 0
    for i, k in ((1, .7), (0, 1.0)):
        sw = math.sin(ph * math.pi + i * math.pi) * (30 if mode == 'walk' else 0)
        c.set_source_rgb(*hr('#5a4a3a', k)); c.set_line_width(48); c.set_line_cap(cairo.LINE_CAP_ROUND)
        c.move_to(-30 + i * 60, -200); c.line_to(-30 + i * 60 + sw, -20); c.stroke()
    c.save(); c.translate(0, -230 - abs(math.sin(ph * math.pi)) * 6); c.rotate(.12)
    g = cairo.RadialGradient(-40, -120, 20, 0, -100, 260); g.add_color_stop_rgb(0, *hr('#7a6a4e')); g.add_color_stop_rgb(1, *hr('#3a2e22'))
    c.set_source(g); c.save(); c.scale(1, 1.25); c.arc(0, -90, 160, 0, 2 * math.pi); c.restore(); c.fill()
    r = random.Random(5)
    for k in range(16):  # placas de fungo (armadura)
        a = r.uniform(0, 2 * math.pi); rad = r.uniform(60, 150); x = math.cos(a) * rad; y = -110 + math.sin(a) * rad * 1.2
        c.set_source_rgb(*hr(['#c9a774', '#a8875a', '#7a6040'][k % 3])); c.save(); c.translate(x, y); c.rotate(a); c.scale(r.uniform(22, 40), r.uniform(14, 24)); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    # braços enormes
    ta = -throw * 2.2
    for i, k in ((-1, .75), (1, 1.0)):
        c.save(); c.translate(i * 140, -170); c.rotate(i * .2 + (ta if i == 1 else 0) + math.sin(t * 1.1 + i) * .05)
        c.set_source_rgb(*hr('#6a5a44', k)); c.set_line_width(56); c.set_line_cap(cairo.LINE_CAP_ROUND); c.move_to(0, 0); c.line_to(i * 20, 200); c.stroke()
        c.set_source_rgb(*hr('#b8976a', k)); c.arc(i * 20, 214, 38, 0, 2 * math.pi); c.fill()
        c.restore()
    c.set_source_rgb(*hr('#3a2a20')); c.save(); c.translate(60, -270); c.scale(30, 14 + abs(math.sin(t * 2)) * 8); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    c.restore()
    c.pop_group_to_source(); c.paint_with_alpha(alpha)

def spore_cloud(c, x, y, t, k=1.0):
    r = random.Random(int(x))
    for i in range(16):
        a = r.uniform(0, 2 * math.pi); d = r.uniform(0, 120) * k
        c.set_source_rgba(.85, .78, .35, .35 * (1.2 - k)); c.arc(x + math.cos(a) * d, y + math.sin(a) * d * .6, 40 + 60 * k, 0, 2 * math.pi); c.fill()

# ------------------------------------------------------------------ OBJETOS CITADOS
def extra(c, name, x, t, scroll):
    if name == 'fila':
        import chars as C
        for k in range(6):
            C.draw(c, ['civA', 'civB', 'civC', 'civB', 'civA', 'civC'][k], 900 + k * 170, GY + 10, 1.0, t + k * .7, facing=-1, emo='medo' if k % 2 else 'triste')
        for k in range(2):  # soldados de máscara
            C.draw(c, 'cacador', 380 - k * 120, GY + 10, 1.1, t + k, facing=1, hold='rifle')
    elif name == 'mural':
        rect(c, x - 420, GY - 520, 840, 360, hx('#6a665e'))
        for k, (tx, col) in enumerate((("RAÇÃO|QUINTA", '#d8cfae'), ("TOQUE DE|RECOLHER|20H", '#e8d8b0'), ("REPORTE|INFECTADOS", '#d0c8b8'))):
            rect(c, x - 380 + k * 270, GY - 480 + (k % 2) * 30, 230, 160, hx(col))
            for j, ln in enumerate(tx.split('|')): text(c, ln, x - 365 + k * 270, GY - 430 + (k % 2) * 30 + j * 36, 30, (.2, .15, .1, 1), font="Special Elite", bold=False)
        text(c, "OS FARÓIS VÃO TE LIBERTAR", x - 360, GY - 220, 40, (.75, .12, .1, 1), font="Caveat", bold=False)
    elif name == 'torre':
        rect(c, x - 14, GY - 700, 28, 680, hx('#3a3a3a')); rr(c, x - 110, GY - 800, 220, 110, 6, hx('#4a4a48'))
        rr(c, x - 90, GY - 1000, 180, 80, 10, hx('#2a2a2a'))
    elif name == 'cervos':
        for k in range(4):
            dx = x - 300 + k * 200 - scroll; dy = GY + 20 + (k % 2) * 30
            c.set_source_rgb(*hr('#8a6a48')); c.save(); c.translate(dx, dy - 120); c.scale(70, 34); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
            c.set_line_width(9); c.set_line_cap(cairo.LINE_CAP_ROUND)
            for lx in (-45, -25, 30, 50): c.move_to(dx + lx, dy - 100); c.line_to(dx + lx + math.sin(t * 2 + k + lx) * 3, dy); c.stroke()
            hd = -1 if k % 2 else 1
            graze = (math.sin(t * .8 + k) > 0)
            hx_, hy_ = dx + 70 * hd, dy - (110 if graze else 190)
            c.move_to(dx + 50 * hd, dy - 140); c.line_to(hx_, hy_); c.set_line_width(16); c.stroke()
            c.arc(hx_ + 10 * hd, hy_, 16, 0, 2 * math.pi); c.fill()
            if k % 2 == 0:
                c.set_source_rgb(*hr('#5a4a3a')); c.set_line_width(4); c.move_to(hx_, hy_ - 10); c.line_to(hx_ - 10, hy_ - 50); c.move_to(hx_ - 6, hy_ - 30); c.line_to(hx_ - 26, hy_ - 40); c.stroke()
    elif name == 'placa_ajuda':
        rect(c, x - 450, GY - 420, 900, 380, hx('#9a948a'))
        text(c, "VOCÊS ESTÃO A SALVO", x - 410, GY - 300, 58, (.85, .9, .95, 1), font="Inter Display")
        text(c, "VENHAM  →  SHOPPING", x - 380, GY - 200, 50, (.85, .2, .15, 1), font="Inter Display")
    elif name == 'ponte_rio':
        bx = x - scroll * .5
        c.set_source_rgb(*hr('#6a6e72')); c.set_line_width(28)
        c.move_to(bx - 900, GY - 120); c.curve_to(bx - 500, GY - 520, bx - 100, GY - 520, bx, GY - 260); c.stroke()
        rect(c, bx - 1000, GY - 140, 980, 34, hx('#5a5e62'))
        c.set_source_rgb(*hr('#5a5e62')); c.move_to(bx - 20, GY - 140); c.line_to(bx + 60, GY - 60); c.line_to(bx + 20, GY - 40); c.close_path(); c.fill()
    elif name == 'fogueira':
        fx, fy = x - scroll, GY + 40
        for k in range(5): rect(c, fx - 50 + k * 22, fy - 10, 14, 30, hx('#4a3020'))
        for k in range(10):
            ph = (t * 1.6 + k / 10) % 1; px = fx + math.sin(t * 8 + k) * 14
            c.set_source_rgba(1, .45 + .45 * (1 - ph), .1, .85 * (1 - ph)); c.arc(px, fy - 20 - ph * 140, 26 * (1 - ph) + 5, 0, 2 * math.pi); c.fill()
        g = cairo.RadialGradient(fx, fy - 60, 0, fx, fy - 60, 520); g.add_color_stop_rgba(0, 1, .6, .2, .4); g.add_color_stop_rgba(1, 1, .6, .2, 0)
        c.set_source(g); c.arc(fx, fy - 60, 520, 0, 2 * math.pi); c.fill()
    elif name == 'rio':
        g = cairo.LinearGradient(0, GY - 10, 0, H); g.add_color_stop_rgb(0, *hr('#5a7a8a')); g.add_color_stop_rgb(1, *hr('#2a4a5a'))
        c.set_source(g); c.rectangle(0, GY - 10, W, H); c.fill()
        c.set_source_rgba(1, 1, 1, .25); c.set_line_width(3)
        for k in range(20):
            yy = GY + 10 + k * 10; xx = (k * 260 + t * 160) % (W + 300) - 150; c.move_to(xx, yy); c.line_to(xx + 100, yy); c.stroke()
    elif name == 'comboio':
        for k in range(4):
            cx = x - 700 + k * 380 - scroll * .5
            rr(c, cx, GY - 600, 340, 150, 10, hx('#4a5a3a')); rect(c, cx + 230, GY - 640, 110, 60, hx('#3a4a2e'))
            text(c, "F", cx + 40, GY - 500, 60, (1, .85, .3, 1), font="Inter Display")
            for wx in (cx + 60, cx + 280): c.set_source_rgb(.1, .1, .1); c.arc(wx, GY - 450, 34, 0, 2 * math.pi); c.fill()
    elif name == 'farmacia':
        D.landmark(c, 'farmacia', x - scroll * .6, t)
    elif name == 'carros':
        D.abandoned_cars(c, scroll, t)

ICONS = {}
def icon(c, kind, t):
    ink = (.86, .24, .18); pap = (.85, .82, .76)
    if kind == 'mordida':
        c.set_source_rgb(*pap); c.save(); c.scale(1.6, 1); c.arc(0, 0, 110, 0, 2 * math.pi); c.restore(); c.fill()
        c.set_source_rgb(*ink)
        for k in range(8):
            a = math.pi * (k / 7); c.arc(math.cos(a) * 120, -30 + math.sin(a) * -10 + 10, 14, 0, 2 * math.pi); c.fill()
            c.arc(math.cos(a) * 120, 40 - math.sin(a) * -10 - 10, 14, 0, 2 * math.pi); c.fill()
        text(c, "48h", 0, 30, 90, (.15, .12, .1, 1), font="Inter Display", align=.5)
    elif kind == 'mascara':
        c.set_source_rgb(*pap); c.arc(0, 0, 130, 0, 2 * math.pi); c.fill()
        c.set_source_rgb(.2, .2, .22)
        for dx in (-50, 50): c.arc(dx, -30, 36, 0, 2 * math.pi); c.fill()
        rr(c, -40, 40, 80, 90, 14, (.2, .2, .22, 1))
        for k in range(14):
            a = k * .45 + t; c.set_source_rgba(.95, .85, .4, .8); c.arc(math.cos(a) * 190, math.sin(a) * 160, 8, 0, 2 * math.pi); c.fill()
    elif kind == 'ouvido':
        c.set_source_rgb(*pap); c.set_line_width(36); c.arc(0, -20, 100, math.pi * .8, math.pi * 2.3); c.stroke()
        c.set_line_width(24); c.arc(10, 0, 40, math.pi * .9, math.pi * 2.0); c.stroke()
        c.set_source_rgba(*ink, .9); c.set_line_width(6)
        for k in range(3):
            r_ = 160 + k * 40 + (t * 60) % 40; c.arc(0, 0, r_, -.5, .5); c.stroke()
    elif kind == 'pessoa':
        c.set_source_rgb(*pap); c.arc(0, -110, 60, 0, 2 * math.pi); c.fill(); rr(c, -80, -40, 160, 220, 40, (*pap, 1))
        c.set_source_rgb(*ink); c.set_line_width(14); c.move_to(-200, -200); c.line_to(200, 200); c.stroke()
    elif kind == 'nuvem':
        for k in range(7):
            c.set_source_rgba(.85, .78, .35, .85); c.arc(-120 + k * 40, math.sin(k * 1.7) * 40, 70 + (k % 3) * 20, 0, 2 * math.pi); c.fill()
        c.set_source_rgb(*ink); c.set_line_width(10)
        c.move_to(120, 140); c.line_to(260, 140); c.line_to(230, 110); c.move_to(260, 140); c.line_to(230, 170); c.stroke()
        return True
    else:
        return False
    return True

def scanner(c, t, green):
    rr(c, -170, -300, 340, 560, 40, (.2, .21, .22, 1)); rr(c, -130, -250, 260, 200, 12, (.08, .1, .1, 1))
    res = (t > 1.6)
    col = ((.2, .9, .3) if green == '1' else (.95, .75, .1) if green == '2' else (.95, .2, .15)) if res else (.4, .4, .4)
    if not res:
        y = -240 + (t * 160) % 180; rect(c, -125, y, 250, 6, (.3, .9, .4, .8))
        text(c, "ANALISANDO", 0, -120, 30, (.4, .9, .5, 1), font="JetBrains Mono", bold=False, align=.5)
    else:
        text(c, {'1': 'LIMPO', '2': '???'}.get(green, 'INFECTADO'), 0, -120, 44, (*col, 1), font="JetBrains Mono", align=.5)
    c.set_source_rgb(*col); c.arc(0, 60, 60, 0, 2 * math.pi); c.fill()
    if res:
        g = cairo.RadialGradient(0, 60, 0, 0, 60, 220); g.add_color_stop_rgba(0, *col, .5); g.add_color_stop_rgba(1, *col, 0)
        c.set_source(g); c.arc(0, 60, 220, 0, 2 * math.pi); c.fill()
    rr(c, -40, 260, 80, 160, 20, (.15, .15, .16, 1))
