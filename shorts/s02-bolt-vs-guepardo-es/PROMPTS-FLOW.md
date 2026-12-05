# Prompts para o Google Flow: Bolt vs Guepardo

## Como gerar (leia antes)
1. Gere **primeiro o personagem base** (prompts A0 e B0). Escolha o melhor de cada.
2. Nas outras poses, adicione a imagem base como **ingrediente/referência** e use o prompt da pose.
   Assim o personagem sai igual em todas.
3. Formato: **retrato 9:16** (ou quadrado, se o retrato cortar os pés). Corpo **inteiro**, nada cortado.
4. Fundo sempre **creme liso**: eu recorto depois. Sem chão desenhado, sem sombra, sem texto.
5. Me envie os arquivos com o nome indicado (ex.: `A3_correndo1.png`). Pode mandar 2 opções de uma pose se ficar em dúvida.

**Estilo comum (já está dentro de cada prompt):** ilustração vetorial cartoon, contorno fino escuro,
sombreado suave em 2 tons, cores chapadas, de perfil olhando para a direita.

---

## A — Velocista (genérico, sem ser o Bolt real)

**A0_base** (gere primeiro)
```
Flat vector cartoon illustration of a tall, lean Black male sprinter, short black hair, athletic build, wearing a yellow tank top with green side stripes and a white race bib with the number 1, green running shorts, white track spikes with red soles, black wristband. Full body, side view facing right, standing relaxed. Clean thin dark outlines, soft two-tone cel shading, smooth gradients, detailed but simple, like a modern explainer animation. Plain flat cream background (#FAEBD7), no ground, no shadow, no text. Generic character, not a real person.
```

**A1_parado**: *(ingrediente: A0)*
```
Same sprinter character, full body side view facing right, standing upright, arms relaxed at the sides, calm focused expression. Same flat vector cartoon style, plain cream background, no ground, no shadow, no text.
```

**A2_agachado** (posição de largada): *(ingrediente: A0)*
```
Same sprinter character, full body side view facing right, in a standing start crouch: knees bent, torso leaning forward, one arm forward and one arm back, ready to sprint, intense focused face. Same flat vector cartoon style, plain cream background, no ground, no shadow, no text.
```

**A3_correndo1**: *(ingrediente: A0)*
```
Same sprinter character, full body side view facing right, sprinting at full speed: right knee driven high forward, left leg extended behind pushing off, left arm swinging forward bent at 90 degrees, right arm back, torso leaning slightly forward, determined face. Same flat vector cartoon style, plain cream background, no ground, no shadow, no text.
```

**A4_correndo2**: *(ingrediente: A0)*
```
Same sprinter character, full body side view facing right, sprinting at full speed, opposite stride: left knee driven high forward, right leg extended behind, right arm forward bent at 90 degrees, left arm back, torso leaning slightly forward. Same flat vector cartoon style, plain cream background, no ground, no shadow, no text.
```

**A5_correndo3** (no ar, entre passadas): *(ingrediente: A0)*
```
Same sprinter character, full body side view facing right, mid-air between strides, both feet off the ground, legs scissored, arms pumping, torso leaning forward. Same flat vector cartoon style, plain cream background, no ground, no shadow, no text.
```

**A6_comemorando**: *(ingrediente: A0)*
```
Same sprinter character, full body side view slightly turned toward the viewer, celebrating a victory: both arms raised high in a V, big happy smile, gold medal hanging on the chest. Same flat vector cartoon style, plain cream background, no ground, no shadow, no text.
```

**A7_espantado** (final): *(ingrediente: A0)*
```
Same sprinter character, full body side view facing right, standing still in total disbelief: both hands on top of his head, eyes wide, mouth open in shock, exhausted after a race. Face clearly visible, hands must not cover the face. Same flat vector cartoon style, plain cream background, no ground, no shadow, no text.
```

---

## B — Guepardo

**B0_base** (gere primeiro)
```
Flat vector cartoon illustration of a cheetah, slender athletic body, golden fur with solid black spots, white belly, black tear marks from the eyes to the mouth, long tail with black rings and a white tip. Full body, side view facing right, standing alert. Clean thin dark outlines, soft two-tone cel shading, detailed but simple, like a modern explainer animation. Plain flat cream background (#FAEBD7), no ground, no shadow, no text.
```

**B1_agachado**: *(ingrediente: B0)*
```
Same cheetah, full body side view facing right, crouched low ready to sprint, head low and forward, back arched, legs bent under the body. Same flat vector cartoon style, plain cream background, no ground, no shadow, no text.
```

**B2_galope_encolhido** (pernas juntas embaixo do corpo): *(ingrediente: B0)*
```
Same cheetah, full body side view facing right, galloping at top speed in the gathered phase: spine curved up like a bow, front legs tucked back and hind legs reaching far forward under the belly, all paws off the ground. Same flat vector cartoon style, plain cream background, no ground, no shadow, no text.
```

**B3_galope_esticado** (corpo todo esticado): *(ingrediente: B0)*
```
Same cheetah, full body side view facing right, galloping at top speed in the fully extended phase: body stretched long and flat, front legs reaching far forward, hind legs stretched far back, tail straight behind, flying through the air. Same flat vector cartoon style, plain cream background, no ground, no shadow, no text.
```

**B4_galope_meio**: *(ingrediente: B0)*
```
Same cheetah, full body side view facing right, galloping at top speed, front paws touching down while hind legs swing forward, mid-stride between gathered and extended. Same flat vector cartoon style, plain cream background, no ground, no shadow, no text.
```

**B5_virando** (cauda como timão): *(ingrediente: B0)*
```
Same cheetah, full body side view facing right, running and leaning into a sharp turn, body tilted, long tail swung strongly to one side to keep balance. Same flat vector cartoon style, plain cream background, no ground, no shadow, no text.
```

---

## C — Objetos e closes

**C1_pata_garras**: *(ingrediente: B0)*
```
Close-up of the same cheetah's front paw and lower leg, side view, golden fur with black spots, the claws partly out and digging into dirt, small dirt chunks flying. Same flat vector cartoon style, plain cream background, no text.
```

**C2_sapatilha**
```
Flat vector cartoon illustration of a white sprint track spike shoe, side view facing right, red sole, a yellow stripe on the side, metal spikes visible under the front of the sole, no brand logo. Clean thin dark outlines, soft two-tone cel shading. Plain flat cream background (#FAEBD7), no text.
```

**C3_tacos_largada**
```
Flat vector cartoon illustration of athletics starting blocks, grey metal, side view. Clean thin dark outlines, soft two-tone cel shading. Plain flat cream background (#FAEBD7), no text.
```

**C4_podio**
```
Flat vector cartoon illustration of a single white winner's podium block with a gold top stripe and a big number 1 on the front, front view. Clean thin dark outlines, soft two-tone cel shading. Plain flat cream background (#FAEBD7), no other text.
```

---

## O que eu mantenho em código
Pista, arquibancada, savana, legendas, rótulos (9.58s, 45 KM/H…), contador de passos, cronômetro,
linhas de medição, câmera, trilha e efeitos: tudo continua como está, só os personagens viram ilustração.
