# Estruturas de roteiro e pacotes de motion (anti-conteúdo repetitivo)

Regra de ouro: **nunca repetir a mesma estrutura nem o mesmo pacote de motion em dois vídeos seguidos.**
O YouTube penaliza conteúdo "inautêntico/repetitivo" quando os vídeos parecem saídos de um molde:
mesma abertura, mesma frase, mesma sequência, só trocando o tema. Variar a forma resolve isso.

## 1. As 8 estruturas de roteiro

| # | Estrutura | Como funciona | Melhor para |
|---|---|---|---|
| 1 | **In medias res** | Abre no pior momento, volta ao começo e reconstrói até o clímax | Sobrevivência (Poon Lim, Andes) |
| 2 | **Contagem regressiva / relógio** | O vídeo é marcado pelo tempo: "Dia 1… Dia 40… Dia 133" | Isolamento, cercos, expedições |
| 3 | **Investigação / mistério** | Começa com uma pergunta ou pista e revela uma resposta por capítulo | Desaparecimentos, Franklin, Roanoke |
| 4 | **Um dia na vida** | Do amanhecer à noite de uma pessoa comum daquela época | Cotidiano (banheiro, trincheiras, monges) |
| 5 | **Mito vs. verdade** | Cada capítulo derruba uma crença popular | "Eles nunca tomavam banho?", pirâmides |
| 6 | **Escolhas em sequência** | "Ele tinha duas opções…", com cada decisão levando à próxima | Fugas, a Caravana Donner |
| 7 | **Objeto narrador** | Um objeto guia a história (o prego, a jangada, o penico) | Detalhes curiosos, abertura incomum |
| 8 | **Ranking / escalada** | Do menos ao mais extremo, com o pior no final | Profissões brutais, piores invernos |

Dentro de qualquer estrutura, também variar:
- **Abertura:** cena dramática, pergunta direta ao público, número chocante, citação de época ou silêncio + som.
- **Final:** epílogo "o que aconteceu depois", reviravolta, reflexão para o presente ou pergunta para os comentários.
- **Chamada para inscrição:** em momentos diferentes e com frases diferentes. Nunca a mesma frase fixa.

## 2. Pacotes de motion (um por vídeo)

Definidos em `teste/anim/scene.js` → `THEMES`. Escolha com a variável `THEME=` ao renderizar.

| Pacote | Visual | Entrada | Combina com |
|---|---|---|---|
| `maritimo` | Etiqueta creme, azul-marinho e vermelho | Mola com balanço | Mar, navios, explorações |
| `dossie` | Papel sépia, vermelho escuro | Carimbo batendo + onda de tinta | Guerra, espionagem, fugas |
| `blueprint` | Azul técnico, linhas brancas e amarelo | Linhas se desenhando | Engenharia, construções, pirâmides |
| `pergaminho` | Pergaminho dourado | Desenrolando | Idade Média, mosteiros, castelos |

Os tipos de destaque (data/local, cronômetro, etiqueta de nome com seta e contador que rola até o
número) são os mesmos em todos os vídeos. O pacote muda o visual e o movimento deles. Para cada vídeo
novo dá para criar um pacote novo (ex.: `trincheira` com lama e arame farpado, `gelo` com rachaduras).

## 3. Planejamento sugerido dos 3 primeiros vídeos

| Vídeo | Estrutura | Pacote de motion | Abertura |
|---|---|---|---|
| Poon Lim: 133 dias à deriva | 2. Contagem regressiva | `maritimo` | Cena dramática (torpedo) |
| Como era ir ao banheiro num castelo | 5. Mito vs. verdade | `pergaminho` | Pergunta direta ao público |
| A vida nas trincheiras | 4. Um dia na vida | `dossie` | Silêncio + som (apito do ataque) |

## 4. Checklist antes de publicar
- [ ] Estrutura diferente da do vídeo anterior
- [ ] Pacote de motion diferente do vídeo anterior
- [ ] Abertura e frase de inscrição diferentes
- [ ] Cenários e personagens novos (reaproveitar só elementos genéricos: mar, céu, partículas)
- [ ] Trilha diferente
- [ ] Título e miniatura com fórmula diferente da do vídeo anterior
