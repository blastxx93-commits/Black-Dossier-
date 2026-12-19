"""Mundo do 'Round 6' do canal: cenários dos jogos, boneca gigante, guardas, Líder, objetos e ícones."""
import math, random, cairo
from scenes import W, H, GY, rect, rr, text, hx, hr, hrand, car, fog, particles, sky, lerp, ease

PINK, GREENT = '#e0457b', '#2f7a64'
HIDE_DOLL = False

# ------------------------------------------------------------------ personagens (estilos para chars.draw)
STYLES = {
    'heroi':  dict(jacket=GREENT, pants=GREENT, shoe='#e8e8e8', scarf='#a12d26', scale=1.0, hat=None, rim='#c24b3d', num='218'),
    'kaua':   dict(jacket=GREENT, pants=GREENT, shoe='#e8e8e8', scarf=None, scale=.97, hat='cabelo', rim='#6a8a7a', num='103'),
    'zeze':   dict(jacket=GREENT, pants=GREENT, shoe='#e8e8e8', scarf=None, scale=.88, hat='coque', rim='#bfbfbf', num='044', oculos=True),
    'jogA':   dict(jacket=GREENT, pants=GREENT, shoe='#e8e8e8', scarf=None, scale=1.0, hat=None, rim='#6a8a7a', num='067'),
    'jogB':   dict(jacket=GREENT, pants=GREENT, shoe='#e8e8e8', scarf=None, scale=.95, hat='cabelo', rim='#6a8a7a', num='240'),
    'jogC':   dict(jacket=GREENT, pants=GREENT, shoe='#e8e8e8', scarf=None, scale=1.05, hat=None, rim='#6a8a7a', num='001'),
    'guarda': dict(jacket=PINK, pants=PINK, shoe='#151515', scarf=None, scale=1.02, hat='r6mask', rim=PINK, sym='o'),
    'guardaT': dict(jacket=PINK, pants=PINK, shoe='#151515', scarf=None, scale=1.02, hat='r6mask', rim=PINK, sym='t'),
    'guardaQ': dict(jacket=PINK, pants=PINK, shoe='#151515', scarf=None, scale=1.05, hat='r6mask', rim=PINK, sym='q'),
    'lider':  dict(jacket='#141416', pants='#141416', shoe='#0a0a0a', scarf=None, scale=1.08, hat='r6lider', rim='#5a5a60'),
    'recrutador': dict(jacket='#7a7c80', pants='#5a5c60', shoe='#1a1a1a', scarf=None, scale=1.03, hat='gravata', rim='#9a9aa0'),
}

def symbol(c, sym, x, y, r, col=(1, 1, 1), lw=5):
    c.set_source_rgb(*col); c.set_line_width(lw)
    if sym == 'o': c.arc(x, y, r, 0, 2 * math.pi)
    elif sym == 't': c.move_to(x, y - r); c.line_to(x + r * .95, y + r * .7); c.line_to(x - r * .95, y + r * .7); c.close_path()
    else: c.rectangle(x - r * .8, y - r * .8, r * 1.6, r * 1.6)
    c.stroke()

def head_extra(c, st, t):
    """Chamado com a origem no centro da cabeça. Retorna True se o rosto não deve ser desenhado."""
    h = st.get('hat')
    if h == 'r6mask':
        c.set_source_rgb(*hr(PINK, .85)); c.arc(0, 0, 52, math.pi * .75, math.pi * 2.25); c.fill()  # capuz
        c.set_source_rgb(.07, .07, .08); c.save(); c.translate(8, 2); c.scale(36, 40); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
        symbol(c, st.get('sym', 'o'), 8, 0, 17, (.95, .95, .95), 5)
        return True
    if h == 'r6lider':
        c.set_source_rgb(.05, .05, .06); c.arc(0, 0, 54, math.pi * .7, math.pi * 2.3); c.fill()
        g = cairo.LinearGradient(-30, -30, 40, 40); g.add_color_stop_rgb(0, .25, .25, .28); g.add_color_stop_rgb(1, .05, .05, .06)
        c.set_source(g); c.save(); c.translate(8, 0); c.scale(38, 44); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
        c.set_source_rgba(1, 1, 1, .25); c.set_line_width(3); c.arc(8, 0, 30, math.pi * 1.1, math.pi * 1.5); c.stroke()
        return True
    if h == 'cabelo':
        c.set_source_rgb(.12, .09, .07); c.arc(0, -6, 48, math.pi * 1.05, math.pi * 1.95); c.fill()
    if h == 'coque':
        c.set_source_rgb(.86, .86, .88); c.arc(0, -10, 48, math.pi * 1.05, math.pi * 1.95); c.fill(); c.arc(-34, -40, 18, 0, 2 * math.pi); c.fill()
    if st.get('oculos'):
        c.set_source_rgb(.75, .7, .5); c.set_line_width(3)
        for dx in (-7, 23): c.arc(dx, -6, 13, 0, 2 * math.pi); c.stroke()
        c.move_to(6, -6); c.line_to(10, -6); c.stroke()
    return False

