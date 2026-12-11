"""S13 Gojo vs Agujero Negro (ESTUDO). Identity: deep-space HUD — Audiowide captions in 3-word lines
(white, active word electric violet with glow), cyan/violet grade, parallax star layers, spiral infall
particles, Infinity shield rings, gravity-warp zoom transitions."""
import math, random
from PIL import Image, ImageDraw, ImageFilter
from engine import W, H, bg, sprite_at, paste_sprite, text_layer, place, ease, back

ROOT = "/home/user/Black-Dossier-/shorts"
D = f"{ROOT}/s13-gojo-vs-agujero-negro"
WORDS = f"{D}/narration/words.json"
DUR = 31.4
VIGNETTE = 0.6
F = "/tmp/claude-0/s/683700505724/scratchpad/fonts/Audiowide.ttf"
HOLE, HORIZON = f"{D}/img/P1_espacio.png", f"{D}/img/P2_horizonte.png"
CYAN, VIO, WHITE = (120, 230, 255, 255), (190, 110, 255, 255), (255, 255, 255, 255)
CUTS = [0, 3.3, 10.1, 12.6, 17.7, 21.6, 24.8, 27.9, DUR]

random.seed(9)
STARS = [(random.random() * W, random.random() * H, random.choice([1, 2, 3])) for _ in range(160)]
PART = [(random.uniform(0, 6.28), random.uniform(300, 1100), random.uniform(0.2, 1)) for _ in range(120)]


def starfield(fr, t, speed=1.0):
    L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for x, y, z in STARS:
        xx = (x + t * 14 * z * speed) % W; yy = (y + t * 6 * z * speed) % H
        b = 120 + 45 * z; r = z * 0.9
        d.ellipse([xx - r, yy - r, xx + r, yy + r], fill=(b, b, 255, 220))
    fr.alpha_composite(L)


def infall(fr, t, cx, cy, col=(255, 190, 120)):
    L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for a0, r0, sp in PART:
        k = (t * 0.25 * sp + r0 / 1100) % 1
        r = r0 * (1 - k) + 30; a = a0 + k * 6 * sp
        x, y = cx + r * math.cos(a), cy + r * math.sin(a) * 0.45
        s = 2 + 3 * sp
        d.ellipse([x - s, y - s, x + s, y + s], fill=col + (int(255 * (1 - k)),))
    fr.alpha_composite(L.filter(ImageFilter.GaussianBlur(1)))


def shield(fr, t, cx, cy, r=520, strength=1.0):
    L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for i in range(4):
        rr = r + 40 * i + 18 * math.sin(t * 3 + i)
        d.ellipse([cx - rr, cy - rr * 1.25, cx + rr, cy + rr * 1.25], outline=(110, 220, 255, int(170 * strength / (i + 1))), width=10 - 2 * i)
    fr.alpha_composite(L.filter(ImageFilter.GaussianBlur(4)))
    fr.alpha_composite(L)


def stamp(fr, ctx, t, t0, txt, cx, cy, size=100, col=WHITE, glow=(80, 200, 255, 255), t1=99):
    if t < t0 or t > t1: return
    s = back((t - t0) / 0.35)
    L = text_layer(ctx, txt, F, size, col, (10, 10, 40), 7, scale=max(0.05, s), glow=glow, shadow=False)
    place(fr, L, cx, cy)


def caption(fr, ctx, t, words):
    i = next((k for k, w in enumerate(words) if w["s"] - 0.03 <= t < (words[k + 1]["s"] if k + 1 < len(words) else w["e"] + 0.5)), None)
    if i is None or t > words[-1]["e"] + 0.6: return
    g = i - i % 3; grp = words[g:g + 3]
    f = ctx.font(F, 74)
    parts = [w["w"].upper() for w in grp]
    d0 = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    widths = [d0.textlength(p, font=f) for p in parts]
    gap = 26; total = sum(widths) + gap * (len(parts) - 1)
    sc = min(1.0, 980 / total)
    x = W / 2 - total * sc / 2; y = 1560
    for k, p in enumerate(parts):
        act = g + k == i
        col = VIO if act else WHITE
        L = text_layer(ctx, p, F, 74 * sc * (1.12 if act else 1), col, (8, 6, 30), 6,
                       glow=(150, 70, 255, 255) if act else None, shadow=True)
        place(fr, L, x + widths[k] * sc / 2, y - (8 if act else 0))
        x += (widths[k] + gap) * sc


