# Tempo exato de cada palavra da narração (Whisper) -> words.json
import json, sys, subprocess, numpy as np
def load(p): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar','16000','-']),np.float32)
from faster_whisper import WhisperModel
S = json.load(open('segs.json'))
m = WhisperModel('small', device='cpu', compute_type='int8')
out = []
for i, s in enumerate(S):
    segs, _ = m.transcribe(load(f'a{i}.mp3'), language='pt', word_timestamps=True, initial_prompt=s[0])
    out.append([{'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)} for sg in segs for w in sg.words])
    print(i, ' '.join(f"{x['w']}@{x['s']}" for x in out[-1]))
json.dump(out, open('words.json', 'w'), ensure_ascii=False)
