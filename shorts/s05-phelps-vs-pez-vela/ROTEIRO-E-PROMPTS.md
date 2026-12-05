# S05 — Phelps vs pez vela (ES)

## Roteiro (narração gerada, voz 4, 40,7 s)
```
Si Michael Phelps y un pez vela nadan cien metros, ¿quién gana?
Phelps tiene veintitrés medallas de oro olímpicas, más que nadie en la historia.
En dos mil diecisiete hasta compitió contra un tiburón blanco: nadó cien metros en treinta y ocho segundos, y el tiburón le ganó por dos.
Pero el pez vela juega en otra liga. Su cuerpo es un torpedo, su pico corta el agua y, para ir más rápido, esconde la vela en una ranura de su espalda.
Durante años se dijo que llegaba a ciento diez kilómetros por hora. Los científicos lo midieron de nuevo: unos treinta kilómetros por hora en un sprint.
Aun así, casi cuatro veces la velocidad de Phelps.
Y cuando caza, despliega la vela, cambia de color y golpea a las sardinas con su pico.
En una piscina olímpica, el pez vela tocaría la pared cuando Phelps apenas pasa los veinticinco metros.
```

## Fatos e fontes
- Phelps: 23 ouros olímpicos (recorde). Shark Week 2017: 100 m em 38,1 s; tubarão (simulado, sobreposto) 36,1 s.
- Peixe-vela: os "110 km/h" são mito; Svendsen et al. 2016 (Biology Open): ~8,3 m/s ≈ 30 km/h; limite físico 10–15 m/s.
- Phelps nada ~2 m/s (~7–8 km/h) → 30 km/h ≈ 4x. Em 12 s (100 m do peixe a 8,3 m/s) Phelps faz ~25 m.
- Vela dorsal recolhe numa ranura; na caça abre a vela, muda de cor (listras) e golpeia sardinhas com o bico.

