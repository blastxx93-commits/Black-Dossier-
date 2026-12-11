# Narração pela AI33.pro (ElevenLabs) + tempo de cada palavra alinhado ao TEXTO ORIGINAL -> a{i}.mp3, words.json
import json, hashlib, shutil, time, requests, difflib, unicodedata, re, os, sys, concurrent.futures as cf
VOICE = 'elevenlabs_B5xRoCa6SWVg1zvHSzbF'  # Eduardo - Professional, Firm, Reliable (BR)
SPEED = '1.1'  # velocidade da fala (0.5 a 1.5)
API, H = 'https://api.ai33.pro', {'xi-api-key': 'proxy-injected'}  # chave injetada pelo proxy do ambiente
D = sys.argv[1] if len(sys.argv) > 1 else '.'
os.chdir(D); os.makedirs('audio', exist_ok=True)
S = json.load(open('segs.json'))
TXT = lambda s: s['say'] if isinstance(s, dict) else s[0]   # texto falado
ORIG = lambda s: s['text'] if isinstance(s, dict) else s[0] # texto da legenda
norm = lambda x: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', x.lower()))

KEY = lambda i: hashlib.md5((TXT(S[i]) + VOICE + SPEED).encode()).hexdigest()[:16]
def tts(i):
    k = KEY(i); cache = f'audio/cache/{k}.words.json'
    if os.path.exists(cache):
        shutil.copy(f'audio/cache/{k}.mp3', f'audio/a{i}.mp3'); return json.load(open(cache))
    for tent in range(10):
        try: return _tts(i)
        except Exception as e: print('retry', i, repr(e)[:200], flush=True); time.sleep(10 + tent * 10)
    raise RuntimeError(i)
def _tts(i):
    r = requests.post(f'{API}/v3/text-to-speech', headers=H, files={k: (None, v) for k, v in
        {'text': TXT(S[i]), 'voice_id': VOICE, 'with_transcript': 'true', 'speed': SPEED}.items()}).json()
    if 'task_id' not in r: raise RuntimeError(str(r)[:200])
    tid = r['task_id']
    while True:
        time.sleep(2); d = requests.get(f'{API}/v3/task/{tid}', headers=H).json()['data']
        if d['status'] == 'error': raise RuntimeError(d)
        md = d['metadata']
        if d['status'] == 'done' and md.get('transcript_status') == 'completed': break
    open(f'audio/a{i}.mp3', 'wb').write(requests.get(md['audio_url']).content)
    tw = [w for seg in requests.get(md['json_url']).json() for w in seg['words'] if w['type'] == 'word']
    os.makedirs('audio/cache', exist_ok=True); k = KEY(i)
    shutil.copy(f'audio/a{i}.mp3', f'audio/cache/{k}.mp3'); json.dump(tw, open(f'audio/cache/{k}.words.json', 'w')); print('ok', i, flush=True); return tw

def align(orig_text, tw):
    """Mapeia as palavras do roteiro nos tempos da transcrição (números falados por extenso etc.)."""
    O = orig_text.split(); a = [norm(x) for x in O]; b = [norm(w['text']) for w in tw]
    out = [None] * len(O); last = tw[0]['start'] if tw else 0
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1): w = tw[j1 + k]; out[i1 + k] = (w['start'], w['end']); last = w['end']
        elif i2 > i1:
            s0 = tw[j1]['start'] if j2 > j1 else last; s1 = tw[j2 - 1]['end'] if j2 > j1 else last
            n = i2 - i1
            for k in range(n): out[i1 + k] = (s0 + (s1 - s0) * k / n, s0 + (s1 - s0) * (k + 1) / n)
            last = s1
    return [{'w': w, 's': round(t[0], 3), 'e': round(t[1], 3)} for w, t in zip(O, out)]

with cf.ThreadPoolExecutor(3) as ex: TW = list(ex.map(tts, range(len(S))))
W = [align(ORIG(S[i]), TW[i]) for i in range(len(S))]
json.dump(W, open('words.json', 'w'), ensure_ascii=False)
