#!/bin/bash
# Uso: THEME=maritimo ./make.sh saida.mp4   (rode antes: python3 tts_ai33.py)
set -e; cd "$(dirname "$0")"; OUT=${1:-../video.mp4}
node render.js
python3 audio.py
python3 - > mix.txt <<'P'
import json; J = json.load(open('times.json')); n = len(J['times'])
print(' '.join(f'-i a{i}.mp3' for i in range(n)))
print(''.join(f'[{i}:a]aresample=44100,apad=whole_dur={s["dur"]:.3f}[n{i}];' for i, s in enumerate(J['times'])) + ''.join(f'[n{i}]' for i in range(n)) + f'concat=n={n}:v=0:a=1[nar]')
P
ffmpeg -v error -y $(sed -n 1p mix.txt) -filter_complex "$(sed -n 2p mix.txt)" -map "[nar]" -ac 2 nar.wav
ffmpeg -v error -y -i video.mp4 -i nar.wav -i bed.wav -filter_complex \
 "[1:a]asplit[v0][sc];[2:a]volume=0.45[b];[b][sc]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=400[bd];[v0][bd]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
rm -f video.mp4 nar.wav bed.wav mix.txt
echo "pronto: $OUT"
