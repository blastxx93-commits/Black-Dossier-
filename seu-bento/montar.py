#!/usr/bin/env python3
"""Montagem automática dos vídeos do Seu Bento.

Lê o PACOTE.md da pasta do vídeo e junta tudo:
narração (audio/Bxx.mp3), falas do avatar (avatar/Bxx.mp4), cenas (cenas/01a.mp4 ou .jpg/.png),
música de fundo opcional (musica/*.mp3) e legendas. Saída: saida/video_final.mp4 (1080p, -14 LUFS).

Precisa só de Python 3 e do ffmpeg instalado (ffmpeg e ffprobe no PATH).

Uso:
    python montar.py PASTA_DO_VIDEO --checar      # só confere se falta algum arquivo
    python montar.py PASTA_DO_VIDEO               # monta o vídeo
    python montar.py PASTA_DO_VIDEO --sem-legenda # monta sem legendas
"""
import argparse, json, re, shutil, subprocess, sys
from pathlib import Path

W, H, FPS = 1920, 1080, 30
VID_EXT = (".mp4", ".mov", ".webm", ".mkv")
IMG_EXT = (".jpg", ".jpeg", ".png", ".webp")
AUD_EXT = (".mp3", ".wav", ".m4a", ".aac", ".flac")
RECAP_SEG = 3.5   # segundos de cada trecho no resumo


# ---------------------------------------------------------------- utilidades
def run(cmd, cwd=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("Erro no ffmpeg:\n" + " ".join(map(str, cmd)) + "\n" + r.stderr[-1500:])
    return r.stdout


def dur(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(path)])
    return float(json.loads(out)["format"]["duration"])


def find(folder, name, exts):
    for e in exts:
        for p in (folder / (name + e), folder / (name + e.upper())):
            if p.exists():
                return p
    return None


# ---------------------------------------------------------------- leitura do pacote
def parse_pacote(path):
    """Devolve a lista de blocos: id, tipo (A/P/C), texto, cenas [(id, segundos)], resumo [ids]."""
    blocks, cur = [], None
    for line in path.read_text(encoding="utf-8").splitlines():
        m = re.match(r"###\s+(B\d\d)\s*·\s*\[(\w)\]", line)
        if m:
            cur = {"id": m.group(1), "tipo": m.group(2), "texto": "", "cenas": [], "resumo": []}
            blocks.append(cur)
            continue
        if line.startswith("## "):
            cur = None
            continue
        if cur is None:
            continue
        if line.startswith(">"):
            cur["texto"] += " " + line.lstrip("> ").strip()
            continue
        m = re.match(r"\|\s*(\d\d[a-z])\s*\|[^|]*\|[^|]*\|\s*(\d+)\s*s\s*\|", line)
        if m:
            cur["cenas"].append((m.group(1), float(m.group(2))))
            continue
        if "reaproveitando" in line:
            cur["resumo"] = re.findall(r"\b(\d\d[a-z])\b", line)
    if not blocks:
        sys.exit(f"Nenhum bloco (### B00 · [A] ...) encontrado em {path}")
    for b in blocks:
        b["texto"] = b["texto"].strip()
    return blocks


# ---------------------------------------------------------------- checagem
def checar(root, blocks):
    faltando = []
    for b in blocks:
        if b["tipo"] == "A":
            if not find(root / "avatar", b["id"], VID_EXT):
                faltando.append(f"avatar/{b['id']}.mp4  (fala do Seu Bento, AI Talking Avatar)")
            continue
        if not find(root / "audio", b["id"], AUD_EXT):
            faltando.append(f"audio/{b['id']}.mp3  (narração)")
        cenas = [c for c, _ in b["cenas"]] or b["resumo"]
        achadas = [c for c in cenas if find(root / "cenas", c, VID_EXT + IMG_EXT)]
        for c in cenas:
            if c not in achadas:
                faltando.append(f"cenas/{c}.mp4 ou .jpg  (bloco {b['id']})")
    return faltando


# ---------------------------------------------------------------- render de cada plano
FIT = (f"split[a][b];[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=30:2[bg];"
       f"[b]scale={W}:{H}:force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2")
ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS)]


