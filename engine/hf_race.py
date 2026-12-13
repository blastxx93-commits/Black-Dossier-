#!/usr/bin/env python3
"""Race template (owner's choice 19/11/2026): renders an aus_kit episode.json with HyperFrames.

Fast, aggressive "racing channel" look: whip-in cuts with smear + white flash, punch-ins every ~2.4 s inside long
photo holds, speed lines, slanted condensed type (Anton), red #e10600 accent, slam-in rank cards with screen shake,
location chips, HUD with the current list position.

Visuals are rendered by HyperFrames (npx hyperframes, needs Node + Chromium); narration, music and sfx are mixed with
ffmpeg and the subtitles (.ass) are burned in afterwards, so the audio chain stays identical to render_aus.py.

    python3 engine/hf_race.py <workdir> [--episode episode.json] [--out OUT.mp4] [--from S --to E] [--hf DIR]
workdir: the usual edit folder (a/ -> assets, audio/, sfx/, trilha.wav, episode.json, subtitles .ass).
--hf: folder where the hyperframes npm package is installed (default: engine/../.hf, installed on first use).
"""
import argparse, csv, html, json, os, re, shutil, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1920, 1080, 30
OFFSET = 30.0  # seconds added to every inner-timeline position (a shot may start before its chunk)
RED = "#e10600"


def sh(cmd, **kw):
    print("+", " ".join(cmd)[:200], flush=True)
    return subprocess.run(cmd, check=True, **kw)


def credits_map(wd):
    out = {}
    for name in ("credits.csv", "video_credits.csv"):
        p = os.path.join(wd, "a", name)
        if os.path.exists(p):
            for r in csv.DictReader(open(p)):
                out["a/" + r["file"]] = r
    return out


def credit_text(cr, src):
    r = cr.get(src, {})
    a = (r.get("author") or "").strip()
    lic = (r.get("license") or "").strip()
    if not a and not lic:
        return ""
    return html.escape((f"Foto: {a[:40]} · {lic}" if a else lic))


def esc(s):
    return html.escape(str(s or ""))


