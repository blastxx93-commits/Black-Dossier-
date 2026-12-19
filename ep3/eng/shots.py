"""Tipos de plano. Cada função desenha um quadro: shot(c, t, d, p, ctx)."""
import math, random, cairo
import chars as C, monsters as M
from scenes import *

F_HAND, F_TYPE, F_HEAD = "Caveat", "Special Elite", "Inter Display"

def zoom(c, z, cx, cy):
    c.translate(cx, cy); c.scale(z, z); c.translate(-cx, -cy)

def companion_t(t, who):  # acelera a passada de quem tem outra escala p/ andar na mesma velocidade
    return t / C.STYLES[who]['scale']

def draw_monster(c, m, x, y, s, t, mode='walk', alpha=1.0, facing=-1, **kw):
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    if m == 'voador': M.voador(c, t, alpha)
    elif m == 'inchado':
        import tlou; tlou.inchado(c, t, mode='walk' if mode in ('walk', 'run') else 'idle', alpha=alpha, throw=kw.get('raise_blade', 0))
    elif m == 'boneca':
        import r6; r6.boneca(c, t, alpha=alpha)
    elif m in ('guarda', 'lider'):
        c.push_group(); C.draw(c, m, 0, 0, 1.0, t, mode='walk' if mode in ('walk', 'run') else 'idle', hold='rifle' if m == 'guarda' else None)
        c.pop_group_to_source(); c.paint_with_alpha(alpha)
    elif m in ('corredor', 'estalador', 'cacador'):
        md = {'corredor': mode, 'estalador': 'sneak' if mode in ('walk', 'run') else 'idle', 'cacador': 'walk' if mode in ('walk', 'run') else 'idle'}[m]
        c.push_group(); C.draw(c, m, 0, 0, 1.0, t, mode=md, emo='determinado', hold='rifle' if m == 'cacador' else None)
        c.pop_group_to_source(); c.paint_with_alpha(alpha)
    else: M.DRAW[m](c, t, mode=mode, alpha=alpha, **kw)
    c.restore()

def red_back_glow(c, x, y, r, a):
    g = cairo.RadialGradient(x, y, 0, x, y, r); g.add_color_stop_rgba(0, .7, .08, .04, a); g.add_color_stop_rgba(1, .7, .08, .04, 0)
    c.set_source(g); c.arc(x, y, r, 0, 2 * math.pi); c.fill()

MON_SCALE = {'rastejante': 1.35, 'enfermeira': 1.45, 'cao': 1.4, 'carrasco': 1.1, 'voador': 1.2, 'corredor': 1.3, 'estalador': 1.3, 'cacador': 1.3, 'inchado': .95, 'boneca': .62, 'guarda': 1.3, 'lider': 1.35}

# ------------------------------------------------------------------ PAISAGEM
def paisagem(c, t, d, p, ctx):
    env = p.get('env', 'rua'); k = t / d
    camx = ctx['camx0'] + 40 * t
    c.save(); zoom(c, lerp(1.0, 1.07, ease(k)), W * .5, H * .55)
    env_draw(c, env, t, camx, 1)
    extras(c, p, t, camx - ctx['camx0'], is_outro(env))
    if p.get('placa'): sign_welcome(c, 1250 - 40 * t, GY - 10)
    if p.get('orelhao'): phone_booth(c, 1180 - 40 * t, GY - 20, ring=1.0, t=t)
    if p.get('carro_lia'):
        car(c, 1050 - 40 * t, GY + 20, 1.6, col='#6a5a4a')
        c.save(); c.translate(1050 - 40 * t + 50, GY - 200); c.set_source_rgba(.9, .72, .12, 1); c.arc(0, 0, 26, 0, 2 * math.pi); c.fill(); c.restore()
    if p.get('voadores'):
        for i in range(3):
            fx = (t * 140 + i * 520) % (W + 600) - 300; fy = 180 + i * 70 + math.sin(t * 1.2 + i) * 30
            draw_monster(c, 'voador', fx, fy, .55, t + i, facing=1, alpha=.85)
    if p.get('lia_some'):
        a = 1 - ease((t - d * .3) / (d * .6))
        if a > 0:
            c.push_group(); C.draw(c, 'lia', 1250, GY + 10, 1.5, t, facing=-1, emo='alivio', talk=0); c.pop_group_to_source(); c.paint_with_alpha(a)
    if env == 'rua_sombra':
        c.set_source_rgba(0, 0, 0, .25); c.paint()
    env_front(c, env, t, camx, 1, amount=1.2 if p.get('cinza') else 1.0)
    if p.get('cinza'): particles(c, t, 160, 77, (.85, .83, .8), size=(2, 6))
    c.restore()

