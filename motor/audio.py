# Mixagem: narração + trilha por capítulo + ambiente por cena + efeitos -> final.wav
# Uso: python3 audio.py <pasta-do-video>
import json, sys, os, subprocess, numpy as np
D = sys.argv[1]; os.chdir(D)
SR = 44100; J = json.load(open('times.json')); S = json.load(open('segs.json')); C = json.load(open('video.json'))
TT = J['total']; N = int(SR * TT); t = np.arange(N) / SR; rng = np.random.default_rng(1)
def load(p): return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']), np.float32).astype(np.float32)
def lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X /= np.sqrt(1 + (f / fc) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)
def put(buf, x, at):
    a = int(at * SR); x = x[:max(0, N - a)]
    if a < 0: x = x[-a:]; a = 0
    buf[a:a + len(x)] += x
# ---------- narração ----------
nar = np.zeros(N, np.float32)
for i, tm in enumerate(J['times']): put(nar, load(f'audio/a{i}.mp3'), tm['start'])
# ---------- trilha: uma música por capítulo, com crossfade ----------
mus = np.zeros(N, np.float32); spans = []
for i, s in enumerate(S):
    tr = next((m for k, m in C['music'] if s['chap'].startswith(k)), C['music'][-1][1])
    st = J['times'][i]['start'] - (s.get('pause') or 0) - (0.6 if i == 0 else 0)
    if not spans or spans[-1][2] != tr: spans.append([st, None, tr])
for k in range(len(spans)): spans[k][1] = spans[k + 1][0] if k + 1 < len(spans) else TT
cache = {}
for a, b, tr in spans:
    x = cache.setdefault(tr, load(f'music/{tr}.mp3')); L = int((b - a + 3) * SR)
    seg = np.tile(x, L // len(x) + 1)[:L].copy(); n = len(seg)
    fi, fo = int(2.5 * SR), int(3 * SR); seg[:fi] *= np.linspace(0, 1, fi); seg[-fo:] *= np.linspace(1, 0, fo)
    put(mus, seg, a - 0.5)
mus /= (np.abs(mus).max() + 1e-6)
# ---------- ambiente por cena ----------
amb = np.zeros(N, np.float32)
noise = rng.standard_normal(N).astype(np.float32)
waves = lp(noise, 500); waves /= np.abs(waves).max(); waves *= (0.5 + 0.5 * np.sin(2 * np.pi * t / 6.5) ** 2)
wind = lp(noise[::-1].copy(), 250); wind /= np.abs(wind).max()
hiss = noise - lp(noise, 3000); hiss /= np.abs(hiss).max()
KIND = {'sea': waves * 0.22, 'storm': waves * 0.5 + hiss * 0.12 + wind * 0.3, 'rain': waves * 0.15 + hiss * 0.1,
        'land': wind * 0.08, 'city': wind * 0.1, 'under': lp(noise, 180) / 3 * 0.35, 'none': None}
amap = C['ambience']; env = {k: np.zeros(N, np.float32) for k in KIND}
for sh in J['shots']:
    k = amap.get(str(sh['scene']), amap['default']); a, b = int(sh['start'] * SR), int(min(TT, sh['start'] + sh['dur']) * SR)
    env[k][a:b] = 1
for k, e in env.items():
    if KIND[k] is None: continue
    c = np.concatenate([[0], np.cumsum(e, dtype=np.float64)]); h = SR // 2   # transição de 1 s entre ambientes (média móvel)
    idx = np.arange(N); e = ((c[np.minimum(idx + h, N)] - c[np.maximum(idx - h, 0)]) / SR).astype(np.float32)
    amb += KIND[k] * e
# ---------- efeitos ----------
sfx = np.zeros(N, np.float32)
def scene_start(sc): return min(s['sceneStart'] for s in J['shots'] if s['scene'] == sc)
def boom():
    d = np.arange(int(3 * SR)) / SR; return (lp(rng.standard_normal(len(d)).astype(np.float32), 300) * np.exp(-d * 2) * 2.4 + np.sin(2 * np.pi * (55 - 15 * np.minimum(d, 1)) * d) * np.exp(-d * 3)).astype(np.float32)
def splash():
    d = np.arange(int(1.2 * SR)) / SR; return (lp(rng.standard_normal(len(d)).astype(np.float32), 2500) * np.exp(-d * 4) * 1.2).astype(np.float32)
def thunder():
    d = np.arange(int(4 * SR)) / SR; return (lp(rng.standard_normal(len(d)).astype(np.float32), 120) * np.exp(-d * 1.2) * 3).astype(np.float32)
FX = {'boom': boom, 'splash': splash, 'thunder': thunder}
for e in C.get('sfx', []): put(sfx, FX[e['type']](), scene_start(e['scene']) + e.get('at', 0))
for h in J['hls']:  # whoosh + toque em cada destaque
    d = np.arange(int(0.6 * SR)) / SR; w = lp(rng.standard_normal(len(d)).astype(np.float32), 2500) * np.sin(np.pi * np.clip(d / 0.45, 0, 1)) ** 2 * 0.5
    put(sfx, w.astype(np.float32), h['start'] - 0.2)
    d = np.arange(int(1 * SR)) / SR; put(sfx, ((np.sin(2 * np.pi * 660 * d) + 0.5 * np.sin(2 * np.pi * 990 * d)) * np.exp(-d * 9) * 0.12).astype(np.float32), h['start'])
    if h['type'] == 'subscribe':
        d = np.arange(int(0.08 * SR)) / SR; put(sfx, (np.sin(2 * np.pi * 2000 * d) * np.exp(-d * 60) * 0.4).astype(np.float32), h['start'] + 1.2)
def wav(name, x):
    x = np.clip(x, -1, 1); s = (np.stack([x, x], 1) * 32767).astype(np.int16)
    import wave; w = wave.open(name, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(s.tobytes()); w.close()
wav('nar.wav', nar / (np.abs(nar).max() + 1e-6) * 0.9)
bed = mus * 0.30 + amb * 0.55 + sfx * 0.6
wav('bed.wav', bed / max(1, np.abs(bed).max()))
print('áudio pronto', round(TT, 1), 's')
