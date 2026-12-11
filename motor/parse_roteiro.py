# Lê o roteiro .md e gera segs.json: uma entrada por frase narrada,
# com a cena ativa, o destaque ligado à frase, pausa extra e capítulo.
import json, re, sys
src, out = sys.argv[1], sys.argv[2]
lines = open(src, encoding='utf-8').read().split('## Perguntas')[0].splitlines()
segs, scene, scene_n, hl, pause, chap, started = [], None, -1, None, 0.0, '', False
# grafias só para a voz (a legenda usa o texto original)
SAY = [(r'\bU-172\b', 'U cento e setenta e dois'), (r'\bpemmican\b', 'pêmican'), (r'\bBenlomond\b', 'Ben-lômond')]
for ln in lines:
    ln = ln.strip()
    if ln.startswith('## '):
        started = True; chap = ln[3:]; continue
    if not started or not ln or ln.startswith('---') or ln.startswith('**'): continue
    m = re.match(r'^\[CENA: (.*)\]$', ln)
    if m: scene_n += 1; scene = m.group(1); continue
    m = re.match(r'^\{DESTAQUE: (.*)\}$', ln)
    if m: hl = m.group(1); continue
    if ln == '(pausa)': pause += 0.9; continue
    say = ln
    for a, b in SAY: say = re.sub(a, b, say)
    segs.append({'text': ln, 'say': say, 'scene': scene_n, 'scene_desc': scene, 'hl': hl, 'pause': pause, 'chap': chap})
    hl, pause = None, 0.0
json.dump(segs, open(out, 'w'), ensure_ascii=False, indent=1)
print(len(segs), 'frases,', scene_n + 1, 'cenas,', sum(1 for s in segs if s['hl']), 'destaques')
