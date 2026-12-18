"""Trilha sintetizada: drone, vento, chiado de rádio, sirene + narração."""
import numpy as np, wave, subprocess
from render import DUR, STARTS, TOTAL
SR = 44100; N = int(TOTAL * SR); rng = np.random.default_rng(1)
t = np.arange(N) / SR
def lp(x, k):  # passa-baixa simples (média móvel)
    return np.convolve(x, np.ones(k) / k, mode="same")
def seg(a, b):
    m = np.zeros(N); m[int(a * SR):int(min(b, TOTAL) * SR)] = 1; return lp(m, 4000)

out = np.zeros(N)
# drone grave contínuo
out += .05 * (np.sin(2 * np.pi * 55 * t) + .6 * np.sin(2 * np.pi * 58.3 * t) + .3 * np.sin(2 * np.pi * 110.5 * t)) * (0.7 + .3 * np.sin(2 * np.pi * .07 * t))
# vento
out += .06 * lp(rng.standard_normal(N), 60) * (0.6 + .4 * np.sin(2 * np.pi * .11 * t + 1))
# chiado do rádio
white = rng.standard_normal(N)
crackle = white * (rng.random(N) < .002) * 3
radio = lp(white, 3) + crackle
env = np.zeros(N)
s3, s4, s5 = STARTS[2], STARTS[3], STARTS[4]
env += seg(s3 + DUR[2] * .55, s3 + DUR[2]) * .05
r4 = np.clip((t - s4) / DUR[3], 0, 1) * seg(s4, s4 + DUR[3]); env += r4 * .09 + seg(s4, s4 + DUR[3]) * .02
r5 = np.clip((t - s5) / DUR[4], 0, 1) * seg(s5, s5 + DUR[4]); env += .04 * seg(s5, s5 + DUR[4]) + r5 * .12
env *= (1 + .5 * np.sin(2 * np.pi * 7 * t))  # chiado pulsando
out += radio * env
# estática nas transições e "whoosh" de névoa
for i in (2, 3, 5):
    a = int(STARTS[i] * SR); L = int(.35 * SR); out[a:a + L] += .25 * white[a:a + L] * np.linspace(1, 0, L)
for i in (1, 4):
    a = int((STARTS[i] - .4) * SR); L = int(1.1 * SR)
    out[a:a + L] += .18 * lp(white[a:a + L], 25) * np.sin(np.linspace(0, np.pi, L))
# sirene (subindo e descendo)
s6 = STARTS[5]; ts = np.clip(t - (s6 + .3), 0, None)
f = 300 + 250 * (0.5 - .5 * np.cos(2 * np.pi * ts / 4.0))
ph = 2 * np.pi * np.cumsum(f) / SR
siren = (np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * seg(s6 + .3, TOTAL - .2)
fade = np.clip((t - (s6 + .3)) / 3, 0, 1)
out += .09 * siren * fade
# efeitos mais baixos + abaixam (ducking) enquanto há narração
voz = np.zeros(N)
for i in range(6):
    w = wave.open(f"audio/s{i+1}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    a = int((STARTS[i] + .35) * SR); voz[a:a + len(x)] += x[:N - a] * 1.0
fala = lp((np.abs(voz) > .02).astype(float), 8000) > .05
duck = lp(np.where(fala, .35, 1.0), 6000)
out = out * .55 * duck + voz
out[-int(SR):] *= np.linspace(1, 0, int(SR))
out = np.tanh(out * 1.1) * .9
w = wave.open("trilha.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "video_mudo.mp4", "-i", "trilha.wav", "-af", "loudnorm=I=-14:TP=-1.5",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "amostra_silent_hill.mp4"], check=True)
print("ok")