## Identidade visual do S05 (diferente de S02–S04)
- Câmera **vista de cima** de uma piscina olímpica (raias, placar de TV), estilo **transmissão esportiva retrô**.
- Ilustração em **serigrafia retrô anos 70** com granulado; paleta laranja (#FF6B2C), azul-marinho (#14213D), creme, turquesa da piscina.
- Legenda em **caixa colorida** (pílula laranja com texto branco), fonte Bungee nos rótulos, transições em "cortina de raias".

---

## Prompts para o Flow
**Fundo: verde chroma liso (#00B140), cor única e uniforme, SEM textura, SEM papel, SEM respingos, SEM água.** (Facilita o recorte.)
Ordem: gere **F0** e **V0** primeiro; depois use cada base como ingrediente. Retrato 9:16, corpo inteiro, sem texto, mesmo tamanho em todas.

### F — Nadador (inspirado no Phelps, rosto próprio de caricatura)
**F0_base**
```
Retro 1970s screen-print style illustration with subtle grain of a superstar Olympic swimmer: very tall and long-armed, broad shoulders, lean torso, short dark hair under a plain navy swim cap, dark goggles on the forehead, plain navy jammer swim shorts, no logos. Full body, side view facing right, standing confidently. Limited color palette (orange, navy, cream, skin tones), flat shapes with soft halftone shading, clean edges. A stylized caricature with its own face, not a portrait of a real person. Solid flat chroma green background (#00B140), uniform single color, no texture, no water, no text.
```
**F1_largada** (no bloco, pronto): *(ingrediente F0)*
```
Same swimmer, full body side view facing right, crouched on a starting block in a track start, fingers gripping the front edge, goggles on, ready to dive. Same retro screen-print style, solid flat chroma green background (#00B140), no texture, no text, same size and scale as the base image.
```
**F2_salto** (mergulho de largada): *(ingrediente F0)*
```
Same swimmer, full body side view facing right, flying through the air in a racing dive, body straight and horizontal, arms stretched forward together. Same retro screen-print style, solid flat chroma green background (#00B140), no texture, no text, same size and scale as the base image.
```
**F3_cima_a** (VISTA DE CIMA, crawl, braço direito na frente): *(ingrediente F0)*
```
Same swimmer seen from DIRECTLY ABOVE (top-down overhead view), swimming freestyle toward the RIGHT side of the image, body horizontal, RIGHT arm stretched forward, LEFT arm pulling back along the body, legs kicking, head down. Same retro screen-print style, solid flat chroma green background (#00B140), no water drawn, no texture, no text, same size and scale as the base image.
```
**F4_cima_b** (VISTA DE CIMA, braço esquerdo na frente): *(ingrediente F0)*
```
Same swimmer seen from DIRECTLY ABOVE (top-down overhead view), swimming freestyle toward the RIGHT side of the image, body horizontal, LEFT arm stretched forward, RIGHT arm pulling back along the body, legs kicking, head slightly turned to breathe. Same retro screen-print style, solid flat chroma green background (#00B140), no water drawn, no texture, no text, same size and scale as the base image.
```
**F5_cima_c** (VISTA DE CIMA, os dois braços saindo da água, como borboleta): *(ingrediente F0)*
```
Same swimmer seen from DIRECTLY ABOVE (top-down overhead view), swimming butterfly toward the RIGHT side of the image, both arms swinging forward together wide like wings, legs together kicking. Same retro screen-print style, solid flat chroma green background (#00B140), no water drawn, no texture, no text, same size and scale as the base image.
```
**F6_lado_crawl** (de lado, nadando): *(ingrediente F0)*
```
Same swimmer, full body side view facing right, swimming freestyle at the surface: one arm reaching far forward, the other arm recovering high above, legs kicking, face in the water. Same retro screen-print style, solid flat chroma green background (#00B140), no water drawn, no texture, no text, same size and scale as the base image.
```
**F7_medalhas** (comemorando): *(ingrediente F0)*
```
Same swimmer, upper body facing the viewer, wearing many gold medals around the neck, flexing both arms and shouting with joy. Same retro screen-print style, solid flat chroma green background (#00B140), no texture, no text, same size and scale as the base image.
```
**F8_espantado** (final, na borda da piscina): *(ingrediente F0)*
```
Same swimmer, upper body, goggles pushed up on the cap, holding the pool edge with one hand, the other hand on his head, eyes wide and mouth open in total disbelief. Face clearly visible. Same retro screen-print style, solid flat chroma green background (#00B140), no texture, no text, same size and scale as the base image.
```

### V — Peixe-vela
**V0_base**
```
Retro 1970s screen-print style illustration with subtle grain of a sailfish: long sleek torpedo body, dark blue back, silver belly, long sharp spear-like bill, huge sail-like dorsal fin raised with blue and dark spots, forked tail. Full body, side view facing right. Limited color palette (navy, cobalt blue, silver, cream), flat shapes with soft halftone shading, clean edges. Solid flat chroma green background (#00B140), uniform single color, no texture, no water, no text.
```
**V1_vela_fechada** (nadando rápido, vela recolhida): *(ingrediente V0)*
```
Same sailfish, full body side view facing right, swimming at top speed with the sail dorsal fin completely folded down flat into the groove on its back, body perfectly streamlined like a torpedo. Same retro screen-print style, solid flat chroma green background (#00B140), no water, no texture, no text, same size and scale as the base image.
```
**V2_nado_a** (cauda para cima): *(ingrediente V0)*
```
Same sailfish, full body side view facing right, sail folded flat, swimming fast with the tail swung UP at the top of the stroke. Same retro screen-print style, solid flat chroma green background (#00B140), no water, no texture, no text, same size and scale as the base image.
```
**V3_nado_b** (cauda para baixo): *(ingrediente V0)*
```
Same sailfish, full body side view facing right, sail folded flat, swimming fast with the tail swung DOWN at the bottom of the stroke, body slightly curved. Same retro screen-print style, solid flat chroma green background (#00B140), no water, no texture, no text, same size and scale as the base image.
```
**V4_cima** (VISTA DE CIMA): *(ingrediente V0)*
```
Same sailfish seen from DIRECTLY ABOVE (top-down overhead view), swimming toward the RIGHT side of the image, sail folded flat, long bill pointing right, pectoral fins tucked, tail behind. Same retro screen-print style, solid flat chroma green background (#00B140), no water, no texture, no text, same size and scale as the base image.
```
**V5_cima_b** (VISTA DE CIMA, cauda dobrada para o outro lado): *(ingrediente V0)*
```
Same sailfish seen from DIRECTLY ABOVE (top-down overhead view), swimming toward the RIGHT side of the image, body bending in an S-curve with the tail swung to the side, sail folded flat. Same retro screen-print style, solid flat chroma green background (#00B140), no water, no texture, no text, same size and scale as the base image.
```
**V6_caca_vela** (caçando, vela aberta e listras): *(ingrediente V0)*
```
Same sailfish, full body side view facing right, hunting: the huge sail fully raised, body showing bright vertical electric-blue stripes (color change), bill swinging sideways to slash. Same retro screen-print style, solid flat chroma green background (#00B140), no water, no texture, no text, same size and scale as the base image.
```

### O — Objetos
**O1_tubarao** (vista lateral)
```
Retro 1970s screen-print style illustration of a great white shark swimming, side view facing right, grey back, white belly, mouth closed, limited palette, soft halftone shading. Solid flat chroma green background (#00B140), no water, no texture, no text.
```
**O2_sardinhas** (cardume)
```
Retro 1970s screen-print style illustration of a tight school of small silver sardines in a ball shape, side view, limited palette, soft halftone shading. Solid flat chroma green background (#00B140), no water, no texture, no text.
```
**O3_bloco** (bloco de largada da piscina)
```
Retro 1970s screen-print style illustration of an Olympic swimming starting block, side view, white platform on a metal base with a lane number 4 on the front, limited palette. Solid flat chroma green background (#00B140), no water, no texture, no other text.
```