class Comp:
    def __init__(self, proj, wd, cr):
        self.proj, self.wd, self.cr = proj, wd, cr
        self.els, self.js, self.n, self.assets = [], [], 0, {}

    def asset(self, src):
        """copy/resize an image or video into the project, return its relative path"""
        if src in self.assets:
            return self.assets[src]
        full = os.path.join(self.wd, src)
        ext = os.path.splitext(src)[1].lower()
        name = f"assets/m{len(self.assets):04d}{'.jpg' if ext in ('.jpg', '.jpeg', '.png', '.webp') else ext}"
        dst = os.path.join(self.proj, name)
        if ext in (".jpg", ".jpeg", ".png", ".webp"):
            im = Image.open(full).convert("RGB")
            im.thumbnail((2400, 2400))
            im.save(dst, quality=88)
        else:
            shutil.copy(full, dst)
        self.assets[src] = name
        return name

    def id(self, p):
        self.n += 1
        return f"{p}{self.n}"

    def at(self, code):
        self.js.append(code)

    # ------------------------------------------------------------------ shots
    # camera moves for photos (owner 20/11/2026: less "slideshow", more kinds of movement than zoom)
    # owner 25/11/2026: "a imagem vai indo e voltando" -> every move travels the SAME way (forward/left),
    # always pushing in, never pulling back, and the direction never alternates between photos
    MOVES = [
        ({"scale": 1.10, "x": 110, "y": 0, "rotation": 0}, {"scale": 1.22, "x": -110, "y": 0, "rotation": 0}),     # push + travel left
        ({"scale": 1.08, "x": 90, "y": 40, "rotation": 0}, {"scale": 1.24, "x": -90, "y": -40, "rotation": 0}),    # push + rise left
        ({"scale": 1.06, "x": 60, "y": 0, "rotation": 0}, {"scale": 1.26, "x": -60, "y": 0, "rotation": 0}),       # strong push
        ({"scale": 1.12, "x": 140, "y": -30, "rotation": 0}, {"scale": 1.20, "x": -140, "y": 30, "rotation": 0}),  # glide left
    ]

    @staticmethod
    def _v(d):
        return "{" + ",".join(f"{k}:{v}" for k, v in d.items()) + "}"

    # transitions between photos (owner 25/11/2026: no stutter, no jump cuts, more professional):
    # the outgoing photo keeps moving under the incoming one for OV seconds while it blends in.
    OV = 0.45
    TRANS = ["fade", "whip", "wipe", "zoom", "fade", "wipe", "whip", "zoom"]

    def _enter(self, i, t, k, dr):
        kind = self.TRANS[k % len(self.TRANS)]
        ov = self.OV
        if kind == "fade":
            self.at(f'tl.fromTo("#{i}",{{opacity:0}},{{opacity:1,duration:{ov},ease:"power1.inOut"}},{t:.3f});')
        elif kind == "whip":
            self.at(f'tl.set("#{i}",{{opacity:1}},{t:.3f});'
                    f'tl.fromTo("#{i}",{{x:{1920 * dr},filter:"blur(22px)"}},{{x:0,filter:"blur(0px)",duration:{ov},ease:"power3.out"}},{t:.3f});'
                    f'tl.fromTo("#speed",{{opacity:.5,x:0}},{{opacity:0,x:{-500 * dr},duration:{ov}}},{t:.3f});')
        elif kind == "wipe":
            frm = "inset(0% 100% 0% 0%)" if dr > 0 else "inset(0% 0% 0% 100%)"
            self.at(f'tl.set("#{i}",{{opacity:1}},{t:.3f});'
                    f'tl.fromTo("#{i}",{{clipPath:"{frm}"}},{{clipPath:"inset(0% 0% 0% 0%)",duration:{ov},ease:"power2.inOut"}},{t:.3f});')
        else:  # zoom-through
            self.at(f'tl.fromTo("#{i}",{{opacity:0,scale:1.18}},{{opacity:1,scale:1,duration:{ov},ease:"power2.out"}},{t:.3f});')

    def image(self, s, t, d, k):
        i = self.id("im")
        src = self.asset(s["src"])
        cred = credit_text(self.cr, s["src"])
        card = (k % 5 == 3) and d >= 3.0          # every few shots: the photo arrives as a tilted card over its own blurred copy
        split = (k % 7 == 5) and d >= 4.5         # sometimes: split screen with two crops of the same photo
        inner = (f'<div class="ph blur" style="background-image:url({src})"></div><div class="cardph" id="{i}p" style="background-image:url({src})"></div>'
                 if card else f'<div class="ph" id="{i}w"><div class="ph" id="{i}p" style="inset:0;background-image:url({src})"></div></div>')
        extra = ""
        if split:
            extra = (f'<div class="half" id="{i}l" style="left:0;opacity:0"><div class="ph" style="background-image:url({src});background-position:30% 50%;inset:-10%"></div></div>'
                     f'<div class="half" id="{i}r" style="left:50%;opacity:0"><div class="ph" style="background-image:url({src});background-position:75% 40%;inset:-30%"></div></div>'
                     f'<div class="splitline" id="{i}s" style="opacity:0"></div>')
        self.els.append(f'<div class="clip" id="{i}" style="opacity:0">{inner}{extra}'
                        + (f'<div class="credit">{cred}</div>' if cred else "") + '</div>')
        dr = 1
        ov = self.OV
        life = d + ov                              # stays visible (and moving) under the next shot's transition
        self._enter(i, t, k, dr)
        self.at(f'tl.set("#{i}",{{opacity:0}},{t + life:.3f});')
        if card:
            self.at(f'tl.fromTo("#{i}p",{{x:{700 * dr},rotation:{5 * dr},scale:.92}},{{x:0,rotation:{-1.5 * dr},scale:1,duration:.6,ease:"power3.out"}},{t:.3f});'
                    f'tl.to("#{i}p",{{rotation:{1.2 * dr},scale:1.07,x:{-40 * dr},duration:{life - .6:.3f},ease:"none"}},{t + .6:.3f});')
            return self._caption(s, t, d)
        # one continuous camera move for the whole life of the photo (never stops, never jumps);
        # its travel grows with the hold so short shots feel fast and long shots keep drifting
        m0, m1 = self.MOVES[k % len(self.MOVES)]
        g = min(1.6, max(.8, life / 4.0))
        a0 = {kk: (v if kk == "scale" else v * g) for kk, v in m0.items()}
        a1 = {kk: (v if kk == "scale" else v * g) for kk, v in m1.items()}
        self.at(f'tl.fromTo("#{i}p",{self._v(a0)},{{...{self._v(a1)},duration:{life:.3f},ease:"none"}},{t:.3f});')
        # long holds: smooth punch-ins on the wrapper (separate element, so they blend with the pan, no cut)
        n = int(d // 3.2)
        for b in range(1, n + 1):
            a = t + b * d / (n + 1)
            sc = 1 + .05 * b
            self.at(f'tl.to("#{i}w",{{scale:{sc:.2f},duration:.9,ease:"power2.inOut"}},{a - .45:.3f});')
        if split:
            a = t + min(d / 2, d - 2.0)
            self.at(f'tl.set(["#{i}l","#{i}r","#{i}s"],{{opacity:1}},{a:.3f});'
                    f'tl.fromTo("#{i}l",{{y:-1080}},{{y:0,duration:.5,ease:"power3.out"}},{a:.3f});'
                    f'tl.fromTo("#{i}r",{{y:1080}},{{y:0,duration:.5,ease:"power3.out"}},{a:.3f});'
                    f'tl.fromTo("#{i}s",{{scaleY:0}},{{scaleY:1,duration:.4}},{a + .1:.3f});'
                    f'tl.fromTo("#{i}l .ph",{{x:40,scale:1}},{{x:-40,scale:1.08,duration:{max(.5, t + life - a):.3f},ease:"none"}},{a:.3f});'
                    f'tl.fromTo("#{i}r .ph",{{x:-40,scale:1.08}},{{x:40,scale:1,duration:{max(.5, t + life - a):.3f},ease:"none"}},{a:.3f});')
        self._caption(s, t, d)

    def _caption(self, s, t, d):
        if s.get("caption"):
            a, _, b = s["caption"].partition("|")
            c = self.id("cap")
            self.els.append(f'<div class="chip" id="{c}" style="left:96px;top:84px;opacity:0">{esc(a)}</div>'
                            f'<div class="tag" id="{c}t" style="left:104px;top:164px;opacity:0">{esc(b)}</div>')
            self.at(f'tl.fromTo("#{c}",{{x:-500,opacity:0}},{{x:0,opacity:1,duration:.3,ease:"power4.out"}},{t + .25:.3f});'
                    f'tl.fromTo("#{c}t",{{opacity:0}},{{opacity:1,duration:.3}},{t + .45:.3f});'
                    f'tl.to(["#{c}","#{c}t"],{{opacity:0,duration:.2}},{t + min(d, 5.5) - .2:.3f});')

    def video(self, s, t, d, k):
        i = self.id("vd")
        src = self.asset(s["src"])
        cred = esc((self.cr.get(s["src"], {}).get("license") or "").strip())
        self.els.append(f'<div class="clip" id="{i}" style="opacity:0"><video class="vid" id="{i}v" src="{src}" muted '
                        f'data-start="{t - OFFSET:.3f}" data-duration="{d:.3f}" data-media-start="{s.get("start", 0)}"></video>'
                        + (f'<div class="credit">{cred}</div>' if cred else "") + '</div>')
        self._enter(i, t, k, 1)
        self.at(f'tl.set("#{i}",{{opacity:0}},{t + d + self.OV:.3f});'
                f'tl.fromTo("#{i}v",{{scale:1.15}},{{scale:1.04,duration:{d + self.OV:.3f},ease:"none"}},{t:.3f});')

    def rank(self, s, t, d, k):
        i = self.id("rk")
        src = self.asset(s["photo"])
        name = s["name"].split()
        n1, n2 = (name[0], " ".join(name[1:])) if len(name) > 1 else ("", name[0])
        cred = esc(s.get("credit", ""))
        self.els.append(f'''<div class="clip ov" id="{i}" style="opacity:0">
  <div class="ph" id="{i}p" style="background-image:url({src});opacity:.9"></div><div class="rgrad"></div>
  <div class="bar" id="{i}b" style="top:820px"></div>
  <div class="num" id="{i}n" style="left:110px;top:150px">{int(s["num"]):02d}</div>
  <div class="big" id="{i}a" style="left:660px;top:300px;font-size:140px">{esc(n1)}</div>
  <div class="big" id="{i}c" style="left:660px;top:440px;font-size:{190 if len(n2) < 13 else 130}px;color:{RED}">{esc(n2)}</div>
  <div class="tag" id="{i}t" style="left:680px;top:690px">{esc(s.get("tag", ""))}</div>
  <div class="tag small" id="{i}s" style="left:680px;top:740px">{esc(s.get("sub", ""))}</div>
  {f'<div class="credit">{cred}</div>' if cred else ""}</div>''')
        self.at(f'''tl.set("#{i}",{{opacity:1}},{t:.3f});
tl.fromTo("#{i}",{{x:1920,filter:"blur(22px)"}},{{x:0,filter:"blur(0px)",duration:.42,ease:"power3.out"}},{t:.3f});
tl.fromTo("#{i}p",{{scale:1.3}},{{scale:1.05,duration:{d:.3f},ease:"none"}},{t:.3f});
tl.fromTo("#{i}b",{{x:-2600}},{{x:0,duration:.35,ease:"power4.out"}},{t + .05:.3f});
tl.fromTo("#{i}n",{{scale:2.6,opacity:0}},{{scale:1,opacity:1,duration:.28,ease:"power4.in"}},{t + .15:.3f});
tl.fromTo("#{i}a",{{x:300,opacity:0}},{{x:0,opacity:1,duration:.3,ease:"power3.out"}},{t + .6:.3f});
tl.fromTo("#{i}c",{{x:500,opacity:0}},{{x:0,opacity:1,duration:.3,ease:"power3.out"}},{t + .75:.3f});
tl.fromTo(["#{i}t","#{i}s"],{{opacity:0,y:20}},{{opacity:1,y:0,duration:.3}},{t + 1.0:.3f});
tl.to("#{i}",{{x:-1920,filter:"blur(22px)",duration:.4,ease:"power3.in"}},{t + d - .2:.3f});tl.set("#{i}",{{opacity:0}},{t + d + .2:.3f});
''')
        self.shake(t + .43)
        h = self.id("hud")
        self.els.append(f'<div class="hud" id="{h}" style="opacity:0">#{int(s["num"]):02d} · {esc(s["name"].upper())}</div>')
        if self.hud:
            self.at(f'tl.set("#{self.hud[-1]}",{{opacity:0}},{t:.3f});')
        self.at(f'tl.set("#{h}",{{opacity:1}},{t + d:.3f});')
        self.hud.append(h)

    def stat(self, s, t, d, k):
        self._under(s, t, d, k)
        ov = min(d, 3.2)
        i = self.id("st")
        v = esc(s["value"])
        fs = 330 if len(s["value"]) <= 6 else (230 if len(s["value"]) <= 10 else 160)
        self.els.append(f'''<div class="clip ov" id="{i}" style="opacity:0">
  <div class="bar" id="{i}b" style="top:700px;height:26px"></div>
  <div class="big center" id="{i}v" style="top:{450 - fs // 2}px;font-size:{fs}px">{v}</div>
  <div class="tag center" id="{i}l" style="top:760px">{esc(s["label"])}</div>
  <div class="src" id="{i}s">{("FUENTE: " + esc(s.get("source"))) if s.get("source") else ""}</div></div>''')
        self.at(f'''tl.fromTo("#{i}",{{opacity:0}},{{opacity:1,duration:.3,ease:"power1.out"}},{t:.3f});tl.to("#{i}",{{opacity:0,duration:.3,ease:"power1.in"}},{t + ov - .3:.3f});
tl.fromTo("#{i}b",{{x:-2600}},{{x:0,duration:.3,ease:"power4.out"}},{t:.3f});
tl.fromTo("#{i}v",{{scale:3,opacity:0}},{{scale:1,opacity:1,duration:.22,ease:"power4.in"}},{t + .1:.3f});
tl.fromTo("#{i}l",{{opacity:0,y:20}},{{opacity:1,y:0,duration:.3}},{t + .45:.3f});
tl.fromTo("#speed",{{opacity:.8,x:0}},{{opacity:0,x:-800,duration:1.2}},{t + .3:.3f});''')
        self.shake(t + .32)

    def statement(self, s, t, d, k):
        self._under(s, t, d, k)
        ov = min(d, 3.2)
        i = self.id("sm")
        hl = set(w for w in re.sub(r"[^\w\s]", " ", (s.get("highlight") or "").upper()).split())
        words = []
        for w in s["text"].upper().split():
            core = re.sub(r"[^\w]", "", w)
            words.append(f'<span style="color:{RED}">{esc(w)}</span>' if core and core in hl else esc(w))
        fs = 150 if len(s["text"]) < 28 else (118 if len(s["text"]) < 46 else 92)
        self.els.append(f'<div class="clip ov" id="{i}" style="opacity:0"><div class="stripe2" id="{i}b"></div>'
                        f'<div class="big center wrap" id="{i}x" style="top:330px;font-size:{fs}px">{" ".join(words)}</div></div>')
        self.at(f'''tl.fromTo("#{i}",{{opacity:0}},{{opacity:1,duration:.3,ease:"power1.out"}},{t:.3f});tl.to("#{i}",{{opacity:0,duration:.3,ease:"power1.in"}},{t + ov - .3:.3f});
tl.fromTo("#{i}b",{{scaleX:0}},{{scaleX:1,duration:.3,ease:"power4.out"}},{t:.3f});
tl.fromTo("#{i}x",{{scale:1.8,opacity:0}},{{scale:1,opacity:1,duration:.25,ease:"power4.in"}},{t + .05:.3f});''')
        self.shake(t + .3)

    def title(self, s, t, d, k):
        if not s.get("bg"):
            self._under(s, t, d, k)
        ov = d
        i = self.id("tt")
        bg = self.asset(s["bg"]) if s.get("bg") else ""
        self.els.append(f'''<div class="clip ov" id="{i}" style="opacity:0">
  {f'<div class="ph" id="{i}p" style="background-image:url({bg});opacity:.5"></div>' if bg else ''}<div class="grade"></div>
  <div class="bar" id="{i}b" style="top:760px"></div>
  <div class="big" id="{i}x" style="left:110px;top:330px;font-size:{170 if len(s["title"]) < 22 else 125}px">{esc(s["title"])}</div>
  <div class="chip" id="{i}s" style="left:118px;top:580px">{esc(s.get("subtitle", ""))}</div>
  <div class="tag" id="{i}g" style="left:124px;top:680px">{esc(s.get("tag", ""))}</div></div>''')
        self.at(f'''tl.fromTo("#{i}",{{opacity:0}},{{opacity:1,duration:.3,ease:"power1.out"}},{t:.3f});tl.to("#{i}",{{opacity:0,duration:.3,ease:"power1.in"}},{t + d - .3:.3f});
{f'tl.fromTo("#{i}p",{{scale:1.25}},{{scale:1.05,duration:{d:.3f},ease:"none"}},{t:.3f});' if bg else ''}
tl.fromTo("#{i}b",{{x:-2600}},{{x:0,duration:.35,ease:"power4.out"}},{t:.3f});
tl.fromTo("#{i}x",{{x:-1400}},{{x:0,duration:.35,ease:"expo.out"}},{t + .1:.3f});
tl.fromTo("#{i}s",{{opacity:0,scale:.6}},{{opacity:1,scale:1,duration:.25,ease:"back.out(3)"}},{t + .45:.3f});
tl.fromTo("#{i}g",{{opacity:0}},{{opacity:1,duration:.3}},{t + .6:.3f});''')
        self.shake(t + .45)

    def questions(self, s, t, d, k):
        self._under(s, t, d, k)
        st_ = s.get("starts") or [0]
        ov = min(d, max(st_) / FPS + 2.0)
        i = self.id("qs")
        rows = "".join(f'<div class="q" id="{i}q{j}"><span class="qn">{j + 1:02d}</span>{esc(x)}</div>' for j, x in enumerate(s["items"]))
        self.els.append(f'<div class="clip ov" id="{i}" style="opacity:0"><div class="qs">{rows}</div></div>')
        self.at(f'tl.fromTo("#{i}",{{opacity:0}},{{opacity:1,duration:.3,ease:"power1.out"}},{t:.3f});tl.to("#{i}",{{opacity:0,duration:.3,ease:"power1.in"}},{t + ov - .3:.3f});')
        for j, st in enumerate(s.get("starts", [0] * len(s["items"]))):
            self.at(f'tl.fromTo("#{i}q{j}",{{x:-900,opacity:0}},{{x:0,opacity:1,duration:.3,ease:"power4.out"}},{t + st / FPS:.3f});')

    def cta(self, s, t, d, k):
        self._under(s, t, d, k)
        ov = min(d, 3.2)
        i = self.id("ct")
        self.els.append(f'''<div class="clip ov" id="{i}" style="opacity:0"><div class="bar" id="{i}b" style="top:470px;height:180px"></div>
  <div class="big center" id="{i}x" style="top:440px;font-size:200px">{esc(s["text"].upper())}</div>
  <div class="tag center" id="{i}s" style="top:700px">{esc(s.get("sub", ""))}</div></div>''')
        self.at(f'''tl.fromTo("#{i}",{{opacity:0}},{{opacity:1,duration:.3,ease:"power1.out"}},{t:.3f});tl.to("#{i}",{{opacity:0,duration:.3,ease:"power1.in"}},{t + ov - .3:.3f});
tl.fromTo("#{i}b",{{x:-2600}},{{x:0,duration:.3,ease:"power4.out"}},{t:.3f});
tl.fromTo("#{i}x",{{scale:2.5,opacity:0}},{{scale:1,opacity:1,duration:.25,ease:"power4.in"}},{t + .1:.3f});
tl.fromTo("#{i}s",{{opacity:0}},{{opacity:1,duration:.3}},{t + .5:.3f});''')
        self.shake(t + .35)
        if s.get("tv"):
            self.tvqr(t + float(s.get("tv_at", 3.0)), float(s.get("tv_dur", 8)), s.get("remote", False))

    # owner 25/11/2026: 70% watch on TV and can't click "subscribe" -> a QR code (opens the subscribe
    # confirmation on the phone, the TV keeps playing, so retention is untouched) + optional remote hint
    QR_URL = "https://www.youtube.com/@clasicossinfiltro?sub_confirmation=1"

    def qr_asset(self):
        name = "assets/qr_sub.png"
        dst = os.path.join(self.proj, name)
        if not os.path.exists(dst):
            import qrcode
            q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_Q, box_size=8, border=2)
            q.add_data(self.QR_URL); q.make(fit=True)
            q.make_image(fill_color="black", back_color="white").save(dst)
        return name

    def tvqr(self, t, d, remote=False):
        i = self.id("tv")
        qr = self.qr_asset()
        rem = (f'''<div class="tvrem" id="{i}r"><svg width="46" height="96" viewBox="0 0 46 96"><rect x="3" y="3" width="40" height="90" rx="18" fill="#222" stroke="#fff" stroke-width="3"/>
  <circle id="{i}k" cx="23" cy="30" r="10" fill="{RED}"/><rect x="14" y="56" width="18" height="5" rx="2" fill="#777"/><rect x="14" y="68" width="18" height="5" rx="2" fill="#777"/></svg>
  <div>o pausa y pulsa <b>Suscribirse</b></div></div>''' if remote else "")
        self.els.append(f'''<div class="tvbox" id="{i}" style="opacity:0">
  <div class="tvqr"><img src="{qr}"><div class="scan" id="{i}s"></div></div>
  <div class="tvtx"><div class="chip" style="position:relative;display:inline-block;font-size:44px">¿Nos ves en la tele?</div>
  <div class="tvl1">Escanea con tu móvil</div><div class="tvl2">y suscríbete en un segundo</div>{rem}</div>
  <svg class="tvph" id="{i}p" width="120" height="210" viewBox="0 0 120 210"><rect x="4" y="4" width="112" height="202" rx="18" fill="#111" stroke="#fff" stroke-width="5"/>
  <rect x="16" y="26" width="88" height="150" rx="6" fill="#1b1b1b"/><rect x="30" y="70" width="60" height="60" fill="none" stroke="{RED}" stroke-width="5"/></svg></div>''')
        self.at(f'''tl.fromTo("#{i}",{{opacity:0,x:520}},{{opacity:1,x:0,duration:.45,ease:"power4.out"}},{t:.3f});
tl.fromTo("#{i} .tvqr",{{scale:.6}},{{scale:1,duration:.5,ease:"back.out(2)"}},{t + .1:.3f});
tl.fromTo("#{i}p",{{x:160,y:60,rotation:18,opacity:0}},{{x:0,y:0,rotation:-8,opacity:1,duration:.6,ease:"power3.out"}},{t + .6:.3f});
tl.fromTo("#{i}s",{{top:"0%"}},{{top:"92%",duration:.9,ease:"sine.inOut",repeat:{max(1, int(d / .9) - 2)},yoyo:true}},{t + .5:.3f});
tl.fromTo("#{i} .tvqr",{{boxShadow:"0 0 0px {RED}"}},{{boxShadow:"0 0 46px {RED}",duration:.6,repeat:{max(1, int(d / .6) - 2)},yoyo:true,ease:"sine.inOut"}},{t + .5:.3f});
tl.to("#{i}",{{opacity:0,x:520,duration:.4,ease:"power3.in"}},{t + d - .4:.3f});''')
        if remote:
            self.at(f'tl.fromTo("#{i}k",{{attr:{{r:10}}}},{{attr:{{r:13}},duration:.35,repeat:{max(1, int(d / .35) - 4)},yoyo:true}},{t + 1:.3f});')

    def _under(self, s, t, d, k):
        """a moving car photo under every graphic: never a black slide"""
        bg = s.get("_bg")
        if bg:
            self.image({"src": bg}, t, d, k + 1)

    # ------------------------------------------------------------------ fx
    def flash(self, t, dr):
        self.at(f'tl.fromTo("#flash",{{opacity:.7}},{{opacity:0,duration:.16}},{t:.3f});'
                f'tl.fromTo("#speed",{{opacity:.8,x:0}},{{opacity:0,x:{-400 * dr},duration:.35}},{t:.3f});')

    def shake(self, t):
        self.at(f'tl.fromTo("#stage",{{x:0}},{{x:5,duration:.05,yoyo:true,repeat:1}},{t:.3f});tl.set("#stage",{{x:0}},{t + .12:.3f});')