def torso_extra(c, st, top, hip):
    if st.get('num'):  # número no peito
        rect(c, -36, top + 14, 32, 20, (.96, .96, .94, 1))
        c.save(); c.translate(-20, top + 24)
        if c.get_matrix().xx < 0: c.scale(-1, 1)  # não espelhar o número
        text(c, st['num'], 0, 5, 13, (.1, .1, .1, 1), font="JetBrains Mono", align=.5); c.restore()
        rect(c, -36, top + 2, 6, hip - top, (.95, .95, .95, .9)); rect(c, 30, top + 2, 6, hip - top, (.95, .95, .95, .9))  # listras
    if st.get('hat') == 'r6mask':
        rect(c, -36, hip - 8, 72, 10, (.1, .1, .1, 1))
    if st.get('hat') == 'gravata':
        c.set_source_rgb(.95, .95, .95); c.move_to(-14, top); c.line_to(14, top); c.line_to(0, top + 40); c.close_path(); c.fill()
        c.set_source_rgb(.5, .1, .1); c.move_to(-5, top + 4); c.line_to(5, top + 4); c.line_to(8, top + 70); c.line_to(0, top + 80); c.line_to(-8, top + 70); c.close_path(); c.fill()

# ------------------------------------------------------------------ boneca gigante
def boneca(c, t, facing_t=None, alpha=1.0, scan=True):
    """Boneca de ~5 m. facing: 0 = de costas, 1 = de frente (vira a cabeça). Pés em (0,0)."""
    f = facing_t if facing_t is not None else (.5 + .5 * math.sin(t * .9)) ** 3
    c.push_group()
    # pernas e meias
    for dx in (-40, 40):
        rect(c, dx - 18, -260, 36, 260, hx('#f2d6bf')); rect(c, dx - 20, -110, 40, 110, hx('#f4f1e8'))
        rr(c, dx - 30, -26, 60, 26, 10, hx('#1a1a1a'))
    # vestido laranja e blusa amarela
    c.set_source_rgb(*hr('#e8802a')); c.move_to(-150, -250); c.line_to(150, -250); c.line_to(100, -560); c.line_to(-100, -560); c.close_path(); c.fill()
    c.set_source_rgba(0, 0, 0, .08)
    for k in range(5): c.rectangle(-120 + k * 55, -540, 8, 290); c.fill()
    rect(c, -100, -640, 200, 90, hx('#f3c93b')); c.set_source_rgb(*hr('#f3c93b'))
    for dx in (-1, 1): c.arc(dx * 115, -610, 40, 0, 2 * math.pi); c.fill()
    for dx in (-1, 1):  # braços
        rect(c, dx * 125 - 16, -590, 32, 220, hx('#f2d6bf'))
    # cabeça (vira: de costas = cabelo, de frente = rosto)
    c.save(); c.translate(0, -770)
    c.set_source_rgb(*hr('#f2d6bf')); c.arc(0, 0, 130, 0, 2 * math.pi); c.fill()
    if f < .5:
        c.set_source_rgb(.12, .09, .07); c.arc(0, 0, 134, 0, 2 * math.pi); c.fill()
        for dx in (-1, 1):  # marias-chiquinhas
            c.save(); c.translate(dx * 120, 40); c.rotate(dx * .3); c.set_source_rgb(.12, .09, .07); c.scale(34, 70); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
            c.set_source_rgb(.9, .3, .3); c.arc(dx * 110, -10, 14, 0, 2 * math.pi); c.fill()
    else:
        c.set_source_rgb(.12, .09, .07); c.arc(0, -40, 134, math.pi * 1.08, math.pi * 1.92); c.fill()
        c.set_source_rgb(.12, .09, .07); c.rectangle(-134, -40, 268, 30); c.fill()
        for dx in (-1, 1):
            c.save(); c.translate(dx * 135, 30); c.rotate(dx * .3); c.scale(30, 70); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
        # olhos que acendem
        glow = ease((f - .5) * 4)
        for dx in (-45, 45):
            c.set_source_rgb(.12, .08, .06); c.arc(dx, 10, 18, 0, 2 * math.pi); c.fill()
            c.set_source_rgba(1, .9, .4, glow); c.arc(dx, 10, 10, 0, 2 * math.pi); c.fill()
        c.set_source_rgba(.95, .5, .5, .5)
        for dx in (-75, 75): c.arc(dx, 50, 20, 0, 2 * math.pi); c.fill()
        c.set_source_rgb(.6, .2, .2); c.set_line_width(4); c.arc(0, 55, 22, .2, math.pi - .2); c.stroke()
    c.restore()
    c.pop_group_to_source(); c.paint_with_alpha(alpha)
    if scan and f >= .75:  # feixes de varredura
        sw = math.sin(t * 2.2) * .5
        for dx in (-45, 45):
            c.save(); c.translate(dx, -760); c.rotate(math.pi / 2 + sw)
            c.set_source_rgba(1, .9, .4, .12 * ease((f - .75) * 4)); c.move_to(0, 0); c.line_to(-120, -1400); c.line_to(120, -1400); c.close_path(); c.fill()
            c.restore()

