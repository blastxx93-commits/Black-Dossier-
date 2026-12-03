"""Mafia one-shot test: five vidIQ clips chained frame-to-frame into one continuous camera move.

  python3 reel-mafia2/edit.py   (from the repo root) -> out/reel-mafia2/final.mp4
No hard cuts: each clip starts on the keyframe the previous one ends on; joins get a 4-frame
dissolve to hide the last pixel of drift. Camera moves are gently sped up, dialogue plays at 1x
with the clip's own lip-synced voice. Narration (vidIQ voiceover, "Brian") sits in the gaps.
"""
import subprocess, os

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(ROOT), 'out', 'reel-mafia2')
os.makedirs(OUT, exist_ok=True)
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
XF = 0.13  # dissolve between clips (s)

# per clip: list of (in, out, speed, keep_voice)
CLIPS = [
    ('a', [(0.00, 3.50, 1.00, False)]),                                 # crane down, through the door
    ('b', [(0.06, 4.62, 1.25, False), (4.62, 6.56, 1.00, True)]),       # push to the Don / "You came alone, Enzo?"
    ('c', [(0.06, 4.58, 1.40, False), (4.58, 6.58, 1.00, True)]),       # orbit to Enzo / "Like you asked, Don Calogero."
    ('d', [(0.06, 3.70, 1.35, False), (3.70, 6.59, 1.00, True)]),       # orbit back / "Good. Nobody will miss you."
    ('e', [(0.06, 5.15, 1.00, False)]),                                 # rise to top-down, the men step in
]

# timeline
seg_len, seg_start, pieces = [], [], []
t = 0.0
for k, (c, ps) in enumerate(CLIPS):
    L = sum((b - a) / s for a, b, s, _ in ps)
    st = 0.0 if k == 0 else t - XF
    seg_start.append(st); seg_len.append(L)
    pt = st
    for a, b, s, v in ps:
        pieces.append((c, a, b, s, v, pt)); pt += (b - a) / s
    t = st + L
TOTAL = t

# captions: (time, text). Narration word times come from vidIQ's transcript of the voiceover.
N0 = 0.20                       # narration line 1 starts here
N2 = seg_start[4] + 2.3         # line 2 once the camera has risen
def voice_t(clip, word_t):      # time of a word inside a 1x dialogue piece
    for c, a, b, s, v, pt in pieces:
        if c == clip and v:
            return pt + (word_t - a)
CAPS = [
    (N0 + 0.10, 'Palermo, 1957.'), (N0 + 2.64, 'When Don Calogero'), (N0 + 3.62, 'called you at midnight,'),
    (N0 + 4.62, "you didn't ask why."), (N0 + 6.60, ''),
    (voice_t('b', 4.76), 'You came alone, Enzo?'), (voice_t('b', 6.50), ''),
    (voice_t('c', 4.70), 'Like you asked, Don Calogero.'), (voice_t('c', 6.55), ''),
    (voice_t('d', 3.80), 'Good.'), (voice_t('d', 4.76), 'Nobody will miss you.'), (voice_t('d', 6.59), ''),
    (N2, 'Enzo never left that room.'), (TOTAL, ''),
]
CAPS.sort()

args = ['ffmpeg', '-y', '-v', 'error']
for c, _ in CLIPS:
    args += ['-i', os.path.join(ROOT, 'clips', c + '.mp4')]
iN, iM = len(CLIPS), len(CLIPS) + 1
args += ['-i', os.path.join(ROOT, 'audio', 'narr.wav'), '-i', os.path.join(ROOT, 'audio', 'music.wav')]

fc = []
for k, (c, ps) in enumerate(CLIPS):
    names = []
    for j, (a, b, s, v) in enumerate(ps):
        n = f'p{k}_{j}'
        fc.append(f'[{k}:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{s},fps=30,scale=1080:1920:flags=lanczos,setsar=1,format=yuv420p[{n}]')
        names.append(f'[{n}]')
    fc.append((''.join(names) + f'concat=n={len(names)}:v=1:a=0' if len(names) > 1 else f'{names[0]}null') + f',settb=1/30,fps=30[s{k}]')
