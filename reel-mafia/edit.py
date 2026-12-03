"""Edit for the mafia AI test: speed ramps, cuts on the peak of each move, captions, music + whooshes.

  python3 reel-mafia/edit.py        (run from the repo root) -> out/reel-mafia/final.mp4
Clips come from vidIQ (MiniMax H3, 768x1344, 24 fps) in reel-mafia/clips/.
"""
import subprocess, os

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(ROOT), 'out', 'reel-mafia')
os.makedirs(OUT, exist_ok=True)
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'

# (clip, in, out, speed, whoosh)  -- holds at 1x, camera moves sped up
PIECES = [
    ('c1', 1.60, 3.25, 1.00, False),   # dolly back with her walk
    ('c1', 3.25, 5.10, 1.45, True),    # pull-back + crane up
    ('c2', 1.30, 2.60, 1.00, False),   # high wide, drift
    ('c2', 2.60, 3.95, 1.45, True),    # swoop down to her
    ('c3', 0.40, 1.80, 1.00, False),   # medium close, slow push
    ('c3', 1.80, 3.45, 1.70, True),    # push accelerates into the eyes -> hard cut
    ('c4', 0.00, 0.35, 1.00, False),   # Sal ECU (match cut)
    ('c4', 0.35, 3.10, 1.30, True),    # pull-back reveal of the Don
    ('c4', 3.10, 3.90, 1.00, False),
    ('c5', 1.05, 1.45, 1.00, False),   # beat before the crash zoom
    ('c5', 1.45, 2.35, 1.35, True),    # crash zoom
    ('c5', 2.35, 4.90, 1.00, False),   # the Don, smug
]

# captions: (piece index it starts on, offset s, text)
CAPS = [
    (0, 0.00, 'Nobody entered'), (0, 0.85, "the Don's hall"), (1, 0.10, 'uninvited.'),
    (2, 0.15, 'She did.'), (4, 0.05, 'One wrong look'), (5, 0.05, "and she's dead."),
    (6, 0.00, 'His own underboss'), (8, 0.00, 'let her in.'), (10, 0.45, 'Big mistake.'),
]

starts, t = [], 0.0
for c, a, b, sp, w in PIECES:
    starts.append(t); t += (b - a) / sp
TOTAL = t
cap_t = [starts[i] + o for i, o, _ in CAPS] + [TOTAL]

args = ['ffmpeg', '-y', '-v', 'error']
for c in sorted({p[0] for p in PIECES}):
    args += ['-i', os.path.join(ROOT, 'clips', c + '.mp4')]
idx = {c: i for i, c in enumerate(sorted({p[0] for p in PIECES}))}
args += ['-i', os.path.join(ROOT, 'audio', 'music.wav')]
mi = len(idx)

fc = []
for k, (c, a, b, sp, w) in enumerate(PIECES):
    fc.append(f'[{idx[c]}:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{sp},fps=30,'
              f'scale=1080:1920:flags=lanczos,setsar=1[v{k}]')
fc.append(''.join(f'[v{k}]' for k in range(len(PIECES))) + f'concat=n={len(PIECES)}:v=1:a=0[vc]')

# grain + slight vignette to glue the AI frames together, then captions
draw = '[vc]noise=alls=7:allf=t,vignette=PI/5'
for (i, o, txt), t0, t1 in zip(CAPS, cap_t, cap_t[1:]):
    txt = txt.replace("'", "’").replace(':', '\\:')
    alpha = f"if(lt(t,{t0:.3f}),0,min(1,(t-{t0:.3f})/0.08))"
    draw += (f",drawtext=fontfile={FONT}:text='{txt}':fontsize=78:fontcolor=0xF8D24A:"
             f"borderw=7:bordercolor=0x1C1208:shadowcolor=0x000000@0.55:shadowx=0:shadowy=5:"
             f"x=(w-text_w)/2:y=h*0.79-text_h/2:alpha='{alpha}':enable='between(t,{t0:.3f},{t1 - 0.001:.3f})'")
fc.append(draw + '[vout]')

# audio: music bed + a whoosh peaking in the middle of every camera move
aparts = [f'[{mi}:a]atrim=0:{TOTAL:.3f},volume=0.55,afade=t=out:st={TOTAL - 0.6:.3f}:d=0.6[mus]']
wl = []
for k, (c, a, b, sp, w) in enumerate(PIECES):
    if not w:
        continue
    d = (b - a) / sp
    dl = int(starts[k] * 1000)
    aparts.append(f'anoisesrc=d={d:.3f}:c=pink:a=0.6,highpass=f=300,lowpass=f=4500,'
                  f'afade=t=in:d={d * 0.6:.3f}:curve=exp,afade=t=out:st={d * 0.6:.3f}:d={d * 0.4:.3f},'
                  f'volume=0.5,adelay={dl}|{dl},aformat=channel_layouts=stereo[w{k}]')
    wl.append(f'[w{k}]')
aparts.append('[mus]' + ''.join(wl) + f'amix=inputs={1 + len(wl)}:normalize=0,'
              'loudnorm=I=-14:TP=-1:LRA=11[aout]')
fc += aparts

out = os.path.join(OUT, 'final.mp4')
args += ['-filter_complex', ';'.join(fc), '-map', '[vout]', '-map', '[aout]',
         '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p',
         '-c:a', 'aac', '-b:a', '192k', '-t', f'{TOTAL:.3f}', '-movflags', '+faststart', out]
subprocess.run(args, check=True)
print(f'{out}  {TOTAL:.2f}s')
for (i, o, txt), t0 in zip(CAPS, cap_t):
    print(f'  {t0:5.2f}s  {txt}')