CSS = f"""
@font-face {{ font-family: Anton; src: url(assets/Anton-Regular.ttf); }}
@font-face {{ font-family: InterB; src: url(assets/Inter-Bold.otf); }}
html, body {{ margin: 0; background: #000; }}
#root {{ position: relative; width: {W}px; height: {H}px; overflow: hidden; background: #0a0a0a; }}
#stage {{ position: absolute; inset: 0; }}
.clip {{ position: absolute; inset: 0; overflow: hidden; }}
.card {{ background: #0a0a0a; }}
.ov {{ background: linear-gradient(180deg, rgba(0,0,0,.25), rgba(0,0,0,.72) 45%, rgba(0,0,0,.72) 60%, rgba(0,0,0,.3)); }}
.rgrad {{ position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0,0,0,.85) 0, rgba(0,0,0,.55) 45%, rgba(0,0,0,.15) 100%); }}
.ph {{ position: absolute; inset: -7%; background-size: cover; background-position: center; }}
.vid {{ position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }}
.ghost {{ opacity: 0; mix-blend-mode: screen; }}
.blur {{ filter: blur(28px) brightness(.55); transform: scale(1.1); }}
.cardph {{ position: absolute; left: 13%; right: 13%; top: 11%; bottom: 11%; background-size: cover; background-position: center;
          border: 8px solid #fff; box-shadow: 0 30px 80px rgba(0,0,0,.7); }}
.half {{ position: absolute; top: 0; bottom: 0; width: 50%; overflow: hidden; }}
.splitline {{ position: absolute; left: calc(50% - 5px); top: 0; bottom: 0; width: 10px; background: {RED}; transform-origin: top center; }}
.grade {{ position: absolute; inset: 0; background: radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,.7) 100%); }}
#vig {{ position: absolute; inset: 0; background: radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%); pointer-events: none; }}
#speed {{ position: absolute; inset: 0; opacity: 0; background: repeating-linear-gradient(90deg, rgba(255,255,255,0) 0 140px, rgba(255,255,255,.18) 140px 146px, rgba(255,255,255,0) 146px 380px); }}
#flash {{ position: absolute; inset: 0; background: #fff; opacity: 0; }}
.bar {{ position: absolute; left: -200px; height: 110px; width: 2600px; background: {RED}; transform: rotate(-8deg); }}
.stripe2 {{ position: absolute; left: 0; right: 0; top: 520px; height: 14px; background: {RED}; transform-origin: left center; }}
.num {{ position: absolute; font-family: Anton; color: #fff; font-size: 500px; line-height: 1; letter-spacing: -10px; transform: skewX(-10deg); }}
.big {{ position: absolute; font-family: Anton; color: #fff; text-transform: uppercase; transform: skewX(-10deg); white-space: nowrap; line-height: 1.02; text-shadow: 0 6px 24px rgba(0,0,0,.6); }}
.center {{ left: 0; width: {W}px; text-align: center; }}
.wrap {{ white-space: normal; left: 160px; width: {W - 320}px; }}
.tag {{ position: absolute; font-family: InterB; color: #fff; font-size: 30px; letter-spacing: 8px; text-transform: uppercase; }}
.tag.small {{ font-size: 24px; letter-spacing: 5px; color: rgba(255,255,255,.75); text-transform: none; }}
.chip {{ position: absolute; background: {RED}; color: #fff; font-family: Anton; font-size: 46px; padding: 6px 22px; transform: skewX(-10deg); text-transform: uppercase; }}
#stripe {{ position: absolute; left: 0; top: 0; bottom: 0; width: 16px; background: {RED}; }}
.hud {{ position: absolute; right: 70px; top: 60px; font-family: InterB; color: rgba(255,255,255,.9); font-size: 22px; letter-spacing: 6px; opacity: 0;
        background: rgba(0,0,0,.45); padding: 8px 16px; border-left: 6px solid {RED}; }}
.credit {{ position: absolute; left: 40px; bottom: 20px; font-family: InterB; font-size: 15px; color: rgba(255,255,255,.65); }}
.src {{ position: absolute; right: 70px; bottom: 50px; font-family: InterB; font-size: 20px; letter-spacing: 4px; color: rgba(255,255,255,.6); }}
.tvbox {{ position: absolute; right: 60px; bottom: 150px; z-index: 50; display: flex; align-items: center; gap: 30px;
          background: rgba(0,0,0,.72); padding: 26px 34px 26px 26px; border-left: 10px solid {RED}; }}
.tvqr {{ position: relative; background: #fff; padding: 8px; overflow: hidden; line-height: 0; }}
.tvqr img {{ image-rendering: pixelated; display: block; }}
.scan {{ position: absolute; left: 0; right: 0; height: 3px; background: {RED}; opacity: .35; }}
.tvtx {{ display: flex; flex-direction: column; gap: 8px; }}
.tvl1 {{ font-family: Anton; color: #fff; font-size: 58px; text-transform: uppercase; transform: skewX(-10deg); line-height: 1.05; margin-top: 10px; }}
.tvl2 {{ font-family: InterB; color: rgba(255,255,255,.85); font-size: 28px; }}
.tvrem {{ display: flex; align-items: center; gap: 16px; font-family: InterB; color: #fff; font-size: 28px; margin-top: 12px; }}
.tvph {{ position: absolute; left: -150px; bottom: -30px; }}
.qs {{ position: absolute; left: 200px; top: 300px; }}
.q {{ font-family: Anton; color: #fff; font-size: 92px; text-transform: uppercase; transform: skewX(-10deg); margin-bottom: 26px; }}
.qn {{ background: {RED}; padding: 0 18px; margin-right: 30px; }}
"""


