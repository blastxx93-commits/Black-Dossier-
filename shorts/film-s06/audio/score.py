# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""Light, playful bed for the "human vs animal" shorts (like the reference: quiet, bouncy, under the voice).

112 BPM, C major, I-vi-IV-V. Marimba-ish plucks on the off-beats, staccato bass, soft kick,
clap on 2 and 4, closed hats. Breaks to marimba alone for the question and the ending sting.
Writes <film>/audio/music.wav. beats.json stays at period 1 s (the film is timed in seconds).

    MOTION_REEL_SKILL=<skill> uv run film-s02/audio/score.py [duration]
"""
import os
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(os.environ["MOTION_REEL_SKILL"]) / "scripts"))
from dsp import SR, Bus, kick, clap, hat, bass_note, keys, filt, tvec, seed, hz, reverb  # noqa: E402

seed(11)
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 49.0
BPM = 126
bar = 4
n_beats = int(DUR / (60 / BPM)) + 4

def marimba(note, length=0.32):
    n = int(length * SR); t = tvec(n); f = hz(note)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t / 0.03)
    return x * np.exp(-t / 0.12) * (1 - np.exp(-t / 0.0015))

PROG = [  # S04: D minor, deep-sea mood (i - VI - III - VII)
    ("A1", ["A4", "C#5", "E5", "C#5"]),
    ("F#1", ["F#4", "A4", "C#5", "A4"]),
    ("D2", ["D5", "F#5", "A5", "F#5"]),
    ("E2", ["E5", "G#5", "B5", "G#5"]),
]
MELODY = ["C#6", "B5", "A5", "E5", "F#5", "A5", "B5", "G#5"]

drums, bass, mar, pad = (Bus(DUR + 2, BPM) for _ in range(4))
for b in range(n_beats):
    barno, beat = divmod(b, bar)
    root, tones = PROG[barno % 4]
    intro = b < 8           # question: marimba alone
    if not intro:
        if beat in (0, 2): drums.add(kick(soft=True), b, 0.55)
        drums.add(clap(tight=True), b, 0.2) if beat in (1, 3) else None
        [drums.add(hat(), b + h, 0.08, pan=0.3) for h in (0, 0.25, 0.5, 0.75)]
        bass.add(bass_note(root, 0.22, cutoff=700), b, 0.42)
        bass.add(bass_note(root, 0.15, cutoff=600), b + 0.5, 0.25)
    # off-beat marimba arpeggio
    mar.add(marimba(tones[beat]), b + 0.5, 0.32, pan=-0.25)
    if barno % 2 == 1 and not intro:
        mar.add(marimba(MELODY[(b * 3) % len(MELODY)], 0.4), b, 0.22, pan=0.25)
    if beat == 0:
        pad.add(keys([tones[0], tones[1], tones[2]], 60 / BPM * 4), b, 0.22)

mix = drums.x + bass.x + reverb(mar.x, wet=0.15) + reverb(pad.x, wet=0.25)
n = int(DUR * SR)
mix = mix[:, :n]
fade = int(1.2 * SR)
mix[:, -fade:] *= np.linspace(1, 0, fade)
mix = filt(mix, "highpass", 45)
mix /= np.abs(mix).max() + 1e-9
mix *= 0.8
out = Path(__file__).parent / "music.wav"
sf.write(out, mix.T, SR, subtype="PCM_24")
print(f"music.wav {DUR:.1f}s @ {BPM} BPM -> {out}")