# ------------------------------------------------------------------ ANDA
def anda(c, t, d, p, ctx, run=False):
    env = p.get('env', 'rua'); k = t / d
    mode = 'run' if run else ('sneak' if p.get('devagar') else 'walk')
    olha = p.get('olha') and not run
    t_stop = d * .55
    s = 1.3
    v = C.speed(mode, s)
    # posição do herói na tela (deriva suave) e câmera casando com a passada
    x0, x1 = (560, 760) if not run else (900, 1180)
    walk_t = min(t, t_stop) if olha else t
    sx = lerp(x0, x1, ease(walk_t / d))
    camx = ctx['camx0'] + v * walk_t - (sx - x0)
    c.save(); zoom(c, lerp(1.0, 1.05, ease(k)), sx, GY - 250)
    env_draw(c, env, t, camx, 1)
    extras(c, p, t, camx - ctx['camx0'], is_outro(env))
    if p.get('placa'): sign_welcome(c, 1700 - (camx - ctx['camx0']), GY - 10)
    com = p.get('com')
    hero_mode = 'idle' if (olha and t > t_stop) else mode
    look = math.sin((t - t_stop) * 1.6) if (olha and t > t_stop) else 0
    emo = p.get('emo') or ('medo' if run else ('alerta' if p.get('chiado') else 'normal'))
    # monstro perseguidor
    m = p.get('m')
    if run and m == 'boneca':
        import r6; c.save(); c.translate(1600, GY - 30); c.scale(.5, .5); r6.boneca(c, t); c.restore(); m = None
    if run and m:
        mx = lerp(-260, 330, ease_out(k * 1.2))
        mt = t * (1.6 if m == 'rastejante' else 1.0)
        mmode = 'run' if m in ('cao', 'corredor') else 'walk'
        draw_monster(c, m, mx, GY + 8, MON_SCALE[m] * (.95 if m != 'carrasco' else 1.0), mt, mode=mmode, facing=1)
        if m == 'carrasco':
            c.save(); c.translate(mx, GY + 8); M.sparks(c, -200 * 1.1, 0, t); c.restore()
        if m == 'voador':
            draw_monster(c, 'voador', lerp(-200, sx - 120, ease(k)), 260 + math.sin(t * 2) * 40, .8, t, facing=1)
    if com in C.STYLES:
        cx = sx - 230 if not run else sx + 190
        ct = companion_t(t if hero_mode != 'idle' else t_stop, com)
        C.draw(c, com, cx, GY + 6, s, ct if hero_mode != 'idle' else t, mode=hero_mode, emo=emo if com in ('lia', 'rafa') else 'determinado', look=look * .5)
    if com == 'lia_longe':
        a = .55; c.push_group(); C.draw(c, 'lia', lerp(1500, 1750, k), GY - 60, .75, companion_t(t, 'lia') * .5, mode='walk', back=True); c.pop_group_to_source(); c.paint_with_alpha(a)
    C.draw(c, 'heroi', sx, GY + 10, s, walk_t if hero_mode != 'idle' else t, mode=hero_mode, emo=emo, look=look,
           hold='lanterna' if p.get('lanterna') else None)
    env_front(c, env, t, camx, 1)
    c.restore()

def corre(c, t, d, p, ctx): anda(c, t, d, p, ctx, run=True)

# ------------------------------------------------------------------ CLOSE
def close(c, t, d, p, ctx):
    env = p.get('env', 'rua'); k = t / d; com = p.get('com')
    camx = ctx['camx0'] + 15 * t
    c.save(); zoom(c, lerp(1.0, 1.08, ease(k)), W / 2, H * .45)
    c.save(); zoom(c, 1.25, W / 2, H / 2); env_draw(c, env, t, camx, 1); extras(c, p, t, camx - ctx['camx0'], is_outro(env)); c.restore()
    c.set_source_rgba(*ENV_FOG.get(env, (.8, .8, .8)), .38 if not is_outro(env) else .2); c.paint()
    c.set_source_rgba(0, 0, 0, .18); c.paint()
    emo = p.get('emo', 'normal')
    hx_ = 760 if com else 960
    if com:
        other = com if com in C.STYLES else 'lia'
        sm = C.STYLES[other]['scale']
        C.draw(c, other, 1300, H + 170 - (1 - sm) * 300, 3.0 if sm > .8 else 3.3, t + .5, facing=-1, emo=emo if emo != 'olhos_fechados' else 'triste', look=.2)
    C.draw(c, 'heroi', hx_, H + 170, 3.0, t, emo=emo, look=(.35 if com else 0) + math.sin(t * .5) * .1, hold='radio' if p.get('radio') else None)
    if is_outro(env):
        particles(c, t, 40, 9, (1, .45, .2), size=(1.5, 3), fall=(20, 50), alpha=.6, up=True)
    else:
        particles(c, t, 50, 9, (.85, .83, .8), size=(3, 7), fall=(30, 60), alpha=.35)
    c.restore()
    vignette(c, .5)

# ------------------------------------------------------------------ DIÁLOGO
def dialogo(c, t, d, p, ctx):
    env = p.get('env', 'rua'); k = t / d; com = p.get('com', 'rafa'); fala = p.get('fala', com)
    camx = ctx['camx0'] + 10 * t
    focus = 700 if fala == 'heroi' else 1220
    c.save(); zoom(c, lerp(1.0, 1.1, ease(k)), lerp(W / 2, focus, ease(k)), H * .5)
    c.save(); zoom(c, 1.15, W / 2, H / 2); env_draw(c, env, t, camx, 1); extras(c, p, t, camx - ctx['camx0'], is_outro(env)); c.restore()
    c.set_source_rgba(*ENV_FOG.get(env, (.8, .8, .8)), .25 if not is_outro(env) else .12); c.paint()
    oy = H - 40 - (1 - C.STYLES[com]['scale']) * 160
    C.draw(c, com, 1240, oy, 2.2, t + .4, facing=-1, emo='fala' if fala != 'heroi' else ('triste' if com in ('lia', 'rafa') else 'determinado'),
           talk=1.0 if fala != 'heroi' else 0)
    C.draw(c, 'heroi', 700, H - 40, 2.2, t, emo='normal', talk=1.0 if fala == 'heroi' else 0, look=.3)
    env_front(c, env, t, camx, 1, amount=.6)
    c.restore()
    vignette(c, .45)

