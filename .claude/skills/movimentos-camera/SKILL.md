---
name: movimentos-camera
description: Movimentos de câmera do vídeo de referência (short vertical de história animada, estilo "Xi Shi") medidos quadro a quadro e prontos para usar em código, em JavaScript (canvas) e Python (Pillow/ffmpeg). Use quando o usuário pedir esse movimento de câmera, a câmera do vídeo de referência, zoom/recuo/crash zoom/chicote/tranco nesse estilo, ou quiser animar imagens paradas ou cenas desenhadas com esse ritmo, em qualquer projeto.
---

# Movimentos de câmera do vídeo de referência

Esta skill traz somente os movimentos de câmera, medidos no vídeo de referência com o método de `referencia/medir_camera.py` (pontos ORB e RANSAC). Os números ficam em `referencia/medicoes.md`. Ela não cuida de arte, legenda nem som.

Conteúdo:
- `lib/camera.js`: canvas 2D, ES module, sem dependências.
- `lib/camera.py`: a mesma API em Python; `quadro()` aplica a câmera numa imagem com Pillow.
- `exemplos/demo_referencia.py`: recria a sequência inteira da referência (22,6 s) sobre 7 imagens. Use como modelo de montagem.
- `referencia/medir_camera.py`: mede a câmera de qualquer outro vídeo, para criar novos movimentos.

## Como usar

1. Copie `lib/camera.js` ou `lib/camera.py` para o projeto.
2. Para cada plano, **some** os movimentos com `somar(...)`: zooms multiplicam, deslocamentos e rotações somam. Antes do início, um movimento vale o estado inicial; depois do fim, o estado final. Por isso, quem soma vários movimentos encadeados num plano ganha continuidade automática.
3. Aplique o resultado:
   - JS: `aplicar(ctx, T, W, H)` e depois desenhe a cena;
   - Python: `quadro(img, T, W, H, folga=1.15)`.
4. Desenhe ou carregue a arte com **folga (overscan) de pelo menos 15%**. Para zooms acima de 2×, use uma imagem de 1,5 a 2× a resolução de saída.
5. Legendas e textos são desenhados **depois** da câmera, fora da transformação.

```js
import * as Cam from './camera.js';
const T = Cam.somar(
  Cam.recuoRevelacao(t, { ini: 1.75, dur: 1.7 }),
  Cam.aproximacaoLenta(t, { ini: 3.45, dur: 2.7 }),
  Cam.empurraAteCorte(t, { ini: 6.1, dur: 0.4, para: 1.5 }),
  Cam.holdVivo(t));
ctx.save(); Cam.aplicar(ctx, T, W, H); desenharCena(ctx); ctx.restore();
```

```python
from camera import somar, crash_zoom, hold_vivo, quadro
T = somar(crash_zoom(t, ini=11.42, alvo=(0.5, 0.33)), hold_vivo(t))
frame = quadro(img, T, 1080, 1920, folga=1.3)
```

## Os movimentos (nome na lib: quando usar)

| Movimento | Duração | Quando usar |
|---|---|---|
| `holdVivo` | sempre | Fundo de todo plano "parado": flutuação de mão de ±0,4%, ±6 px e ±0,4°. |
| `recuoRevelacao` | 1,7 s | Depois de um plano fechado, revela o cenário ou a escala (um exército, um palácio). Arranca rápido e freia longo. |
| `aproximacaoLenta` | 2,7 s | Narração que constrói tensão. Ganha velocidade aos poucos. |
| `empurraAteCorte` | 0,4–1,2 s | Fim de frase de impacto: acelera para dentro do rosto, e o **corte cai no pico**. |
| `entradaAssentando` | 0,7–1,8 s | O plano depois de um corte em movimento: continua o movimento (`'empurra'` ou `'recua'` em diagonal) e freia. |
| `crashZoom` | 0,78 s | De um plano aberto direto para um rosto, sem corte, em sino assimétrico. Depois dele, o plano fica **travado** (`NEUTRO`). |
| `chicote` | 0,55 s | Troca de personagem ou de lado. Pan lateral muito rápido com corte no meio e desfoque horizontal. Retorna `plano` (`'a'`/`'b'`), `T` e `blur`. |
| `tranco` | 1 quadro | Grito, pancada ou fala exclamativa. Rotação de −6° e deslocamento por 1/24 s, 2 a 3 vezes em 0,5 s. |
| `zoomOutCorte` | 0,15 + 0,2 s | Frase curta de virada ("He didn't."): A recua rápido, corta, e B entra recuando de 1,3× para 1. |
| `panNervoso` | 0,3 s | Deslocamento lateral curto e tremido, para acompanhar um gesto. |
| `recuoTilt` | 0,8 s | Abre e desce ao mesmo tempo, revelando mãos ou um objeto. |
| `tiltEmpurra` | 1,7 s | Desce até um detalhe e então aproxima nele. |
| `recuoFinal` | 0,95 s | Último plano: abre devagar, suave nos dois lados. |
| `cadencia(t, 24)` | — | Amostra o tempo a 24 qps, como a referência. Aplique ao t da câmera para o mesmo "peso". |

## Regras do estilo (siga ao montar)

- **Nada fica parado sem motivo.** Use `holdVivo` por baixo de tudo. O único travado total vem logo depois de um crash zoom, para dar contraste.
- **Corte em movimento.** Quando um plano termina acelerando, o seguinte começa movendo (`entradaAssentando`), nunca do zero.
- **Um movimento por frase de narração** (0,3–2,7 s). Ancore `ini` no começo da palavra-chave.
- **Revelação não é ease-in-out.** O pico vem cedo (perfil `revelacao`).
- **Impacto é tranco de 1 quadro,** não tremida longa.
- **Zoom em espaço logarítmico** (a lib já faz isso), para o dolly ter velocidade constante.
- **Magnitudes 2D.** A referência é vídeo 3D, com recuos de até 7×. Numa imagem parada, os valores padrão da lib (1,25–2,6×) dão a mesma sensação sem estourar a resolução. Para uma cena desenhada em camadas, aumente `de`/`para` e mova as camadas do fundo em 30–60% do deslocamento, para dar paralaxe.

## Conferir

Para medir o seu vídeo pronto e comparar com a referência:

```
pip install opencv-python-headless
python3 referencia/medir_camera.py seu_video.mp4 medida.json
```

Compare os valores por quadro (zoom e pan por quadro) com os de `referencia/medicoes.md`. O **formato** da curva deve bater, ou seja, onde fica o pico e como freia. A magnitude pode ser menor.
