"""camera.py: os mesmos movimentos de câmera de camera.js, em Python (Pillow / ffmpeg).

Cada função recebe t (segundos) e devolve um dict T = {s, x, y, rot, fx, fy}:
s = zoom (1 = quadro inteiro), x/y = deslocamento em px no quadro de saída, rot = graus,
fx/fy = ponto focal do zoom (0..1). Função pura do tempo: o mesmo t dá sempre o mesmo quadro.

    from camera import recuo_revelacao, hold_vivo, somar, quadro
    T = somar(recuo_revelacao(t, ini=0, dur=1.7), hold_vivo(t))
    frame = quadro(img, T, 1080, 1920)      # img com folga (overscan) >= 15%
"""
import math

def clamp(v, a=0.0, b=1.0): return min(b, max(a, v))
def prog(t, a, b): return clamp((t - a) / (b - a)) if b > a else float(t >= a)
def lerp(a, b, k): return a + (b - a) * k

PERFIS = {
    "revelacao": lambda x: (1 - math.exp(-x / 0.06)) * math.exp(-x / 0.3),
    "crash": lambda x: x ** 2 * (1 - x) ** 3,
    "acelera": lambda x: math.exp(x / 0.2),
    "creep": lambda x: math.exp(x / 0.45),
    "chicote": lambda x: math.sin(math.pi * x) ** 4,
    "assenta": lambda x: math.exp(-x / 0.25),
    "suave": lambda x: math.sin(math.pi * x) ** 2,
    "linear": lambda x: 1.0,
}
_TAB = {}
def curva(perfil, x):
    if perfil not in _TAB:
        v, n, acc = PERFIS[perfil], 256, [0.0]
        for i in range(1, n + 1): acc.append(acc[-1] + v((i - 0.5) / n))
        _TAB[perfil] = [a / acc[-1] for a in acc]
    tab, f = _TAB[perfil], clamp(x) * 256
    i = int(f)
    return 1.0 if i >= 256 else lerp(tab[i], tab[i + 1], f - i)

NEUTRO = dict(s=1.0, x=0.0, y=0.0, rot=0.0, fx=0.5, fy=0.5)

def mov(t, ini=0, dur=1, perfil="suave", zoom=(1, 1), pan=((0, 0), (0, 0)), rot=(0, 0), foco=(0.5, 0.5)):
    p = curva(perfil, prog(t, ini, ini + dur))
    return dict(s=zoom[0] * (zoom[1] / zoom[0]) ** p, x=lerp(pan[0][0], pan[1][0], p), y=lerp(pan[0][1], pan[1][1], p),
                rot=lerp(rot[0], rot[1], p), fx=foco[0], fy=foco[1])

def somar(*ts):
    r = dict(NEUTRO)
    for b in ts:
        r = dict(s=r["s"] * b.get("s", 1), x=r["x"] + b.get("x", 0), y=r["y"] + b.get("y", 0),
                 rot=r["rot"] + b.get("rot", 0), fx=b.get("fx", r["fx"]), fy=b.get("fy", r["fy"]))
    return r