# ---------------------------------------------------------------- NOIR cards (owner 29/11/2026: "cards mais minimalistas, na cor preta")
# Same timing contract as the race cards, but: solid black panels, white/grey text, plain fades, no whip/blur/shake/red bars.
class NoirComp(Comp):
    def shake(self, t):
        pass

    def flash(self, t, dr):
        pass

    def rank(self, s, t, d, k):
        i = self.id("rk")
        src = self.asset(s["photo"])
        cred = esc(s.get("credit", ""))
        self.els.append(f"""<div class="clip" id="{i}" style="opacity:0">
  <div class="ph" id="{i}p" style="background-image:url({src})"></div>
  <div class="npanel" id="{i}b" style="left:110px;bottom:120px">
    <div class="nnum">N.º {int(s["num"])}</div>
    <div class="nname">{esc(s["name"])}</div>
    <div class="nline"></div>
    <div class="ntag">{esc(s.get("tag", ""))}</div>
    <div class="nsub">{esc(s.get("sub", ""))}</div>
  </div>{f'<div class="credit">{cred}</div>' if cred else ""}</div>""")
        self.at(f"""tl.fromTo("#{i}",{{opacity:0}},{{opacity:1,duration:.6,ease:"power1.inOut"}},{t:.3f});
tl.fromTo("#{i}p",{{scale:1.12}},{{scale:1.02,duration:{d + .6:.3f},ease:"none"}},{t:.3f});
tl.fromTo("#{i}b",{{opacity:0,y:20}},{{opacity:1,y:0,duration:.6,ease:"power2.out"}},{t + .4:.3f});
tl.to("#{i}",{{opacity:0,duration:.5,ease:"power1.inOut"}},{t + d:.3f});""")

    def stat(self, s, t, d, k):
        self._under(s, t, d, k)
        ov = min(d, 3.6)
        i = self.id("st")
        fs = 150 if len(s["value"]) <= 8 else (110 if len(s["value"]) <= 14 else 80)
        self.els.append(f"""<div class="clip" id="{i}" style="opacity:0"><div class="nbox" id="{i}b">
  <div class="nval" style="font-size:{fs}px">{esc(s["value"])}</div>
  <div class="nline c"></div>
  <div class="nlab">{esc(s["label"])}</div>
  {f'<div class="nsrc">Fuente: {esc(s.get("source"))}</div>' if s.get("source") else ""}</div></div>""")
        self.at(f"""tl.fromTo("#{i}",{{opacity:0}},{{opacity:1,duration:.5,ease:"power1.inOut"}},{t:.3f});
tl.fromTo("#{i}b",{{y:16}},{{y:0,duration:.6,ease:"power2.out"}},{t:.3f});
tl.to("#{i}",{{opacity:0,duration:.5,ease:"power1.inOut"}},{t + ov - .5:.3f});""")

    def statement(self, s, t, d, k):
        self._under(s, t, d, k)
        ov = min(d, 3.4)
        i = self.id("sm")
        fs = 92 if len(s["text"]) < 28 else (74 if len(s["text"]) < 46 else 58)
        self.els.append(f'<div class="clip" id="{i}" style="opacity:0"><div class="nbox" id="{i}b"><div class="nstate" style="font-size:{fs}px">{esc(s["text"])}</div></div></div>')
        self.at(f"""tl.fromTo("#{i}",{{opacity:0}},{{opacity:1,duration:.5,ease:"power1.inOut"}},{t:.3f});
tl.to("#{i}",{{opacity:0,duration:.5,ease:"power1.inOut"}},{t + ov - .5:.3f});""")

    def title(self, s, t, d, k):
        if not s.get("bg"):
            self._under(s, t, d, k)
        i = self.id("tt")
        bg = self.asset(s["bg"]) if s.get("bg") else ""
        self.els.append(f"""<div class="clip" id="{i}" style="opacity:0;background:#000">
  {f'<div class="ph" id="{i}p" style="background-image:url({bg});opacity:.35"></div>' if bg else ''}
  <div class="ntitle" id="{i}x">{esc(s["title"])}</div>
  <div class="nline c" style="position:absolute;left:810px;top:610px"></div>
  <div class="nsubt" id="{i}s">{esc(s.get("subtitle", ""))}</div>
  <div class="ntagc" id="{i}g">{esc(s.get("tag", ""))}</div></div>""")
        self.at(f"""tl.fromTo("#{i}",{{opacity:0}},{{opacity:1,duration:.6,ease:"power1.inOut"}},{t:.3f});
{f'tl.fromTo("#{i}p",{{scale:1.1}},{{scale:1.02,duration:{d:.3f},ease:"none"}},{t:.3f});' if bg else ''}
tl.fromTo(["#{i}x","#{i}s","#{i}g"],{{opacity:0,y:14}},{{opacity:1,y:0,duration:.7,stagger:.2,ease:"power2.out"}},{t + .3:.3f});
tl.to("#{i}",{{opacity:0,duration:.5,ease:"power1.inOut"}},{t + d - .5:.3f});""")

    def cta(self, s, t, d, k):
        self._under(s, t, d, k)
        ov = min(d, 3.4)
        i = self.id("ct")
        self.els.append(f"""<div class="clip" id="{i}" style="opacity:0"><div class="nbox" id="{i}b">
  <div class="nval" style="font-size:96px">{esc(s["text"])}</div><div class="nline c"></div>
  <div class="nlab">{esc(s.get("sub", ""))}</div></div></div>""")
        self.at(f"""tl.fromTo("#{i}",{{opacity:0}},{{opacity:1,duration:.5,ease:"power1.inOut"}},{t:.3f});
tl.to("#{i}",{{opacity:0,duration:.5,ease:"power1.inOut"}},{t + ov - .5:.3f});""")
        if s.get("tv"):
            self.tvqr(t + float(s.get("tv_at", 3.0)), float(s.get("tv_dur", 8)), s.get("remote", False))


