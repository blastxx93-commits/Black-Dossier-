"""Personagens 2D (cairo): protagonista, Lia, Teodoro.
Caminhada por cinemática inversa (pés plantados no chão, sem deslizar)."""
import math, cairo

def rgb(h, k=1.0):
    h = h.lstrip('#'); return tuple(min(1, int(h[i:i + 2], 16) / 255 * k) for i in (0, 2, 4))

def ik(hx, hy, fx, fy, l1, l2, bend=1):
    """Joelho/cotovelo para um membro de 2 segmentos. bend=+1 dobra para a frente."""
    dx, dy = fx - hx, fy - hy; d = max(1e-3, min(math.hypot(dx, dy), l1 + l2 - .01))
    a = math.atan2(dy, dx); c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d); c = max(-1, min(1, c))
    k = a - bend * math.acos(c)
    return hx + math.cos(k) * l1, hy + math.sin(k) * l1

def limb(c, pts, w, col):
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.set_source_rgb(*col); c.set_line_width(w); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.stroke()

def rrect(c, x, y, w, h, r):
    c.new_sub_path(); c.arc(x + w - r, y + r, r, -math.pi / 2, 0); c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi); c.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); c.close_path()

STYLES = {
    'heroi': dict(jacket='#b8863b', pants='#2b2f3a', shoe='#1a1412', scarf='#a12d26', scale=1.0, hat=None, rim='#c24b3d'),
    'lia':   dict(jacket='#e3b51f', pants='#3d4a66', shoe='#5a2a1a', scarf=None, scale=.68, hat='capuz', rim='#e3b51f'),
    'teo':   dict(jacket='#33475e', pants='#232a35', shoe='#101010', scarf=None, scale=1.06, hat='quepe', rim='#7a8ea8'),
    'civA':  dict(jacket='#6a5a4a', pants='#3a3a40', shoe='#1a1412', scarf=None, scale=.97, hat=None, rim='#8a8a8a'),
    'civB':  dict(jacket='#3a4a5a', pants='#4a4038', shoe='#1a1412', scarf=None, scale=1.02, hat='touca', rim='#8a8a8a'),
    'civC':  dict(jacket='#7a3a32', pants='#2a2a30', shoe='#1a1412', scarf=None, scale=.92, hat=None, rim='#8a8a8a'),
    'rafa':  dict(jacket='#5f6b3a', pants='#3a4a66', shoe='#2a1a12', scarf=None, scale=.86, hat='bone', rim='#c9a24a'),
    'celeste': dict(jacket='#d8d4c8', pants='#4a4a52', shoe='#2a2a2a', scarf=None, scale=.95, hat='coque', rim='#bfbfbf'),
    'cacador': dict(jacket='#4a4038', pants='#2a2620', shoe='#151210', scarf=None, scale=1.05, hat='mascara', rim='#6a6a6a'),
    'corredor': dict(jacket='#6a6f66', pants='#3a3a3a', shoe='#1a1a1a', scarf=None, scale=1.0, hat='fungo', rim='#a8a890', head='#5d5a55'),
    'estalador': dict(jacket='#4f4a44', pants='#2e2c2a', shoe='#151515', scarf=None, scale=1.02, hat='estalador', rim='#a08a60', head='#5a524a'),
}

def gait(t, mode):
    """Retorna (fase 0..1, passada, altura do pé, balanço do quadril, inclinação)."""
    if mode == 'run':  return (t * 1.55) % 1, 150, 34, 9, .16
    if mode == 'walk': return (t * .95) % 1, 92, 16, 4, .03
    if mode == 'sneak':return (t * .55) % 1, 70, 10, 2, .10
    return 0, 0, 0, 0, 0

def foot_pos(u, S, lift):
    if u < .5:  # apoio: pé plantado vai para trás em velocidade constante
        return S / 2 - S * (u / .5), 0
    v = (u - .5) / .5; e = v * v * (3 - 2 * v)
    return -S / 2 + S * e, -lift * math.sin(math.pi * v)

FACES = {  # olhos (w, h, dy, desloc. pupila), sobrancelha (ang), boca
    'normal':      dict(ew=7, eh=9, brow=0, mouth='reta'),
    'alerta':      dict(ew=8, eh=11, brow=-.25, mouth='reta'),
    'medo':        dict(ew=10, eh=14, brow=-.45, mouth='o'),
    'triste':      dict(ew=7, eh=7, brow=.4, mouth='triste'),
    'determinado': dict(ew=8, eh=6, brow=.35, mouth='firme'),
    'alivio':      dict(ew=7, eh=4, brow=-.1, mouth='sorriso'),
    'confuso':     dict(ew=7, eh=10, brow=-.3, mouth='torta'),
    'olhos_fechados': dict(ew=8, eh=1.5, brow=.2, mouth='reta'),
    'fala':        dict(ew=7, eh=9, brow=-.1, mouth='fala'),
}

