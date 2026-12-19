"""Monta o episódio: roteiro -> narração (ai33) -> quadros (cairo, em paralelo) -> áudio -> MP4.
Uso: python3 build.py tts | preview [idx...] | render | audio | final | all"""
import os, re, sys, json, math, shlex, hashlib, subprocess, wave, time
from concurrent.futures import ThreadPoolExecutor
from multiprocessing import Pool
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'eng'))

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'out'); TTS = os.path.join(OUT, 'tts'); SEG = os.path.join(OUT, 'seg')
VOICE, SPEED = 'elevenlabs_JtsJ92GEgdp3a2T7HYWT', '1.1'
FPS, SR = 30, 44100
LEAD, TAIL, TITLE_EXTRA = .25, .66, .5
for d in (OUT, TTS, SEG): os.makedirs(d, exist_ok=True)

# ---------------------------------------------------------------- roteiro
def parse():
    beats, day, hour = [], 1, '07h12'
    for ln in open(os.path.join(ROOT, 'roteiro.txt'), encoding='utf-8'):
        ln = ln.strip()
        if not ln or ln.startswith('#') or '|' not in ln: continue
        head, narr = ln.split('|', 1)
        toks = shlex.split(head)
        p = {'shot': toks[0]}
        for tk in toks[1:]:
            k, v = tk.split('=', 1); p[k] = v
        for k in ('chiado', 'n', 'dia'):
            if k in p and k != 'n': p[k] = int(p[k])
        if p['shot'] == 'titulo': day, hour = p['dia'], p['hora']
        p['day'], p['hour'] = day, hour
        p['text'] = narr.strip()
        beats.append(p)
    for i, b in enumerate(beats): b['idx'] = i
    return beats

def tts_path(b):
    h = hashlib.md5(f"{VOICE}|{SPEED}|{b['text']}".encode()).hexdigest()[:12]
    return os.path.join(TTS, f"{h}.wav")

# ---------------------------------------------------------------- narração
def tts_one(b):
    out = tts_path(b)
    if os.path.exists(out) and os.path.getsize(out) > 1000: return out
    for attempt in range(60):
        try:
            r = subprocess.run(['curl', '-s', '-X', 'POST', 'https://api.ai33.pro/v3/text-to-speech', '-H', 'xi-api-key: x',
                                '-F', f"text={b['text']}", '-F', f'voice_id={VOICE}', '-F', f'speed={SPEED}'], capture_output=True, text=True, timeout=60)
            jr = json.loads(r.stdout)
            if 'task_id' not in jr:
                time.sleep(8); continue
            tid = jr['task_id']
            for _ in range(80):
                time.sleep(3)
                j = json.loads(subprocess.run(['curl', '-s', f'https://api.ai33.pro/v1/task/{tid}', '-H', 'xi-api-key: x'], capture_output=True, text=True, timeout=60).stdout)
                if j.get('status') == 'done':
                    mp3 = out + '.mp3'
                    subprocess.run(['curl', '-s', '-o', mp3, j['metadata']['audio_url']], check=True, timeout=120)
                    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-ar', str(SR), '-ac', '1', out], check=True)
                    os.remove(mp3); return out
                if j.get('status') in ('error', 'failed'): break
        except Exception as e:
            print('tts retry', b['idx'], e)
        time.sleep(5)
    raise RuntimeError(f"TTS falhou no beat {b['idx']}")

def wav_len(p):
    w = wave.open(p); return w.getnframes() / w.getframerate()

def timeline(beats):
    t = 0.0
    for b in beats:
        b['voice'] = wav_len(tts_path(b))
        extra = TITLE_EXTRA if b['shot'] in ('titulo', 'regra', 'sirene') else 0
        b['dur'] = round((LEAD + b['voice'] + TAIL + extra) * FPS) / FPS
        b['start'] = t; t += b['dur']
    return t