NOIR_CSS = """
#stripe, .hud, #speed {{ display: none !important; }}
.chip {{ background: rgba(0,0,0,.82) !important; transform: none !important; font-family: InterB !important; font-size: 34px !important; letter-spacing: 2px; text-transform: none !important; }}
.npanel {{ position: absolute; background: rgba(0,0,0,.86); padding: 34px 46px 34px 40px; min-width: 560px; }}
.nnum {{ font-family: InterB; color: rgba(255,255,255,.6); font-size: 30px; letter-spacing: 6px; }}
.nname {{ font-family: InterB; color: #fff; font-size: 76px; line-height: 1.05; margin-top: 8px; }}
.nline {{ width: 90px; height: 3px; background: #fff; margin: 22px 0 18px; }}
.nline.c {{ margin: 24px auto 20px; }}
.ntag {{ font-family: InterB; color: #fff; font-size: 30px; letter-spacing: 3px; text-transform: uppercase; }}
.nsub {{ font-family: InterB; color: rgba(255,255,255,.65); font-size: 26px; margin-top: 6px; }}
.nbox {{ position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); background: rgba(0,0,0,.88); padding: 52px 80px; text-align: center; max-width: 1500px; }}
.nval {{ font-family: InterB; color: #fff; line-height: 1.05; }}
.nlab {{ font-family: InterB; color: rgba(255,255,255,.8); font-size: 34px; }}
.nsrc {{ font-family: InterB; color: rgba(255,255,255,.45); font-size: 20px; letter-spacing: 3px; margin-top: 18px; text-transform: uppercase; }}
.nstate {{ font-family: InterB; color: #fff; line-height: 1.15; }}
.ntitle {{ position: absolute; left: 0; width: {W}px; top: 430px; text-align: center; font-family: InterB; color: #fff; font-size: 120px; }}
.nsubt {{ position: absolute; left: 0; width: {W}px; top: 650px; text-align: center; font-family: InterB; color: rgba(255,255,255,.85); font-size: 40px; }}
.ntagc {{ position: absolute; left: 0; width: {W}px; top: 720px; text-align: center; font-family: InterB; color: rgba(255,255,255,.5); font-size: 26px; letter-spacing: 6px; text-transform: uppercase; }}
.tvbox {{ border-left: 0 !important; background: rgba(0,0,0,.88) !important; }}
.scan {{ background: #fff !important; }}
""".format(W=W)


