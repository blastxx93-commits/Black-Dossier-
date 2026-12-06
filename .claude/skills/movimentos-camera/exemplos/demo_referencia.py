#!/usr/bin/env python3
"""Recria a sequência de câmera do vídeo de referência (22,6 s, 9:16) sobre 7 imagens paradas.

    python3 demo_referencia.py img1.png img2.png ... img7.png -o demo.mp4 [--fps 24]

Serve de teste da biblioteca e de modelo de montagem: cada plano é uma soma de movimentos
nos mesmos tempos medidos na referência (ver ../referencia/medicoes.md).
"""
import argparse, os, subprocess, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from PIL import Image, ImageChops
import camera as C

W, H = 1080, 1920

def plano(t):
    """-> lista de (indice_imagem, T, blur_px) para o tempo t (dois itens só no chicote)."""
    hv = C.hold_vivo(t)
    if t < 6.5:   # 1: hold fechado -> recuo de revelação -> aproximação lenta -> empurra até o corte
        T = C.somar(C.recuo_revelacao(t, ini=1.75, dur=1.7), C.aproximacao_lenta(t, ini=3.45, dur=2.7),
                    C.empurra_ate_corte(t, ini=6.1, dur=0.4, para=1.5), hv)
        return [(0, T, 0)]
    if t < 8.5:   # 2: entra empurrando (continua o movimento) -> acelera até o rosto, corte no pico
        T = C.somar(C.entrada_assentando(t, ini=6.5, dur=0.8, sentido="empurra", diagonal=(0, 0)),
                    C.empurra_ate_corte(t, ini=7.3, dur=1.2, para=2.2, foco=(0.5, 0.38)), hv)
        return [(1, T, 0)]
    if t < 14.15:  # 3: entra recuando em diagonal -> hold -> crash zoom -> travado
        T = C.somar(C.entrada_assentando(t, ini=8.5, dur=1.85, sentido="recua"),
                    C.crash_zoom(t, ini=11.42, dur=0.78, para=2.4, alvo=(0.5, 0.33)),
                    hv if t < 11.42 else C.NEUTRO)
        return [(2, T, 0)]
    if t < 15.6:  # chicote 3 -> 4, depois trancos no grito
        pl, T, blur = C.chicote(t, ini=14.15, dur=0.55, W=W)
        if pl == "a":
            return [(2, C.somar(C.crash_zoom(t, ini=11.42, dur=0.78, para=2.4, alvo=(0.5, 0.33)), T), blur)]
        return [(3, C.somar(T, C.tranco(t, [15.1, 15.3, 15.5]), hv), blur)]
    if t < 16.85:  # 5 -> 6: zoom-out pelo corte (piada de 2 palavras)
        pl, T = C.zoom_out_corte(t, corte=16.27)
        return [(4 if pl == "a" else 5, C.somar(T, hv), 0)]
    if t < 17.23:  # 6: empurra até o corte
        return [(5, C.somar(C.empurra_ate_corte(t, ini=16.85, dur=0.38, para=1.8), hv), 0)]
    # 7: pan nervoso -> recuo + tilt -> tilt para baixo + empurra -> assenta -> recuo final
    T = C.somar(C.pan_nervoso(t, ini=17.35, dur=0.3, dist=-150),
                C.recuo_tilt(t, ini=17.85, dur=0.8), C.tilt_empurra(t, ini=18.65, tilt=-300, push=1.5),
                C.recuo_final(t, ini=21.38, dur=0.95, de=1.0, para=0.8), hv)
    return [(6, T, 0)]

def blur_h(img, px):
    if px < 1: return img
    acc, n = img, 8
    for i in range(1, n):
        sh = ImageChops.offset(img, int((i / (n - 1) - 0.5) * px), 0)
        acc = Image.blend(acc, sh, 1 / (i + 1))
    return acc

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("imagens", nargs=7)
    ap.add_argument("-o", "--out", default="demo_referencia.mp4")
    ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--dur", type=float, default=22.6)
    a = ap.parse_args()
    # folga de 30% (overscan) para recuos e chicotes nunca mostrarem borda
    imgs = []
    for p in a.imagens:
        im = Image.open(p).convert("RGB")
        k = max(W / im.width, H / im.height) * 1.3 * 1.5   # resolução extra para os zooms
        imgs.append(im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS))
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                           "-r", str(a.fps), "-i", "-", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", a.out],
                          stdin=subprocess.PIPE)
    n = round(a.dur * a.fps)
    for f in range(n):
        t = f / a.fps
        for idx, T, blur in plano(t):
            fr = C.quadro(imgs[idx], T, W, H, folga=1.3)
        ff.stdin.write(blur_h(fr, blur).tobytes())
    ff.stdin.close(); ff.wait()
    print(a.out, n, "quadros")

if __name__ == "__main__":
    main()