prev = 's0'
for k in range(1, len(CLIPS)):
    fc.append(f'[{prev}][s{k}]xfade=transition=fade:duration={XF}:offset={seg_start[k]:.3f}[x{k}]')
    prev = f'x{k}'

draw = f'[{prev}]noise=alls=6:allf=t,vignette=PI/4.5'
for (t0, txt), (t1, _) in zip(CAPS, CAPS[1:]):
    if not txt:
        continue
    txt = txt.replace("'", '’').replace(':', '\\:').replace(',', '\\,')
    alpha = f"min(1\\,(t-{t0:.3f})/0.10)"
    draw += (f",drawtext=fontfile={FONT}:text='{txt}':fontsize=66:fontcolor=0xF8D24A:"
             f"borderw=6:bordercolor=0x120A04:shadowcolor=0x000000@0.6:shadowx=0:shadowy=4:"
             f"x=(w-text_w)/2:y=h*0.80-text_h/2:alpha='{alpha}':enable='between(t\\,{t0:.3f}\\,{t1 - 0.001:.3f})'")
fc.append(draw + '[vout]')

# --- audio
au = []
voices = []
for n, (c, a, b, s, v, pt) in enumerate(pieces):
    if not v:
        continue
    k = [x[0] for x in CLIPS].index(c)
    d = int(pt * 1000)
    au.append(f'[{k}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,highpass=f=90,afade=t=in:d=0.05,afade=t=out:st={b - a - 0.08:.3f}:d=0.08,'
              f'aecho=0.8:0.5:35:0.18,volume=1.15,adelay={d}|{d},aformat=channel_layouts=stereo[dv{n}]')
    voices.append(f'[dv{n}]')
d0, d2 = int(N0 * 1000), int(N2 * 1000)
au.append(f'[{iN}:a]atrim=0:6.55,asetpts=PTS-STARTPTS,adelay={d0}|{d0},aformat=channel_layouts=stereo[n1]')
au.append(f'[{iN}:a]atrim=6.66:8.72,asetpts=PTS-STARTPTS,adelay={d2}|{d2},aformat=channel_layouts=stereo[n2]')
voices += ['[n1]', '[n2]']
au.append(''.join(voices) + f'amix=inputs={len(voices)}:normalize=0,apad=whole_dur={TOTAL:.3f},asplit=2[vox][vkey]')
# bed: dark music + rain (bright outside, muffled once we are through the door)
door = seg_start[0] + 2.9
au.append(f'[{iM}:a]atrim=0:{TOTAL:.3f},lowpass=f=2200,volume=0.42[mus]')
au.append(f'anoisesrc=d={TOTAL:.3f}:c=pink:a=0.5,highpass=f=400,asplit=2[r1][r2]')
au.append(f'[r1]lowpass=f=6000,volume=0.22,afade=t=out:st={door - 0.4:.3f}:d=0.6[rainout]')
au.append(f'[r2]lowpass=f=700,volume=0.10,afade=t=in:st={door - 0.4:.3f}:d=0.6[rainin]')
au.append('[mus][rainout][rainin]amix=inputs=3:normalize=0[bed]')
au.append('[bed][vkey]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[bedd]')
au.append('[bedd][vox]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1:LRA=11[aout]')
fc += au

out = os.path.join(OUT, 'final.mp4')
args += ['-filter_complex', ';'.join(fc), '-map', '[vout]', '-map', '[aout]',
         '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p',
         '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', f'{TOTAL:.3f}', '-movflags', '+faststart', out]
subprocess.run(args, check=True)
print(f'{out}  {TOTAL:.2f}s')
for t0, txt in CAPS:
    if txt:
        print(f'  {t0:6.2f}s  {txt}')