def build(wd, ep, proj, t_from=0.0, t_to=None):
    os.makedirs(os.path.join(proj, "assets"), exist_ok=True)
    for f in ("Anton-Regular.ttf", "Inter-Bold.otf"):
        shutil.copy(os.path.join(HERE, "fonts", f), os.path.join(proj, "assets", f))
    noir = ep.get("cards") == "noir"
    c = (NoirComp if noir else Comp)(proj, wd, credits_map(wd))
    # per-episode motion style (owner 13/12/2026: each video with different motion)
    mo = ep.get("motion")
    if mo == "cine":      # slow, documentary: soft vertical tilts and gentle pushes, long dissolves
        c.MOVES = [({"scale": 1.04, "x": 0, "y": 60, "rotation": 0}, {"scale": 1.14, "x": 0, "y": -60, "rotation": 0}),
                   ({"scale": 1.06, "x": 70, "y": 0, "rotation": 0}, {"scale": 1.13, "x": -40, "y": 0, "rotation": 0}),
                   ({"scale": 1.16, "x": 0, "y": 0, "rotation": 0}, {"scale": 1.05, "x": 0, "y": 0, "rotation": 0}),
                   ({"scale": 1.05, "x": -60, "y": 30, "rotation": 0}, {"scale": 1.15, "x": 50, "y": -30, "rotation": 0})]
        c.TRANS = ["fade", "zoom", "fade", "fade", "zoom", "wipe"]
        c.OV = 0.8
    elif mo == "pulse":   # punchy: stronger pushes with a slight tilt, quick whips and wipes
        c.MOVES = [({"scale": 1.12, "x": 160, "y": 0, "rotation": -1.2}, {"scale": 1.30, "x": -160, "y": 0, "rotation": 0}),
                   ({"scale": 1.30, "x": 0, "y": 0, "rotation": 0}, {"scale": 1.08, "x": 0, "y": 0, "rotation": 0}),
                   ({"scale": 1.10, "x": -120, "y": 60, "rotation": 1.0}, {"scale": 1.28, "x": 120, "y": -60, "rotation": 0}),
                   ({"scale": 1.08, "x": 0, "y": -80, "rotation": 0}, {"scale": 1.26, "x": 0, "y": 80, "rotation": 0})]
        c.TRANS = ["whip", "wipe", "zoom", "whip", "wipe", "fade"]
        c.OV = 0.32
    c.hud = []
    flat = [sh for ch in ep["chapters"] for sh in ch["shots"]]
    pics = [(n, sh.get("src") if sh["type"] == "image" else sh.get("photo") if sh["type"] == "rank" else None) for n, sh in enumerate(flat)]
    for n, sh in enumerate(flat):
        if sh["type"] in ("stat", "statement", "questions", "cta", "title"):
            prev = [p for m, p in pics[:n] if p]
            nxt = [p for m, p in pics[n + 1:] if p]
            sh["_bg"] = (nxt[0] if nxt else (prev[-1] if prev else None))
            if ep.get("card_bg") == "prev" and prev: sh["_bg"] = prev[-1]
            if sh.get("nobg"): sh["_bg"] = None
    t, k, total = 0.0, 0, 0.0
    for ch in ep["chapters"]:
        for s in ch["shots"]:
            d = float(s["dur"])
            ext = max(d, float(s.get("tv_at", 3.0)) + float(s.get("tv_dur", 8))) if s.get("tv") else d
            if (t_to is None or t < t_to) and t + ext > t_from:
                getattr(c, s["type"], c.image)(s, t - t_from + OFFSET, d, k)
            t += d; k += 1
    total = (t_to if t_to is not None else t) - t_from
    shutil.copy(gsap_path(), os.path.join(proj, "assets", "gsap.min.js"))
    page = f"""<!doctype html><html><head><meta charset="utf-8"><style>{CSS}{NOIR_CSS if noir else ""}</style></head><body>
<div id="root" data-composition-id="root" data-width="{W}" data-height="{H}" data-fps="{FPS}" data-duration="{total:.3f}">
<div id="stage">{''.join(c.els)}<div id="vig"></div><div id="speed"></div></div>
<div id="stripe"></div><div id="flash"></div></div>
<script src="assets/gsap.min.js"></script><script>
const tl = gsap.timeline({{ paused: true, defaults: {{ immediateRender: false }} }});
{chr(10).join(c.js)}
tl.set({{}}, {{}}, {OFFSET + total:.3f});
// shots that started before this chunk sit at positive times thanks to OFFSET; the root timeline just plays the window
const root = gsap.timeline({{ paused: true }});
root.add(tl.tweenFromTo({OFFSET:.3f}, {OFFSET + total:.3f}, {{ ease: "none", duration: {total:.3f} }}), 0);
window.__timelines = window.__timelines || {{}}; window.__timelines["root"] = root;
</script></body></html>"""
    open(os.path.join(proj, "index.html"), "w").write(page)
    return total


