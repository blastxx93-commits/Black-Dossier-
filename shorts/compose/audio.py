"""Score + SFX + mix for S12/S13 (own synthesis, different bed per film).
    python3 compose/audio.py s12|s13
"""
import sys, subprocess, numpy as np, soundfile as sf

SR = 44100
rng = np.random.default_rng(7)
ROOT = "/home/user/Black-Dossier-/shorts"


def t(n): return np.arange(n) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)


def lp(x, a=0.05):
    y = np.zeros_like(x); s = 0.0
    for i in range(0, len(x), 1): pass
    from scipy.signal import lfilter
    return lfilter([a], [1, a - 1], x)


def env(n, at=0.005, dec=0.3):
    tt = t(n); return (1 - np.exp(-tt / at)) * np.exp(-tt / dec)


def add(buf, x, at):
    i = int(at * SR); j = min(len(buf), i + len(x))
    if i < len(buf): buf[i:j] += x[: j - i]


def taiko(n=int(0.9 * SR), f=62):
    tt = t(n); ph = 2 * np.pi * np.cumsum(f * (1 + 1.5 * np.exp(-tt / 0.03))) / SR
    return (np.sin(ph) * env(n, 0.002, 0.25) + 0.25 * lp(rng.standard_normal(n), 0.2) * env(n, 0.001, 0.04))


def pluck(m, n=int(0.7 * SR)):
    f = hz(m); tt = t(n)
    x = sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.3 for k in range(1, 7))
    return x * env(n, 0.002, 0.18)


def pad(m, n):
    f = hz(m); tt = t(n)
    x = sum(np.sin(2 * np.pi * f * (1 + d) * tt + rng.random() * 6) for d in (-0.004, 0, 0.005))
    x += 0.5 * sum(np.sin(2 * np.pi * f * 1.5 * (1 + d) * tt) for d in (-0.003, 0.003))
    a = np.minimum(1, np.minimum(tt / 1.2, (n / SR - tt) / 1.2))
    return lp(x, 0.08) * a


def whoosh(d=0.5, up=True):
    n = int(d * SR); x = rng.standard_normal(n); tt = t(n)
    a = np.sin(np.pi * tt / d) ** 2
    from scipy.signal import lfilter
    out = np.zeros(n); y = 0
    cut = (0.02 + 0.3 * (tt / d if up else 1 - tt / d))
    for i in range(0, n, 256):
        c = cut[i]; seg = x[i:i + 256]; out[i:i + 256] = lfilter([c], [1, c - 1], seg)
    return out * a * 2


def boom(d=1.6):
    n = int(d * SR); tt = t(n)
    return np.sin(2 * np.pi * 45 * tt * (1 + 0.6 * np.exp(-tt / 0.1))) * env(n, 0.003, 0.5) + 0.4 * lp(rng.standard_normal(n), 0.03) * env(n, 0.002, 0.3)


def slash(d=0.35):
    n = int(d * SR); tt = t(n)
    x = rng.standard_normal(n) * env(n, 0.002, 0.07)
    from scipy.signal import lfilter
    x = lfilter([1, -0.95], [1], x)
    return x * 0.6 + np.sin(2 * np.pi * (3000 - 6000 * tt) * tt) * env(n, 0.001, 0.05) * 0.3


def roar(d=1.6):
    n = int(d * SR); tt = t(n)
    f0 = 70 + 25 * np.sin(2 * np.pi * 7 * tt)
    x = np.sin(2 * np.pi * np.cumsum(f0) / SR) * (1 + 0.6 * rng.standard_normal(n))
    return lp(x, 0.08) * np.minimum(1, tt / 0.15) * np.exp(-tt / 0.9) * 1.6


def score12(dur):
    n = int(dur * SR); m = np.zeros(n)
    bpm = 88; b = 60 / bpm
    add(m, pad(38, n) * 0.25, 0)  # D drone
    scale = [62, 65, 67, 69, 72, 74]
    k = 0; tt = 0.0
    while tt < dur - 1:
        beat = int(round(tt / b))
        if beat % 4 in (0, 3) or (beat % 8 == 6): add(m, taiko() * 0.9, tt)
        if beat % 2 == 1: add(m, taiko(f=110) * 0.35, tt + b / 2)
        if 4.2 < tt and beat % 2 == 0: add(m, pluck(scale[(k * 3) % 6] - 12) * 0.35, tt); k += 1
        tt += b
    return m


def score13(dur):
    n = int(dur * SR); m = np.zeros(n)
    for i, ch in enumerate([[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 61]]):
        seg = 8.0
        for c in ch: add(m, pad(c, int((seg + 2) * SR)) * 0.13, i * seg)
    arp = [74, 77, 81, 84, 81, 77]
    tt, k = 3.3, 0
    while tt < dur - 1:
        add(m, pluck(arp[k % 6], int(0.5 * SR)) * 0.12, tt); k += 1; tt += 0.25
    tt = t(n); m += 0.18 * np.sin(2 * np.pi * 36 * tt) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.5 * tt))
    return m


def sfx12(dur):
    s = np.zeros(int(dur * SR))
    for c in [4.2, 10.6, 13.0, 17.8, 20.5, 23.6, 27.6]: add(s, whoosh(0.4) * 0.5, c - 0.2)
    add(s, roar() * 0.7, 4.6); add(s, roar() * 0.8, 18.0)
    add(s, boom() * 0.8, 6.3); add(s, slash() * 0.6, 8.8)
    for i in range(3): add(s, slash() * 0.9, 20.8 + i * 0.35)
    add(s, boom() * 0.9, 21.6); add(s, boom(2.4) * 0.7, 27.8)
    return s


def sfx13(dur):
    s = np.zeros(int(dur * SR))
    for c in [3.3, 10.1, 12.6, 17.7, 21.6, 24.8, 27.9]: add(s, whoosh(0.5, False) * 0.5, c - 0.25)
    add(s, boom(2.5) * 0.6, 3.3); add(s, whoosh(1.2) * 0.6, 10.6)
    add(s, boom() * 0.7, 20.2); add(s, whoosh(0.8) * 0.7, 23.2)
    add(s, boom(2.5) * 1.0, 26.4); add(s, boom(2.4) * 0.6, 28.0)
    return s


if __name__ == "__main__":
    w = sys.argv[1]
    d = {"s12": "s12-sukuna-vs-trex", "s13": "s13-gojo-vs-agujero-negro"}[w]
    film = f"{ROOT}/film-{w}"; out = f"{ROOT}/out/film-{w}"
    dur = {"s12": 31.2, "s13": 31.4}[w]
    import os; os.makedirs(f"{film}/audio", exist_ok=True)
    mus = (score12 if w == "s12" else score13)(dur); fx = (sfx12 if w == "s12" else sfx13)(dur)
    norm = lambda x: x / (np.abs(x).max() + 1e-9)
    sf.write(f"{film}/audio/music.wav", norm(mus) * 0.9, SR); sf.write(f"{film}/audio/sfx.wav", norm(fx) * 0.9, SR)
    subprocess.run(["cp", f"{ROOT}/{d}/narration/vo.wav", f"{film}/audio/vo.wav"])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{film}/audio/vo.wav", "-i", f"{film}/audio/music.wav", "-i", f"{film}/audio/sfx.wav",
                    "-filter_complex", "[0]adelay=0|0,aformat=channel_layouts=stereo[v];[1]volume=-17dB,aformat=channel_layouts=stereo[m];[2]volume=-9dB,aformat=channel_layouts=stereo[s];"
                    "[v][m][s]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", f"{film}/audio/mix.wav"], check=True)
    print("mix ok")