def face(c, emo, t, look, talk):
    f = FACES.get(emo, FACES['normal'])
    blink = 1 if ((t + .7) % 3.4) > .13 else .12
    ex = 8 + look * 12
    eh = max(1.5, f['eh'] * blink)
    c.set_source_rgb(.96, .95, .92)
    for dx in (-15, 15):
        c.save(); c.translate(ex + dx, -6); c.scale(f['ew'], eh); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    # sobrancelhas (cinza, aparecem sobre a cabeça preta)
    c.set_source_rgb(.42, .42, .46); c.set_line_width(5); c.set_line_cap(cairo.LINE_CAP_ROUND)
    for dx, sg in ((-15, -1), (15, 1)):
        a = f['brow'] * sg
        cx, cy = ex + dx, -6 - f['eh'] - 9
        c.move_to(cx - 8 * math.cos(a), cy - 8 * math.sin(a)); c.line_to(cx + 8 * math.cos(a), cy + 8 * math.sin(a)); c.stroke()
    c.set_source_rgb(.96, .95, .92); c.set_line_width(4)
    m = f['mouth']; mx, my = ex, 20
    if talk > 0:
        o = abs(math.sin(t * 13)) * 7 * talk + 2
        c.save(); c.translate(mx, my); c.scale(8, o); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill(); return
    if m == 'o': c.arc(mx, my + 2, 6, 0, 2 * math.pi); c.stroke()
    elif m == 'triste': c.arc(mx, my + 10, 9, math.pi * 1.2, math.pi * 1.8); c.stroke()
    elif m == 'sorriso': c.arc(mx, my - 6, 10, math.pi * .2, math.pi * .8); c.stroke()
    elif m == 'firme': c.move_to(mx - 10, my); c.line_to(mx + 10, my - 2); c.stroke()
    elif m == 'torta': c.move_to(mx - 9, my + 2); c.curve_to(mx - 3, my - 3, mx + 3, my + 5, mx + 10, my - 1); c.stroke()
    else: c.move_to(mx - 9, my); c.line_to(mx + 9, my); c.stroke()

