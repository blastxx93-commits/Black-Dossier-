"""Cenários e tipos de plano do episódio. Câmera sempre estável (só pans/zooms suaves)."""
import math, random, cairo
import chars as C, monsters as M

W, H = 1920, 1080
GY = 880  # linha do chão

def ease(x): x = max(0., min(1., x)); return x * x * (3 - 2 * x)
def ease_out(x): x = max(0., min(1., x)); return 1 - (1 - x) ** 3
def lerp(a, b, x): return a + (b - a) * x
def hx(h, a=1.0):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(ch * 2 for ch in h)
    return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)
def hr(h, k=1.0): return tuple(min(1, v * k) for v in hx(h)[:3])

def text(c, s, x, y, size, col=(1, 1, 1, 1), font="Inter", bold=True, align=0.0, spacing=0, italic=False):
    c.select_font_face(font, cairo.FONT_SLANT_ITALIC if italic else 0, 1 if bold else 0); c.set_font_size(size)
    w = sum(c.text_extents(ch).x_advance + spacing for ch in s) - spacing
    xx = x - w * align; c.set_source_rgba(*col)
    if spacing == 0:
        c.move_to(xx, y); c.show_text(s)
    else:
        for ch in s:
            c.move_to(xx, y); c.show_text(ch); xx += c.text_extents(ch).x_advance + spacing
    return w

def wrap(c, s, size, font, maxw, bold=False):
    c.select_font_face(font, 0, 1 if bold else 0); c.set_font_size(size)
    words, lines, cur = s.split(), [], ''
    for w in words:
        n = (cur + ' ' + w).strip()
        if c.text_extents(n).x_advance > maxw and cur: lines.append(cur); cur = w
        else: cur = n
    if cur: lines.append(cur)
    return lines

def rect(c, x, y, w, h, col):
    c.set_source_rgba(*col); c.rectangle(x, y, w, h); c.fill()

def rr(c, x, y, w, h, r, col):
    c.set_source_rgba(*col); C.rrect(c, x, y, w, h, r); c.fill()

# ---------------------------------------------------------------- atmosfera
def fog(c, t, y, alpha, speed, seed, col=(.84, .84, .85), n=7, scale=1.0, camx=0, par=1.0):
    r = random.Random(seed)
    for _ in range(n):
        x0 = r.uniform(0, W + 1400); rw = r.uniform(420, 900) * scale; rh = rw * .22
        x = (x0 + t * speed * r.uniform(.6, 1.4) - camx * par) % (W + 1400) - 700
        yy = y + r.uniform(-60, 60)
        c.save(); c.translate(x, yy); c.scale(1, rh / rw)
        g = cairo.RadialGradient(0, 0, 0, 0, 0, rw); g.add_color_stop_rgba(0, *col, alpha); g.add_color_stop_rgba(1, *col, 0)
        c.set_source(g); c.arc(0, 0, rw, 0, 2 * math.pi); c.fill(); c.restore()

def particles(c, t, n, seed, col, size=(2, 5), fall=(25, 60), alpha=.55, up=False):
    r = random.Random(seed)
    for _ in range(n):
        x0, ph, sp, sz = r.uniform(0, W), r.uniform(0, 100), r.uniform(*fall), r.uniform(*size)
        y = (r.uniform(0, H) + (-1 if up else 1) * t * sp) % (H + 40) - 20
        x = x0 + math.sin(t * .8 + ph) * 30
        c.set_source_rgba(*col, alpha); c.save(); c.translate(x, y); c.rotate(t * .7 + ph)
        c.rectangle(-sz, -sz * .6, sz * 2, sz * 1.2); c.fill(); c.restore()

def vignette(c, a=.65):
    g = cairo.RadialGradient(W / 2, H / 2, H * .38, W / 2, H / 2, W * .72)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, a); c.set_source(g); c.paint()

def sky(c, top, bot):
    g = cairo.LinearGradient(0, 0, 0, H); g.add_color_stop_rgb(0, *hr(top)); g.add_color_stop_rgb(1, *hr(bot))
    c.set_source(g); c.paint()

def hrand(*k): return random.Random(hash(k) & 0xffffffff)