def render_video(src, slot, out, start=0.0):
    """Clipe de vídeo ocupando 'slot' segundos: corta se sobra, desacelera (até 1,5x) e congela se falta."""
    length = max(dur(src) - start, 0.1)
    slow = min(max(slot / length, 1.0), 1.5)
    pad = max(slot - length * slow, 0) + 0.1
    vf = (f"{FIT},setsar=1,fps={FPS},setpts={slow:.4f}*(PTS-STARTPTS),"
          f"tpad=stop_mode=clone:stop_duration={pad:.2f}")
    run(["ffmpeg", "-v", "error", "-y", "-ss", f"{start:.2f}", "-i", str(src), "-an",
         "-filter_complex", vf, "-t", f"{slot:.3f}", *ENC, str(out)])


def render_image(src, slot, out, k):
    """Imagem com zoom lento (alternando aproximar e afastar)."""
    n = max(int(round(slot * FPS)), 1)
    z = f"1+0.08*on/{n}" if k % 2 == 0 else f"1.08-0.08*on/{n}"
    vf = (f"scale=3840:2160:force_original_aspect_ratio=increase,crop=3840:2160,"
          f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={FPS},setsar=1")
    run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-filter_complex", vf, "-frames:v", str(n),
         *ENC, str(out)])


def concat(files, out, work):
    lst = work / (out.stem + "_lista.txt")
    lst.write_text("".join(f"file '{f.resolve().as_posix()}'\n" for f in files), encoding="utf-8")
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(out)])


# ---------------------------------------------------------------- blocos
def render_block(root, b, work):
    out = work / f"{b['id']}.mp4"
    if b["tipo"] == "A":
        src = find(root / "avatar", b["id"], VID_EXT)
        d = dur(src)
        run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-filter_complex",
             f"[0:v]{FIT},setsar=1,fps={FPS}[v];[0:a]aresample=48000,aformat=channel_layouts=stereo[a]",
             "-map", "[v]", "-map", "[a]", *ENC, "-c:a", "aac", "-b:a", "192k", str(out)])
        return out, d

    aud = find(root / "audio", b["id"], AUD_EXT)
    d = dur(aud)
    parts = []
    if b["resumo"]:
        ids = [c for c in b["resumo"] if find(root / "cenas", c, VID_EXT + IMG_EXT)]
        slots = [(c, d / len(ids)) for c in ids]
    else:
        plan = [(c, s) for c, s in b["cenas"] if find(root / "cenas", c, VID_EXT + IMG_EXT)]
        total = sum(s for _, s in plan)
        slots = [(c, s * d / total) for c, s in plan]
    for k, (cid, slot) in enumerate(slots):
        src = find(root / "cenas", cid, VID_EXT + IMG_EXT)
        part = work / f"{b['id']}_{k:02d}_{cid}.mp4"
        if src.suffix.lower() in VID_EXT:
            start = 1.0 if b["resumo"] and dur(src) > slot + 1.5 else 0.0
            render_video(src, slot, part, start)
        else:
            render_image(src, slot, part, k)
        parts.append(part)
    silent = work / f"{b['id']}_mudo.mp4"
    concat(parts, silent, work)
    run(["ffmpeg", "-v", "error", "-y", "-i", str(silent), "-i", str(aud), "-map", "0:v", "-map", "1:a",
         "-c:v", "copy", "-af", "aresample=48000,aformat=channel_layouts=stereo", "-c:a", "aac", "-b:a", "192k",
         "-t", f"{d:.3f}", str(out)])
    return out, dur(out)


