# S04 — Apneísta vs cachalote (ES)

## Roteiro (narração gerada, voz 4, 40,5 s)
```
Si el mejor apneísta del mundo y un cachalote se sumergen con una sola bocanada de aire, ¿quién llega más profundo?
En dos mil veintitrés, Alexey Molchanov bajó ciento treinta y seis metros solo con su aleta.
Herbert Nitsch fue más lejos: con un trineo de lastre llegó a doscientos cincuenta y tres metros, pero al subir casi pierde la vida.
Ahí abajo, la presión aplasta los pulmones como una lata.
Pero un cachalote está hecho para eso. Sus pulmones se colapsan a propósito, y guarda el oxígeno en la sangre y en los músculos, que son casi negros de tanta mioglobina.
Su corazón late más lento para ahorrar cada gota de aire.
Así baja a casi dos mil metros, a oscuras, cazando calamares gigantes, y aguanta más de una hora sin respirar.
Molchanov tendría que repetir su récord casi quince veces seguidas para alcanzarlo.
```

## Fatos e fontes
- Molchanov: 136 m em peso constante com nadadeira (Guinness, Chipre, 29/09/2023).
- Nitsch: 253 m em "no limits" com trenó (2012); sofreu doença descompressiva grave na subida.
- Cachalote: mergulhos de ~2.000 m (marcações até ~2.250 m), ~90 min de apneia (Natural History Museum).
- Pulmões colapsam de propósito; oxigênio guardado no sangue e na mioglobina dos músculos (muito escuros); bradicardia no mergulho.
- 2.000 ÷ 136 ≈ 14,7 → "casi quince veces".

