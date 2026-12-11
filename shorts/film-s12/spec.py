"""S12 Sukuna vs T-Rex (ESTUDO). Identity: cursed-ink look — blood-red brush captions (Permanent Marker),
black/crimson grade, ember particles, diagonal "slash" transitions, kanji-free stat stamps."""
import math, random
from PIL import Image, ImageDraw, ImageFilter
from engine import W, H, bg, sprite_at, paste_sprite, text_layer, place, ease, back

ROOT = "/home/user/Black-Dossier-/shorts"
D = f"{ROOT}/s12-sukuna-vs-trex"
WORDS = f"{D}/narration/words.json"
DUR = 31.2
VIGNETTE = 0.75
F_CAP = "/tmp/claude-0/s/683700505724/scratchpad/fonts/PermanentMarker.ttf"
NIGHT, JUNGLE = f"{D}/img/P2_noche.png", f"{D}/img/P1_selva.png"
RED = (235, 30, 45, 255)

# shots: (t0, t1)
CUTS = [0, 4.2, 10.6, 13.0, 17.8, 20.5, 23.6, 27.6, DUR]
HITS = [4.2, 10.6, 13.0, 17.8, 18.6, 20.6, 21.0, 21.4, 23.6, 27.6]

random.seed(4)
EMB = [(random.random() * W, random.random() * H, random.uniform(0.3, 1), random.uniform(2, 6)) for _ in range(70)]


def shake(t, amp=14, at=HITS, dur=0.45):
    a = sum(max(0, 1 - (t - h) / dur) for h in at if 0 <= t - h < dur)
    return amp * a * math.sin(t * 91), amp * a * math.cos(t * 77)


def embers(fr, t, tint=(255, 90, 30)):
    L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for x, y, sp, r in EMB:
        yy = (y - t * 120 * sp) % H; xx = x + 30 * math.sin(t * sp * 2 + y)
        d.ellipse([xx - r, yy - r, xx + r, yy + r], fill=tint + (int(200 * sp),))
    fr.alpha_composite(L.filter(ImageFilter.GaussianBlur(1.5)))


def slashes(fr, t, t0, n=3):
    L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for i in range(n):
        u = (t - t0 - i * 0.35) / 0.25
        if 0 < u < 3:
            k = min(u, 1); fade = 1 - max(0, u - 1) / 2
            y0 = 500 + i * 380; x0, y1 = -100, y0 + 520 * (1 if i % 2 == 0 else -0.6)
            x1 = x0 + (W + 200) * k; yy = y0 + (y1 - y0) * k
            d.line([x0, y0, x1, yy], fill=(255, 40, 50, int(255 * fade)), width=26)
            d.line([x0, y0, x1, yy], fill=(255, 235, 235, int(255 * fade)), width=8)
    fr.alpha_composite(L.filter(ImageFilter.GaussianBlur(2)))
    fr.alpha_composite(L)


def stamp(fr, ctx, t, t0, txt, cx, cy, size=120, col=(255, 255, 255, 255), rot=-6, t1=99):
    if t < t0 or t > t1: return
    s = back((t - t0) / 0.3)
    L = text_layer(ctx, txt, F_CAP, size, col, (120, 0, 10), 10, rot=rot, scale=max(0.05, s))
    place(fr, L, cx, cy)


def caption(fr, ctx, t, words):
    cur = None
    for w in words:
        if w["s"] - 0.03 <= t < max(w["e"] + 0.12, w["s"] + 0.25): cur = w
    if not cur: return
    txt = cur["w"].upper().strip("¿?¡!,.…:")
    s = back((t - cur["s"]) / 0.16)
    rot = -4 if hash(cur["w"]) % 2 else 3
    L = text_layer(ctx, txt, F_CAP, 118, RED, (0, 0, 0), 12, rot=rot, scale=0.6 + 0.4 * s)
    place(fr, L, W / 2, 1520)


