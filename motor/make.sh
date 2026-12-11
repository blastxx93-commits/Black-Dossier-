#!/bin/bash
# Produção completa de um vídeo: ./make.sh ../videos/NN_nome
set -e; M="$(cd "$(dirname "$0")" && pwd)"; D="$(cd "$1" && pwd)"
[ -f "$D/words.json" ] || python3 "$M/tts_ai33.py" "$D"
node "$M/render.js" "$D"
python3 "$M/audio.py" "$D"
ffmpeg -v error -y -i "$D/video.mp4" -i "$D/nar.wav" -i "$D/bed.wav" -filter_complex \
 "[1:a]asplit[v0][sc];[2:a][sc]sidechaincompress=threshold=0.04:ratio=5:attack=30:release=500[bd];[v0][bd]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "$D/final.mp4"
rm -f "$D/nar.wav" "$D/bed.wav"
echo "PRONTO: $D/final.mp4"