# ------------------------------------------------------------------ MONSTRO
def monstro(c, t, d, p, ctx):
    env = p.get('env', 'rua'); k = t / d; m = p.get('m'); modo = p.get('modo', 'revela')
    camx = ctx['camx0'] + 8 * t
    if m == 'voador':
        c.save(); zoom(c, lerp(1.0, 1.08, ease(k)), W / 2, H * .4)
        env_draw(c, env, t, camx, 1)
        for i in range(2 if env != 'lago' else 3):
            ang = t * .5 + i * 2.1
            fx = W / 2 + math.cos(ang) * 600; fy = 300 + math.sin(ang * 1.3) * 120
            draw_monster(c, 'voador', fx, fy, 1.4 if i == 0 else .8, t + i, facing=1 if math.sin(ang) < 0 else -1)
        env_front(c, env, t, camx, 1)
        c.restore(); return
    s = MON_SCALE[m]
    c.save()
    if modo == 'revela':
        zoom(c, lerp(1.0, 1.22, ease(k)), 1150, GY - 260)
        env_draw(c, env, t, camx, 1)
        red_back_glow(c, 1150, GY - 260, 520, .35 * ease(k * 1.5))
        a = ease(t / (d * .3))
        s = s * 1.25
        if m == 'carrasco':
            mx = lerp(1350, 1150, ease(k))
            draw_monster(c, m, mx, GY + 10, s, t, mode='walk', alpha=a, facing=-1)
            c.save(); c.translate(mx, GY + 10); c.scale(-1, 1); M.sparks(c, -200 * s, 0, t); c.restore()
        elif m == 'cao':
            for i in range(3):
                mx = lerp(1900 + i * 220, 900 + i * 260, ease(k))
                draw_monster(c, m, mx, GY + 10 + i * 6, s * (1 - i * .08), t + i * .3, mode='run', alpha=a, facing=-1)
        elif m in ('enfermeira', 'estalador', 'cacador', 'corredor', 'guarda'):
            for i, (xx, sc) in enumerate(((1150, 1.0), (1500, .8), (820, .75))):
                draw_monster(c, m, xx, GY + 10 - (1 - sc) * 80, s * sc, t + i * .7, mode='idle', alpha=a * (1 if i == 0 else .7), facing=-1)
        else:
            draw_monster(c, m, lerp(1300, 1150, ease(k)), GY + 10, s, t, mode='walk', alpha=a, facing=-1)
        env_front(c, env, t, camx, 1, amount=.35)
    elif modo == 'anda':
        zoom(c, lerp(1.0, 1.06, ease(k)), W / 2, GY - 200)
        env_draw(c, env, t, camx, 1)
        for i in range(2):
            draw_monster(c, m, lerp(1500 + i * 300, 700 + i * 300, k), GY + 10 - i * 20, s * (1 - i * .15), t + i, mode='walk', facing=-1, alpha=1 - i * .3)
        env_front(c, env, t, camx, 1)
    else:  # ataca
        zoom(c, lerp(1.05, 1.35, ease(k)), 1000, GY - 300)
        env_draw(c, env, t, camx, 1)
        red_back_glow(c, 1000, GY - 300, 700, .4)
        if m == 'carrasco':
            draw_monster(c, m, 1080, GY + 10, s * 1.15, t, mode='idle', facing=-1, raise_blade=ease(k * 1.3) if k < .75 else ease(1 - (k - .75) * 5))
        else:
            mx = lerp(1500, 900, ease(k))
            draw_monster(c, m, mx, GY + 10, s * 1.15, t, mode='run' if m == 'cao' else 'walk', facing=-1)
            if m == 'cao': draw_monster(c, m, mx + 300, GY + 20, s, t + .4, mode='run', facing=-1)
        env_front(c, env, t, camx, 1, amount=.6)
    c.restore()
    vignette(c, .6)

# ------------------------------------------------------------------ ESCONDE
def esconde(c, t, d, p, ctx):
    env = p.get('env', 'rua'); k = t / d; m = p.get('m'); obj = p.get('obj', 'carro'); sai = p.get('sai')
    camx = ctx['camx0']
    c.save(); zoom(c, lerp(1.0, 1.1, ease(k)), 700, GY - 220)
    env_draw(c, env, t, camx, 1)
    extras(c, p, t, 0, is_outro(env))
    # monstro passando ao fundo (mais longe = menor e mais apagado)
    if m and obj != 'porta':
        if sai: mx = lerp(1250, 2300, ease(k))
        else: mx = lerp(2100, 1100, k)
        fac = 1 if sai else -1
        if m == 'voador':
            draw_monster(c, 'voador', lerp(1800, 900, k), 220 + math.sin(t * 2) * 30, 1.0, t, facing=-1)
        else:
            sc = MON_SCALE[m] * .82
            draw_monster(c, m, mx, GY - 30, sc, t, mode='run' if m == 'cao' else 'walk', facing=fac, alpha=.92)
            if m == 'carrasco':
                c.save(); c.translate(mx, GY - 30); c.scale(fac, 1); M.sparks(c, -200 * sc, 0, t); c.restore()
    if obj == 'balcao' and is_outro(env):
        r = random.Random(3)
        for i in range(int(k * 8)):
            x = r.uniform(900, 1800); y = r.uniform(150, 450)
            c.set_source_rgba(.08, .02, .01, .9); c.set_line_width(5)
            for j in range(3): c.move_to(x + j * 16, y); c.line_to(x + j * 16 + 40, y + 110); c.stroke()
    com = p.get('com')
    emo = 'medo' if not sai else 'alerta'
    if obj == 'porta':
        door_shape(c, 1250, GY - 30, outro=is_outro(env), cracked=k > .45)
        if m == 'cao':
            hit = abs(math.sin(t * 2.2))
            c.push_group(); draw_monster(c, 'cao', 1250 + hit * 40, GY - 260 - hit * 30, .9, t * 2, mode='run', facing=-1); c.pop_group_to_source(); c.paint_with_alpha(.55)
        C.draw(c, 'heroi', 900, GY + 10, 1.35, t, emo='medo', facing=1, look=.6)
        if p.get('com'): C.draw(c, p['com'], 700, GY + 10, 1.35, t + .3, emo='medo', facing=1, look=.6)
    else:
        hxp = 720
        C.draw(c, 'heroi', hxp, GY + 30, 1.35, t, crouch=1.0, emo=emo, look=.8 + math.sin(t * .7) * .15, facing=1)
        if com: C.draw(c, com, hxp - 170, GY + 30, 1.35, t + .3, crouch=1.0, emo='medo', facing=1, look=.8)
        if obj == 'carro': car(c, 860, GY + 70, 1.7, col='#4f5b63')
        elif obj == 'balcao': counter(c, 360, GY + 60, 1000, outro=is_outro(env))
        elif obj == 'cama':
            for lv in range(3):
                rect(c, 780, GY - 40 - lv * 170, 520, 16, hx('#8a8e8c')); rect(c, 790, GY - 70 - lv * 170, 500, 30, hx('#e8ecea'))
            for dx in (780, 1290): rect(c, dx, GY - 520, 12, 560, hx('#6e7270'))
        elif obj == 'armario':
            rect(c, 820, GY - 360, 420, 420, hx('#3f5c72')); rect(c, 840, GY - 340, 380, 12, hx('#000', .3)); rect(c, 840, GY - 310, 380, 12, hx('#000', .3))
    env_front(c, env, t, camx, 1, amount=.7)
    c.restore()
    # batimento: leve pulso escuro nas bordas (sem tremer)
    vignette(c, .55 + .12 * (.5 + .5 * math.sin(t * 7.5)))