def frame(t, ctx, words):
    fr = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    if t < 3.3:  # intro
        u = t / 3.3
        fr.paste(bg(HOLE, 1.0 + 0.15 * u, 0, -0.1, rot=4 * u), (0, 0)); starfield(fr, t)
        paste_sprite(fr, sprite_at("G1_base", t, 0, 80), W / 2, 1880 + 20 * math.sin(t * 2), 1100 + 200 * ease(u))
        stamp(fr, ctx, t, 0.3, "GOJO", W / 2, 290, 150, WHITE)
        stamp(fr, ctx, t, 1.3, "VS", W / 2, 420, 70, CYAN)
        stamp(fr, ctx, t, 1.8, "AGUJERO NEGRO", W / 2, 530, 92, VIO, (150, 70, 255, 255))
    elif t < 10.1:  # black hole facts
        u = (t - 3.3) / 6.8
        fr.paste(bg(HOLE, 1.0 + 0.6 * ease(u), 0, -0.35, rot=12 * u), (0, 0)); starfield(fr, t, 2)
        infall(fr, t, W / 2, 620)
        stamp(fr, ctx, t, 5.3, "NI LA LUZ ESCAPA", W / 2, 1150, 80, WHITE)
        if t > 7.3: stamp(fr, ctx, t, 7.3, "HORIZONTE DE SUCESOS", W / 2, 1270, 56, CYAN)
    elif t < 12.6:  # Infinity
        u = (t - 10.1) / 2.5
        fr.paste(bg(HORIZON, 1.1, 0, 0, rot=-3 * u), (0, 0)); starfield(fr, t)
        shield(fr, t, W / 2, 1250, 480, ease(u * 2))
        paste_sprite(fr, sprite_at("G1_base", t, 20, 110), W / 2, 1880, 1350, glow=(80, 200, 255))
        stamp(fr, ctx, t, 10.8, "INFINITO", W / 2, 330, 110, CYAN)
    elif t < 17.7:  # time dilation: slow motion
        u = (t - 12.6) / 5.1
        fr.paste(bg(HORIZON, 1.2 + 0.2 * u, 0.3 * math.sin(u * 3), 0), (0, 0)); starfield(fr, t, 0.2)
        infall(fr, t * 0.3, W / 2, 600, (160, 200, 255))
        for k in range(3, 0, -1):  # ghost trails
            paste_sprite(fr, sprite_at("G1_base", (t - 12.6 - k * 0.25) * 0.3, 0, 100), W / 2 - 40 * k, 1880, 1300, alpha=0.18)
        paste_sprite(fr, sprite_at("G1_base", (t - 12.6) * 0.3, 0, 100), W / 2, 1880, 1300)
        stamp(fr, ctx, t, 15.6, "1 MINUTO", W / 2, 320, 110, WHITE)
        stamp(fr, ctx, t, 16.4, "= AÑOS EN LA TIERRA", W / 2, 450, 64, CYAN)
    elif t < 21.6:  # spaghettification vs Infinity
        u = (t - 17.7) / 3.9
        fr.paste(bg(HOLE, 1.5, 0, -0.5, rot=20 * u), (0, 0)); starfield(fr, t, 3)
        st = 1 + 0.9 * math.sin(min(1, u / 0.6) * math.pi / 2) if t < 20.1 else 1 + 0.9 * (1 - ease((t - 20.1) / 0.4))
        paste_sprite(fr, sprite_at("G1_base", t, 0, 60), W / 2, 1880, 1100, sx=1 / math.sqrt(st), sy=st)
        if t > 20.1: shield(fr, t, W / 2, 1200, 500, ease((t - 20.1) / 0.3))
        stamp(fr, ctx, t, 18.8, "ESTIRADO", W / 2, 330, 110, VIO, (150, 70, 255, 255), t1=20.1)
        stamp(fr, ctx, t, 20.3, "BLOQUEADO", W / 2, 330, 110, CYAN)
    elif t < 24.8:  # Six Eyes
        u = (t - 21.6) / 3.2
        fr.paste(bg(HORIZON, 1.3 - 0.15 * u, 0, 0.2), (0, 0)); starfield(fr, t)
        paste_sprite(fr, sprite_at("G2_ojos", t - 21.6, 0, 120, "hold"), W / 2, 2150 + 300 * ease(u), 1650 + 500 * ease(u))
        stamp(fr, ctx, t, 23.4, "SEIS OJOS", W / 2, 330, 120, CYAN)
    elif t < 27.9:  # Hollow Purple vs black hole
        u = (t - 24.8) / 3.1
        fr.paste(bg(HOLE, 1.15, 0, -0.3, rot=-8 * u), (0, 0)); starfield(fr, t)
        infall(fr, t, W / 2, 560, (200, 140, 255))
        paste_sprite(fr, sprite_at("G3_purpura", t - 24.8, 0, 120, "hold"), W / 2 + 60, 1900, 1250)
        stamp(fr, ctx, t, 24.9, "VACÍO PÚRPURA", W / 2, 300, 96, VIO, (150, 70, 255, 255))
        if 26.4 < t < 26.9: fr.alpha_composite(Image.new("RGBA", (W, H), (190, 110, 255, int(180 * (1 - (t - 26.4) / 0.5)))))
    else:  # who wins
        u = (t - 27.9) / (DUR - 27.9)
        fr.paste(bg(HOLE, 1.05 + 0.1 * u, 0, -0.2, rot=3 * u), (0, 0)); starfield(fr, t)
        infall(fr, t, W / 2, 600)
        shield(fr, t, W / 2, 1300, 420, 0.7)
        paste_sprite(fr, sprite_at("G1_base", t, 0, 100), W / 2, 1880, 1150)
        stamp(fr, ctx, t, 28.0, "¿QUIÉN", W / 2, 300, 140, WHITE)
        stamp(fr, ctx, t, 28.5, "GANA?", W / 2, 460, 160, VIO, (150, 70, 255, 255))
    # gravity-warp cut: bright ring collapsing
    for c in CUTS[1:-1]:
        if 0 <= t - c < 0.3:
            k = (t - c) / 0.3
            L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
            r = 1300 * (1 - k)
            d.ellipse([W / 2 - r, H / 2 - r, W / 2 + r, H / 2 + r], outline=(170, 230, 255, int(255 * (1 - k))), width=40)
            fr.alpha_composite(L.filter(ImageFilter.GaussianBlur(10)))
            fr.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(120 * (1 - k)))))
    caption(fr, ctx, t, words)
    return fr


def grade(a, t):
    return a * [0.95, 1.0, 1.08]