# ------------------------------------------------------------------ cenários
def bunks(c, camx, night=False, empty=0.0):
    k = .35 if night else 1
    rect(c, 0, 0, W, H, (*hr('#cfd2cf', k), 1))
    for x in range(0, W, 240): rect(c, x, 0, 6, GY, (*hr('#b8bcb8', k), 1))
    rect(c, 0, 0, W, 60, (*hr('#a8aca8', k), 1))
    off = camx % 190
    for x in range(-190, W + 190, 190):
        xx = x - off
        for lv in range(6):
            y = GY - 40 - lv * 112
            rect(c, xx + 10, y - 12, 160, 12, (*hr('#8a8e8c', k), 1))   # estrado
            r = hrand('bunk', int((camx + x) // 190), lv)
            if r.random() > empty: rect(c, xx + 16, y - 30, 148, 18, (*hr('#e8ecea', k), 1))  # colchão
            if r.random() > empty + .4: rr(c, xx + 22, y - 44, 40, 16, 6, (*hr('#f4f4f4', k), 1))
        for dx in (10, 166): rect(c, xx + dx, GY - 640, 6, 640, (*hr('#6e7270', k), 1))
        for lv in range(6):  # escadinha
            rect(c, xx + 172, GY - 60 - lv * 112, 18, 4, (*hr('#6e7270', k), 1))
    rect(c, 0, GY - 30, W, H, (*hr('#a8aca8', k), 1))

def piggy(c, x, y, s, fill, t, night=False):
    """Esfera de vidro com dinheiro (fill 0..1)."""
    c.save(); c.translate(x, y); c.scale(s, s)
    c.set_source_rgba(.85, .92, 1, .18); c.arc(0, 0, 160, 0, 2 * math.pi); c.fill()
    c.save(); c.arc(0, 0, 156, 0, 2 * math.pi); c.clip()
    top = 156 - fill * 312
    c.set_source_rgb(*hr('#5a8a4a', .6 if night else 1)); c.rectangle(-160, top, 320, 320); c.fill()
    r = random.Random(1)
    for k in range(int(80 * fill)):
        bx, by = r.uniform(-150, 150), r.uniform(top, 156)
        c.save(); c.translate(bx, by); c.rotate(r.uniform(-.6, .6)); rect(c, -18, -8, 36, 16, (*hr('#7aa86a', .6 if night else 1), 1)); c.restore()
    c.restore()
    c.set_source_rgba(1, 1, 1, .6); c.set_line_width(4); c.arc(0, 0, 158, 0, 2 * math.pi); c.stroke()
    c.set_source_rgba(1, 1, 1, .5); c.arc(-60, -70, 40, math.pi * 1.1, math.pi * 1.5); c.stroke()
    rect(c, -6, -600, 12, 440, (.3, .3, .3, 1))
    if not night:
        g = cairo.RadialGradient(0, 0, 0, 0, 0, 300); g.add_color_stop_rgba(0, 1, .95, .7, .25); g.add_color_stop_rgba(1, 1, .95, .7, 0)
        c.set_source(g); c.arc(0, 0, 300, 0, 2 * math.pi); c.fill()
    c.restore()

def dorm(c, t, camx, night=False):
    bunks(c, camx, night)
    piggy(c, 960 - (camx % 400) * .2 + 40, 150, .6, .55, t, night)
    if night:
        for k in range(3):
            g = cairo.RadialGradient(400 + k * 600, 0, 0, 400 + k * 600, 0, 600); g.add_color_stop_rgba(0, .3, .35, .55, .25); g.add_color_stop_rgba(1, 0, 0, 0, 0)
            c.set_source(g); c.paint()

def arena(c, t, camx):
    g = cairo.LinearGradient(0, 0, 0, GY); g.add_color_stop_rgb(0, *hr('#8fc4e8')); g.add_color_stop_rgb(1, *hr('#d8ecf4'))
    c.set_source(g); c.rectangle(0, 0, W, GY); c.fill()
    r = random.Random(2)
    for k in range(9):  # nuvens pintadas na parede
        x = (r.uniform(0, 2600) - camx * .2) % (W + 400) - 200; y = r.uniform(80, 420)
        c.set_source_rgb(1, 1, 1)
        for q in range(4): c.arc(x + q * 50, y + (q % 2) * 12, 50 + (q % 2) * 16, 0, 2 * math.pi); c.fill()
    for x in range(-300, W + 300, 300): rect(c, x - camx * .2 % 300, 0, 4, GY - 40, (0, 0, 0, .05))  # emendas da parede
    rect(c, 0, GY - 60, W, 60, hx('#c8b07a'))
    g = cairo.LinearGradient(0, GY - 20, 0, H); g.add_color_stop_rgb(0, *hr('#e0c48c')); g.add_color_stop_rgb(1, *hr('#c8a870'))
    c.set_source(g); c.rectangle(0, GY - 20, W, H); c.fill()
    rect(c, 0, GY + 150, W, 8, (1, 1, 1, .8))  # linha de chegada
    # árvore e boneca no fundo (paralaxe lenta)
    bx = 1500 - (camx % 2000) * .15
    c.set_source_rgb(*hr('#5a4a3a')); c.rectangle(bx + 260, GY - 520, 30, 480); c.fill()
    c.set_source_rgb(*hr('#6a8a5a'))
    for k in range(6): c.arc(bx + 230 + (k % 3) * 40, GY - 560 - (k // 3) * 60, 70, 0, 2 * math.pi); c.fill()
    if not HIDE_DOLL: c.save(); c.translate(bx, GY - 40); c.scale(.42, .42); boneca(c, t, scan=False); c.restore()

def stairs(c, t, camx):
    rect(c, 0, 0, W, H, hx('#f2ece4'))
    cols = ['#f28ab0', '#f5d36b', '#7bb8e8', '#9ad8b0']
    off = camx * .6
    for i in range(int((off - 600) // 300), int((off + W + 600) // 300) + 1):
        r = hrand('st', i); x = i * 300 - off; col = cols[i % 4]
        base = r.uniform(200, 700); up = r.random() < .5
        for k in range(9):
            sx = x + k * 32; sy = base + (k * 34 if up else -k * 34)
            rect(c, sx, sy, 34, 1080, (*hr(col, 1 - (k % 2) * .08), 1))
        rect(c, x - 10, base - 360, 20, 360, (*hr(col, .75), 1))
        if r.random() < .4:
            c.set_source_rgb(*hr(col, .6)); c.move_to(x + 40, base - 180); c.line_to(x + 100, base - 210); c.line_to(x + 100, base - 150); c.close_path(); c.fill()
    rect(c, 0, GY - 20, W, H, hx('#e4dcd0'))

def canteen(c, t, camx):
    bunks(c, camx * .3, False, empty=.6)
    c.set_source_rgba(1, 1, 1, .35); c.paint()
    for x in range(-500, W + 500, 500):
        xx = x - camx % 500
        rect(c, xx + 40, GY - 140, 420, 20, hx('#9a9e9c')); rect(c, xx + 60, GY - 120, 10, 100, hx('#6a6e6c')); rect(c, xx + 430, GY - 120, 10, 100, hx('#6a6e6c'))
        for k in range(4):
            rr(c, xx + 70 + k * 100, GY - 160, 70, 18, 4, hx('#c8ccc8'))
            c.set_source_rgb(.97, .96, .92); c.save(); c.translate(xx + 95 + k * 100, GY - 168); c.scale(12, 15); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
            rect(c, xx + 118 + k * 100, GY - 196, 12, 34, (.25, .5, .3, .9))

def tug(c, t, camx):
    rect(c, 0, 0, W, H, hx('#18181c'))
    for k in range(4):
        g = cairo.RadialGradient(300 + k * 450, 0, 0, 300 + k * 450, 0, 700); g.add_color_stop_rgba(0, 1, .95, .85, .2); g.add_color_stop_rgba(1, 0, 0, 0, 0)
        c.set_source(g); c.paint()
    # plataformas suspensas com vão no meio
    for x0, x1 in ((-200, 820), (1100, W + 200)):
        rect(c, x0, GY - 20, x1 - x0, 40, hx('#7a5a3a')); rect(c, x0, GY + 20, x1 - x0, 300, hx('#2a2420'))
        for x in range(int(x0), int(x1), 120): rect(c, x, GY - 20, 4, 40, (0, 0, 0, .2))
    c.set_source_rgb(0, 0, 0); c.rectangle(820, GY - 20, 280, H); c.fill()
    for xx in (40, 1600):  # torres de sustentação
        rect(c, xx, 100, 24, GY - 120, hx('#3a3a40'))
    # outra disputa ao fundo, menor (dá escala ao lugar)
    import chars as C
    c.save(); c.translate(0, -330); c.scale(.55, .55); c.translate(0, 0)
    rect(c, 300, GY - 20, 1300, 30, hx('#6a4a2e')); rect(c, 1700, GY - 20, 1300, 30, hx('#6a4a2e'))
    c.set_source_rgb(*hr('#c8a870')); c.set_line_width(10); c.move_to(400, GY - 160); c.line_to(2900, GY - 160 + math.sin(t * 5) * 3); c.stroke()
    for k in range(5):
        C.draw(c, ['jogA', 'jogB', 'jogC', 'jogB', 'jogA'][k], 600 + k * 170, GY, 1.0, t + k, facing=1, emo='determinado', arm_pose=None)
        C.draw(c, 'guarda' if k == 4 else ['jogC', 'jogA', 'jogB', 'jogC'][k % 4], 2600 - k * 170, GY, 1.0, t + k * .5, facing=-1, emo='medo', hold='rifle' if k == 4 else None)
    c.restore()
    c.set_source_rgba(.09, .09, .11, .45); c.rectangle(0, 0, W, GY - 30); c.fill()

def village(c, t, camx):
    g = cairo.LinearGradient(0, 0, 0, GY); g.add_color_stop_rgb(0, *hr('#e88a5a')); g.add_color_stop_rgb(1, *hr('#f4c890'))
    c.set_source(g); c.rectangle(0, 0, W, GY); c.fill()
    off = camx * .6
    for i in range(int((off - 500) // 360), int((off + W + 500) // 360) + 1):
        r = hrand('vila', i); x = i * 360 - off; col = ['#d8c8a8', '#c8a888', '#a8b8a0', '#e0d0c0'][i % 4]
        rect(c, x, GY - 420, 330, 390, hx(col)); c.set_source_rgb(*hr('#8a4a3a'))
        c.move_to(x - 20, GY - 420); c.line_to(x + 165, GY - 520); c.line_to(x + 350, GY - 420); c.close_path(); c.fill()
        rect(c, x + 40, GY - 300, 90, 110, hx('#4a5a6a')); rect(c, x + 200, GY - 240, 90, 210, hx('#5a3a2a'))
        c.set_source_rgba(.1, .1, .1, .8); c.set_line_width(2); c.move_to(x, GY - 360); c.curve_to(x + 120, GY - 330, x + 240, GY - 330, x + 360, GY - 360); c.stroke()
        for k in range(4): rect(c, x + 30 + k * 80, GY - 350, 34, 44, (*hr(['#c84a4a', '#4a7ac8', '#f4f4f4', '#e8c84a'][k]), 1))
    rect(c, 0, GY - 30, W, H, hx('#9a8a7a'))
    for x in range(-700, W + 700, 700):
        lx = x - camx % 700 + 350; rect(c, lx - 5, GY - 420, 10, 400, hx('#3a3a3a'))
        g = cairo.RadialGradient(lx, GY - 420, 0, lx, GY - 420, 200); g.add_color_stop_rgba(0, 1, .85, .5, .5); g.add_color_stop_rgba(1, 1, .85, .5, 0)
        c.set_source(g); c.arc(lx, GY - 420, 200, 0, 2 * math.pi); c.fill()

def ballroom(c, t, camx):
    rect(c, 0, 0, W, H, hx('#2a1a3a'))
    for k in range(60):  # pontos de luz do globo
        a = k * 1.7 + t * .8; x = (W / 2 + math.cos(a) * (200 + k * 14)) % W; y = 120 + (k * 37) % 600
        c.set_source_rgba(1, 1, 1, .6); c.arc(x, y, 4, 0, 2 * math.pi); c.fill()
    c.set_source_rgb(.8, .8, .85); c.arc(W / 2, 140, 60, 0, 2 * math.pi); c.fill(); rect(c, W / 2 - 3, 0, 6, 80, (.5, .5, .5, 1))
    c.set_source_rgba(1, 1, 1, .5)
    for k in range(10):
        a = t * 2 + k * .63; c.arc(W / 2 + math.cos(a) * 40, 140 + math.sin(a) * 40, 8, 0, 2 * math.pi); c.fill()
    for x in range(-200, W + 200, 100):  # bandeirinhas
        xx = x - camx % 100; c.set_source_rgb(*hr(['#e84a4a', '#f4d44a', '#4a8ae8', '#4ac87a'][int((x + camx) // 100) % 4]))
        c.move_to(xx, 260); c.line_to(xx + 50, 260); c.line_to(xx + 25, 310); c.close_path(); c.fill()
    rect(c, 0, GY - 30, W, H, hx('#6a4a2a'))
    for x in range(-60, W + 60, 60): rect(c, x - camx % 60, GY - 30, 2, H, (0, 0, 0, .15))
    for x in range(-260, W + 260, 260):  # cadeiras douradas
        xx = x - camx % 260 + 100
        rect(c, xx, GY - 260, 12, 240, hx('#c8a040')); rect(c, xx, GY - 120, 90, 14, hx('#d8b050')); rect(c, xx + 80, GY - 110, 10, 90, hx('#c8a040'))

def maze(c, t, camx):
    rect(c, 0, 0, W, H, hx('#1a140f'))
    off = camx % 420
    for x in range(-420, W + 420, 420):
        xx = x - off
        rect(c, xx, 120, 360, GY - 150, hx('#5a3e28'))
        for k in range(6): rect(c, xx, 120 + k * 120, 360, 4, (0, 0, 0, .3))
        rect(c, xx + 130, GY - 330, 110, 300, hx('#2e2016')); c.set_source_rgb(.8, .7, .4); c.arc(xx + 220, GY - 180, 6, 0, 2 * math.pi); c.fill()
    rect(c, 0, GY - 30, W, H, hx('#3a2a1e'))

def glass_bridge(c, t, camx):
    rect(c, 0, 0, W, H, hx('#0c0d12'))
    for k in range(5):
        g = cairo.RadialGradient(200 + k * 400, -100, 0, 200 + k * 400, -100, 900); g.add_color_stop_rgba(0, .7, .8, 1, .3); g.add_color_stop_rgba(1, 0, 0, 0, 0)
        c.set_source(g); c.paint()
    off = camx % 200
    for x in range(-200, W + 200, 200):
        xx = x - off
        for row, yy in ((0, GY - 30), (1, GY + 30)):
            c.set_source_rgba(.75, .88, 1, .5); c.rectangle(xx + 10, yy, 170, 26); c.fill()
            c.set_source_rgba(.9, .96, 1, .8); c.set_line_width(2); c.rectangle(xx + 10, yy, 170, 26); c.stroke()
        rect(c, xx, GY - 34, 10, 120, (.3, .3, .35, 1))
    g = cairo.LinearGradient(0, GY + 60, 0, H); g.add_color_stop_rgba(0, 0, 0, 0, .2); g.add_color_stop_rgba(1, 0, 0, 0, 1)
    c.set_source(g); c.rectangle(0, GY + 60, W, H); c.fill()
    for k in range(4):  # holofotes cruzando o vão
        x = 300 + k * 450 + math.sin(t * .7 + k) * 80
        c.set_source_rgba(.85, .92, 1, .08); c.move_to(x - 30, 0); c.line_to(x + 30, 0); c.line_to(x + 220, GY + 60); c.line_to(x - 220, GY + 60); c.close_path(); c.fill()
    c.set_source_rgba(.9, .95, 1, .6); c.set_line_width(3); c.move_to(0, GY - 120); c.line_to(W, GY - 120); c.stroke()

def vip(c, t, camx):
    rect(c, 0, 0, W, H, hx('#1a120c'))
    for x in range(-60, W + 60, 60): rect(c, x - camx % 60, 0, 30, GY - 300, (1, .8, .4, .04))
    off = camx % 900
    for x in range(-900, W + 900, 900):
        xx = x - off
        rr(c, xx + 100, 140, 520, 300, 8, hx('#0a0a0a')); rect(c, xx + 120, 160, 480, 260, hx('#2a4a5a'))
        text(c, "218  ·  10:1", xx + 160, 400, 40, (1, .85, .4, 1), font="JetBrains Mono")
        rr(c, xx + 650, GY - 250, 220, 120, 30, hx('#5a2a1a')); rr(c, xx + 650, GY - 310, 220, 80, 26, hx('#6a3a26'))
        for k in range(2):  # convidados de máscara dourada (silhuetas)
            px = xx + 690 + k * 110
            c.set_source_rgb(.1, .08, .06); c.arc(px, GY - 380, 40, 0, 2 * math.pi); c.fill(); rr(c, px - 40, GY - 340, 80, 120, 20, (.1, .08, .06, 1))
            c.set_source_rgb(.85, .68, .25); c.save(); c.translate(px + 6, GY - 384); c.scale(30, 22); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    rect(c, 0, GY - 30, W, H, hx('#3a1a14'))

def court(c, t, camx):
    rect(c, 0, 0, W, H, hx('#3a3e44'))
    rr(c, 600 - camx % 300 * .2, 80, 720, 220, 10, (.1, .1, .12, 1)); rect(c, 620 - camx % 300 * .2, 100, 680, 180, (.85, .7, .35, .25))
    for k in range(4):
        px = 700 + k * 150 - camx % 300 * .2
        c.set_source_rgb(.85, .68, .25); c.arc(px, 200, 26, 0, 2 * math.pi); c.fill()
    rect(c, 0, GY - 30, W, H, hx('#6a5a46'))
    c.set_source_rgba(1, 1, 1, .5); c.set_line_width(4); c.move_to(W / 2 - camx % 400 * .5, GY - 30); c.line_to(W / 2 - camx % 400 * .5 - 80, H); c.stroke()
    r = random.Random(int(t * 30)); c.set_source_rgba(.8, .85, .9, .35); c.set_line_width(2)
    for _ in range(180):
        x, y = r.uniform(0, W), r.uniform(0, H); c.move_to(x, y); c.line_to(x - 6, y + 34); c.stroke()

def city_sp(c, t, camx):
    rect(c, 0, 0, W, H, hx('#2a2c30'))
    for y in range(120, GY - 120, 60):
        for x in range(-120, W + 120, 120): rect(c, x - camx % 120 + (y // 60 % 2) * 60, y, 116, 56, hx('#d8d4c8', .25))
    rr(c, 300 - camx % 1400 * .6, 180, 420, 70, 6, hx('#c8102e')); text(c, "LINHA VERMELHA", 330 - camx % 1400 * .6, 230, 34, (1, 1, 1, 1), font="Inter Display")
    rect(c, 0, GY - 300, W, 200, hx('#9a9ca0')); rect(c, 0, GY - 300, W, 20, hx('#6a6c70'))
    for x in range(-260, W + 260, 260): rect(c, x - camx % 260 + 30, GY - 270, 180, 110, hx('#3a4448'))
    rect(c, 0, GY - 100, W, 70, hx('#4a4c50'))
    rect(c, 0, GY - 30, W, H, hx('#8a8a88')); rect(c, 0, GY - 20, W, 14, hx('#f2c83a'))
    r = random.Random(3)
    for k in range(10):  # multidão ao fundo
        x = (k * 230 - camx * .8) % (W + 200) - 100
        c.set_source_rgba(.1, .1, .12, .55); c.arc(x, GY - 210, 30, 0, 2 * math.pi); c.fill(); rr(c, x - 34, GY - 180, 68, 150, 18, (.1, .1, .12, .55))

ENVS = {'rua_sp': city_sp, 'dormitorio': lambda c, t, x: dorm(c, t, x), 'dormitorio_noite': lambda c, t, x: dorm(c, t, x, True),
        'arena': arena, 'escadas': stairs, 'refeitorio': canteen, 'cabo': tug, 'vila': village, 'cadeiras': ballroom,
        'labirinto': maze, 'ponte_vidro': glass_bridge, 'sala_vip': vip, 'quadra': court}
FOGC = {k: (.8, .8, .82) for k in ENVS}
FOGC.update({'dormitorio_noite': (.15, .17, .25), 'cabo': (.2, .2, .22), 'labirinto': (.2, .15, .1), 'ponte_vidro': (.15, .17, .22),
             'sala_vip': (.25, .18, .1), 'cadeiras': (.3, .2, .35), 'vila': (.95, .8, .65), 'arena': (.95, .92, .85), 'quadra': (.5, .52, .55), 'rua_sp': (.3, .3, .32)})

# ------------------------------------------------------------------ objetos citados
def extra(c, name, x, t, scroll):
    if name == 'van':
        c.save(); c.translate(x - scroll, GY + 30); c.scale(1.3, 1.3)
        rr(c, -260, -230, 520, 200, 20, (.06, .06, .07, 1)); rect(c, 120, -210, 110, 70, hx('#2a3038'))
        for wx in (-170, 170): c.set_source_rgb(.03, .03, .03); c.arc(wx, -30, 42, 0, 2 * math.pi); c.fill()
        c.restore()
    elif name == 'corda':
        c.set_source_rgb(*hr('#c8a870')); c.set_line_width(14); c.move_to(0, GY - 150); c.line_to(W, GY - 150 + math.sin(t * 6) * 3); c.stroke()
        rect(c, 950 + math.sin(t * 1.5) * 40, GY - 175, 20, 50, (.85, .2, .2, 1))
    elif name == 'bolinhas':
        r = random.Random(4)
        for k in range(14):
            bx, by = r.uniform(400, 1500), GY + r.uniform(20, 150)
            g = cairo.RadialGradient(bx - 4, by - 4, 1, bx, by, 14); col = hr(['#4a8ae8', '#e84a4a', '#4ac87a', '#f4c84a'][k % 4])
            g.add_color_stop_rgb(0, 1, 1, 1); g.add_color_stop_rgb(1, *col); c.set_source(g); c.arc(bx, by, 14, 0, 2 * math.pi); c.fill()

def icon(c, kind, t):
    ink = (.86, .24, .18); pap = (.85, .82, .76)
    if kind == 'boneca':
        c.save(); c.translate(0, 230); c.scale(.32, .32); boneca(c, t, facing_t=1.0 if (t % 2.4) > 1.2 else 0.0, scan=False); c.restore(); return True
    if kind == 'urna':
        rr(c, -170, -140, 340, 300, 20, (*pap, 1)); c.set_source_rgb(.2, .4, .9); c.arc(-70, 20, 50, 0, 2 * math.pi); c.fill()
        c.set_source_rgb(*ink); c.arc(70, 20, 50, 0, 2 * math.pi); c.fill()
        symbol(c, 'o', -70, 20, 24, (1, 1, 1), 8); c.set_source_rgb(1, 1, 1); c.set_line_width(8)
        c.move_to(50, 0); c.line_to(90, 40); c.move_to(90, 0); c.line_to(50, 40); c.stroke(); return True
    if kind == 'corda':
        c.set_source_rgb(*pap); c.set_line_width(22); c.move_to(-260, 0)
        for k in range(14): c.line_to(-260 + k * 40, math.sin(k + t * 3) * 10)
        c.stroke(); rect(c, -14, -40, 28, 80, (*ink, 1)); return True
    if kind == 'lua':
        c.set_source_rgb(*pap); c.arc(0, 0, 130, 0, 2 * math.pi); c.fill(); c.set_source_rgb(*hr('#1b1311')); c.arc(60, -40, 120, 0, 2 * math.pi); c.fill(); return True
    if kind == 'cadeira':
        rect(c, -80, -200, 24, 360, (*pap, 1)); rect(c, -80, 20, 200, 26, (*pap, 1)); rect(c, 100, 40, 20, 120, (*pap, 1))
        c.set_source_rgba(*ink, .9); c.set_line_width(6)
        for k in range(3): r_ = 200 + k * 40 + (t * 50) % 40; c.arc(0, 0, r_, -.4, .4); c.stroke()
        return True
    return False

def obj(c, kind, t, p):
    if kind == 'placar':
        v = int(p.get('valor', 0)); piggy(c, 0, -60, 1.6, min(1, v / 30), t)
        text(c, f"R$ {v} MILHÕES", 0, 380, 90, (1, .85, .35, 1), font="Inter Display", align=.5); return True
    if kind == 'cartao':
        c.rotate(-.05); c.set_source_rgba(0, 0, 0, .35); c.rectangle(-330, -180, 680, 400); c.fill()
        rect(c, -350, -200, 680, 400, (.86, .78, .62, 1))
        for k, s in enumerate('oqt' if (t % 6) < 3 else 'otq'):
            symbol(c, 'otq'[k], -170 + k * 170, 0, 60, (.2, .15, .1), 10)
        if t > 3: text(c, "(11) 9 ••••-0218", -10, 140, 34, (.2, .15, .1, 1), font="JetBrains Mono", align=.5)
        return True
    if kind == 'numero':
        rr(c, -380, -260, 760, 520, 20, (*hr(GREENT), 1)); rect(c, -240, -140, 480, 280, (.96, .96, .94, 1))
        text(c, p.get('valor', '218'), 0, 80, 220, (.08, .08, .08, 1), font="JetBrains Mono", align=.5); return True
    if kind == 'regra_jogo':
        rr(c, -620, -260, 1240, 520, 30, (*hr('#f2ece4'), 1))
        for k, col in enumerate(('#f28ab0', '#f5d36b', '#7bb8e8')): rect(c, -620 + k * 80, -260, 60, 520, (*hr(col), .6))
        sc = ease(t / .5)
        for k, s in enumerate('otq'): symbol(c, s, 280 + k * 110, -150, 40 * sc, hr(PINK), 9)
        lines = p.get('texto', '').split(' ')
        y = -20
        txt = p.get('texto', '')
        size = 110 if len(txt) < 14 else 84
        text(c, txt, 100, 60, size, (.15, .12, .12, 1), font="Inter Display", align=.5)
        text(c, "PRÓXIMO JOGO", 100, -60, 44, (*hr(PINK), 1), font="Inter Display", align=.5, spacing=6); return True
    if kind == 'urna':
        rr(c, -360, -320, 720, 640, 30, (.15, .15, .17, 1))
        for k, col in enumerate(((.2, .45, 1), (.9, .25, .2))):
            on = .5 + .5 * math.sin(t * 4 + k * 3)
            c.set_source_rgba(*col, .4 + .6 * on); c.arc(-150 + k * 300, -60, 110, 0, 2 * math.pi); c.fill()
            text(c, ['FICAR', 'SAIR'][k], -150 + k * 300, 140, 60, (1, 1, 1, 1), font="Inter Display", align=.5)
        return True
    if kind == 'parede':
        rect(c, -700, -400, 1400, 800, (.78, .8, .78, 1))
        n = len(p.get('texto', '')); shown = min(n, int(t * 6) + 1)
        c.set_source_rgba(.25, .25, .28, .9); c.set_line_width(7); c.set_line_cap(cairo.LINE_CAP_ROUND)
        for k in range(shown):
            g_, j = divmod(k, 5)
            x = -560 + g_ * 190 + j * 30; y = -120
            if j == 4: c.move_to(x - 130, y + 140); c.line_to(x + 10, y - 10)
            else: c.move_to(x, y - 20); c.line_to(x + 6, y + 150)
            c.stroke()
        return True
    if kind == 'cachecol':
        c.set_source_rgb(*hr('#b82a24')); c.set_line_width(110); c.set_line_cap(cairo.LINE_CAP_ROUND)
        c.move_to(-500, -100); c.curve_to(-200, 150, 200, -200, 420, 60); c.stroke()
        c.set_source_rgba(0, 0, 0, .15); c.set_line_width(3)
        for k in range(30): x = -480 + k * 31; c.move_to(x, -200); c.line_to(x + 10, 220); c.stroke()
        for dx in (440, 480): c.set_source_rgb(.85, .75, .3); c.set_line_width(12); c.move_to(dx, 120); c.line_to(dx + 120, -140); c.stroke()
        return True
    return False