## Identidade visual do S04 (diferente do S02 e S03)
- Câmera **desce na vertical** pelo oceano, régua de profundidade na lateral.
- Linguagem gráfica: **sonar/radar** (varredura verde, ecos, HUD).
- Paleta: azul-turquesa → azul-marinho → preto. Legenda **coral** (#FF8A5B), destaques **verde-menta** (#5CFFB0).
- Ilustração em **recorte de papel em camadas** (paper cut-out), sem contorno preto.
- Fonte dos rótulos: Luckiest Guy. Transições: cortina de bolhas.

---

## Prompts para o Flow
Ordem: gere primeiro **D0** e **C0**; use cada base como ingrediente nas poses do mesmo personagem.
Retrato 9:16, corpo inteiro, fundo **azul-turquesa liso (#2BA6C9)**, sem chão, sem sombra projetada, sem texto, mesmo tamanho do personagem em todas.
(O fundo agora é azul e não creme, para o recorte combinar com a água.)

### D — Apneísta (inspirado num recordista de apneia, rosto próprio de caricatura)
**D0_base**
```
Layered paper cut-out illustration of an elite freediver: slim athletic man, short dark hair, light stubble, calm focused face, wearing a sleek black freediving wetsuit with a hood pulled back, a low-volume dive mask on the forehead, a nose clip, and a single wide black monofin on both feet. Full body, side view facing right, floating upright. Paper craft style with layered cut paper shapes, soft drop shadows between layers, subtle paper texture, no outlines. A stylized character with its own face, not a portrait of a real person. Plain flat turquoise background (#2BA6C9), no text.
```
**D1_respira** (na superfície, respirando fundo): *(ingrediente D0)*
```
Same freediver, full body side view facing right, floating upright at the surface taking a huge last breath: chest expanded, cheeks puffed, eyes closed, arms relaxed, mask on the face. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**D2_mergulho** (virando de cabeça para baixo): *(ingrediente D0)*
```
Same freediver, full body, performing a duck dive: body bent at the hips, head and arms pointing down into the water, legs and monofin still up. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**D3_desce_a** (batida da nadadeira para cima): *(ingrediente D0)*
```
Same freediver, full body, swimming straight DOWN head-first, body vertical, arms extended above the head, the monofin and legs bent UP at the knees mid-kick. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**D4_desce_b** (batida da nadadeira para baixo): *(ingrediente D0)*
```
Same freediver, full body, swimming straight DOWN head-first, body vertical, arms extended above the head, legs straight and the monofin snapped fully DOWN behind the body at the end of the kick. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**D5_queda_livre** (descendo sem bater a nadadeira): *(ingrediente D0)*
```
Same freediver, full body, sinking head-first in free fall, body perfectly straight and vertical, arms relaxed along the body, eyes closed, totally calm. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**D6_vira** (no fundo, virando para subir): *(ingrediente D0)*
```
Same freediver, full body, at the bottom of the dive turning around: body horizontal, one hand reaching out to grab a tag, starting to rotate head-up. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**D7_sobe_a**: *(ingrediente D0)*
```
Same freediver, full body, swimming straight UP head-first toward the surface, body vertical, arms extended above the head, monofin bent up mid-kick. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**D8_sobe_b**: *(ingrediente D0)*
```
Same freediver, full body, swimming straight UP head-first, body vertical, arms extended above the head, legs straight and monofin snapped down at the end of the kick. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**D9_ok** (na superfície, sinal de OK): *(ingrediente D0)*
```
Same freediver, upper body above the water line, mask pushed up on the forehead, breathing hard, making the OK hand sign. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**D10_espantado** (final): *(ingrediente D0)*
```
Same freediver, full body side view facing right, floating upright, mask pushed up, eyes wide and mouth open in total disbelief, both hands on his head. Face clearly visible. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```

### C — Cachalote
**C0_base**
```
Layered paper cut-out illustration of a sperm whale: huge square block-shaped head, small lower jaw, dark grey-brown wrinkled skin, small eye, short flippers, wide tail flukes. Full body, side view facing right, swimming horizontally. Paper craft style with layered cut paper shapes, soft drop shadows between layers, subtle paper texture, no outlines. Plain flat turquoise background (#2BA6C9), no text.
```
**C1_respira** (na superfície, soprando o jato): *(ingrediente C0)*
```
Same sperm whale, full body side view facing right, resting at the surface blowing a bushy spout of water angled forward from the left side of its head. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**C2_cauda_alta** (começa o mergulho, cauda para fora): *(ingrediente C0)*
```
Same sperm whale, diving: head pointing straight down, body almost vertical, the big tail flukes raised high in the air above. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**C3_desce_a** (batida da cauda para cima): *(ingrediente C0)*
```
Same sperm whale, full body, swimming straight DOWN head-first, body vertical, tail flukes swung UP at the top of the stroke. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**C4_desce_b** (batida da cauda para baixo): *(ingrediente C0)*
```
Same sperm whale, full body, swimming straight DOWN head-first, body vertical, tail flukes swung DOWN at the bottom of the stroke, body slightly curved. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**C5_desce_c** (cauda no meio da batida): *(ingrediente C0)*
```
Same sperm whale, full body, swimming straight DOWN head-first, body perfectly straight, tail flukes level in the middle of the stroke. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**C6_caca** (atacando a lula, boca aberta): *(ingrediente C0)*
```
Same sperm whale, full body side view facing right, lunging forward to hunt with its narrow lower jaw wide open, showing its teeth, eye focused. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```
**C7_sobe** (subindo): *(ingrediente C0)*
```
Same sperm whale, full body, swimming straight UP head-first toward the surface, body vertical, tail flukes pushing down. Same paper cut-out style, plain turquoise background (#2BA6C9), no text, same size and scale as the base image.
```

### O — Objetos
**O1_lula_gigante**
```
Layered paper cut-out illustration of a giant squid, long body with eight arms and two very long tentacles trailing, deep red and orange colors, big eye, side view, paper craft style with soft drop shadows, no outlines. Plain flat turquoise background (#2BA6C9), no text.
```
**O2_treno** (trenó de lastre do no-limits)
```
Layered paper cut-out illustration of a weighted diving sled used in no-limits freediving: metal frame with handles, a heavy lead weight at the bottom, attached to a vertical cable, side view, paper craft style with soft drop shadows, no outlines. Plain flat turquoise background (#2BA6C9), no text.
```
**O3_lata**
```
Layered paper cut-out illustration of a plain aluminium drink can, no logo, no text, upright, side view, paper craft style with soft drop shadows, no outlines. Plain flat turquoise background (#2BA6C9), no text.
```