def draw(c, who, x, y, s, t, mode='idle', facing=1, emo='normal', look=0.0, talk=0.0,
         hold=None, back=False, crouch=0.0, arm_pose=None):
    """Desenha um personagem com os pés em (x, y). mode: idle|walk|run|sneak."""
    st = STYLES[HERO_STYLE if who == 'heroi' else who]; s *= st['scale']
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    ph, S, lift, bobA, lean = gait(t, mode)
    moving = mode != 'idle'
    bob = (-abs(math.cos(ph * 2 * math.pi)) * bobA if moving else math.sin(t * 2.2) * 1.5) + crouch * 52
    L1, L2 = 62, 60
    hip = (-(L1 + L2) + (8 if moving else 1) + bob)
    # sombra
    c.save(); c.scale(1, .18); c.set_source_rgba(0, 0, 0, .28); c.arc(0, 0, 70, 0, 2 * math.pi); c.fill(); c.restore()
    c.save(); c.rotate(lean)
    shade_back = .72
    # pernas (de trás primeiro)
    feet = []
    for i, k in ((1, shade_back), (0, 1.0)):
        if moving:
            fx, fy = foot_pos((ph + i * .5) % 1, S, lift)
        else:
            fx, fy = ((-14 if i else 14) + crouch * (18 if i else -6), 0)
        fx -= lean * hip * .9  # compensa a rotação de inclinação
        kx, ky = ik(0, hip, fx, fy, L1, L2, bend=1)
        feet.append((fx, fy, kx, ky, k))
    for fx, fy, kx, ky, k in feet:
        limb(c, [(0, hip), (kx, ky), (fx, fy - 4)], 22, rgb(st['pants'], k))
        c.set_source_rgb(*rgb(st['shoe'], k)); c.save(); c.translate(fx + 7, fy - 6); c.scale(17, 9); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
    top = hip - 104
    shoulder = (0, top + 16)
    # braço de trás
    swing = math.sin(ph * 2 * math.pi) * (0.55 if mode == 'run' else .38) if moving else 0
    def arm(sgn, k, front):
        if arm_pose == 'up' and front: hx, hy = 30, top - 70
        elif hold and front: hx, hy = 52, top + 52
        elif mode == 'run':
            # cinemática direta: braço pendular a partir do ombro, cotovelo dobrado ~90°
            a = math.sin(ph * 2 * math.pi) * .85 * sgn
            ex, ey = shoulder[0] + math.sin(a) * 46, shoulder[1] + math.cos(a) * 46
            fa = a + 1.55
            hx, hy = ex + math.sin(fa) * 44, ey + math.cos(fa) * 44
            limb(c, [shoulder, (ex, ey), (hx, hy)], 17, rgb(st['jacket'], .78 * k))
            c.set_source_rgb(.11, .11, .13); c.arc(hx, hy, 10, 0, 2 * math.pi); c.fill()
            return hx, hy
        else:
            a = swing * sgn + (.22 if not moving else 0); hx, hy = math.sin(a) * 86 + 2, top + 16 + math.cos(a) * 88
        ex, ey = ik(shoulder[0], shoulder[1], hx, hy, 46, 46, bend=-1 if mode != 'run' else 1)
        limb(c, [shoulder, (ex, ey), (hx, hy)], 17, rgb(st['jacket'], .78 * k))
        c.set_source_rgb(.11, .11, .13); c.arc(hx, hy, 10, 0, 2 * math.pi); c.fill()
        return hx, hy
    arm(-1, shade_back, False)
    # tronco (jaqueta)
    c.set_source_rgb(*rgb(st['jacket'])); rrect(c, -36, top, 72, hip - top + 14, 16); c.fill()
    c.set_source_rgb(*rgb(st['jacket'], .8)); rrect(c, 8, top, 28, hip - top + 14, 14); c.fill()  # sombra lateral
    c.set_source_rgb(*rgb(st['jacket'], .65)); c.rectangle(-2, top + 18, 4, hip - top - 8); c.fill()
    if who == 'teo':  # distintivo + cinto
        c.set_source_rgb(.85, .72, .3); c.arc(-16, top + 34, 6, 0, 2 * math.pi); c.fill()
        c.set_source_rgb(.12, .12, .14); c.rectangle(-36, hip - 6, 72, 10); c.fill()
    if st['scarf']:
        c.set_source_rgb(*rgb(st['scarf'])); rrect(c, -32, top - 6, 64, 18, 7); c.fill()
        tail = math.sin(t * 3.1) * 5 + (10 if moving else 0) * (1 if mode == 'run' else .4)
        c.move_to(-10, top + 8); c.line_to(-24 - tail, top + 52); c.line_to(-8 - tail, top + 56); c.line_to(2, top + 10); c.fill()
    import r6; r6.torso_extra(c, st, top, hip)
    # cabeça
    hy = top - 44
    c.save(); c.translate(4, hy); c.rotate(math.sin(t * 1.3) * .03 + (.05 if mode == 'run' else 0))
    if st['hat'] == 'estalador':
        # cabeça tomada por placas de fungo, sem rosto
        c.set_source_rgb(*rgb(st['head'])); c.arc(0, 8, 38, 0, 2 * math.pi); c.fill()
        tw = math.sin(t * 23) * (1 if (t % 1.6) < .3 else 0) * .25
        for i in range(9):
            a_ = -math.pi * .95 + i * (math.pi * 1.9 / 8) + tw
            c.save(); c.rotate(a_ + math.pi / 2)
            ln = [34, 26, 40, 22, 36, 30, 24, 38, 28][i]; c.set_source_rgb(*rgb(['#8a6a44', '#6e5236', '#a8875a'][i % 3])); c.save(); c.translate(0, -30 - ln * .4); c.scale(13, ln); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
            c.set_source_rgba(.45, .3, .2, .7); c.set_line_width(2); c.move_to(0, -18); c.line_to(0, -72); c.stroke()
            c.restore()
        c.set_source_rgb(.35, .08, .06); c.save(); c.translate(6, 16); c.scale(10, 6 + abs(math.sin(t * 9)) * 4); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
        c.restore()
        if hold == 'radio': pass
        arm(1, 1.0, True)
        c.restore(); c.restore(); return
    c.set_source_rgb(*(rgb(st['head']) if st.get('head') else (.11, .11, .13))); c.arc(0, 0, 46, 0, 2 * math.pi); c.fill()
    c.set_source_rgb(*rgb(st['rim'])); c.set_line_width(4); c.arc(0, 0, 46, math.pi * .95, math.pi * 1.45); c.stroke()
    if st['hat'] == 'fungo':
        c.set_source_rgba(.85, .8, .65, .9)
        for (fx, fy, fr) in ((-22, -20, 13), (-30, 4, 9), (18, -30, 8), (-8, -36, 6), (26, 24, 7)): c.arc(fx, fy, fr, 0, 2 * math.pi); c.fill()
        c.set_source_rgba(.7, .55, .35, .8)
        for (fx, fy, fr) in ((-22, -20, 6), (-30, 4, 4)): c.arc(fx, fy, fr, 0, 2 * math.pi); c.fill()
    elif st['hat'] == 'touca':
        c.set_source_rgb(.35, .35, .32); c.arc(0, -8, 48, math.pi * 1.02, math.pi * 1.98); c.fill()
    elif st['hat'] == 'bone':
        c.set_source_rgb(*rgb('#8a2a24')); c.move_to(-46, -12); c.curve_to(-44, -60, 42, -60, 46, -12); c.close_path(); c.fill()
        c.move_to(30, -14); c.curve_to(56, -14, 70, -8, 72, -2); c.line_to(36, -6); c.close_path(); c.fill()
    elif st['hat'] == 'coque':
        c.set_source_rgb(.78, .78, .8); c.arc(0, -10, 48, math.pi * 1.05, math.pi * 1.95); c.fill(); c.arc(-34, -40, 18, 0, 2 * math.pi); c.fill()
    if st['hat'] == 'quepe':
        c.set_source_rgb(*rgb('#1f2b3a')); c.move_to(-46, -18); c.curve_to(-44, -62, 44, -62, 46, -18); c.close_path(); c.fill()
        c.set_source_rgb(.08, .08, .1); c.rectangle(-46, -22, 100, 9); c.fill()
        c.set_source_rgb(.85, .72, .3); c.arc(0, -36, 6, 0, 2 * math.pi); c.fill()
    elif st['hat'] == 'capuz':
        c.set_source_rgb(*rgb('#e3b51f')); c.set_line_width(12); c.arc(0, 0, 50, math.pi * .62, math.pi * 2.38); c.stroke()
    if who == 'teo':
        c.set_source_rgb(.36, .3, .26); c.move_to(-4, 12); c.curve_to(6, 6, 20, 6, 30, 12); c.curve_to(20, 16, 6, 16, -4, 12); c.fill()
    if st['hat'] == 'mascara':
        c.set_source_rgb(.3, .3, .3); c.arc(10, 4, 34, 0, 2 * math.pi); c.fill()
        c.set_source_rgb(.55, .6, .6)
        for dx in (-4, 26): c.arc(dx, -6, 10, 0, 2 * math.pi); c.fill()
        c.set_source_rgb(.18, .18, .18); rrect(c, 2, 20, 24, 30, 6); c.fill()
        c.restore()
        if hold == 'rifle':
            c.set_source_rgb(.15, .12, .1); c.set_line_width(10); c.move_to(-10, top + 80); c.line_to(110, top + 40); c.stroke()
        arm(1, 1.0, True)
        c.restore(); c.restore(); return
    if st['hat'] == 'fungo' and not back:
        c.set_source_rgb(.85, .88, .8)
        for dx in (-15, 15): c.arc(8 + dx, -6, 6, 0, 2 * math.pi); c.fill()
        o = 6 + abs(math.sin(t * 7)) * 8
        c.set_source_rgb(.25, .06, .05); c.save(); c.translate(10, 20); c.scale(11, o); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.fill()
        back = True
    if r6.head_extra(c, st, t): back = True
    if not back: face(c, emo, t, look, talk)
    c.restore()
    if hold == 'cano':
        c.set_source_rgb(.38, .36, .34); c.set_line_width(7); c.move_to(42, top + 110); c.line_to(66, top - 2); c.stroke()
    if hold == 'radio':
        c.set_source_rgb(.18, .18, .2); rrect(c, 40, top + 30, 26, 38, 4); c.fill()
        c.set_source_rgb(.85, .2, .15); c.arc(47, top + 60, 3, 0, 2 * math.pi); c.fill()
    if hold == 'lanterna':
        c.set_source_rgb(.25, .25, .27); rrect(c, 46, top + 44, 30, 12, 3); c.fill()
    arm(1, 1.0, True)
    c.restore(); c.restore()

def footstep_times(t0, t1, mode):
    """Instantes (s) em que um pé toca o chão, para os sons de passos."""
    rate = {'run': 1.55, 'walk': .95, 'sneak': .55}.get(mode)
    if not rate: return []
    out = []; k = math.ceil(t0 * rate * 2)
    while k / (rate * 2) < t1: out.append(k / (rate * 2)); k += 1
    return out

def speed(mode, s=1.0, who='heroi'):
    """Velocidade no chão (px/s) que casa com a passada, para não deslizar."""
    sc = STYLES[who]['scale']
    return {'run': 2 * 150 * 1.55, 'walk': 2 * 92 * .95, 'sneak': 2 * 70 * .55}.get(mode, 0) * s * sc

HERO_STYLE = 'heroi'
STYLES['heroi_sp'] = dict(STYLES['heroi'])
import r6 as _r6
STYLES.update(_r6.STYLES)
