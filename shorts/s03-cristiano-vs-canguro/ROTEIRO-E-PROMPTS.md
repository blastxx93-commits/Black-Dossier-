# S03 — Cristiano Ronaldo vs canguro (ES)

## Roteiro (narração, espanhol, ~150 palavras, ~45–50 s com a voz 4)
```
Si Cristiano Ronaldo y un canguro saltan al mismo tiempo, ¿quién llega más alto?
En dos mil diecinueve, contra la Sampdoria, Cristiano se elevó setenta y un centímetros y cabeceó el balón a dos metros y cincuenta y seis de altura.
Para un futbolista, eso es casi volar. Ese cabezazo dio la vuelta al mundo.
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
**Ciclos de movimento**: a ordem dos nomes é a ordem em que as poses aparecem no vídeo (R2↔R3 alternam na corrida; R4→R9 é o salto completo; K2→K7 é um pulo completo que repete).
**Regra das pernas**: em toda pose de movimento, diga qual perna é a mais próxima da câmera (ver R3/R4) e confira.

### R — Cristiano (caricatura)
**R0_base**
```
Flat vector cartoon character of a superstar Portuguese football striker: tall, very muscular athletic build, tanned skin, dark hair styled up with a sharp fade and a clean hairline, sharp jaw, well-groomed eyebrows, confident smile. Wearing a plain white football shirt with a big red number 7 on the back and sleeve, white shorts, white socks, black boots, no club crest, no logos, no sponsor. Full body, side view facing right, standing relaxed with chest out. A stylized caricature with its own face, not a portrait of a real person. Clean thin dark outlines, soft two-tone cel shading, detailed but simple, like a modern explainer animation. Plain flat cream background (#FAEBD7), no ground, no shadow, no text.
```
**R1_parado**: *(ingrediente R0)*
```
Same character, full body side view facing right, standing still, weight on both feet, arms relaxed, looking up at a ball in the air. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**R2_corrida_a** (corrida de aproximação, lado A): *(ingrediente R0)*
```
Same character, full body side view facing right, jogging forward into a jump: the leg CLOSEST TO THE VIEWER planted under the hips, the far leg (partly hidden, slightly darker) with knee swinging forward, near arm back, far arm forward. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**R3_corrida_b** (corrida, lado B: pernas trocadas): *(ingrediente R0)*
```
Same character, full body side view facing right, jogging forward: the leg CLOSEST TO THE VIEWER with knee swinging forward, the far leg (partly hidden, slightly darker) planted under the hips, near arm forward, far arm back. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**R4_carga** (agachamento profundo): *(ingrediente R0)*
```
Same character, full body side view facing right, loading for a huge vertical jump: deep crouch, both knees strongly bent, hips low, torso leaning forward, both arms swung far back behind the body, eyes on the ball above. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**R5_impulso** (empurrando o chão): *(ingrediente R0)*
```
Same character, full body side view facing right, exploding off the ground: both legs almost straight pushing off the toes, body stretching up, both arms swinging forward and up past the face. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**R6_subindo** (subindo): *(ingrediente R0)*
```
Same character, full body side view facing right, rising in the air: the leg CLOSEST TO THE VIEWER bent with the knee driven up in front, the far leg straight below, both arms reaching up high, eyes on the ball. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**R7_cabeceio** (ponto mais alto): *(ingrediente R0)*
```
Same character, full body side view facing right, at the very top of the jump heading a white football: neck snapping forward, forehead on the ball, arms spread wide for balance, the leg CLOSEST TO THE VIEWER folded up behind, the far leg hanging straight. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**R8_descendo** (descendo): *(ingrediente R0)*
```
Same character, full body side view facing right, falling back down after the header: body upright, both legs reaching down slightly apart, arms coming down to the sides, satisfied face. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**R9_pouso** (pouso amortecido): *(ingrediente R0)*
```
Same character, full body side view facing right, landing: both feet on the ground, knees bent absorbing the impact, arms out to the sides, torso slightly forward. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**R10_comemora_a** (comemoração: giro no ar): *(ingrediente R0)*
```
Same character, full body side view facing right, turned three-quarters toward the viewer, mid-air spin jump of a famous goal celebration, legs together, arms starting to spread. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**R11_comemora_b** (comemoração: pouso de braços abertos): *(ingrediente R0)*
```
Same character, full body side view facing right, turned three-quarters toward the viewer, landing the celebration with legs wide apart, arms spread wide and down, chest out, shouting with confidence. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**R12_espantado** (final): *(ingrediente R0)*
```
Same character, full body side view facing right, standing still in disbelief: hands on top of his head, eyes wide, mouth open, looking up. Face clearly visible, hands must not cover the face. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

### K — Canguru-vermelho
**K0_base**
```
Flat vector cartoon illustration of a red kangaroo: reddish-brown fur, pale cream belly, long powerful hind legs, big feet, thick muscular tail, upright ears, friendly but confident face. Full body, side view facing right, standing upright resting on its tail. Clean thin dark outlines, soft two-tone cel shading, detailed but simple, like a modern explainer animation. Plain flat cream background (#FAEBD7), no ground, no shadow, no text.
```
**K1_parado**: *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, standing upright resting on its tail, front paws relaxed, ears up. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**K2_carga** (agachado, carregando): *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, crouched low before a hop: hind legs deeply folded, body tilted forward, thick tail pressed on the ground, front paws tucked. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**K3_decolagem** (empurrando): *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, taking off: both hind legs pushing off together with the toes, legs almost straight, body angled up about 45 degrees, tail straight back. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**K4_subida** (subindo): *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, rising into the air: body nearly horizontal, both hind legs stretched behind, tail straight back as a counterweight, front paws tucked to the chest, ears back. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**K5_pico** (ponto mais alto): *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, at the highest point of a big leap: body horizontal and stretched long, hind legs starting to swing forward, tail slightly raised. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**K6_descida** (descendo): *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, coming down: big hind feet swinging forward under the body, tail lifted, body tilting back. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**K7_pouso** (tocando o chão): *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, landing: both big hind feet hitting the ground together, knees bent absorbing the impact, tail curving down to touch the ground, body leaning forward ready for the next hop. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**K8_cola_apoio** (quinta pata): *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, balancing its whole weight on its thick tail with both hind feet lifted off the ground in a playful pose. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
```

**K9_rapido** (corrida rápida, corpo esticado): *(ingrediente K0)*
```
Same kangaroo, full body side view facing right, bounding at top speed, very low and stretched, hind legs extended far behind, tail straight out, motion-ready. Same style, plain cream background, no ground, no shadow, no text, same size and scale as the base image.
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
