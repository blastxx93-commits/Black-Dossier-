# Shorts "humano vs animal"

Formato vertical (1080x1920, ~23 s) baseado na análise de `ANALISE-REFERENCIA-vs.md`.
Tudo é desenhado em código (sem imagens de IA), então cada Short custa apenas a narração.

## Fórmula do roteiro (~65–75 palavras, inglês)
1. Pergunta em 3 s: "If [famoso] and [animal] [fazem X], who wins?"
2. Números do humano (1 frase, 1–2 números que viram rótulos na tela).
3. "A [animal] doesn't need …" + o truque físico do animal.
4. O número do animal + a humilhação final ("leaving [famoso] …").
Sem CTA, sem introdução. Fatos conferidos; o personagem é genérico (sem semelhança com a pessoa real).

## Arquivos
```
s01-bolt-vs-cheetah/narration/s01.txt   roteiro narrado
film-s01/film.js                        o filme (cenas, personagens, câmera, legendas, rótulos)
film-s01/audio/vo.wav                   narração (Fish Audio, voz "Conversational Narrator", pausas encurtadas)
out/film-s01/final.mp4                  vídeo final (não vai para o Git)
```

## Como renderizar
Usa o skill `motion-reel` (Playwright + ffmpeg), a partir de `shorts/`:
```
node <skill>/scripts/render.mjs --film film-s01 --format 9x16 --contact      # folha de contato
node <skill>/scripts/sfx.mjs film-s01                                         # efeitos (lista HITS)
node <skill>/scripts/render.mjs --film film-s01 --format 9x16 --video-only
node <skill>/scripts/mix.mjs film-s01 --sfx-db -4                             # -14 LUFS, efeitos discretos
```

## Peças reutilizáveis em `film.js`
- `drawSprinter` + poses (`runPose`, `POSE_SET`, `POSE_STAND`, `POSE_HEAD`): atleta articulado.
- `drawCheetah` + `catPose('run'|'crouch'|'stand')`: quadrúpede com galope e coluna que flexiona.
- `drawTrack`: pista com placas de 10 m, largada e chegada.
- `outlined` / `popScale`: rótulos e legendas no estilo da referência (Lilita One, contorno preto, sombra).
- `measure`: barra ciano de medição; `arrowH`: seta vermelha que cresce.
- `captions`: uma palavra por vez, com o tempo de cada palavra vindo da transcrição.

## Regra: cada Short com identidade própria
- Cenário diferente a cada vídeo (S02: estádio + savana amarela; S03: estádio + outback australiano + pista azul).
- Paleta própria em `THEME`/`PAL` no film.js: cor da legenda, do "?", das setas e das réguas de medida.
  S02: legenda branca, "?" amarelo, setas vermelhas, réguas ciano. S03: legenda amarela, "?" roxo, setas azuis, réguas rosa.
- Imagens do Flow que vierem com objetos desenhados (ex.: bola) têm o objeto apagado: o objeto é animado em código.
- S04 (apneísta vs cachalote): descida vertical com régua de profundidade, gráficos de sonar, ilustração em recorte de papel,
  legenda coral, destaques verde-menta, fonte Luckiest Guy, transição de bolhas, trilha lenta em ré menor (84 BPM).
- S05 (Phelps vs pez vela): transmissão de TV retrô, piscina vertical vista de cima, cartões com raios de sol, serigrafia anos 70 com granulado,
  laranja/azul-marinho/creme, fonte Bungee, legenda em pílula laranja, transição "corda de raia", velocímetro retrô, trilha 126 BPM em lá maior.
- S06 (arquero vs águila): pintura digital realista (Nano Banana), cenários 2.5D com paralaxe, mira/retículo dourado, transição em íris,
  legenda karaokê em serifa (DM Serif), paleta dourado + azul-céu, quadro de leitura de oftalmologista para o "mito", tela dividida no final, trilha 92 BPM ré dórico.
- S07 (astronauta vs tardígrado): 3D real (three.js: Terra procedural, estrelas, estação, cápsula), pintura realista, visual "controle de missão":
  Orbitron + Space Mono, legenda de terminal digitada letra a letra, laranja-sinal sobre preto, painéis de telemetria, vista de microscópio,
  corte com glitch, trilha ambiente 72 BPM mi menor.
- S08 (Goku vs Sol): Sol em 3D (shader), lutador original inspirado (ruivo, rabo de cavalo), preto+dourado, Bebas Neue, barras de energia, flash de onda de choque.
- S09 (Saitama vs asteroide): páginas de mangá com retícula, herói original inspirado (gorro e cachecol), Bangers, onomatopeias, caixa de narrador.
- S10 (Krakatoa): gravuras vitorianas sépia, globo a tinta com onda de choque, medidor de decibéis, fita de telégrafo, transição de página queimando.
- S11 (Luffy vs pulpo): recife submarino, marinheiro original inspirado (bandana, jaqueta verde), gráficos de borracha, Fredoka, legenda em bolha.
- Regra para personagens de anime: NUNCA reproduzir o personagem original (o gerador tende a copiar); usar design original inspirado e citar o nome só no roteiro.

## S12–S13 (ESTUDO, não publicar) — clipes animados por IA
- Imagens: Nano Banana; animação: Replicate `bytedance/seedance-1-lite` (image-to-video, 5 s, 9:16, câmera fixa), ~US$0,18 por clipe.
- Montagem nova em Python (`shorts/compose/engine.py` + `film-sXX/spec.py`), recorte do verde por dominância, áudio em `compose/audio.py`.
- S12 Sukuna vs T-Rex: noite carmesim/selva cretácea, legenda uma palavra por vez em Permanent Marker vermelho, brasas, cortes diagonais vermelhos, taiko 88 BPM.
- S13 Gojo vs Agujero Negro: espaço, legenda em linhas de 3 palavras Audiowide (palavra ativa violeta com brilho), campo de estrelas, anéis do Infinito, transição de anel gravitacional, pads ambientes.