# ---------------------------------------------------------------- props
def car(c, x, y, s=1.0, col='#5d6b74', flipped=False, door_open=False):
    c.save(); c.translate(x, y); c.scale(s, s)
    if flipped: c.rotate(math.pi + .05); c.translate(0, 8)
    body, dark = hr(col), hr(col, .72)
    c.set_source_rgb(*body)
    c.move_to(-240, -40); c.line_to(-240, -95); c.curve_to(-235, -110, -200, -112, -150, -115); c.line_to(-95, -175)
    c.line_to(95, -175); c.line_to(150, -115); c.curve_to(215, -112, 240, -105, 240, -90); c.line_to(240, -40); c.close_path(); c.fill()
    c.set_source_rgb(*dark); c.rectangle(-240, -62, 480, 22); c.fill()
    c.set_source_rgb(.16, .18, .2); c.move_to(-80, -165); c.line_to(-4, -165); c.line_to(-4, -118); c.line_to(-130, -118); c.close_path(); c.fill()
    c.move_to(6, -165); c.line_to(85, -165); c.line_to(132, -118); c.line_to(6, -118); c.close_path(); c.fill()
    c.set_source_rgba(1, 1, 1, .12); c.move_to(-60, -160); c.line_to(-40, -160); c.line_to(-80, -122); c.line_to(-100, -122); c.close_path(); c.fill()
    for wx in (-145, 150):
        c.set_source_rgb(.08, .08, .09); c.arc(wx, -40, 44, 0, 2 * math.pi); c.fill()
        c.set_source_rgb(.42, .42, .44); c.arc(wx, -40, 18, 0, 2 * math.pi); c.fill()
    c.set_source_rgb(.85, .8, .55); c.rectangle(228, -95, 12, 14); c.fill()
    if door_open:
        c.set_source_rgb(*dark); c.move_to(-4, -170); c.line_to(-60, -190); c.line_to(-70, -60); c.line_to(-4, -50); c.close_path(); c.fill()
    c.restore()

def lamp(c, x, y, h=420, lit=0.0, col=(1, .85, .6)):
    rect(c, x - 6, y - h, 12, h, hx('#2c2a2a'))
    c.set_source_rgb(.17, .16, .16); c.set_line_width(10); c.move_to(x, y - h + 6); c.curve_to(x, y - h - 30, x + 60, y - h - 30, x + 70, y - h - 10); c.stroke()
    rect(c, x + 52, y - h - 12, 40, 14, hx('#222'))
    if lit > 0:
        g = cairo.RadialGradient(x + 72, y - h, 0, x + 72, y - h, 200); g.add_color_stop_rgba(0, *col, .35 * lit); g.add_color_stop_rgba(1, *col, 0)
        c.set_source(g); c.arc(x + 72, y - h, 200, 0, 2 * math.pi); c.fill()