# ------------------------------------------------------------------ LANTERNA
def lanterna(c, t, d, p, ctx):
    env = p.get('env', 'hospital_outro'); k = t / d; m = p.get('m'); off = p.get('apagada')
    camx = ctx['camx0'] + (40 * t if off else 10 * t)
    c.save(); zoom(c, lerp(1.0, 1.08, ease(k)), W / 2, GY - 250)
    env_draw(c, env, t, camx, 1)
    hx_ = lerp(420, 900, ease(k)) if off else 420
    if m:
        for i, xx in enumerate((1050, 1400, 1720)):
            draw_monster(c, m, xx - (camx - ctx['camx0']) * (1 if off else 0), GY + 10 - i * 4, MON_SCALE[m] * (1 - i * .06), t + i * .9, mode='idle', facing=-1)
    C.draw(c, 'heroi', hx_, GY + 10, 1.35, t, mode='sneak' if off else 'idle', emo='medo', hold=None if off else 'lanterna', look=.4)
    if off and p.get('com'): C.draw(c, p['com'], hx_ - 170, GY + 10, 1.35, companion_t(t, p['com']), mode='sneak', emo='medo')
    c.restore()
    # escuridão com recorte do cone de luz
    c.save()
    c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    c.rectangle(0, 0, W, H)
    if not off:
        lx, ly = 520, GY - 248
        flick = 1 if (t % 2.7) > .08 else .3
        c.move_to(lx, ly); c.line_to(W + 200, ly - 420); c.line_to(W + 200, ly + 380); c.close_path()
        c.set_source_rgba(0, 0, 0, .9 if flick == 1 else .96); c.fill()
        g = cairo.LinearGradient(lx, ly, W, ly); g.add_color_stop_rgba(0, 1, .95, .8, .25 * flick); g.add_color_stop_rgba(1, 1, .95, .8, 0)
        c.set_fill_rule(cairo.FILL_RULE_WINDING)
        c.move_to(lx, ly); c.line_to(W + 200, ly - 420); c.line_to(W + 200, ly + 380); c.close_path(); c.set_source(g); c.fill()
    else:
        c.set_source_rgba(0, 0, 0, .8); c.fill()
        red_back_glow(c, W / 2, 120, 900, .25 + .1 * math.sin(t * 3))
    c.restore()
    # personagem continua visível (luz de recorte), mesmo no escuro
    c.save(); zoom(c, lerp(1.0, 1.08, ease(k)), W / 2, GY - 250)
    c.push_group()
    C.draw(c, 'heroi', hx_, GY + 10, 1.35, t, mode='sneak' if off else 'idle', emo='medo', hold=None if off else 'lanterna', look=.4)
    if off and p.get('com'): C.draw(c, p['com'], hx_ - 170, GY + 10, 1.35, companion_t(t, p['com']), mode='sneak', emo='medo')
    c.pop_group_to_source(); c.paint_with_alpha(.75)
    c.restore()
    vignette(c, .6)

# ------------------------------------------------------------------ SIRENE
def _siren_pole(c, x, y, t, a=1.0):
    rect(c, x - 9, y - 560, 18, 560, (.16, .16, .18, a)); rr(c, x - 60, y - 620, 120, 70, 10, (.2, .2, .23, a))
    for i in range(4):
        r_ = (t * 300 + i * 170) % 680
        c.set_source_rgba(.9, .3, .25, max(0, .7 - r_ / 680) * a); c.set_line_width(6); c.arc(x, y - 585, r_, 0, 2 * math.pi); c.stroke()

def sirene(c, t, d, p, ctx):
    fim = p.get('fim'); k = t / d
    camx = ctx['camx0']
    a_env, b_env = ('rua_outro', 'ponte_sol') if fim else ('rua', 'rua_outro')
    c.save(); zoom(c, lerp(1.0, 1.06, ease(k)), W / 2, H / 2)
    env_draw(c, a_env, t, camx, 1)
    if not fim: _siren_pole(c, 1300, GY - 20, t)
    env_front(c, a_env, t, camx, 1)
    R = ease((t - d * .3) / (d * .6)) * 2400
    if R > 0:
        c.save(); c.arc(1300, GY - 600, R, 0, 2 * math.pi); c.clip()
        env_draw(c, b_env, t, camx, 1)
        if not fim: _siren_pole(c, 1300, GY - 20, t, .8)
        env_front(c, b_env, t, camx, 1)
        c.restore()
        c.set_source_rgba(1, .5, .3, .5 if not fim else .3); c.set_line_width(10); c.arc(1300, GY - 600, R, 0, 2 * math.pi); c.stroke()
    c.restore()
    vignette(c, .5)