def _hash(i, seed):
    a = (i * 374761393 + seed * 668265263) & 0xFFFFFFFF
    a = ((a ^ (a >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((a ^ (a >> 16)) & 0xFFFFFFFF) / 4294967296
def ruido(x, seed=1):
    i = math.floor(x); f = x - i; u = f * f * (3 - 2 * f)
    return lerp(_hash(i, seed), _hash(i + 1, seed), u) * 2 - 1

# ---- os movimentos da referência (mesmos nomes e números de camera.js)
def hold_vivo(t, amp=1, seed=7):
    return dict(s=1 + 0.004 * amp * ruido(t * 0.6, seed), x=4 * amp * ruido(t * 0.5, seed + 1),
                y=6 * amp * ruido(t * 0.7, seed + 2), rot=0.4 * amp * ruido(t * 0.55, seed + 3))

def recuo_revelacao(t, ini=0, dur=1.7, de=1.7, para=1, subida=-120, foco=(0.5, 0.45)):
    return mov(t, ini, dur, "revelacao", (de, para), ((0, 0), (0, subida)), foco=foco)

def aproximacao_lenta(t, ini=0, dur=2.7, de=1, para=1.25, foco=(0.5, 0.45)):
    return mov(t, ini, dur, "creep", (de, para), foco=foco)

def empurra_ate_corte(t, ini=0, dur=1.2, de=1, para=2.2, foco=(0.5, 0.4)):
    return mov(t, ini, dur, "acelera", (de, para), foco=foco)

def entrada_assentando(t, ini=0, dur=1.8, sentido="recua", intensidade=1.6, diagonal=(140, 160), foco=(0.5, 0.45)):
    z = (intensidade, 1) if sentido == "recua" else (1 / intensidade ** 0.5, 1)
    return mov(t, ini, dur, "assenta", z, ((-diagonal[0], -diagonal[1]), (0, 0)), foco=foco)

def crash_zoom(t, ini=0, dur=0.78, para=2.6, alvo=(0.5, 0.35)):
    return mov(t, ini, dur, "crash", (1, para), foco=alvo)

def chicote(t, ini=0, dur=0.55, W=1080, dist=0.55, dir=1):
    """-> (plano 'a'|'b', T, blur_px). Corte no pico de velocidade."""
    x01 = prog(t, ini, ini + dur); p = curva("chicote", x01); d = dist * W * 2 * dir
    plano = "a" if p < 0.5 else "b"
    x = d * p if plano == "a" else d * (p - 1)
    return plano, dict(NEUTRO, x=x, y=x * 0.2), PERFIS["chicote"](x01) * 0.06 * W

def tranco(t, tempos, rot=-6, desloc=(120, 60), fps=24):
    for i, t0 in enumerate(tempos):
        if t0 <= t < t0 + 1 / fps:
            k = -0.6 if i % 2 else 1
            return dict(s=1.03, x=desloc[0] * k, y=desloc[1], rot=rot * k)
    return dict(NEUTRO)

def zoom_out_corte(t, corte=0, saida=0.15, entrada=0.2, forca=1.3):
    if t < corte: return "a", mov(t, corte - saida, saida, "acelera", (1, 1 / forca))
    return "b", mov(t, corte, entrada, "assenta", (forca, 1))

def pan_nervoso(t, ini=0, dur=0.3, dist=-150):
    m = mov(t, ini, dur, "linear", pan=((0, 0), (dist, 0)))
    on = 1 if ini <= t <= ini + dur else 0
    m["y"] += on * 6 * ruido(t * 30, 5); m["rot"] = on * 0.5 * ruido(t * 25, 9)
    return m

def recuo_tilt(t, ini=0, dur=0.8, de=1.5, para=1, tilt=-260, rot=2):
    return mov(t, ini, dur, "revelacao", (de, para), ((0, -tilt * 0.3), (0, 0)), (rot, 0))

def tilt_empurra(t, ini=0, tilt=-420, dur_tilt=0.85, dur_push=0.8, push=1.6, foco=(0.5, 0.6)):
    return somar(mov(t, ini, dur_tilt, "suave", pan=((0, 0), (0, tilt))),
                 mov(t, ini + dur_tilt, dur_push, "creep", (1, push), foco=foco))

def recuo_final(t, ini=0, dur=0.95, de=1.3, para=1):
    return mov(t, ini, dur, "suave", (de, para))

def cadencia(t, fps=24):
    return math.floor(t * fps + 1e-6) / fps

# ---- aplicar numa imagem (Pillow)
def quadro(img, T, W, H, folga=1.15, fundo=(0, 0, 0)):
    """Transforma img (centrada, cobrindo o quadro com `folga` de sobra) para o quadro W x H.
    folga 1.15 = 15% de sobra para recuos/chicotes não mostrarem borda."""
    from PIL import Image
    iw, ih = img.size
    base = max(W / iw, H / ih) * folga            # cobre o quadro + folga
    s = base * T["s"]; a = math.radians(T.get("rot", 0))
    fx, fy = T.get("fx", 0.5) * W, T.get("fy", 0.5) * H
    # saída -> origem: inverso de [translate(x,y) . translate(f) . rot . scale(s) . translate(-f)]
    # com a imagem centrada no quadro antes do movimento
    ca, sa = math.cos(a), math.sin(a)
    ox, oy = (W - iw * base) / 2, (H - ih * base) / 2  # posição da imagem já escalada por base
    def inv(px, py):
        px -= T.get("x", 0); py -= T.get("y", 0)
        px -= fx; py -= fy
        qx, qy = (ca * px + sa * py) / T["s"], (-sa * px + ca * py) / T["s"]
        qx += fx; qy += fy
        return (qx - ox) / base, (qy - oy) / base
    x0, y0 = inv(0, 0); x1, y1 = inv(1, 0); x2, y2 = inv(0, 1)
    coef = (x1 - x0, x2 - x0, x0, y1 - y0, y2 - y0, y0)
    return img.transform((W, H), Image.AFFINE, coef, resample=Image.BICUBIC, fillcolor=fundo)