# ---------------------------------------------------------------- legendas
def ass_time(t):
    h, r = divmod(max(t, 0), 3600)
    m, s = divmod(r, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def legendas(blocks, starts, durs, path):
    head = ("[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\n\n"
            "[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, "
            "BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, "
            "Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
            "Style: Default,Arial,66,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,"
            "5,2,2,120,120,90,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, "
            "MarginV, Effect, Text\n")
    lines = []
    for b, t0, d in zip(blocks, starts, durs):
        words = b["texto"].split()
        chunks, cur = [], []
        for w in words:
            cur.append(w)
            if len(cur) >= 7 or (w[-1] in ".?!:" and len(cur) >= 3):
                chunks.append(" ".join(cur)); cur = []
        if cur:
            chunks.append(" ".join(cur))
        weight = [len(c) + (12 if c[-1] in ".?!" else 5 if c[-1] in ",:;" else 0) for c in chunks]
        tot, t = sum(weight) or 1, t0 + 0.15
        span = d - 0.3
        for c, wgt in zip(chunks, weight):
            dt = span * wgt / tot
            txt = c.replace("{", "(").replace("}", ")")
            lines.append(f"Dialogue: 0,{ass_time(t)},{ass_time(t + dt - 0.05)},Default,,0,0,0,,{txt}")
            t += dt
    path.write_text(head + "\n".join(lines) + "\n", encoding="utf-8")


# ---------------------------------------------------------------- principal
def main():
    ap = argparse.ArgumentParser(description="Monta o vídeo do Seu Bento a partir da pasta.")
    ap.add_argument("pasta")
    ap.add_argument("--checar", action="store_true", help="só lista os arquivos que faltam")
    ap.add_argument("--sem-legenda", action="store_true")
    ap.add_argument("--volume-musica", type=float, default=0.12)
    a = ap.parse_args()

    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        sys.exit("ffmpeg não encontrado. Instale (ffmpeg.org) e deixe no PATH.")
    root = Path(a.pasta)
    pacote = root / "PACOTE.md"
    if not pacote.exists():
        sys.exit(f"Não achei {pacote}")
    blocks = parse_pacote(pacote)

    faltando = checar(root, blocks)
    if faltando:
        print(f"Faltam {len(faltando)} arquivo(s):")
        for f in faltando:
            print("  -", f)
        if a.checar or any(f.startswith(("avatar/", "audio/")) for f in faltando):
            sys.exit(1)
        print("Cenas que faltam serão puladas (as outras ocupam o tempo delas).\n")
    elif a.checar:
        print("Tudo certo: nenhum arquivo faltando.")
        return

    work = root / "saida" / "_temp"
    work.mkdir(parents=True, exist_ok=True)
    outs, durs = [], []
    for b in blocks:
        print(f"Montando {b['id']} [{b['tipo']}]...", flush=True)
        o, d = render_block(root, b, work)
        outs.append(o); durs.append(d)
    starts, t = [], 0.0
    for d in durs:
        starts.append(t); t += d

    base = work / "base.mp4"
    concat(outs, base, work)

    cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(base.resolve())]
    musicas = sorted(p for p in (root / "musica").glob("*") if p.suffix.lower() in AUD_EXT) \
        if (root / "musica").exists() else []
    if musicas:
        cmd += ["-stream_loop", "-1", "-i", str(musicas[0].resolve())]
        af = (f"[1:a]volume={a.volume_musica},aresample=48000,aformat=channel_layouts=stereo[m];"
              f"[0:a]asplit[v1][v2];[m][v2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];"
              f"[v1][md]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
    else:
        af = "[0:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]"
    vf = "[0:v]null[v]"
    if not a.sem_legenda:
        legendas(blocks, starts, durs, work / "legendas.ass")
        vf = "[0:v]ass=legendas.ass[v]"
    final = root / "saida" / "video_final.mp4"
    cmd += ["-filter_complex", f"{vf};{af}", "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(final.resolve())]
    print("Juntando tudo (música, volume e legendas)...", flush=True)
    run(cmd, cwd=work)

    caps = root / "saida" / "capitulos.txt"
    caps.write_text("".join(f"{int(s // 60):02d}:{int(s % 60):02d} {b['id']}\n"
                            for b, s in zip(blocks, starts)), encoding="utf-8")
    print(f"\nPronto: {final}  ({t / 60:.1f} min)")
    print(f"Início de cada bloco (para os capítulos): {caps}")
    print(f"Pode apagar a pasta {work} depois de conferir o vídeo.")


if __name__ == "__main__":
    main()