# ------------------------------------------------------------------ TÍTULO
def titulo(c, t, d, p, ctx):
    k = t / d; dia = int(p.get('dia', 1)); hora = p.get('hora', '')
    c.set_source_rgb(.06, .055, .06); c.paint()
    fog(c, t, H * .5, .12, 30, 5, col=(.6, .6, .62), n=8, scale=1.4)
    fog(c, t, H * .8, .1, -20, 6, col=(.6, .6, .62), n=6, scale=1.2)
    particles(c, t, 70, 3, (.8, .78, .75), alpha=.4)
    if p.get('fim'):
        a = ease(t / .8)
        text(c, "OBRIGADO POR ASSISTIR", W / 2, 330, 40, (.85, .82, .78, a), font=F_HEAD, align=.5, spacing=10)
        text(c, "DIA 1", W / 2, 560, 200, (.85, .25, .2, a), font=F_HEAD, align=.5, spacing=12)
        b = ease((t - 2.0) / .6)
        rr(c, W / 2 - 260, 700, 520, 110, 55, (.8, .12, .1, b))
        text(c, "INSCREVA-SE", W / 2, 773, 50, (1, 1, 1, b), font=F_HEAD, align=.5, spacing=6)
        return
    sc = lerp(1.35, 1.0, ease_out(t / .55)); a = ease(t / .35)
    c.save(); c.translate(W / 2, 560); c.scale(sc, sc)
    text(c, "DIA", 0, -190, 64, (.85, .82, .78, a), font=F_HEAD, align=.5, spacing=24)
    text(c, str(dia), 0, 110, 330, (.86, .24, .18, a), font=F_HEAD, align=.5)
    c.restore()
    w = 520 * ease((t - .3) / .5)
    rect(c, W / 2 - w / 2, 720, w, 5, (.86, .24, .18, 1))
    n = int(max(0, t - .5) * 16)
    text(c, hora[:n], W / 2, 800, 48, (.9, .87, .82, 1), font="JetBrains Mono", bold=False, align=.5, spacing=6)
    falta = 30 - dia
    if 0 < falta and t > 1.2:
        text(c, f"faltam {falta} dias", W / 2, 870, 30, (.6, .58, .55, ease((t - 1.2) / .5)), font=F_TYPE, bold=False, align=.5)
    vignette(c, .7)

# ------------------------------------------------------------------ REGRA
def _icon(c, kind, t):
    import tlou, r6
    if r6.icon(c, kind, t) or tlou.icon(c, kind, t): return
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    ink = (.86, .24, .18)
    if kind == 'radio':
        rr(c, -90, -120, 180, 240, 18, (.85, .82, .76, 1)); rect(c, 50, -200, 12, 90, (.85, .82, .76, 1))
        for i in range(5): rect(c, -60, -90 + i * 28, 120, 12, (.2, .18, .17, 1))
        for kk in range(3):
            r_ = 140 + kk * 40 + (t * 60) % 40; c.set_source_rgb(*ink); c.set_line_width(6)
            c.arc(0, 0, r_, -.6, .6); c.stroke(); c.arc(0, 0, r_, math.pi - .6, math.pi + .6); c.stroke()
    elif kind == 'sirene':
        rect(c, -10, -40, 20, 220, (.85, .82, .76, 1)); rr(c, -70, -110, 140, 80, 14, (.85, .82, .76, 1))
        for kk in range(3):
            r_ = 100 + kk * 50 + (t * 80) % 50; c.set_source_rgba(*ink, .8); c.set_line_width(6); c.arc(0, -70, r_, -2.6, -.5); c.stroke()
    elif kind == 'telefone':
        c.set_source_rgb(.85, .82, .76); c.set_line_width(34)
        c.arc(0, 40, 120, math.pi * 1.1, math.pi * 1.9); c.stroke()
        rr(c, -150, -10, 80, 60, 14, (.85, .82, .76, 1)); rr(c, 70, -10, 80, 60, 14, (.85, .82, .76, 1))
        c.set_source_rgb(*ink); c.set_line_width(14); c.move_to(-170, -170); c.line_to(170, 170); c.stroke()
    elif kind == 'olho':
        c.set_source_rgb(.85, .82, .76); c.save(); c.scale(1, .55); c.arc(0, 0, 160, 0, 2 * math.pi); c.restore(); c.fill()
        c.set_source_rgb(.12, .1, .1); c.arc(math.sin(t * 2) * 50, 0, 55, 0, 2 * math.pi); c.fill()
        c.set_source_rgb(*ink); c.set_line_width(6)
        for kk in range(3): c.move_to(-220 - kk * 20, -40 + kk * 40); c.line_to(-180 - kk * 20, -40 + kk * 40); c.stroke()
    elif kind == 'lamina':
        c.set_source_rgb(.85, .82, .76); c.move_to(-160, -60); c.line_to(140, -100); c.line_to(170, 30); c.line_to(-160, 40); c.close_path(); c.fill()
        rect(c, -230, -20, 80, 30, (.45, .35, .25, 1))
        c.set_source_rgb(*ink); c.set_line_width(5)
        for kk in range(6): c.move_to(-170 + kk * 60, 80); c.line_to(-130 + kk * 60, 80); c.stroke()
    elif kind == 'lanterna':
        rr(c, -170, -30, 170, 60, 12, (.85, .82, .76, 1)); c.set_source_rgb(.85, .82, .76); c.move_to(0, -40); c.line_to(40, -60); c.line_to(40, 60); c.line_to(0, 40); c.close_path(); c.fill()
        c.set_source_rgba(1, .95, .7, .35); c.move_to(40, -60); c.line_to(220, -150); c.line_to(220, 150); c.line_to(40, 60); c.close_path(); c.fill()
        c.set_source_rgb(*ink); c.set_line_width(14); c.move_to(-200, -170); c.line_to(220, 170); c.stroke()

