"""Compositor for the clip-based Shorts (S12+): animated keyed clips over painted plates.

A film is a spec module with SHOTS, captions style, FX and labels; every frame is a pure function of t.
    python3 compose/engine.py film-s12/spec.py out/film-s12/video.mp4
"""
import importlib.util, json, math, os, subprocess, sys
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

W, H, FPS = 1080, 1920, 30
KEY = "/tmp/claude-0/s/683700505724/scratchpad/key"


def ease(x):
    x = min(max(x, 0), 1); return x * x * (3 - 2 * x)


def back(x):
    x = min(max(x, 0), 1); c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


@lru_cache(maxsize=8)
def plate(path):
    im = Image.open(path).convert("RGB")
    s = max(W / im.width, H / im.height) * 1.35
    return im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)


def bg(path, zoom, px, py, rot=0):
    P = plate(path)
    cw, ch = W / zoom * 1.35 / 1.35, H / zoom
    cw = W / zoom; ch = H / zoom
    cx = P.width / 2 + px * (P.width - cw) / 2
    cy = P.height / 2 + py * (P.height - ch) / 2
    box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
    if not rot:
        return P.transform((W, H), Image.EXTENT, box, Image.BILINEAR)
    m = 0.32  # render a margin so the rotated corners stay filled
    bx = (box[0] - cw * m, box[1] - ch * m, box[2] + cw * m, box[3] + ch * m)
    big = P.transform((int(W * (1 + 2 * m)), int(H * (1 + 2 * m))), Image.EXTENT, bx, Image.BILINEAR).rotate(rot, Image.BILINEAR)
    ox, oy = int(W * m), int(H * m)
    return big.crop((ox, oy, ox + W, oy + H))


@lru_cache(maxsize=400)
def clipframe(name, i):
    return Image.open(f"{KEY}/{name}/{i:04d}.png")


def nframes(name):
    return len(os.listdir(f"{KEY}/{name}"))


def sprite_at(name, ct, lo=0, hi=None, mode="ping"):
    n = nframes(name); hi = hi or n - 1
    span = hi - lo
    f = ct * 24
    if mode == "ping":
        k = f % (2 * span); f = k if k <= span else 2 * span - k
    elif mode == "hold":
        f = min(f, span)
    else:
        f = f % span
    return clipframe(name, int(lo + f))


class Ctx:
    def __init__(self, spec):
        self.spec = spec
        self.fonts = {}

    def font(self, path, size):
        k = (path, int(size))
        if k not in self.fonts:
            self.fonts[k] = ImageFont.truetype(path, int(size))
        return self.fonts[k]


def paste_sprite(frame, spr, cx, by, h, flip=False, alpha=1.0, sx=1.0, sy=1.0, rot=0, glow=None):
    bb = spr.getbbox() or (0, 0, spr.width, spr.height)
    spr = spr.crop(bb)
    s = h / spr.height
    w2, h2 = max(1, int(spr.width * s * sx)), max(1, int(spr.height * s * sy))
    sp = spr.resize((w2, h2), Image.BILINEAR)
    if flip: sp = sp.transpose(Image.FLIP_LEFT_RIGHT)
    if rot: sp = sp.rotate(rot, Image.BILINEAR, expand=True)
    if alpha < 1:
        a = sp.getchannel("A").point(lambda v: int(v * alpha)); sp.putalpha(a)
    x, y = int(cx - sp.width / 2), int(by - sp.height)
    if glow:
        g = Image.new("RGBA", sp.size, glow + (0,)); g.putalpha(sp.getchannel("A").filter(ImageFilter.GaussianBlur(18)))
        frame.alpha_composite(g, (max(x, -9999), y)) if x >= 0 and y >= 0 else frame.paste(g, (x, y), g)
    frame.paste(sp, (x, y), sp)


def outlined(draw, xy, text, font, fill, stroke, sw, anchor="mm"):
    draw.text(xy, text, font=font, fill=fill, stroke_width=sw, stroke_fill=stroke, anchor=anchor)


def text_layer(ctx, text, fontpath, size, fill, stroke=(0, 0, 0), sw=10, rot=0, scale=1.0, glow=None, shadow=True):
    f = ctx.font(fontpath, size * scale)
    pad = int(60 + size * scale * 0.5)
    tmp = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    bb = tmp.textbbox((0, 0), text, font=f, stroke_width=sw)
    L = Image.new("RGBA", (bb[2] - bb[0] + 2 * pad, bb[3] - bb[1] + 2 * pad), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    c = (L.width / 2, L.height / 2)
    if glow:
        G = Image.new("RGBA", L.size, (0, 0, 0, 0)); ImageDraw.Draw(G).text(c, text, font=f, fill=glow, stroke_width=sw + 6, stroke_fill=glow, anchor="mm")
        L.alpha_composite(G.filter(ImageFilter.GaussianBlur(16)))
    if shadow:
        d.text((c[0] + 8, c[1] + 10), text, font=f, fill=(0, 0, 0, 160), stroke_width=sw, stroke_fill=(0, 0, 0, 160), anchor="mm")
    d.text(c, text, font=f, fill=fill, stroke_width=sw, stroke_fill=stroke, anchor="mm")
    if rot: L = L.rotate(rot, Image.BICUBIC, expand=True)
    return L


def place(frame, L, cx, cy):
    frame.alpha_composite(L, (int(cx - L.width / 2), int(cy - L.height / 2))) if (cx - L.width / 2 >= 0 and cy - L.height / 2 >= 0 and cx + L.width / 2 <= W and cy + L.height / 2 <= H) else frame.paste(L, (int(cx - L.width / 2), int(cy - L.height / 2)), L)


def vignette(strength=0.55):
    y, x = np.mgrid[0:H, 0:W]
    r = np.sqrt(((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2)
    v = np.clip(1 - strength * np.clip(r - 0.45, 0, 1) ** 1.4, 0, 1)
    return v[..., None].astype(np.float32)


def render(spec_path, out):
    spec_dir = os.path.dirname(os.path.abspath(spec_path))
    sp = importlib.util.spec_from_file_location("spec", spec_path); S = importlib.util.module_from_spec(sp); sp.loader.exec_module(S)
    ctx = Ctx(S)
    words = json.load(open(S.WORDS))
    V = vignette(S.VIGNETTE)
    n = int(S.DUR * FPS)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    only = os.environ.get("ONLY")  # "t1,t2,..." -> stills
    times = [float(x) for x in only.split(",")] if only else [i / FPS for i in range(n)]
    p = None
    if not only:
        p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                              "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for k, t in enumerate(times):
        fr = S.frame(t, ctx, words)  # RGBA W×H
        a = np.asarray(fr.convert("RGB"), np.float32) * V
        if hasattr(S, "grade"): a = S.grade(a, t)
        a = np.clip(a, 0, 255).astype(np.uint8)
        if only:
            Image.fromarray(a).save(out.replace(".mp4", f"_{t:05.2f}.png"))
        else:
            p.stdin.write(a.tobytes())
            if k % 90 == 0: print(f"{t:5.1f}s", flush=True)
    if p: p.stdin.close(); p.wait()


if __name__ == "__main__":
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    render(sys.argv[1], sys.argv[2])