HF = os.environ.get("HF_DIR") or os.path.join(HERE, "..", ".hf")


def ensure_hf():
    if not os.path.exists(os.path.join(HF, "node_modules", "hyperframes")):
        os.makedirs(HF, exist_ok=True)
        sh(["npm", "init", "-y"], cwd=HF, stdout=subprocess.DEVNULL)
        sh(["npm", "i", "hyperframes@0.9.13", "gsap@3.12.5"], cwd=HF)
        subprocess.run(["npx", "hyperframes", "telemetry", "disable"], cwd=HF, capture_output=True)


def gsap_path():
    ensure_hf()
    return os.path.join(HF, "node_modules", "gsap", "dist", "gsap.min.js")


def mix_audio(wd, ep, out_wav, t_from, total):
    """narration per chapter + sfx + music; the music ducks under the voice (sidechain), so it never competes"""
    inputs, filters, t, n = [], [], 0.0, 0
    vox, fxl, mus = [], [], None
    for ch in ep["chapters"]:
        dur = sum(float(s["dur"]) for s in ch["shots"])
        st = t + float(ch.get("lead_in", 0)) - t_from
        if st + dur > 0 and st < total:
            inputs += ["-i", os.path.join(wd, ch["audio"])]
            filters.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=start={max(0, -st):.3f},adelay={max(0, st) * 1000:.0f}|{max(0, st) * 1000:.0f}[a{n}]")
            vox.append(f"a{n}"); n += 1
        tt = t
        for s in ch["shots"]:
            for fx in s.get("sfx", []):
                at = tt + float(fx.get("at", 0)) - t_from
                if 0 <= at < total and os.path.exists(os.path.join(wd, fx["file"])):
                    inputs += ["-i", os.path.join(wd, fx["file"])]
                    filters.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={fx.get('gain', -20)}dB,adelay={at * 1000:.0f}|{at * 1000:.0f}[a{n}]")
                    fxl.append(f"a{n}"); n += 1
            tt += float(s["dur"])
        t += dur
    for m in ep.get("music", []):
        mp = os.path.join(wd, m["file"])
        if os.path.exists(mp):
            inputs += ["-stream_loop", "-1", "-i", mp]
            filters.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=start={t_from:.3f}:duration={total:.3f},asetpts=PTS-STARTPTS,"
                           f"volume={m.get('gain', -22)}dB,afade=t=in:d=2,afade=t=out:st={max(0, total - 4):.3f}:d=4[a{n}]")
            mus = f"a{n}"; n += 1
            break
    filters.append("".join(f"[{v}]" for v in vox) + f"amix=inputs={len(vox)}:normalize=0[vox]")
    parts = ["[voxo]"]
    if mus:
        filters.append("[vox]asplit=2[voxo][voxk]")
        # duck the bed ~10 dB while the narrator speaks, let it breathe in the pauses
        filters.append(f"[{mus}][voxk]sidechaincompress=threshold=0.015:ratio=10:attack=15:release=450:makeup=1[musd]")
        parts.append("[musd]")
    else:
        filters.append("[vox]anull[voxo]")
    parts += [f"[{x}]" for x in fxl]
    filters.append("".join(parts) + f"amix=inputs={len(parts)}:normalize=0,atrim=duration={total:.3f},loudnorm=I=-14:TP=-1.5:LRA=11[out]")
    sh(["ffmpeg", "-v", "error", "-y"] + inputs + ["-filter_complex", ";".join(filters), "-map", "[out]", "-ar", "48000", out_wav])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("workdir")
    ap.add_argument("--episode", default="episode.json")
    ap.add_argument("--out", default="")
    ap.add_argument("--from", dest="t_from", type=float, default=0.0)
    ap.add_argument("--to", dest="t_to", type=float, default=None)
    ap.add_argument("--workers", default="3")
    ap.add_argument("--chunk", type=float, default=120.0, help="seconds per resumable render chunk")
    ap.add_argument("--quality", default="standard")
    a = ap.parse_args()
    wd = os.path.abspath(a.workdir)
    ep = json.load(open(os.path.join(wd, a.episode)))
    out = os.path.abspath(a.out or os.path.join(wd, ep["output"]))
    ensure_hf()
    full = sum(float(s["dur"]) for c in ep["chapters"] for s in c["shots"])
    t_to = a.t_to if a.t_to is not None else full
    total = t_to - a.t_from
    # render the visuals in resumable chunks (a container restart only loses the chunk in progress)
    edges, acc = [], 0.0
    for c in ep["chapters"]:
        for s in c["shots"]:
            acc += float(s["dur"]); edges.append(acc)
    # chunks are reused only while the edit and the template are unchanged: otherwise a fixed photo
    # would silently keep the old render
    import glob, hashlib
    key = hashlib.md5(json.dumps(ep, sort_keys=True).encode() + open(__file__, "rb").read()
                      + f"{a.t_from}|{t_to}|{a.chunk}|{a.quality}".encode()).hexdigest()
    kf = os.path.join(wd, "hf_parts.key")
    if not os.path.exists(kf) or open(kf).read().strip() != key:
        for f in glob.glob(os.path.join(wd, "hf_part*.mp4*")): os.remove(f)
        open(kf, "w").write(key)
    parts, t0, k = [], a.t_from, 0
    while t0 < t_to - 1e-3:
        # cut only on shot boundaries, so no shot is split between two chunks
        t1 = next((e for e in edges if e >= t0 + a.chunk - 1e-6), t_to)
        t1 = min(t_to, t1)
        part = os.path.join(wd, f"hf_part{k:03d}_{t0:.0f}_{t1:.0f}.mp4")
        if not os.path.exists(part):
            proj = os.path.join(wd, "hf_project")
            shutil.rmtree(proj, ignore_errors=True)
            # pre-roll: start the chunk 1 s early so the previous shot is on screen under the incoming
            # transition, then trim that second off (otherwise every chunk boundary is a hard cut)
            pre = min(1.0, t0 - a.t_from)
            build(wd, ep, proj, t0 - pre, t1)
            sh(["npx", "--prefix", HF, "hyperframes", "render", "-q", a.quality, "-w", a.workers, "-f", str(FPS),
                "-o", part + ".raw.mp4"], cwd=proj)
            if pre > 0:
                sh(["ffmpeg", "-v", "error", "-y", "-i", part + ".raw.mp4", "-vf", f"trim=start_frame={round(pre * FPS)},setpts=PTS-STARTPTS",
                    "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "14", "-pix_fmt", "yuv420p", part + ".tmp.mp4"])
                os.remove(part + ".raw.mp4")
            else:
                os.replace(part + ".raw.mp4", part + ".tmp.mp4")
            os.replace(part + ".tmp.mp4", part)
        parts.append(part)
        t0, k = t1, k + 1
    silent = os.path.join(wd, "hf_visual.mp4")
    lst = os.path.join(wd, "hf_parts.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    sh(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-an", "-c", "copy", silent])
    wav = os.path.join(wd, "hf_mix.wav")
    mix_audio(wd, ep, wav, a.t_from, total)
    subs = os.path.join(wd, ep.get("subtitles", "")) if ep.get("subtitles") else ""
    vf = []
    if subs and os.path.exists(subs) and a.t_from == 0:
        vf = ["-vf", f"subtitles={subs}:fontsdir={os.path.join(HERE, 'fonts')}"]
    sh(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", wav] + vf +
       ["-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out])
    print("->", out)


if __name__ == "__main__":
    main()