def regra(c, t, d, p, ctx):
    n = p.get('n', '1'); txt = p.get('texto', '')
    c.set_source_rgb(*hr('#1b1311')); c.paint()
    c.set_source_rgba(.6, .3, .2, .1); c.set_line_width(1)
    for x in range(0, W, 60): c.move_to(x, 0); c.line_to(x, H)
    for y in range(0, H, 60): c.move_to(0, y); c.line_to(W, y)
    c.stroke()
    sc = lerp(1.6, 1.0, ease_out(t / .4)); a = ease(t / .25)
    c.save(); c.translate(560, 330); c.scale(sc, sc); c.rotate(-.04)
    rr(c, -330, -90, 660, 150, 10, (.86, .24, .18, .12 * a))
    c.set_source_rgba(.86, .24, .18, a); c.set_line_width(6); C.rrect(c, -330, -90, 660, 150, 10); c.stroke()
    text(c, f"REGRA Nº {n}", 0, 20, 92, (.86, .24, .18, a), font=F_HEAD, align=.5, spacing=8)
    c.restore()
    c.save(); c.translate(560, 720); c.scale(1.2, 1.2); _icon(c, p.get('icone', 'radio'), t); c.restore()
    lines = wrap(c, txt, 64, F_TYPE, 760)
    shown = int(max(0, t - .5) * 38)
    y = 560 - len(lines) * 40
    for ln in lines:
        part = ln[:max(0, shown)]; shown -= len(ln)
        text(c, part, 1080, y, 64, (.93, .9, .84, 1), font=F_TYPE, bold=False)
        y += 92
    vignette(c, .6)

# ------------------------------------------------------------------ MAPA
LOC = {'zq': (520, 860), 'metro': (760, 700), 'shopping': (980, 600), 'ponte': (1120, 470), 'floresta': (1260, 360),
       'neve': (1420, 250), 'represa': (1560, 120), 'centro': (700, 640)}
NAMES = {'zq': 'ZONA DE QUARENTENA', 'metro': 'METRÔ', 'shopping': 'SHOPPING', 'ponte': 'PONTE DO RIO', 'floresta': 'FLORESTA',
         'neve': 'MONTANHA', 'represa': 'REPRESA', 'centro': ''}
START = 'zq'

def map_draw(c, t, foco=None, k=1.0, paper=False):
    bg = (.83, .77, .64) if paper else hr('#16120f')
    ink = (.25, .2, .16) if paper else (.75, .68, .58)
    c.set_source_rgb(*bg); c.paint()
    if not paper:
        c.set_source_rgba(.6, .4, .3, .09); c.set_line_width(1)
        for x in range(0, W, 48): c.move_to(x, 0); c.line_to(x, H)
        for y in range(0, H, 48): c.move_to(0, y); c.line_to(W, y)
        c.stroke()
    # lago
    c.set_source_rgba(.35, .45, .55, .55); c.save(); c.translate(560, 330); c.scale(1.6, 1); c.arc(0, 0, 130, 0, 2 * math.pi); c.restore(); c.fill()
    # rio/ponte
    c.set_source_rgba(.35, .45, .55, .5); c.set_line_width(40); c.move_to(300, 110); c.curve_to(800, 160, 1300, 90, 1700, 140); c.stroke()
    # ruas
    c.set_source_rgba(*ink, .55); c.set_line_width(10)
    for y in (240, 430, 600, 760): c.move_to(420, y); c.line_to(1500, y + 20); c.stroke()
    for x in (620, 760, 980, 1230, 1400): c.move_to(x, 140); c.line_to(x + 20, 900); c.stroke()
    c.set_line_width(16); c.move_to(1080, 130); c.line_to(1080, 30); c.stroke()
    # zona proibida
    if foco == 'centro':
        c.set_source_rgba(.86, .24, .18, .25 * ease(k * 2)); c.arc(1000, 620, 150 * ease(k * 2), 0, 2 * math.pi); c.fill()
        c.set_source_rgba(.86, .24, .18, .9); c.set_line_width(5); c.arc(1000, 620, 150 * ease(k * 2), 0, 2 * math.pi); c.stroke()
    for key, (x, y) in LOC.items():
        if not NAMES[key]: continue
        c.set_source_rgba(*ink, 1); c.arc(x, y, 12, 0, 2 * math.pi); c.fill()
        text(c, NAMES[key], x + 22, y + 10, 26, (*ink, 1), font=F_HEAD)
    if foco and foco in LOC and foco != 'centro':
        sx, sy = LOC[START]; ex, ey = LOC[foco]
        # rota pontilhada animada
        c.set_source_rgba(.86, .24, .18, 1); c.set_line_width(6); c.set_dash([18, 12])
        kk = ease(k * 1.4)
        c.move_to(sx, sy); c.line_to(lerp(sx, ex, kk), lerp(sy, ey, kk)); c.stroke(); c.set_dash([])
        pr = 26 + 10 * math.sin(t * 5)
        c.set_source_rgba(.86, .24, .18, .9); c.set_line_width(5); c.arc(ex, ey, pr, 0, 2 * math.pi); c.stroke()
        c.arc(ex, ey, pr + 22, 0, 2 * math.pi); c.set_source_rgba(.86, .24, .18, .35); c.stroke()

def mapa(c, t, d, p, ctx):
    k = t / d; foco = p.get('foco')
    fx, fy = LOC.get(foco, (W / 2, H / 2))
    c.save(); zoom(c, lerp(1.0, 1.35, ease(k)), lerp(W / 2, fx, ease(k)), lerp(H / 2, fy, ease(k)))
    map_draw(c, t, foco, k)
    c.restore()
    vignette(c, .55)

# ------------------------------------------------------------------ OBJETO
def _table(c, t):
    g = cairo.LinearGradient(0, 0, 0, H); g.add_color_stop_rgb(0, *hr('#3a2a20')); g.add_color_stop_rgb(1, *hr('#24180f'))
    c.set_source(g); c.paint()
    c.set_source_rgba(0, 0, 0, .18); c.set_line_width(2)
    for y in range(20, H, 46): c.move_to(0, y); c.curve_to(W * .3, y + 8, W * .6, y - 8, W, y + 4); c.stroke()

def _paper(c, w, h, col=(.93, .9, .82)):
    c.set_source_rgba(0, 0, 0, .35); c.rectangle(-w / 2 + 14, -h / 2 + 18, w, h); c.fill()
    c.set_source_rgb(*col); c.rectangle(-w / 2, -h / 2, w, h); c.fill()

