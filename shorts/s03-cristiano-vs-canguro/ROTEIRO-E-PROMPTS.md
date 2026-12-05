# S03 — Cristiano Ronaldo vs canguro (ES)

## Roteiro (narração, espanhol, ~150 palavras, ~45–50 s com a voz 4)
```
Si Cristiano Ronaldo y un canguro saltan al mismo tiempo, ¿quién llega más alto?
En dos mil diecinueve, contra la Sampdoria, Cristiano se elevó setenta y un centímetros y cabeceó el balón a dos metros y cincuenta y seis de altura.
Para un futbolista, eso es casi volar.
Pero un canguro rojo no necesita impulso.
Los tendones de sus patas traseras funcionan como resortes gigantes: guardan la energía de cada salto y la devuelven en el siguiente.
Su cola es tan fuerte que la usa como una quinta pata para mantener el equilibrio.
Puede saltar obstáculos de casi dos metros, cubrir nueve metros en un solo brinco y correr a más de cincuenta kilómetros por hora.
Y el récord es todavía más loco: un canguro saltó doce metros y ochenta centímetros de largo, casi cuatro metros más que el récord mundial humano de salto de longitud.
Cristiano celebra con un salto. El canguro lo hace sin calentar.
```

## Fatos e fontes
- Cabeceio contra a Sampdoria (18/12/2019): subida de ~71 cm, bola a 2,56 m (Sky Italia / Juventus).
- Canguru-vermelho: pula obstáculos de ~1,8 m (National Geographic: 6 ft), ~9 m por salto, 50+ km/h.
- Recorde Guinness de salto de canguru: 12,8 m (1951). Recorde humano de salto em distância: 8,95 m (Mike Powell, 1991).
- Tendões das patas traseras armazenam energia elástica; cauda usada como "quinta pata" ao andar devagar.

## Cuidados (pessoa real)
- Personagem **inspirado** no Cristiano (cabelo, físico, camisa branca 7, comemoração), com rosto próprio de caricatura: não é retrato.
- Sem escudos nem logos (Juventus, Real Madrid, Nike, Al-Nassr): uniforme só nas cores.
- No upload, marcar "conteúdo alterado ou sintético".

---

## Prompts para o Flow
Ordem: gere primeiro **R0** e **K0**; depois use cada base como ingrediente nas poses do mesmo personagem.
Retrato 9:16, corpo inteiro, fundo creme liso (#FAEBD7), sem chão, sem sombra, sem texto.
**Regra das pernas**: em toda pose de movimento, diga qual perna é a mais próxima da câmera (ver R3/R4) e confira.

### R — Cristiano (caricatura)
**R0_base**
```
Flat vector cartoon character of a superstar Portuguese football striker: tall, very muscular athletic build, tanned skin, dark hair styled up with a sharp fade and a clean hairline, sharp jaw, well-groomed eyebrows, confident smile. Wearing a plain white football shirt with a big red number 7 on the back and sleeve, white shorts, white socks, black boots, no club crest, no logos, no sponsor. Full body, side view facing right, standing relaxed with chest out. A stylized caricature with its own face, not a portrait of a real person. Clean thin dark outlines, soft two-tone cel shading, detailed but simple, like a modern explainer animation. Plain flat cream background (#FAEBD7), no ground, no shadow, no text.
```
**R1_agachado** (preparando o salto): *(ingrediente R0)*
```
Same character, full body side view facing right, crouched and loading for a big vertical jump: knees bent, arms swung back behind the body, eyes looking up at a ball above. Same style, plain cream background, no ground, no shadow, no text.
```
**R2_subindo**: *(ingrediente R0)*
```
Same character, full body side view facing right, taking off for a header: body stretching upward, arms swinging up, the leg CLOSEST TO THE VIEWER bent with knee driven up, the far leg straight below. Same style, plain cream background, no ground, no shadow, no text.
```
**R3_cabeceio** (pico do salto): *(ingrediente R0)*
```
Same character, full body side view facing right, at the very top of a huge jump heading a football: neck arched, forehead hitting a white ball, arms spread for balance, the leg CLOSEST TO THE VIEWER tucked up behind with knee bent, the far leg hanging straight. Same style, plain cream background, no ground, no shadow, no text.
```
**R4_aterrissando**: *(ingrediente R0)*
```
Same character, full body side view facing right, landing after a jump: knees bent absorbing the impact, arms out, the leg CLOSEST TO THE VIEWER slightly in front. Same style, plain cream background, no ground, no shadow, no text.
```
**R5_comemorando** (salto de comemoração): *(ingrediente R0)*
```
Same character, full body, turned three-quarters toward the viewer, mid-air celebration jump with a spin, arms spread wide and down, chest out, big confident face. Same style, plain cream background, no ground, no shadow, no text.
```
**R6_espantado** (final): *(ingrediente R0)*
```
Same character, full body side view facing right, standing still in disbelief: hands on top of his head, eyes wide, mouth open, looking up. Face clearly visible, hands must not cover the face. Same style, plain cream background, no ground, no shadow, no text.
```

### K — Canguru-vermelho
**K0_base**
```
Flat vector cartoon illustration of a red kangaroo: reddish-brown fur, pale cream belly, long powerful hind legs, big feet, thick muscular tail, upright ears, friendly but confident face. Full body, side view facing right, standing upright resting on its tail. Clean thin dark outlines, soft two-tone cel shading, detailed but simple, like a modern explainer animation. Plain flat cream background (#FAEBD7), no ground, no shadow, no text.
```
**K1_agachado**: *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, crouched low before a jump: hind legs folded, body tilted forward, tail on the ground, eyes forward. Same style, plain cream background, no ground, no shadow, no text.
```
**K2_decolando**: *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, taking off: hind legs fully extended pushing off the toes, body angled upward, tail straight back, front paws tucked to the chest. Same style, plain cream background, no ground, no shadow, no text.
```
**K3_voo** (salto alto): *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, flying high in the middle of a huge leap: body stretched, hind legs trailing behind, tail straight as a counterbalance, front paws tucked, ears back. Same style, plain cream background, no ground, no shadow, no text.
```
**K4_pousando**: *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, about to land: big hind feet reaching forward under the body, tail lifted, body leaning back slightly. Same style, plain cream background, no ground, no shadow, no text.
```
**K5_cola_apoio** (quinta pata): *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, balancing its whole weight on its thick tail with both hind feet lifted off the ground in a playful pose. Same style, plain cream background, no ground, no shadow, no text.
```

### O — Objetos
**O1_balon**
```
Flat vector cartoon illustration of a classic white football with black pentagons, clean thin dark outlines, soft two-tone shading. Plain flat cream background (#FAEBD7), no text.
```
**O2_tendon** (mola na perna)
```
Flat vector cartoon close-up of a kangaroo's hind leg in side view with a glowing cyan coiled spring drawn over the tendon behind the ankle, educational style, clean thin dark outlines. Plain flat cream background (#FAEBD7), no text.
```
**O3_arco** (cenário do cabeceio)
```
Flat vector cartoon illustration of a football goal with white posts and net, side view, no logos. Clean thin dark outlines, soft two-tone shading. Plain flat cream background (#FAEBD7), no text.
```