def sign_welcome(c, x, y, s=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rect(c, -200, -260, 14, 260, hx('#3a332e')); rect(c, 186, -260, 14, 260, hx('#3a332e'))
    rect(c, -240, -400, 480, 150, hx('#6e3d24')); rect(c, -228, -388, 456, 126, hx('#8a5a3a'))
    r = random.Random(5); c.set_source_rgba(.32, .14, .07, .65)
    for _ in range(12): c.arc(r.uniform(-220, 220), r.uniform(-385, -265), r.uniform(4, 14), 0, 2 * math.pi); c.fill()
    text(c, "BEM-VINDO A", 0, -340, 34, (.96, .91, .83, 1), align=.5, spacing=4)
    text(c, "SILENT HILL", 0, -284, 56, (.96, .91, .83, 1), align=.5, spacing=6)
    c.restore()

def phone_booth(c, x, y, ring=0.0, t=0):
    rect(c, x - 60, y - 300, 120, 300, hx('#2d3f55')); rect(c, x - 48, y - 270, 96, 200, hx('#1b232d'))
    rect(c, x - 60, y - 320, 120, 30, hx('#b7372d')); text(c, "TELEFONE", x, y - 298, 20, (1, 1, 1, 1), align=.5)
    rect(c, x - 20, y - 220, 40, 70, hx('#111'))
    if ring > 0:
        for k in range(3):
            rr_ = 40 + ((t * 120 + k * 40) % 120)
            c.set_source_rgba(1, .9, .7, max(0, .7 - rr_ / 170) * ring); c.set_line_width(4)
            c.arc(x, y - 190, rr_, -1.0, 1.0); c.stroke(); c.arc(x, y - 190, rr_, math.pi - 1.0, math.pi + 1.0); c.stroke()

def counter(c, x, y, w=900, outro=False):
    top = hx('#7b2f25' if not outro else '#3d1d16'); front = hx('#c9b79a' if not outro else '#4b2a20')
    rect(c, x, y - 230, w, 230, front)
    c.set_source_rgba(0, 0, 0, .18)
    for i in range(0, w, 60): c.rectangle(x + i, y - 230, 4, 230)
    c.fill()
    rect(c, x - 20, y - 250, w + 40, 26, top)
    if outro:
        c.set_source_rgba(.45, .06, .04, .7)
        for k in range(6): c.arc(x + 80 + k * 140, y - 120 + (k % 3) * 30, 18 + (k % 2) * 10, 0, 2 * math.pi); c.fill()

def door_shape(c, x, y, outro=False, cracked=0):
    rect(c, x - 110, y - 380, 220, 380, hx('#2b2422' if outro else '#5f6b6c'))
    rect(c, x - 90, y - 360, 180, 180, hx('#8c9aa0' if not outro else '#3a1a14', .9))
    if cracked:
        c.set_source_rgba(1, 1, 1, .8); c.set_line_width(2)
        for a in range(7):
            ang = a * .9; c.move_to(x, y - 270); c.line_to(x + math.cos(ang) * 90, y - 270 + math.sin(ang) * 85); c.stroke()

def lockers(c, x0, x1, y, outro=False, camx=0):
    col = hx('#4c6f8a' if not outro else '#4a2c22')
    s = int((x0 + camx) // 90) * 90 - camx
    x = s
    while x < x1:
        rect(c, x, y - 430, 86, 430, col)
        rect(c, x + 8, y - 410, 70, 10, hx('#000', .25)); rect(c, x + 8, y - 392, 70, 10, hx('#000', .25))
        rect(c, x + 60, y - 260, 8, 30, hx('#ccc', .7))
        x += 90

# ---------------------------------------------------------------- cenários
ENV_FOG = {'rua': (.84, .84, .85), 'rua_sombra': (.55, .55, .58), 'rua_outro': (.30, .11, .08),
           'lanchonete_fora': (.84, .84, .85), 'lanchonete': (.82, .82, .80), 'lanchonete_outro': (.28, .1, .07),
           'escola': (.8, .82, .84), 'escola_telhado': (.86, .86, .87), 'hospital_fora': (.82, .83, .84), 'hospital': (.85, .87, .86),
           'hospital_outro': (.3, .08, .06), 'lago': (.86, .87, .88), 'hotel': (.78, .74, .7), 'ponte': (.84, .84, .85), 'ponte_sol': (1, .9, .78)}

def is_outro(env): return env.endswith('_outro')

def buildings(c, camx, par, y, seed, cols, hmin, hmax, wins=True, outro=False, alpha=1.0, shops=False):
    off = camx * par
    i0 = int((off - 600) // 340); i1 = int((off + W + 600) // 340) + 1
    for i in range(i0, i1):
        r = hrand(seed, i)
        w = r.uniform(240, 380); h = r.uniform(hmin, hmax); x = i * 340 - off + r.uniform(-30, 30)
        base = cols[r.randrange(len(cols))]
        rect(c, x, y - h, w, h, (*hr(base), alpha))
        rect(c, x + w - 40, y - h, 40, h, (*hr(base, .82), alpha))
        if r.random() < .4: rect(c, x + 20, y - h - 18, w * .4, 18, (*hr(base, .7), alpha))
        if wins:
            for wy in range(int(y - h + 40), int(y - 140), 78):
                for wx in range(int(x + 26), int(x + w - 60), 64):
                    rr2 = hrand(seed, i, wx, wy).random()
                    if rr2 < .12: continue
                    if outro and rr2 > .93: rect(c, wx, wy, 34, 46, (.8, .2, .1, alpha * .9))
                    else: rect(c, wx, wy, 34, 46, (*hr(base, .45), alpha))
        if shops and r.random() < .6:
            rect(c, x + 16, y - 130, w - 70, 110, (*hr('#1e1d1f'), alpha))
            aw = hr(['#8a3a2e', '#2f5a5a', '#6a5a2a'][r.randrange(3)], .7 if outro else 1)
            c.set_source_rgba(*aw, alpha); c.move_to(x + 6, y - 150); c.line_to(x + w - 44, y - 150); c.line_to(x + w - 34, y - 118); c.line_to(x - 4, y - 118); c.close_path(); c.fill()
        if outro and r.random() < .5:
            c.set_source_rgba(.12, .05, .04, .8 * alpha); c.set_line_width(3)
            for k in range(3):
                cx = x + 30 + k * (w / 3); c.move_to(cx, y - h); c.line_to(cx + 6, y - h + r.uniform(80, 220)); c.stroke()

def ground_street(c, camx, outro, dark=1.0):
    if outro:
        rect(c, 0, GY, W, H - GY, (.11, .06, .05, 1))
        c.set_source_rgba(.35, .18, .12, 1); c.set_line_width(5)
        off = camx % 60
        for x in range(-60, W + 60, 60): c.move_to(x - off, GY); c.line_to(x - off - 40, H); c.stroke()
        for y in range(int(GY), H, 34): c.move_to(0, y); c.line_to(W, y); c.stroke()
        g = cairo.LinearGradient(0, GY, 0, H); g.add_color_stop_rgba(0, .5, .08, .04, .35); g.add_color_stop_rgba(1, 0, 0, 0, 0)
        c.set_source(g); c.rectangle(0, GY, W, H - GY); c.fill()
        return
    rect(c, 0, GY - 36, W, 36, (*hr('#6e6964', dark), 1))
    rect(c, 0, GY, W, H - GY, (*hr('#3d3a38', dark), 1))
    off = camx % 260
    for x in range(-260, W + 260, 260): rect(c, x - off, GY + 80, 120, 10, (*hr('#b3a16a', dark), .9))
    c.set_source_rgba(0, 0, 0, .25)
    for x in range(-200, W + 200, 200): c.rectangle(x - camx % 200, GY - 36, 3, 36)
    c.fill()

def env_draw(c, env, t, camx=0.0, seed=1):
    """Fundo completo do cenário. camx = deslocamento da câmera (px)."""
    o = is_outro(env)
    import detail as D, tlou
    if env in tlou.ENVS: tlou.ENVS[env](c, t, camx); return
    import r6
    if env in r6.ENVS: r6.ENVS[env](c, t, camx); return
    if env in ('rua', 'rua_sombra', 'rua_outro', 'lanchonete_fora', 'hospital_fora'):
        D.street(c, 'rua' if env in ('lanchonete_fora', 'hospital_fora') else env, t, camx, seed)
        if env == 'lanchonete_fora': D.landmark(c, 'lanchonete', 980 - (camx - 2000) * .0, t)
        if env == 'hospital_fora': D.landmark(c, 'hospital', 960, t)
        return
    if env in ('lanchonete', 'lanchonete_outro'):
        D.diner(c, t, camx, o); return
    if env in ('escola', 'hospital', 'hospital_outro', 'hotel'):
        D.corridor(c, env, t, camx); return
    if False:
        if o: sky(c, '#1a0a08', '#3b1510')
        elif env == 'rua_sombra': sky(c, '#4d4e55', '#76737a')
        else: sky(c, '#8b8d93', '#c6c3bf')
        fc = ENV_FOG[env]
        buildings(c, camx, .25, GY - 60, seed + 7, ['#9a9aa0'] if not o else ['#3a1712'], 300, 600, wins=False, alpha=.45 if not o else .8)
        fog(c, t, GY - 330, .55 if not o else .45, 8, seed, col=fc, camx=camx, par=.3)
        k = .8 if env == 'rua_sombra' else 1
        cols = ['#7b6f66', '#6e6a6b', '#85786a', '#5f5a58', '#8a7f78'] if not o else ['#4a2219', '#3a1a14', '#55281b']
        if env == 'rua_sombra': cols = [h for h in cols]
        buildings(c, camx, .6, GY - 36, seed + 3, cols, 300, 640, outro=o, shops=True, alpha=1 if k == 1 else .85)
        if env == 'lanchonete_fora':
            x = 980 - camx * .6
            rect(c, x - 360, GY - 400, 720, 364, hx('#c9b79a')); rect(c, x - 360, GY - 420, 720, 30, hx('#7b2f25'))
            rect(c, x - 320, GY - 330, 220, 200, hx('#3a4448')); rect(c, x + 100, GY - 330, 220, 200, hx('#3a4448'))
            rect(c, x - 60, GY - 300, 120, 264, hx('#24282b'))
            rr(c, x - 220, GY - 560, 440, 110, 18, hx('#2a2a2c')); text(c, "BELA VISTA", x, GY - 488, 60, (.95, .55, .45, 1), align=.5, spacing=6)
            text(c, "LANCHONETE", x, GY - 440, 26, (.9, .9, .85, 1), align=.5, spacing=8)
        if env == 'hospital_fora':
            x = 960 - camx * .5
            rect(c, x - 520, GY - 760, 1040, 724, hx('#b9b5ad'))
            for fy in range(5):
                for fx in range(9): rect(c, x - 470 + fx * 110, GY - 720 + fy * 130, 60, 80, hx('#3c4246'))
            rect(c, x - 90, GY - 200, 180, 164, hx('#2a2f33')); rect(c, x - 140, GY - 250, 280, 40, hx('#8c2a24'))
            text(c, "HOSPITAL SANTA CLARA", x, GY - 222, 26, (1, 1, 1, 1), align=.5, spacing=3)
        ground_street(c, camx, o)
        for i in range(int((camx - 400) // 700), int((camx + W + 400) // 700) + 1):
            lamp(c, i * 700 + 300 - camx, GY - 20, lit=.0 if not o else .0)
        return
    if env in ('lanchonete', 'lanchonete_outro'):
        rect(c, 0, 0, W, H, hx('#9fb3ab' if not o else '#3a1d16'))
        rect(c, 0, 0, W, 90, hx('#e9e2d4' if not o else '#22100c'))
        off = camx % 640
        for x in range(-640, W + 640, 640):
            xx = x - off
            rect(c, xx + 80, 200, 420, 300, hx('#d9dcdc' if not o else '#140806'))
            fog(c, t, 330, .0, 0, 0, n=0)
            rect(c, xx + 80, 200, 420, 300, (.86, .87, .88, .85) if not o else (.25, .06, .04, .9))
            rect(c, xx + 285, 200, 10, 300, hx('#5a5a5a')); rect(c, xx + 80, 345, 420, 10, hx('#5a5a5a'))
            for k in range(2):
                lx = xx + 290 + k * 0
                c.set_source_rgba(1, .95, .8, .5 if not o else .0); c.arc(xx + 290, 92, 18, 0, math.pi); c.fill()
        rect(c, 0, 520, W, 40, hx('#7b2f25' if not o else '#2a0f0a'))
        # piso xadrez
        rect(c, 0, GY - 40, W, H, hx('#e8e1d2' if not o else '#2a1410'))
        s = 70; off2 = camx % (2 * s)
        for row in range(0, 4):
            for col in range(-2, W // s + 3):
                if (row + col) % 2 == 0: rect(c, col * s - off2 + (row % 2) * 0, GY - 40 + row * s, s, s, hx('#2b2b2e' if not o else '#140a08'))
        if o:
            c.set_source_rgba(.4, .05, .03, .5)
            for k in range(8): c.arc((k * 260 - camx) % (W + 200) - 100, 300 + (k % 3) * 120, 40 + (k % 2) * 30, 0, 2 * math.pi); c.fill()
            for k in range(5):
                xx = (k * 420 + 120 - camx) % (W + 300) - 150
                c.set_source_rgba(.2, .08, .05, 1); c.set_line_width(14)
                for yy in range(0, 520, 40): c.move_to(xx, yy); c.line_to(xx + 30, yy + 20); c.stroke()
        return
    if env in ('escola', 'hospital', 'hospital_outro', 'hotel'):
        wall = {'escola': '#c9c3a6', 'hospital': '#cfd9d2', 'hospital_outro': '#3b1a12', 'hotel': '#7a5a4a'}[env]
        rect(c, 0, 0, W, H, hx(wall))
        rect(c, 0, 0, W, 110, hx('#e6e6e0' if not o else '#140705'))
        rect(c, 0, GY - 300, W, 300, hx({'escola': '#8a9a6a', 'hospital': '#7fa194', 'hospital_outro': '#2a0f0a', 'hotel': '#4a2e26'}[env]))
        if env == 'escola':
            lockers(c, 0, W, GY - 30, camx=camx)
            off = camx % 900
            for x in range(-900, W + 900, 900):
                door_shape(c, x - off + 700, GY - 30)
                rr(c, x - off + 120, 160, 300, 180, 6, hx('#ffffff', .8))
                c.set_source_rgba(.9, .3, .3, .8); c.arc(x - off + 200, 240, 30, 0, 2 * math.pi); c.fill()
                c.set_source_rgba(.3, .5, .9, .8); c.rectangle(x - off + 260, 210, 100, 60); c.fill()
        elif env == 'hotel':
            for x in range(-400, W + 400, 80):
                rect(c, x - camx % 80, 110, 4, GY - 440, hx('#000', .15))
            off = camx % 800
            for x in range(-800, W + 800, 800):
                door_shape(c, x - off + 400, GY - 30)
                rr(c, x - off + 520, 300, 40, 60, 4, hx('#c9a24a'))
                text(c, "320", x - off + 400, GY - 420, 30, (.85, .75, .4, 1), align=.5)
        else:
            off = camx % 700
            for x in range(-700, W + 700, 700):
                door_shape(c, x - off + 300, GY - 30, outro=o)
                rect(c, x - off + 500, GY - 290, 300, 10, hx('#aaa' if not o else '#5a2a1a'))
                # maca
                rect(c, x - off + 520, GY - 140, 220, 20, hx('#ddd' if not o else '#4a3028'))
                rect(c, x - off + 530, GY - 120, 6, 90, hx('#777')); rect(c, x - off + 724, GY - 120, 6, 90, hx('#777'))
                if o:
                    c.set_source_rgba(.45, .05, .03, .7); c.arc(x - off + 620, GY - 150, 30, 0, math.pi); c.fill()
                    c.set_source_rgba(.15, .06, .04, 1); c.set_line_width(8)
                    for yy in range(130, GY - 320, 40): c.move_to(x - off + 100, yy); c.line_to(x - off + 160, yy); c.stroke()
        # piso
        rect(c, 0, GY - 30, W, H, hx({'escola': '#9a8f80', 'hospital': '#bfc6c2', 'hospital_outro': '#1c0b08', 'hotel': '#5a1f1f'}[env]))
        c.set_source_rgba(0, 0, 0, .12)
        for x in range(-120, W + 120, 120): c.rectangle(x - camx % 120, GY - 30, 3, H); c.fill()
        # luzes no teto
        for x in range(-500, W + 500, 500):
            lx = x - camx % 500 + 250
            on = 1.0 if not o else (1.0 if (math.sin(t * 9 + x) > .2) else .2)
            col = (1, .97, .9) if not o else (1, .2, .1)
            rect(c, lx - 80, 104, 160, 14, (*col, .9 * on))
            g = cairo.RadialGradient(lx, 110, 0, lx, 110, 420); g.add_color_stop_rgba(0, *col, .22 * on); g.add_color_stop_rgba(1, *col, 0)
            c.set_source(g); c.arc(lx, 110, 420, 0, 2 * math.pi); c.fill()
        return
    if env == 'escola_telhado':
        sky(c, '#8f9197', '#cfcdca')
        buildings(c, camx, .3, GY - 120, seed + 9, ['#a5a5aa'], 200, 420, wins=False, alpha=.45)
        fog(c, t, GY - 250, .5, 8, seed, camx=camx, par=.3)
        rect(c, 0, GY - 20, W, H, hx('#5c5a58')); rect(c, 0, GY - 40, W, 24, hx('#76726d'))
        x = 1400 - camx * .8
        rect(c, x, GY - 330, 30, 290, hx('#3a3a3a')); rect(c, x + 200, GY - 330, 30, 290, hx('#3a3a3a'))
        rr(c, x - 40, GY - 520, 310, 200, 30, hx('#6d7377'))
        return
    if env == 'lago':
        sky(c, '#9a9ca2', '#d2d0cc')
        rect(c, 0, 560, W, 30, hx('#8e9095', .6))
        g = cairo.LinearGradient(0, 580, 0, H); g.add_color_stop_rgb(0, *hr('#7c8288')); g.add_color_stop_rgb(1, *hr('#3e464c'))
        c.set_source(g); c.rectangle(0, 580, W, H); c.fill()
        c.set_source_rgba(1, 1, 1, .18); c.set_line_width(2)
        for k in range(14):
            y = 620 + k * 32; x = (k * 210 - camx * .8 + t * 10) % (W + 300) - 150
            c.move_to(x, y); c.line_to(x + 120 + k * 6, y); c.stroke()
        fog(c, t, 560, .6, 10, seed, camx=camx, par=.3)
        px = 260 - camx  # píer
        rect(c, px - 400, 690, 900, 26, hx('#5a4636')); 
        for k in range(8): rect(c, px - 380 + k * 120, 716, 16, 120, hx('#3e3026'))
        return
    if env in ('ponte', 'ponte_sol'):
        if env == 'ponte': sky(c, '#7f8188', '#c4c1bd')
        else: sky(c, '#e8a77a', '#f6e1c0')
        if env == 'ponte_sol':
            g = cairo.RadialGradient(1400, 600, 0, 1400, 600, 700); g.add_color_stop_rgba(0, 1, .95, .75, .9); g.add_color_stop_rgba(1, 1, .8, .5, 0)
            c.set_source(g); c.paint()
        col = '#5a5f66' if env == 'ponte' else '#7a5a50'
        x0 = -camx * .7
        c.set_source_rgb(*hr(col)); c.set_line_width(26)
        for k in range(-1, 4):
            bx = x0 + k * 900
            c.move_to(bx, GY - 80); c.curve_to(bx + 200, GY - 560, bx + 700, GY - 560, bx + 900, GY - 80); c.stroke()
            c.set_line_width(8)
            for j in range(1, 9):
                px = bx + j * 100; py = GY - 80 - math.sin(j / 9 * math.pi) * 360
                c.move_to(px, py); c.line_to(px, GY - 80); c.stroke()
            c.set_line_width(26)
        rect(c, 0, GY - 90, W, 30, hx(col)); rect(c, 0, GY - 60, W, 60, hx('#4a4c50' if env == 'ponte' else '#6a4c42'))
        rect(c, 0, GY, W, H, hx('#3a3b3e' if env == 'ponte' else '#5a463e'))
        off = camx % 260
        for x in range(-260, W + 260, 260): rect(c, x - off, GY + 80, 120, 10, hx('#d0b070', .9))
        return
    sky(c, '#8b8d93', '#c6c3bf'); rect(c, 0, GY, W, H, hx('#3d3a38'))

def env_front(c, env, t, camx=0.0, seed=1, amount=1.0):
    """Névoa e partículas em primeiro plano."""
    o = is_outro(env)
    import tlou, r6
    if env in r6.ENVS:
        fog(c, t, GY + 40, .18 * amount, 18, seed + 2, col=r6.FOGC[env], n=4, scale=1.2, camx=camx, par=1.1); return
    if env in tlou.ENVS:
        fog(c, t, GY + 40, .3 * amount, 18, seed + 2, col=tlou.FOGC[env], n=5, scale=1.2, camx=camx, par=1.1)
        if env == 'esgoto':  # água até o joelho, por cima das pernas
            g = cairo.LinearGradient(0, GY - 70, 0, H); g.add_color_stop_rgba(0, .25, .34, .28, .85); g.add_color_stop_rgba(1, .12, .18, .14, .95)
            c.set_source(g); c.rectangle(0, GY - 70, W, H); c.fill()
            c.set_source_rgba(.8, .9, .8, .25); c.set_line_width(2)
            for k in range(14):
                x = (k * 240 - camx + t * 25) % (W + 300) - 150; y = GY - 66 + (k % 4) * 30; c.move_to(x, y); c.line_to(x + 90, y); c.stroke()
        return
    fc = ENV_FOG.get(env, (.84, .84, .85))
    inside = env in ('lanchonete', 'escola', 'hospital', 'hotel')
    if env in ('rua', 'rua_sombra', 'rua_outro') and amount >= .9:
        import detail as D; D.street_foreground(c, env, t, camx, seed)
    if not inside:
        fog(c, t, GY + 40, (.45 if not o else .35) * amount, 22, seed + 2, col=fc, n=6, scale=1.2, camx=camx, par=1.1)
    if env in ('rua', 'rua_sombra', 'lanchonete_fora', 'hospital_fora', 'escola_telhado', 'ponte', 'lago'):
        particles(c, t, 90, seed + 4, (.84, .82, .8))
    if o:
        particles(c, t, 60, seed + 5, (1, .45, .2), size=(1.5, 3), fall=(20, 50), alpha=.7, up=True)
        c.set_source_rgba(.5, .05, .02, .18); c.paint()
    if env == 'ponte_sol':
        particles(c, t, 50, seed + 6, (1, .95, .8), size=(1.5, 3), fall=(8, 20), alpha=.5, up=True)