def _handwrite(c, lines, x, y, size, t, start=.4, cps=18, col=(.15, .18, .35), font=F_HAND, lh=1.25):
    shown = int(max(0, t - start) * cps)
    for ln in lines:
        part = ln[:max(0, shown)]; shown -= len(ln)
        text(c, part, x, y, size, (*col, 1), font=font, bold=False); y += size * lh

def radio_big(c, t, lvl, voz):
    rr(c, -230, -330, 460, 620, 40, (.16, .16, .18, 1))
    rr(c, -230, -330, 460, 40, 20, (.24, .24, .27, 1))
    rect(c, 140, -520, 22, 200, (.22, .22, .24, 1))
    for i in range(8): rr(c, -170, -250 + i * 34, 340, 18, 9, (.08, .08, .09, 1))
    rr(c, -170, 60, 340, 110, 10, (.1, .14, .1, 1))
    if voz:
        c.set_source_rgb(.4, .95, .5); c.set_line_width(4); c.move_to(-160, 115)
        for i in range(60):
            x = -160 + i * 5.4; amp = (math.sin(t * 9 + i * .7) * math.sin(t * 2.3 + i * .15)) * 40
            c.line_to(x, 115 + amp)
        c.stroke()
    else:
        c.set_source_rgba(.4, .95, .5, .8 if lvl else .25); c.set_line_width(3); c.move_to(-160, 115)
        r = random.Random(int(t * 24))
        for i in range(60): c.line_to(-160 + i * 5.4, 115 + (r.uniform(-1, 1) * 40 * lvl / 3 if lvl else 0))
        c.stroke()
    on = lvl > 0 and (int(t * (4 + lvl * 4)) % 2 == 0)
    c.set_source_rgb(*((.95, .2, .12) if on else (.35, .1, .08))); c.arc(-150, 230, 16, 0, 2 * math.pi); c.fill()
    if on:
        g = cairo.RadialGradient(-150, 230, 0, -150, 230, 110); g.add_color_stop_rgba(0, 1, .25, .1, .55); g.add_color_stop_rgba(1, 1, .25, .1, 0)
        c.set_source(g); c.arc(-150, 230, 110, 0, 2 * math.pi); c.fill()
    c.set_source_rgb(.3, .3, .33); c.arc(130, 230, 34, 0, 2 * math.pi); c.fill()
    if lvl > 0:
        for kk in range(lvl + 1):
            rr_ = 300 + kk * 60 + (t * 140) % 60
            c.set_source_rgba(.95, .9, .85, max(0, .55 - kk * .12)); c.set_line_width(5)
            for side in (-1, 1):
                c.move_to(side * rr_, -200)
                for j in range(12): c.line_to(side * (rr_ + (14 if j % 2 else -14)), -200 + j * 36)
                c.stroke()

def drawing_kid(c, t, final=False):
    _paper(c, 900, 640, (.97, .96, .92))
    c.set_source_rgb(.95, .75, .2); c.arc(300, -200, 60, 0, 2 * math.pi); c.fill()
    c.set_source_rgb(.35, .35, .4); c.set_line_width(10)
    c.move_to(-400, 120); c.curve_to(-250, -80, -50, -80, 50, 120); c.stroke()
    c.move_to(50, 120); c.curve_to(150, -80, 300, -80, 400, 120); c.stroke()
    c.move_to(-420, 120); c.line_to(420, 120); c.stroke()
    figs = [(-200, '#b8863b'), (-80, '#33475e'), (40, '#e3b51f')]
    for i, (x, col) in enumerate(figs):
        xx = x + (220 if (final and i == 2) else 0)
        c.set_source_rgb(.15, .15, .15); c.arc(xx, 20, 18, 0, 2 * math.pi); c.fill()
        c.set_source_rgb(*hr(col)); c.rectangle(xx - 14, 38, 28, 46); c.fill()
        c.set_source_rgb(.15, .15, .15); c.set_line_width(5); c.move_to(xx - 8, 84); c.line_to(xx - 12, 116); c.move_to(xx + 8, 84); c.line_to(xx + 12, 116); c.stroke()
    if final:
        c.set_source_rgba(.86, .24, .18, .8); c.set_line_width(5); c.move_to(150, 0); c.line_to(240, 0); c.line_to(225, -14); c.move_to(240, 0); c.line_to(225, 14); c.stroke()
    text(c, "eu, você e o moço", -300, 260, 40, (.3, .3, .5, 1), font=F_HAND, bold=False)