# ---------------------------------------------------------------- render
def overlay(c, b, t, f):
    import cairo, random
    from scenes import text, rect, rr, W, H
    # grão leve
    r = random.Random(f % 8)
    c.set_source_rgba(1, 1, 1, .025)
    for _ in range(500): c.rectangle(r.uniform(0, W), r.uniform(0, H), 2, 2)
    c.fill()
    if b['shot'] not in ('titulo', 'regra') and b['idx'] >= HOOK_N:
        s = f"DIA {b['day']:02d}  ·  {b['hour']}"
        rr(c, 56, H - 116, 360, 60, 6, (0, 0, 0, .5)); rect(c, 56, H - 116, 7, 60, (.86, .24, .18, 1))
        text(c, s, 84, H - 75, 28, (.93, .9, .85, 1), font="JetBrains Mono", bold=False)
    lvl = int(b.get('chiado', 0) or 0)
    if lvl and b['shot'] not in ('titulo', 'regra', 'mapa'):
        x, y = W - 300, 60
        rr(c, x, y, 240, 64, 8, (0, 0, 0, .5))
        rr(c, x + 16, y + 14, 26, 36, 4, (.85, .82, .76, 1)); rect(c, x + 34, y + 2, 4, 14, (.85, .82, .76, 1))
        n = {1: 2, 2: 4, 3: 6}[min(3, lvl)]
        for i in range(6):
            on = i < n and (i < n - 1 or (f // 4) % 2 == 0)
            col = (.86, .24, .18, 1) if (on and i >= 3) else ((.9, .82, .6, 1) if on else (.3, .28, .26, 1))
            rect(c, x + 60 + i * 28, y + 44 - i * 5, 20, 8 + i * 5, col)

def seg_path(b):
    src = b''.join(open(os.path.join(ROOT, 'eng', f), 'rb').read() for f in ('shots.py', 'scenes.py', 'chars.py', 'monsters.py', 'detail.py'))
    src += open(os.path.abspath(__file__), 'rb').read().split('# ---------------------------------------------------------------- áudio'.encode())[0]
    sig = hashlib.md5(json.dumps({k: v for k, v in b.items() if k not in ('start',)}, sort_keys=True).encode() + src).hexdigest()[:16]
    return os.path.join(SEG, f"{b['idx']:03d}_{sig}.mp4")

HOOK_N = 10  # cenas do gancho: cortes mais rápidos
SPLIT = ('anda', 'corre', 'close', 'dialogo', 'monstro', 'esconde', 'paisagem', 'lanterna')

def cuts(b):
    """Instantes de corte interno (troca de enquadramento) dentro de uma cena."""
    d = b['dur']
    if b['shot'] not in SPLIT: return []
    if b['idx'] < HOOK_N: n = max(1, round(d / 2.2))
    elif d < 5.0: return []
    else: n = min(3, round(d / 3.8))
    return [d * k / n for k in range(1, n)]

def focus(b, t, sub):
    """Zoom e ponto de interesse do enquadramento 'sub' (0 = plano original)."""
    from scenes import GY, ease, lerp
    sh, d = b['shot'], b['dur']
    if sub == 0: return None
    alt = sub == 2
    if sh in ('anda', 'corre'):
        run = sh == 'corre'
        sx = lerp(900, 1180, ease(t / d)) if run else lerp(560, 760, ease(t / d))
        if alt and run and b.get('m'): return (1.5, lerp(-260, 330, min(1, t / d * 1.2)) + 60, GY - 280)
        if alt: return (1.35, sx + 200, GY - 200)
        return (1.6, sx, GY - 300)
    if sh == 'close':
        return (1.5, 760 if b.get('com') else 960, 420) if not alt else (1.45, 1300, 520)
    if sh == 'dialogo':
        spk = 700 if b.get('fala') == 'heroi' else 1240
        lis = 1240 if spk == 700 else 700
        return (1.55, lis if alt else spk, 470)
    if sh == 'monstro':
        m = b.get('m')
        if m == 'voador': return (1.4, 960, 380)
        if m == 'cao': return (1.6, 1150, GY - 170)
        if m == 'boneca': return (1.45, 1150, GY - 560)
        if m == 'lider': return (1.6, 1150, GY - 470)
        return (1.75 if not alt else 1.4, 1150, GY - 440 if not alt else GY - 260)
    if sh == 'esconde':
        return (1.75, 730, GY - 220) if not alt else (1.5, 1500, GY - 260)
    if sh == 'paisagem': return (1.5, 1250 if not alt else 700, GY - 300)
    if sh == 'lanterna': return (1.5, 1300 if not alt else 500, GY - 300)
    return None

def draw_frame(c, b, t, ctx, SHOTS):
    from shots import zoom
    import r6; r6.HIDE_DOLL = b.get('m') == 'boneca'
    import chars; chars.HERO_STYLE = 'heroi_sp' if b.get('env') == 'rua_sp' else 'heroi'
    cl = cuts(b); sub = sum(1 for x in cl if t >= x)
    if sub == 0: SHOTS[b['shot']](c, t, b['dur'], b, ctx); return
    variant = 1 if sub % 2 == 1 else 2
    if b['shot'] == 'close' and variant == 1 and b['idx'] % 2 == 1 and b['idx'] >= HOOK_N:
        # contraplano: o que o personagem está vendo
        SHOTS['paisagem'](c, t, b['dur'], dict(b, shot='paisagem'), ctx); return
    fz = focus(b, t, variant)
    c.save()
    if fz: zoom(c, fz[0], fz[1], fz[2])
    SHOTS[b['shot']](c, t, b['dur'], b, ctx)
    c.restore()

def render_beat(args):
    b, total_prev, force = args
    out = seg_path(b)
    if not force and os.path.exists(out + '.ok'): return out
    import cairo
    from shots import SHOTS
    from scenes import W, H, ease
    n = int(round(b['dur'] * FPS))
    ctx = {'camx0': (b['idx'] * 937) % 4000 + 200}
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    shot = SHOTS[b['shot']]
    for f in range(n):
        t = f / FPS
        surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(surf)
        c.set_source_rgb(0, 0, 0); c.paint()
        draw_frame(c, b, t, ctx, SHOTS)
        overlay(c, b, t, b['idx'] * 1000 + f)
        if b['shot'] == 'titulo':
            a = max(1 - ease(t / .3), ease((t - (b['dur'] - .3)) / .3))
            if a > 0: c.set_source_rgba(0, 0, 0, a); c.paint()
        if b['idx'] == 0 and t < .8: c.set_source_rgba(0, 0, 0, 1 - ease(t / .8)); c.paint()
        if b.get('last') and t > b['dur'] - 1.2: c.set_source_rgba(0, 0, 0, ease((t - (b['dur'] - 1.2)) / 1.0)); c.paint()
        surf.flush(); p.stdin.write(bytes(surf.get_data()))
    p.stdin.close(); p.wait()
    open(out + '.ok', 'w').write('ok')
    return out

def preview(beats, idxs, frac=(.15, .5, .85)):
    import cairo
    from shots import SHOTS
    from PIL import Image
    tiles = []
    for i in idxs:
        b = beats[i]; ctx = {'camx0': (b['idx'] * 937) % 4000 + 200}
        for fr in frac:
            t = b['dur'] * fr
            s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 1920, 1080); c = cairo.Context(s)
            draw_frame(c, b, t, ctx, SHOTS); overlay(c, b, t, 0); s.flush()
            im = Image.frombuffer('RGBA', (1920, 1080), bytes(s.get_data()), 'raw', 'BGRA', 0, 1).convert('RGB').resize((480, 270))
            tiles.append(im)
    cols = len(frac) * 2
    rows = math.ceil(len(tiles) / cols)
    o = Image.new('RGB', (480 * cols, 270 * rows))
    for k, im in enumerate(tiles): o.paste(im, ((k % cols) * 480, (k // cols) * 270))
    o.save(os.path.join(OUT, 'preview.jpg'), quality=85)

# ---------------------------------------------------------------- áudio
def lp(x, k): return np.convolve(x, np.ones(k) / k, mode='same')

def build_audio(beats, total):
    import chars as C
    N = int(total * SR) + SR; rng = np.random.default_rng(3)
    t = np.arange(N) / SR
    music = np.zeros(N); sfx = np.zeros(N); voz = np.zeros(N)
    white = rng.standard_normal(N)
    def put(arr, at, x, g=1.0):
        a = int(at * SR); e = min(N, a + len(x)); arr[a:e] += x[:e - a] * g
    def env(n, att=.01, rel=.2):
        e = np.ones(n); a = int(att * SR); r = int(rel * SR)
        if a: e[:a] = np.linspace(0, 1, a)
        if r: e[-r:] *= np.linspace(1, 0, r)
        return e
    # trilha de fundo: drone que muda de humor por bloco (névoa / Outro Lado / perigo)
    for b in beats:
        a, e = int(b['start'] * SR), int((b['start'] + b['dur']) * SR); tt = t[a:e]
        outro = b.get('env', '').endswith('_outro') or b['shot'] == 'sirene'
        danger = int(b.get('chiado', 0) or 0)
        base = 55 if not outro else 41.2
        x = .05 * (np.sin(2 * np.pi * base * tt) + .6 * np.sin(2 * np.pi * base * 1.06 * tt) + .3 * np.sin(2 * np.pi * base * 2.01 * tt))
        x += .045 * lp(white[a:e], 70) * (.6 + .4 * np.sin(2 * np.pi * .11 * tt))
        if outro: x += .03 * np.sign(np.sin(2 * np.pi * 2.0 * tt)) * lp(white[a:e], 6) * .5 + .02 * np.sin(2 * np.pi * 82.4 * tt) * (np.sin(2 * np.pi * .5 * tt) > 0)
        if danger >= 2: x += .03 * np.sin(2 * np.pi * 110 * tt) * (.5 + .5 * np.sin(2 * np.pi * 6 * tt))
        if b['shot'] in ('close', 'dialogo') and b.get('emo') in ('triste', 'alivio'):
            x += .025 * (np.sin(2 * np.pi * 220 * tt) + np.sin(2 * np.pi * 277.2 * tt) + np.sin(2 * np.pi * 329.6 * tt)) * (.5 + .5 * np.sin(2 * np.pi * .25 * tt))
        music[a:e] += x
    music = lp(music, 400)  # suaviza emendas
    # trilha de tensão (bem baixa): cordas dissonantes + pulso grave + trêmulo agudo nos momentos de perigo
    def tension(b):
        lvl = int(b.get('chiado', 0) or 0); sh = b['shot']
        if sh in ('corre',) or (sh == 'monstro' and b.get('modo', 'revela') != 'anda') or lvl >= 2: return 1.0
        if sh in ('esconde', 'lanterna', 'sirene') or lvl == 1 or sh == 'monstro': return .6
        if b.get('env', '').endswith('_outro') or b.get('emo') in ('medo', 'alerta'): return .3
        return 0.0
    for b in beats:
        tv = tension(b)
        if tv <= 0: continue
        pre, post = 1.2, 1.5
        s0 = max(0, b['start'] - pre); e0 = min(total, b['start'] + b['dur'] + post)
        a, e = int(s0 * SR), int(e0 * SR); L = e - a; tt = t[a:e]
        envl = np.ones(L); fi = int(pre * SR); fo = int(post * SR)
        envl[:fi] = np.linspace(0, 1, fi) ** 2; envl[-fo:] *= np.linspace(1, 0, fo) ** 2
        pad = np.zeros(L)
        for f0 in (73.42, 77.78, 110.0, 116.54):  # cluster dissonante D/D#/A/A#
            vib = 1 + .004 * np.sin(2 * np.pi * 4.7 * tt + f0)
            for h in (1, 2, 3):
                pad += np.sin(2 * np.pi * f0 * h * tt * vib) / (h * h)
        pad = lp(pad, 12) * (.6 + .4 * np.sin(2 * np.pi * .13 * tt))
        trem = np.sin(2 * np.pi * 587.3 * tt) * (.5 + .5 * np.sin(2 * np.pi * 7.5 * tt)) * .25 * tv
        per = .42 if tv >= 1 else .62
        pulse = np.zeros(L)
        k0 = int(np.ceil(s0 / per))
        while k0 * per < e0:
            st = int((k0 * per - s0) * SR); n = int(.25 * SR); k0 += 1
            if st + n > L: break
            ts = np.arange(n) / SR
            pulse[st:st + n] += np.sin(2 * np.pi * (58 - 20 * ts) * ts) * np.exp(-ts * 14)
        music[a:e] += (pad * .022 + trem * .02 + pulse * .09) * tv * envl
    for b in beats:
        s0, d = b['start'], b['dur']; lvl = int(b.get('chiado', 0) or 0); sh = b['shot']
        # chiado do rádio
        if lvl:
            a, e = int(s0 * SR), int((s0 + d) * SR)
            x = (lp(white[a:e], 3) + white[a:e] * (rng.random(e - a) < .002) * 3) * (.02 + .03 * lvl) * (1 + .5 * np.sin(2 * np.pi * (4 + lvl * 2) * t[a:e]))
            sfx[a:e] += x * env(e - a, .15, .3)
        # passos (sincronizados com a animação)
        mode = 'run' if sh == 'corre' else ('sneak' if b.get('devagar') else 'walk') if sh == 'anda' else ('sneak' if sh == 'lanterna' and b.get('apagada') else None)
        if mode:
            stop = d * .55 if b.get('olha') else d
            for ft in C.footstep_times(0, stop, mode):
                L = int(.08 * SR); x = lp(rng.standard_normal(L), 10) * np.exp(-np.linspace(0, 8, L))
                put(sfx, s0 + ft, x, .25 if mode == 'run' else .16)
        # sustos e sons dos monstros
        m = b.get('m')
        if sh == 'monstro' or (sh in ('corre', 'esconde', 'lanterna') and m):
            if sh == 'monstro' and b.get('modo', 'revela') in ('revela', 'ataca'):
                L = int(2.5 * SR); tt = np.arange(L) / SR
                boom = np.sin(2 * np.pi * (48 - 14 * tt) * tt) * np.exp(-tt * 1.6) + lp(rng.standard_normal(L), 30) * np.exp(-tt * 3) * .6
                put(sfx, s0 + .05, boom, .5)
            L = int(min(d, 6) * SR); tt = np.arange(L) / SR
            if m == 'carrasco':
                scr = lp(rng.standard_normal(L), 2) * (.5 + .5 * np.sin(2 * np.pi * .58 * tt)) ** 2
                put(sfx, s0 + .3, scr * env(L, .3, 1.0), .09)
            elif m == 'cao':
                gr = np.sin(2 * np.pi * (70 + 20 * np.sin(2 * np.pi * 9 * tt)) * tt) * lp(rng.standard_normal(L), 20) * 3
                put(sfx, s0 + .2, gr * env(L, .2, .8), .08)
            elif m == 'voador':
                sc = np.sin(2 * np.pi * (1800 + 600 * np.sin(2 * np.pi * 3 * tt)) * tt) * (np.sin(2 * np.pi * .7 * tt) > .6)
                put(sfx, s0 + .2, lp(sc, 3) * env(L, .05, .5), .05)
            elif m in ('rastejante', 'enfermeira'):
                cr = lp(rng.standard_normal(L), 4) * (rng.random(L) < .004) * 6
                put(sfx, s0 + .2, lp(cr, 30) * env(L, .2, .5), .25)
        if sh in ('esconde', 'lanterna'):  # coração
            for k in range(int(d / .78)):
                L = int(.12 * SR); tt = np.arange(L) / SR; x = np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 30)
                put(sfx, s0 + .3 + k * .78, x, .35); put(sfx, s0 + .3 + k * .78 + .2, x, .22)
        if sh == 'sirene':
            a = int(s0 * SR); L = int(d * SR); tt = np.arange(L) / SR
            fq = 300 + 250 * (0.5 - .5 * np.cos(2 * np.pi * tt / 4.0)); ph = 2 * np.pi * np.cumsum(fq) / SR
            x = (np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * env(L, .8, 1.2)
            if b.get('fim'): x *= np.linspace(1, 0, L) ** 2
            sfx[a:a + L] += x[:N - a] * .07
        if sh in ('titulo', 'regra'):
            L = int(1.2 * SR); tt = np.arange(L) / SR
            hit = np.sin(2 * np.pi * 65 * tt) * np.exp(-tt * 4) + lp(rng.standard_normal(L), 8) * np.exp(-tt * 12) * .3
            put(sfx, s0 + .05, hit, .35)
        for ct in cuts(b):  # sopro curto em cada corte interno
            L = int(.35 * SR); tt = np.arange(L) / SR
            put(sfx, s0 + ct - .12, lp(rng.standard_normal(L), 18) * np.sin(np.pi * tt / .35) ** 2, .06)
        # narração
        w = wave.open(tts_path(b)); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
        put(voz, s0 + LEAD, x)
    fala = lp((np.abs(voz) > .015).astype(float), 9000) > .03
    duck = lp(np.where(fala, .38, 1.0), 8000)
    out = (music * .8 + sfx) * duck * .6 + voz
    out[:SR] *= np.linspace(0, 1, SR); out[-2 * SR:] *= np.linspace(1, 0, 2 * SR)
    out = np.tanh(out * 1.05) * .92
    w = wave.open(os.path.join(OUT, 'trilha.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()

# ---------------------------------------------------------------- main
if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'all'
    beats = parse()
    if cmd in ('tts', 'all'):
        with ThreadPoolExecutor(5) as ex: list(ex.map(tts_one, beats))
        print('tts ok')
    total = timeline(beats); beats[-1]['last'] = True
    print(f'{len(beats)} cenas, {total / 60:.1f} min')
    if cmd == 'preview':
        preview(beats, [int(x) for x in sys.argv[2:]]); print('preview ok')
    if cmd in ('render', 'all'):
        t0 = time.time()
        with Pool(4) as pool:
            for i, _ in enumerate(pool.imap_unordered(render_beat, [(b, 0, False) for b in beats])):
                if i % 10 == 0: print(f'render {i}/{len(beats)}  {time.time() - t0:.0f}s', flush=True)
    if cmd in ('audio', 'final', 'all'):
        build_audio(beats, total); print('audio ok')
    if cmd in ('final', 'all'):
        lst = os.path.join(OUT, 'lista.txt')
        open(lst, 'w').write(''.join(f"file '{seg_path(b)}'\n" for b in beats))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', os.path.join(OUT, 'video.mp4')], check=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(OUT, 'video.mp4'), '-i', os.path.join(OUT, 'trilha.wav'),
                        '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest',
                        os.path.join(OUT, 'episodio3_round6.mp4')], check=True)
        print('final ok')