def frame(t, ctx, words):
    sx, sy = shake(t)
    fr = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    if t < 4.2:  # intro: Sukuna on cursed night
        u = t / 4.2
        fr.paste(bg(NIGHT, 1.0 + 0.12 * u, 0, -0.2 + 0.2 * u), (0, 0))
        embers(fr, t)
        paste_sprite(fr, sprite_at("K1_base", t, 0, 60), W / 2 + sx, 1880 + sy, 1350 + 140 * ease(u))
        stamp(fr, ctx, t, 0.3, "SUKUNA", W / 2, 300, 150, RED, -5)
        stamp(fr, ctx, t, 1.6, "vs", W / 2, 440, 90, (255, 255, 255, 255), 0)
        stamp(fr, ctx, t, 2.6, "T-REX", W / 2, 570, 150, (255, 190, 60, 255), 4)
    elif t < 10.6:  # T-Rex bite stats
        u = (t - 4.2) / 6.4
        fr.paste(bg(JUNGLE, 1.05 + 0.15 * u, 0.3 - 0.5 * u, 0.1), (int(sx), int(sy)))
        ent = ease((t - 4.2) / 0.8)
        paste_sprite(fr, sprite_at("T1_trex", t - 4.2, 0, 70), W / 2 + 120 + 700 * (1 - ent) + sx, 1700 + sy, 1100 + 200 * u, flip=False)
        stamp(fr, ctx, t, 6.3, "35.000 N", W / 2, 420, 150, (255, 255, 255, 255), -4)
        stamp(fr, ctx, t, 6.5, "MORDIDA", W / 2, 560, 80, (255, 190, 60, 255), 3)
        if t > 8.8: stamp(fr, ctx, t, 8.8, "CRACK!", 300, 980, 110, RED, -14)
    elif t < 13.0:  # four arms
        u = (t - 10.6) / 2.4
        fr.paste(bg(NIGHT, 1.25 - 0.15 * u, 0.2, 0.3), (int(sx), int(sy)))
        embers(fr, t)
        paste_sprite(fr, sprite_at("K1_base", t - 10.6 + 0.5, 30, 110), W / 2 + sx, 1900 + sy, 1500)
        stamp(fr, ctx, t, 11.6, "4 BRAZOS", 290, 380, 100, (255, 255, 255, 255), -8)
        stamp(fr, ctx, t, 12.4, "2 BOCAS", 800, 520, 100, RED, 7)
    elif t < 17.8:  # speed + dodge
        u = (t - 13.0) / 4.8
        fr.paste(bg(JUNGLE, 1.1, -0.6 + 1.2 * u, 0.2), (int(sx), int(sy)))
        run = (t - 13.0) / 4.8
        rx = -500 + 2100 * run
        if t >= 15.7:
            paste_sprite(fr, sprite_at("K1_base", t - 15.7, 0, 40), W / 2 + 140, 1880, 1250)
        paste_sprite(fr, sprite_at("T1_trex", t, 30, 100, "loop"), rx, 1760 + 25 * math.sin(t * 14), 900, flip=True)
        stamp(fr, ctx, t, 14.4, "27 km/h", W / 2, 380, 140, (255, 190, 60, 255), -3)
        if t > 16.4: stamp(fr, ctx, t, 16.4, "¡ESQUIVA!", W / 2, 560, 100, RED, 5)
    elif t < 20.5:  # attack close-up
        u = (t - 17.8) / 2.7
        fr.paste(bg(JUNGLE, 1.5 + 0.3 * u, 0.4, 0.4), (int(sx * 2), int(sy * 2)))
        paste_sprite(fr, sprite_at("T1_trex", t - 17.8, 40, 120, "hold"), W / 2 + sx * 2, 2050 + sy * 2, 1700 + 500 * ease(u))
        if t > 19.3:
            k = ease((t - 19.3) / 0.4)
            paste_sprite(fr, sprite_at("K2_corte", 0, 0, 1, "hold"), W / 2 + 620 - 200 * k, 1900, 1200, alpha=k)
    elif t < 23.6:  # Desmantelar
        u = (t - 20.5) / 3.1
        fr.paste(bg(NIGHT, 1.1 + 0.1 * u, 0, 0), (int(sx * 2), int(sy * 2)))
        embers(fr, t, (255, 40, 40))
        paste_sprite(fr, sprite_at("K2_corte", t - 20.5, 0, 85, "hold"), W / 2 + sx, 1900 + sy, 1450, glow=(255, 20, 30))
        slashes(fr, t, 20.8)
        stamp(fr, ctx, t, 20.6, "DESMANTELAR", W / 2, 330, 120, RED, -4)
    elif t < 27.6:  # 66M years vs 1000
        u = (t - 23.6) / 4.0
        fr.paste(bg(JUNGLE, 1.15, 0, 0.2 - 0.2 * u), (int(sx), int(sy)))
        embers(fr, t)
        paste_sprite(fr, sprite_at("T1_trex", t, 0, 70), 330 + sx, 1650, 900)
        paste_sprite(fr, sprite_at("K1_base", t, 0, 60), 790 + sx, 1880, 1250)
        stamp(fr, ctx, t, 23.7, "66.000.000 AÑOS", W / 2, 330, 95, (255, 190, 60, 255), -3)
        stamp(fr, ctx, t, 26.1, "VS 1.000 AÑOS", W / 2, 470, 95, RED, 3)
    else:  # who wins
        u = (t - 27.6) / (DUR - 27.6)
        fr.paste(bg(NIGHT, 1.0 + 0.1 * u, 0, 0), (0, 0))
        embers(fr, t)
        paste_sprite(fr, sprite_at("T1_trex", t, 0, 70), 300, 1650, 880)
        paste_sprite(fr, sprite_at("K2_corte", t, 60, 110), 790, 1880, 1250)
        stamp(fr, ctx, t, 27.8, "¿QUIÉN", W / 2, 360, 160, (255, 255, 255, 255), -5)
        stamp(fr, ctx, t, 28.3, "GANA?", W / 2, 540, 180, RED, 4)
    # cut flash (diagonal red slash wipe)
    for c in CUTS[1:-1]:
        if 0 <= t - c < 0.22:
            k = 1 - (t - c) / 0.22
            L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
            d.polygon([(0, H * 0.62), (W, H * 0.32), (W, H * 0.32 + 90), (0, H * 0.62 + 90)], fill=(255, 30, 40, int(255 * k)))
            fr.alpha_composite(L)
            fr.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(110 * k))))
    caption(fr, ctx, t, words)
    return fr


def grade(a, t):
    # crimson shadows, slight crush
    a = a * [1.04, 0.95, 0.92] + [6, 0, 0]
    return (a - 128) * 1.08 + 128
