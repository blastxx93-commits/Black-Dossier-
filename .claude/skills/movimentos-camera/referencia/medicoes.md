# Medições do vídeo de referência

Vídeo: short vertical 1080×1920, 22,6 s, 30 qps no arquivo (animação a **24 qps**: 1 quadro em cada 5 se repete).
Método: `medir_camera.py`, que usa pontos ORB e RANSAC (transformação de similaridade) entre quadros consecutivos. A faixa da legenda (72–84% da altura) é ignorada.
Os valores são acumulados por trecho. "zoom ×0,13" significa que o quadro final mostra a cena 7,7 vezes mais aberta. Como a referência é vídeo gerado com câmera 3D, os valores são bem maiores do que uma imagem parada aguenta. A biblioteca usa as mesmas **curvas** com magnitudes "2D" seguras (coluna da direita).

| # | Tempo | Duração | Movimento (nome na lib) | Medido: zoom / pan | Perfil de velocidade | Valor 2D na lib |
|---|---|---|---|---|---|---|
| 1 | 0,00–1,74 | 1,7 s | Hold vivo (`holdVivo`) | ×0,93 · y −30 px · rot ±0,5° | flutuação ~0,6 Hz | ±0,4% · ±6 px · ±0,4° |
| 2 | 1,75–3,45 | 1,7 s | Recuo de revelação (`recuoRevelacao`) | ×0,13 · y −209 px | arranca em 0,15 s, pico −9,5%/quadro, freia exponencial | 1,7 → 1, sobe 120 px |
| 3 | 3,46–6,15 | 2,7 s | Aproximação lenta (`aproximacaoLenta`) | ×1,55 | +0,2% → +3%/quadro, acelerando | 1 → 1,25 |
| 4 | 6,15–6,56 | 0,4 s | Empurra até o corte (`empurraAteCorte`) | ×1,65 | até +10%/quadro, corte no pico | 1 → 1,5 |
| 5 | 6,58–7,30 | 0,7 s | Entrada assentando, empurrando (`entradaAssentando`) | ×1,44 | +3% → +1,6%/quadro, freando | sentido 'empurra' |
| 6 | 7,30–8,48 | 1,2 s | Empurra até o corte, no rosto | ×7,46 | exponencial: +1,6% → +28%/quadro | 1 → 2,2 |
| 7 | 8,53–10,35 | 1,8 s | Entrada assentando, recuando em diagonal | ×0,27 · x +238 y +260 | começa em −5,7%/quadro, freia | 1,6 → 1, diagonal 140/160 px |
| 8 | 10,35–11,40 | 1,0 s | Hold | ×0,99 | — | holdVivo |
| 9 | 11,42–12,20 | 0,78 s | Crash zoom (`crashZoom`) | ×6,37 · y +913 | sino assimétrico, pico em 0,31 s (+35%/quadro) | 1 → 2,6, foco no rosto |
| 10 | 12,20–14,13 | 1,9 s | **Travado** (zero movimento) | ×1,00 | — | NEUTRO (contraste depois do crash) |
| 11 | 14,15–14,75 | 0,6 s | Chicote com corte no meio (`chicote`) | x +568 / +586 px · y +140/+223 | sino estreito, pico ~215 px/quadro | 0,55 da largura para cada lado + blur |
| 12 | 15,10 · 15,50 · 15,60 | 1 quadro | Tranco (`tranco`) | rot −5,4° / −3,3° / −8,0° · x +160 | impulso de 1 quadro | −6°, 120/60 px |
| 13 | 16,10–16,55 | 0,15 + 0,18 s | Zoom-out pelo corte (`zoomOutCorte`) | ×0,78 e depois ×0,75 | saída acelera; entrada assenta | força 1,3 |
| 14 | 16,85–17,21 | 0,36 s | Empurra até o corte (curto) | ×2,37 | +0,8% → +29%/quadro | 1 → 1,8 |
| 15 | 17,35–17,65 | 0,3 s | Pan nervoso (`panNervoso`) | x −146 px | constante, com tremida | −150 px |
| 16 | 17,85–18,65 | 0,8 s | Recuo + tilt (`recuoTilt`) | ×0,15 · y −772 · rot +4,4° | revelação | 1,5 → 1, rot 2° |
| 17 | 18,65–20,30 | 1,7 s | Tilt para baixo + empurra (`tiltEmpurra`) | y −592, depois ×2,15 | suave e depois creep | −420 px, depois 1 → 1,6 |
| 18 | 20,30–21,35 | 1,0 s | Assenta (quase parado) | ×1,11 | resíduo | holdVivo |
| 19 | 21,38–22,32 | 0,95 s | Recuo final (`recuoFinal`) | ×0,57 | suave nos dois lados | 1,3 → 1 |

## Padrões que definem o estilo
- **Nada parado sem motivo.** O único plano 100% travado (#10) vem logo depois de um crash zoom, para dar contraste.
- **O corte cai no pico de velocidade** (#4, #6, #11, #14). O plano seguinte entra já em movimento e desacelera (#5, #7).
- **Revelações abrem rápido e freiam longo.** Não é ease-in-out: o pico vem em 0,15 s.
- **Uma tensão por frase:** cada movimento dura de 0,3 a 2,7 s e acompanha um pedaço de narração.
- **Impactos são trancos de 1 quadro** (rotação de 3–8°), não tremidas longas.
- **Cadência de 24 qps.**