def objeto(c, t, d, p, ctx):
    k = t / d; obj = p.get('obj', 'radio')
    _table(c, t)
    c.save(); c.translate(W / 2, H / 2 + 30); s = lerp(1.0, 1.08, ease(k)); c.scale(s, s); c.rotate(math.sin(t * .4) * .015 - .02)
    import r6
    if r6.obj(c, obj, t, p): pass
    elif obj == 'scanner':
        import tlou; c.scale(1.1, 1.1); tlou.scanner(c, t, p.get('verde', '0'))
    elif obj == 'radio': c.scale(1.02, 1.02); radio_big(c, t, int(p.get('chiado', 0)), p.get('voz'))
    elif obj == 'caderno':
        lines = p.get('texto', '').split('/')
        _paper(c, 1180, 820, (.95, .93, .86)); rect(c, -4, -410, 8, 820, (.75, .7, .6, 1))
        c.set_source_rgba(.4, .55, .8, .35); c.set_line_width(2)
        for y in range(-330, 400, 62): c.move_to(-580, y); c.line_to(580, y); c.stroke()
        c.set_source_rgba(.85, .3, .3, .5); c.move_to(-500, -410); c.line_to(-500, 410); c.stroke()
        _handwrite(c, lines, -470, -280, 62, t, cps=20, lh=1.0)
    elif obj == 'mapa':
        c.scale(.62, .62); c.translate(-W / 2, -H / 2); map_draw(c, t, paper=True)
    elif obj == 'desenho': c.scale(1.1, 1.1); drawing_kid(c, t, p.get('final'))
    elif obj == 'bilhete':
        c.rotate(.04); _paper(c, 900, 520, (.97, .95, .88))
        _handwrite(c, p.get('texto', '').split('/'), -390, -160, 62, t, cps=20, lh=1.1, col=(.2, .2, .3))
    elif obj == 'ficha':
        _paper(c, 1000, 700, (.9, .88, .8)); rect(c, -500, -350, 1000, 70, (.75, .2, .18, 1))
        text(c, "HOSPITAL SANTA CLARA — ARQUIVO", -470, -302, 34, (1, 1, 1, 1), font=F_TYPE, bold=False)
        _handwrite(c, p.get('texto', '').split('/'), -460, -180, 52, t, cps=22, lh=1.6, col=(.12, .12, .14), font=F_TYPE)
        if t > 2.2:
            c.set_source_rgba(.1, .1, .15, .85); c.set_line_width(7); r = random.Random(4)
            n = min(14, int((t - 2.2) * 10))
            c.move_to(-200, 20)
            for i in range(n): c.line_to(-180 + i * 30 + r.uniform(-10, 10), -10 + r.uniform(-25, 25))
            c.stroke()
    elif obj == 'placa':
        rr(c, -520, -170, 1040, 340, 20, (.86, .88, .86, 1)); rr(c, -500, -150, 1000, 300, 14, (.2, .42, .36, 1))
        text(c, p.get('texto', ''), 0, 50, 150, (1, 1, 1, 1), font=F_HEAD, align=.5, spacing=10)
    elif obj == 'quepe':
        c.scale(2.2, 2.2); c.set_source_rgb(*hr('#1f2b3a')); c.move_to(-120, 40); c.curve_to(-110, -90, 110, -90, 120, 40); c.close_path(); c.fill()
        rect(c, -130, 30, 280, 26, (.08, .08, .1, 1)); c.set_source_rgb(.08, .08, .1); c.move_to(60, 56); c.curve_to(120, 60, 170, 70, 190, 56); c.line_to(150, 40); c.fill()
        c.set_source_rgb(.85, .72, .3); c.arc(0, -10, 14, 0, 2 * math.pi); c.fill()
    c.restore()
    vignette(c, .65)

SHOTS = dict(paisagem=paisagem, anda=anda, corre=corre, close=close, dialogo=dialogo, monstro=monstro, esconde=esconde,
             lanterna=lanterna, sirene=sirene, titulo=titulo, regra=regra, mapa=mapa, objeto=objeto)

# ------------------------------------------------------------------ OBJETOS CITADOS NA NARRAÇÃO
import detail as D

def extras(c, p, t, scroll, outro=False):
    """p['x'] = 'item[@x],item...'. scroll = quanto o chão andou desde o início do plano."""
    if not p.get('x'): return
    for it in p['x'].split(','):
        name, _, pos = it.partition('@')
        x0 = float(pos) if pos else {'carro_capotado': 1150, 'cartaz': 1150, 'onibus': 1250, 'cabine': 1300, 'barco': 1000}.get(name, 1250)
        if name == 'carro_capotado': D.flipped_car_scene(c, x0 - scroll, GY + 60, t, 1.5)
        elif name == 'carros': D.abandoned_cars(c, scroll, t, outro=outro)
        elif name == 'cartaz': D.poster_window(c, x0 - scroll * .6, GY - 36, 1.0)
        elif name == 'barco':
            bx = x0 - scroll; by = 770 + math.sin(t * 1.3) * 6
            c.set_source_rgb(*hr('#6a4a32')); c.move_to(bx - 230, by - 40); c.line_to(bx + 230, by - 40); c.line_to(bx + 170, by + 30); c.line_to(bx - 180, by + 30); c.close_path(); c.fill()
            rect(c, bx - 230, by - 48, 460, 12, hx('#8a6a48')); c.set_source_rgb(.3, .22, .15); c.set_line_width(8); c.move_to(bx - 60, by - 40); c.line_to(bx - 200, by + 60); c.stroke()
        elif name in ('onibus', 'cabine', 'orelhao', 'placa'): D.landmark(c, name, x0 - scroll, t, outro)
        else:
            import tlou, r6; r6.extra(c, name, x0, t, scroll); tlou.extra(c, name, x0, t, scroll)

# ------------------------------------------------------------------ ACORDA (carro capotado)
def acorda(c, t, d, p, ctx):
    env = p.get('env', 'rua'); k = t / d; camx = ctx['camx0']
    c.save(); zoom(c, lerp(1.12, 1.0, ease(k)), 820, GY - 180)
    env_draw(c, env, t, camx, 1)
    out = ease((t - d * .25) / (d * .35))      # rasteja para fora
    up = ease((t - d * .6) / (d * .2))         # levanta
    hxp = lerp(760, 470, out)
    C.draw(c, 'heroi', hxp, GY + 70, 1.4, t, crouch=1 - up * .9, emo='confuso' if up < 1 else 'alerta',
           look=-.4 + up * .3 + (math.sin(t * 1.3) * .4 if up >= 1 else 0), facing=-1)
    D.flipped_car_scene(c, 920, GY + 70, t, 1.55)
    env_front(c, env, t, camx, 1, amount=.6)
    c.restore()
    # olhos abrindo (pálpebras) no começo
    o = ease((t - .15) / .5) if t < .9 else ease((t - 1.1) / .4)
    if t < 1.5:
        lid = (1 - o) * H / 2 if not (.65 < t < 1.1) else H / 2 * (1 - ease((1.1 - t) / .45))
        rect(c, 0, 0, W, lid, (0, 0, 0, 1)); rect(c, 0, H - lid, W, lid, (0, 0, 0, 1))
    vignette(c, .6)

SHOTS['acorda'] = acorda

import tlou as _t
ENV_FOG.update(_t.FOGC)

import r6 as _r
ENV_FOG.update(_r.FOGC)
